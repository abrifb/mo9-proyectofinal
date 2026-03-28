const { Pool } = require('pg');
const env = require('./env');

// El pool administra varias conexiones reutilizables.
// En vez de abrir y cerrar una conexion por cada request,
// el pool mejora rendimiento y ordena el acceso a PostgreSQL.
const pool = new Pool({
  connectionString: env.databaseUrl,
  max: env.dbMaxClients,
  idleTimeoutMillis: env.dbIdleTimeoutMs,
  connectionTimeoutMillis: env.dbConnectionTimeoutMs
});

pool.on('error', (error) => {
  console.error('Error inesperado en el pool de PostgreSQL:', error.message);
});

async function query(text, params) {
  return pool.query(text, params);
}

async function testConnection() {
  const client = await pool.connect();

  try {
    await client.query('SELECT 1');
    console.log('Conexion a PostgreSQL verificada correctamente.');
  } finally {
    client.release();
  }
}

module.exports = {
  pool,
  query,
  testConnection
};
