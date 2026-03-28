const { query } = require('../config/db');

async function listCategories() {
  const result = await query(
    `
      SELECT id, nombre, slug
      FROM categorias
      WHERE activa = TRUE
      ORDER BY nombre ASC
    `
  );

  return result.rows;
}

module.exports = {
  listCategories
};
