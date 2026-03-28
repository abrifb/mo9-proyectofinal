const { query } = require('../config/db');

function parseLimit(value, fallback) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.min(parsed, 20);
}

async function getHomeData(queryParams) {
  const featuredLimit = parseLimit(queryParams.featuredLimit, 8);
  const latestLimit = parseLimit(queryParams.latestLimit, 8);
  const testimonialLimit = parseLimit(queryParams.testimonialLimit, 4);
  const brandLimit = parseLimit(queryParams.brandLimit, 6);

  const featuredProductsResult = await query(
    `
      SELECT
        p.id,
        p.nombre,
        p.slug,
        p.precio,
        p.destacado,
        pi.url AS imagen_principal
      FROM productos p
      LEFT JOIN producto_imagenes pi
        ON pi.producto_id = p.id
       AND pi.es_principal = TRUE
      WHERE p.activo = TRUE
        AND p.destacado = TRUE
      ORDER BY p.updated_at DESC
      LIMIT $1
    `,
    [featuredLimit]
  );

  const latestProductsResult = await query(
    `
      SELECT
        p.id,
        p.nombre,
        p.slug,
        p.precio,
        pi.url AS imagen_principal
      FROM productos p
      LEFT JOIN producto_imagenes pi
        ON pi.producto_id = p.id
       AND pi.es_principal = TRUE
      WHERE p.activo = TRUE
      ORDER BY p.created_at DESC
      LIMIT $1
    `,
    [latestLimit]
  );

  const categoriesResult = await query(
    `
      SELECT
        c.id,
        c.nombre,
        c.slug,
        COUNT(p.id) AS total_productos
      FROM categorias c
      LEFT JOIN productos p
        ON p.categoria_id = c.id
       AND p.activo = TRUE
      WHERE c.activa = TRUE
      GROUP BY c.id
      ORDER BY c.nombre ASC
    `
  );

  const testimonialsResult = await query(
    `
      SELECT
        t.id,
        t.titulo,
        t.contenido,
        t.calificacion,
        CONCAT(u.nombre, ' ', u.apellido) AS autor
      FROM testimonios_clientes t
      INNER JOIN usuarios u ON u.id = t.usuario_id
      WHERE t.aprobado = TRUE
      ORDER BY t.destacado DESC, t.created_at DESC
      LIMIT $1
    `,
    [testimonialLimit]
  );

  const brandsResult = await query(
    `
      SELECT
        id,
        nombre,
        slug,
        logo_url,
        sitio_web
      FROM marcas
      WHERE activa = TRUE
        AND mostrar_en_landing = TRUE
      ORDER BY nombre ASC
      LIMIT $1
    `,
    [brandLimit]
  );

  return {
    featuredProducts: featuredProductsResult.rows.map((row) => ({
      ...row,
      precio: Number(row.precio)
    })),
    latestProducts: latestProductsResult.rows.map((row) => ({
      ...row,
      precio: Number(row.precio)
    })),
    categories: categoriesResult.rows.map((row) => ({
      ...row,
      total_productos: Number(row.total_productos)
    })),
    testimonials: testimonialsResult.rows,
    brands: brandsResult.rows
  };
}

module.exports = {
  getHomeData
};
