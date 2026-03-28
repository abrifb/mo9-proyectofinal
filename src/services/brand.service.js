const { query } = require('../config/db');

async function listBrands(queryParams) {
  const onlyLanding = String(queryParams.landing) === 'true';

  const result = await query(
    `
      SELECT
        id,
        nombre,
        slug,
        logo_url,
        sitio_web,
        mostrar_en_landing
      FROM marcas
      WHERE activa = TRUE
        AND ($1::boolean = FALSE OR mostrar_en_landing = TRUE)
      ORDER BY nombre ASC
    `,
    [onlyLanding]
  );

  return result.rows;
}

module.exports = {
  listBrands
};
