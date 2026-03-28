const app = require('./app');
const env = require('./config/env');
const { pool, testConnection } = require('./config/db');

async function startServer() {
  try {
    // Validamos la conexion al iniciar para detectar problemas temprano.
    await testConnection();

    app.listen(env.port, () => {
      console.log(`Servidor escuchando en http://localhost:${env.port}`);
      console.log(`Entorno actual: ${env.nodeEnv}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
    process.exit(1);
  }
}

startServer();

// Cerramos el pool de PostgreSQL de forma ordenada al terminar el proceso.
process.on('SIGINT', async () => {
  console.log('\nCerrando servidor y conexiones a base de datos...');
  await pool.end();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Proceso finalizado. Cerrando conexiones...');
  await pool.end();
  process.exit(0);
});
