const jwt = require('jsonwebtoken');
const env = require('../config/env');

function signAccessToken(user) {
  // El token solo incluye los datos minimos necesarios para identificar
  // al usuario en requests futuras.
  return jwt.sign(
    {
      sub: user.id,
      role: user.role_name,
      emailVerified: user.email_verificado
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn
    }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

module.exports = {
  signAccessToken,
  verifyAccessToken
};
