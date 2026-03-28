const { pool } = require('../config/db');
const AppError = require('../utils/appError');
const cartService = require('./cart.service');
const mailService = require('./mail.service');

function generateOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);

  return `ORD-${date}-${random}`;
}

async function checkout(user) {
  const client = await pool.connect();

  try {
    // El checkout debe ser transaccional porque involucra varias tablas
    // que deben cambiar juntas: stock, orden, items de orden y carrito.
    // Si una parte falla y las demas ya se guardaron, la tienda queda
    // inconsistente. BEGIN/COMMIT/ROLLBACK evita ese problema.
    await client.query('BEGIN');

    const userResult = await client.query(
      `
        SELECT id, nombre, apellido, email, email_verificado, activo
        FROM usuarios
        WHERE id = $1
        LIMIT 1
      `,
      [user.id]
    );

    if (userResult.rowCount === 0) {
      throw new AppError('El usuario autenticado no existe.', 401);
    }

    const freshUser = userResult.rows[0];

    if (!freshUser.activo) {
      throw new AppError('La cuenta se encuentra desactivada.', 403);
    }

    if (!freshUser.email_verificado) {
      throw new AppError('Debes validar tu correo antes de comprar.', 403, [
        { field: 'email', message: 'El correo aun no ha sido verificado.' }
      ]);
    }

    const cart = await cartService.getOrCreateActiveCart(freshUser.id, client);

    const cartItemsResult = await client.query(
      `
        SELECT
          ci.id,
          ci.producto_id,
          ci.cantidad,
          p.nombre,
          p.sku,
          p.precio,
          p.stock,
          p.activo
        FROM carrito_items ci
        INNER JOIN productos p ON p.id = ci.producto_id
        WHERE ci.carrito_id = $1
        ORDER BY ci.id ASC
        FOR UPDATE OF p, ci
      `,
      [cart.id]
    );

    if (cartItemsResult.rowCount === 0) {
      throw new AppError('No puedes hacer checkout con un carrito vacio.', 400);
    }

    const items = cartItemsResult.rows;

    for (const item of items) {
      if (!item.activo) {
        throw new AppError(`El producto "${item.nombre}" ya no esta disponible.`, 409);
      }

      if (item.cantidad > item.stock) {
        throw new AppError(`No hay stock suficiente para "${item.nombre}".`, 409, [
          {
            field: 'cantidad',
            message: `Stock disponible para ${item.nombre}: ${item.stock}.`
          }
        ]);
      }
    }

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.precio) * item.cantidad,
      0
    );
    const total = subtotal;
    const numeroOrden = generateOrderNumber();

    const orderResult = await client.query(
      `
        INSERT INTO ordenes (
          usuario_id,
          numero_orden,
          estado,
          subtotal,
          total,
          observaciones
        )
        VALUES ($1, $2, 'pagada', $3, $4, $5)
        RETURNING id, numero_orden, estado, subtotal, total, created_at
      `,
      [
        freshUser.id,
        numeroOrden,
        subtotal,
        total,
        'Orden creada desde checkout transaccional'
      ]
    );

    const order = orderResult.rows[0];

    for (const item of items) {
      const lineSubtotal = Number(item.precio) * item.cantidad;

      // Guardamos un snapshot del producto comprado.
      // Esto evita que una orden historica cambie si mañana el producto
      // cambia de nombre, SKU o precio en el catalogo.
      await client.query(
        `
          INSERT INTO orden_items (
            orden_id,
            producto_id,
            nombre_producto,
            sku_producto,
            cantidad,
            precio_unitario,
            subtotal
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `,
        [
          order.id,
          item.producto_id,
          item.nombre,
          item.sku,
          item.cantidad,
          item.precio,
          lineSubtotal
        ]
      );

      // El stock se descuenta dentro de la misma transaccion.
      // Asi orden y stock avanzan juntos o retroceden juntos.
      await client.query(
        `
          UPDATE productos
          SET
            stock = stock - $1,
            updated_at = NOW()
          WHERE id = $2
        `,
        [item.cantidad, item.producto_id]
      );
    }

    await client.query(
      `
        DELETE FROM carrito_items
        WHERE carrito_id = $1
      `,
      [cart.id]
    );

    await client.query(
      `
        UPDATE carritos
        SET
          estado = 'convertido',
          updated_at = NOW()
        WHERE id = $1
      `,
      [cart.id]
    );

    const newCartResult = await client.query(
      `
        INSERT INTO carritos (usuario_id, estado)
        VALUES ($1, 'activo')
        RETURNING id, usuario_id, estado
      `,
      [freshUser.id]
    );

    await client.query('COMMIT');

    const result = {
      order: {
        id: order.id,
        numero_orden: order.numero_orden,
        estado: order.estado,
        subtotal: Number(order.subtotal),
        total: Number(order.total),
        created_at: order.created_at,
        items: items.map((item) => ({
          producto_id: item.producto_id,
          nombre_producto: item.nombre,
          sku_producto: item.sku,
          cantidad: item.cantidad,
          precio_unitario: Number(item.precio),
          subtotal: Number(item.precio) * item.cantidad
        }))
      },
      newCart: {
        id: newCartResult.rows[0].id,
        estado: newCartResult.rows[0].estado,
        items: [],
        total_items: 0,
        total: 0
      }
    };

    // El correo se envia despues del COMMIT.
    // Si el mail fallara, no queremos deshacer una compra ya persistida.
    try {
      result.notifications = {
        customer: await mailService.sendOrderConfirmationEmail({
          customer: freshUser,
          order: result.order
        }),
        admin: await mailService.sendAdminNewOrderEmail({
          customer: freshUser,
          order: result.order
        })
      };
    } catch (mailError) {
      console.error('No se pudo completar el envio de correos del checkout:', mailError.message);
    }

    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  checkout
};
