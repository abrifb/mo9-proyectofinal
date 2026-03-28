const { pool, query } = require('../config/db');
const AppError = require('../utils/appError');

function normalizeCart(cartRow, itemRows) {
  // El carrito no guarda un total persistido en base de datos.
  // Lo recalculamos a partir de los items para evitar inconsistencias.
  const items = itemRows.map((item) => ({
    id: item.id,
    producto_id: item.producto_id,
    nombre: item.nombre,
    slug: item.slug,
    precio_unitario: Number(item.precio_unitario_referencia),
    cantidad: item.cantidad,
    subtotal: Number(item.precio_unitario_referencia) * item.cantidad,
    imagen_principal: item.imagen_principal
  }));

  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0);

  return {
    id: cartRow.id,
    estado: cartRow.estado,
    items,
    total_items: totalItems,
    total
  };
}

async function getOrCreateActiveCart(userId, client = null) {
  const executor = client || { query };

  const cartResult = await executor.query(
    `
      SELECT id, usuario_id, estado
      FROM carritos
      WHERE usuario_id = $1
        AND estado = 'activo'
      LIMIT 1
    `,
    [userId]
  );

  if (cartResult.rowCount > 0) {
    return cartResult.rows[0];
  }

  // Si el usuario aun no tiene carrito activo, lo creamos en el momento.
  // Esta estrategia simplifica mucho el frontend porque siempre devolvemos
  // un carrito utilizable.
  const insertResult = await executor.query(
    `
      INSERT INTO carritos (usuario_id, estado)
      VALUES ($1, 'activo')
      RETURNING id, usuario_id, estado
    `,
    [userId]
  );

  return insertResult.rows[0];
}

async function getCartItems(cartId, client = null) {
  const executor = client || { query };

  const result = await executor.query(
    `
      SELECT
        ci.id,
        ci.producto_id,
        ci.cantidad,
        ci.precio_unitario_referencia,
        p.nombre,
        p.slug,
        pi.url AS imagen_principal
      FROM carrito_items ci
      INNER JOIN productos p ON p.id = ci.producto_id
      LEFT JOIN producto_imagenes pi
        ON pi.producto_id = p.id
       AND pi.es_principal = TRUE
      WHERE ci.carrito_id = $1
      ORDER BY ci.id ASC
    `,
    [cartId]
  );

  return result.rows;
}

async function buildCartResponse(userId, client = null) {
  const cart = await getOrCreateActiveCart(userId, client);
  const items = await getCartItems(cart.id, client);

  return normalizeCart(cart, items);
}

async function getCartByUser(userId) {
  return buildCartResponse(userId);
}

async function addProductToCart(userId, payload) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const cart = await getOrCreateActiveCart(userId, client);

    const productResult = await client.query(
      `
        SELECT
          id,
          nombre,
          precio,
          stock,
          activo
        FROM productos
        WHERE id = $1
        LIMIT 1
      `,
      [payload.producto_id]
    );

    if (productResult.rowCount === 0) {
      throw new AppError('El producto no existe.', 404);
    }

    const product = productResult.rows[0];

    if (!product.activo) {
      throw new AppError('No puedes agregar un producto inactivo al carrito.', 409);
    }

    const existingItemResult = await client.query(
      `
        SELECT id, cantidad
        FROM carrito_items
        WHERE carrito_id = $1
          AND producto_id = $2
        LIMIT 1
      `,
      [cart.id, payload.producto_id]
    );

    const newQuantity =
      existingItemResult.rowCount > 0
        ? existingItemResult.rows[0].cantidad + payload.cantidad
        : payload.cantidad;

    if (newQuantity > product.stock) {
      throw new AppError('La cantidad solicitada supera el stock disponible.', 409, [
        {
          field: 'cantidad',
          message: `Stock disponible actual: ${product.stock}.`
        }
      ]);
    }

    // Si el producto ya estaba en el carrito, sumamos cantidades.
    // Si no existia, creamos un nuevo item.
    if (existingItemResult.rowCount > 0) {
      await client.query(
        `
          UPDATE carrito_items
          SET
            cantidad = $1,
            precio_unitario_referencia = $2,
            updated_at = NOW()
          WHERE id = $3
        `,
        [newQuantity, product.precio, existingItemResult.rows[0].id]
      );
    } else {
      await client.query(
        `
          INSERT INTO carrito_items (
            carrito_id,
            producto_id,
            cantidad,
            precio_unitario_referencia
          )
          VALUES ($1, $2, $3, $4)
        `,
        [cart.id, payload.producto_id, payload.cantidad, product.precio]
      );
    }

    await client.query(
      `
        UPDATE carritos
        SET updated_at = NOW()
        WHERE id = $1
      `,
      [cart.id]
    );

    const updatedCart = await buildCartResponse(userId, client);

    await client.query('COMMIT');

    return updatedCart;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function updateCartItemQuantity(userId, itemId, payload) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const cart = await getOrCreateActiveCart(userId, client);

    const itemResult = await client.query(
      `
        SELECT
          ci.id,
          ci.carrito_id,
          ci.producto_id,
          p.stock,
          p.precio,
          p.activo
        FROM carrito_items ci
        INNER JOIN productos p ON p.id = ci.producto_id
        WHERE ci.id = $1
          AND ci.carrito_id = $2
        LIMIT 1
      `,
      [itemId, cart.id]
    );

    if (itemResult.rowCount === 0) {
      throw new AppError('El item del carrito no existe.', 404);
    }

    const item = itemResult.rows[0];

    if (!item.activo) {
      throw new AppError('No puedes actualizar un producto inactivo.', 409);
    }

    if (payload.cantidad > item.stock) {
      throw new AppError('La cantidad solicitada supera el stock disponible.', 409, [
        {
          field: 'cantidad',
          message: `Stock disponible actual: ${item.stock}.`
        }
      ]);
    }

    await client.query(
      `
        UPDATE carrito_items
        SET
          cantidad = $1,
          precio_unitario_referencia = $2,
          updated_at = NOW()
        WHERE id = $3
      `,
      [payload.cantidad, item.precio, item.id]
    );

    await client.query(
      `
        UPDATE carritos
        SET updated_at = NOW()
        WHERE id = $1
      `,
      [cart.id]
    );

    const updatedCart = await buildCartResponse(userId, client);

    await client.query('COMMIT');

    return updatedCart;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function removeCartItem(userId, itemId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const cart = await getOrCreateActiveCart(userId, client);

    const deleteResult = await client.query(
      `
        DELETE FROM carrito_items
        WHERE id = $1
          AND carrito_id = $2
        RETURNING id
      `,
      [itemId, cart.id]
    );

    if (deleteResult.rowCount === 0) {
      throw new AppError('El item del carrito no existe.', 404);
    }

    await client.query(
      `
        UPDATE carritos
        SET updated_at = NOW()
        WHERE id = $1
      `,
      [cart.id]
    );

    const updatedCart = await buildCartResponse(userId, client);

    await client.query('COMMIT');

    return updatedCart;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function clearCart(userId, client = null) {
  const executor = client || { query };
  const cart = await getOrCreateActiveCart(userId, client);

  await executor.query(
    `
      DELETE FROM carrito_items
      WHERE carrito_id = $1
    `,
    [cart.id]
  );

  await executor.query(
    `
      UPDATE carritos
      SET updated_at = NOW()
      WHERE id = $1
    `,
    [cart.id]
  );

  return buildCartResponse(userId, client);
}

module.exports = {
  getOrCreateActiveCart,
  getCartItems,
  buildCartResponse,
  getCartByUser,
  addProductToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart
};
