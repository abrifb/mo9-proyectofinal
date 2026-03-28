const env = require('../config/env');
const { query } = require('../config/db');

async function getHealth(req, res, next) {
  try {
    // Consultamos la base para asegurar que no solo Express esta vivo,
    // sino tambien la conexion hacia PostgreSQL.
    await query('SELECT NOW() AS server_time');

    res.status(200).json({
      ok: true,
      message: 'Servicio disponible',
      environment: env.nodeEnv,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getHealth
};
