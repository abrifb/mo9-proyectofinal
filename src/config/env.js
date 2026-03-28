const path = require('path');
const dotenv = require('dotenv');

// Cargamos variables de entorno desde el archivo .env del proyecto.
// Usar dotenv permite no hardcodear secretos ni configuraciones sensibles.
dotenv.config({
  path: path.resolve(process.cwd(), '.env')
});

function getNumberEnv(name, fallback) {
  const rawValue = process.env[name];

  if (!rawValue) {
    return fallback;
  }

  const parsedValue = Number(rawValue);

  return Number.isNaN(parsedValue) ? fallback : parsedValue;
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: getNumberEnv('PORT', 3000),
  databaseUrl: process.env.DATABASE_URL,
  dbMaxClients: getNumberEnv('DB_MAX_CLIENTS', 10),
  dbIdleTimeoutMs: getNumberEnv('DB_IDLE_TIMEOUT_MS', 10000),
  dbConnectionTimeoutMs: getNumberEnv('DB_CONNECTION_TIMEOUT_MS', 5000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  emailVerificationTokenTtlMinutes: getNumberEnv('EMAIL_VERIFICATION_TOKEN_TTL_MINUTES', 60),
  mailMode: process.env.MAIL_MODE || 'console',
  mailFromName: process.env.MAIL_FROM_NAME || 'Orbit Market',
  mailFromEmail: process.env.MAIL_FROM_EMAIL || 'no-reply@orbitmarket.dev',
  mailAdminEmail: process.env.MAIL_ADMIN_EMAIL || 'admin@orbitmarket.dev',
  appBaseUrl: process.env.APP_BASE_URL || 'http://localhost:3000',
  resendApiKey: process.env.RESEND_API_KEY
};

if (!env.databaseUrl) {
  throw new Error('Falta la variable de entorno DATABASE_URL.');
}

if (!env.jwtSecret) {
  throw new Error('Falta la variable de entorno JWT_SECRET.');
}

if (env.mailMode === 'resend' && !env.resendApiKey) {
  throw new Error('MAIL_MODE=resend requiere definir RESEND_API_KEY.');
}

module.exports = env;
