const { query } = require('../config/db');
const AppError = require('../utils/appError');

function buildProductFilters(queryParams) {
  const conditions = ['p.activo = TRUE'];
  const values = [];
  let index = 1;

  if (queryParams.search) {
    conditions.push(`(p.nombre ILIKE $${index} OR p.descripcion_corta ILIKE $${index})`);
    values.push(`%${queryParams.search.trim()}%`);
    index += 1;
  }

  if (queryParams.categoryId) {
    conditions.push(`p.categoria_id = $${index}`);
    values.push(Number(queryParams.categoryId));
    index += 1;
  }

  if (queryParams.brandId) {
    conditions.push(`p.marca_id = $${index}`);
    values.push(Number(queryParams.brandId));
    index += 1;
  }

  return { conditions, values, index };
}

function getOrderBy(sort) {
  const map = {
    newest: 'p.created_at DESC',
    price_asc: 'p.precio ASC',
    price_desc: 'p.precio DESC',
    name_asc: 'p.nombre ASC',
    featured: 'p.destacado DESC, p.updated_at DESC'
  };

  return map[sort] || map.newest;
}

async function listProducts(queryParams) {
  const page = Math.max(Number(queryParams.page) || 1, 1);
  const limit = Math.min(Math.max(Number(queryParams.limit) || 12, 1), 24);
  const offset = (page - 1) * limit;
  const { conditions, values, index } = buildProductFilters(queryParams);
  const whereSql = conditions.join(' AND ');
  const orderBy = getOrderBy(queryParams.sort);

  const itemsResult = await query(
    `
      SELECT
        p.id,
        p.nombre,
        p.slug,
        p.descripcion_corta,
        p.precio,
        p.stock,
        p.destacado,
        c.nombre AS categoria,
        m.nombre AS marca,
        pi.url AS imagen_principal
      FROM productos p
      INNER JOIN categorias c ON c.id = p.categoria_id
      INNER JOIN marcas m ON m.id = p.marca_id
      LEFT JOIN producto_imagenes pi
        ON pi.producto_id = p.id
       AND pi.es_principal = TRUE
      WHERE ${whereSql}
      ORDER BY ${orderBy}
      LIMIT $${index}
      OFFSET $${index + 1}
    `,
    [...values, limit, offset]
  );

  const countResult = await query(
    `
      SELECT COUNT(*) AS total
      FROM productos p
      WHERE ${whereSql}
    `,
    values
  );

  const totalItems = Number(countResult.rows[0].total);
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);

  return {
    items: itemsResult.rows.map((row) => ({
      ...row,
      precio: Number(row.precio)
    })),
    pagination: {
      page,
      limit,
      totalItems,
      totalPages
    }
  };
}

async function getProductBySlug(slug) {
  const productResult = await query(
    `
      SELECT
        p.id,
        p.nombre,
        p.slug,
        p.descripcion_corta,
        p.descripcion_larga,
        p.precio,
        p.stock,
        p.destacado,
        c.id AS categoria_id,
        c.nombre AS categoria_nombre,
        m.id AS marca_id,
        m.nombre AS marca_nombre
      FROM productos p
      INNER JOIN categorias c ON c.id = p.categoria_id
      INNER JOIN marcas m ON m.id = p.marca_id
      WHERE p.slug = $1
        AND p.activo = TRUE
      LIMIT 1
    `,
    [slug]
  );

  if (productResult.rowCount === 0) {
    throw new AppError('Producto no encontrado.', 404);
  }

  const product = productResult.rows[0];
  const imagesResult = await query(
    `
      SELECT id, url, texto_alternativo, es_principal, orden
      FROM producto_imagenes
      WHERE producto_id = $1
      ORDER BY es_principal DESC, orden ASC, id ASC
    `,
    [product.id]
  );

  return {
    id: product.id,
    nombre: product.nombre,
    slug: product.slug,
    descripcion_corta: product.descripcion_corta,
    descripcion_larga: product.descripcion_larga,
    precio: Number(product.precio),
    stock: product.stock,
    destacado: product.destacado,
    categoria: {
      id: product.categoria_id,
      nombre: product.categoria_nombre
    },
    marca: {
      id: product.marca_id,
      nombre: product.marca_nombre
    },
    imagenes: imagesResult.rows
  };
}

module.exports = {
  listProducts,
  getProductBySlug
};
