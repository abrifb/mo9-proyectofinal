const bcrypt = require('bcryptjs');

const { pool, query } = require('../config/db');
const env = require('../config/env');
const AppError = require('../utils/appError');
const { signAccessToken } = require('../utils/jwt');
const { generateRandomToken, hashToken } = require('../utils/crypto');
const mailService = require('./mail.service');

const SALT_ROUNDS = 12;

async function findUserByEmail(email) {
  const result = await query(
    `
      SELECT
        u.id,
        u.nombre,
        u.apellido,
        u.email,
        u.password_hash,
        u.email_verificado,
        u.email_verificado_at,
        u.activo,
        r.nombre AS role_name
      FROM usuarios u
      INNER JOIN roles r ON r.id = u.rol_id
      WHERE LOWER(u.email) = LOWER($1)
      LIMIT 1
    `,
    [email]
  );

  return result.rows[0] || null;
}

async function findUserById(userId) {
  const result = await query(
    `
      SELECT
        u.id,
        u.nombre,
        u.apellido,
        u.email,
        u.email_verificado,
        u.email_verificado_at,
        u.activo,
        r.nombre AS role_name
      FROM usuarios u
      INNER JOIN roles r ON r.id = u.rol_id
      WHERE u.id = $1
      LIMIT 1
    `,
    [userId]
  );

  return result.rows[0] || null;
}

async function createEmailVerificationToken(client, userId) {
  const plainToken = generateRandomToken();
  const tokenHash = hashToken(plainToken);

  await client.query(
    `
      UPDATE email_verification_tokens
      SET used_at = NOW()
      WHERE usuario_id = $1
        AND used_at IS NULL
    `,
    [userId]
  );

  await client.query(
    `
      INSERT INTO email_verification_tokens (
        usuario_id,
        token_hash,
        expires_at
      )
      VALUES ($1, $2, NOW() + ($3 * INTERVAL '1 minute'))
    `,
    [userId, tokenHash, env.emailVerificationTokenTtlMinutes]
  );

  return plainToken;
}

function buildAuthResponse(user, token) {
  return {
    token,
    user: {
      id: user.id,
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      email_verificado: user.email_verificado,
      rol: user.role_name
    }
  };
}

async function registerUser(payload) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existingUserResult = await client.query(
      `
        SELECT id
        FROM usuarios
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1
      `,
      [payload.email]
    );

    if (existingUserResult.rowCount > 0) {
      throw new AppError('El correo ya esta registrado.', 409, [
        { field: 'email', message: 'Ya existe una cuenta con este correo.' }
      ]);
    }

    const roleResult = await client.query(
      `
        SELECT id
        FROM roles
        WHERE nombre = $1
        LIMIT 1
      `,
      ['cliente']
    );

    if (roleResult.rowCount === 0) {
      throw new AppError('No existe el rol base cliente en la base de datos.', 500);
    }

    const passwordHash = await bcrypt.hash(payload.password, SALT_ROUNDS);

    const insertUserResult = await client.query(
      `
        INSERT INTO usuarios (
          rol_id,
          nombre,
          apellido,
          email,
          password_hash,
          email_verificado,
          email_verificado_at,
          activo
        )
        VALUES ($1, $2, $3, LOWER($4), $5, FALSE, NULL, TRUE)
        RETURNING id, nombre, apellido, email, email_verificado
      `,
      [
        roleResult.rows[0].id,
        payload.nombre,
        payload.apellido,
        payload.email,
        passwordHash
      ]
    );

    const user = insertUserResult.rows[0];
    const verificationToken = await createEmailVerificationToken(client, user.id);

    await client.query('COMMIT');

    const result = {
      user: {
        ...user,
        role_name: 'cliente'
      },
      verificationToken
    };

    try {
      result.mail = await mailService.sendAccountVerificationEmail({
        user: {
          ...result.user,
          nombre: payload.nombre,
          apellido: payload.apellido
        },
        verificationToken
      });
    } catch (mailError) {
      console.error('No se pudo enviar el correo de validacion:', mailError.message);
    }

    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function loginUser(payload) {
  const user = await findUserByEmail(payload.email);

  if (!user) {
    throw new AppError('Credenciales invalidas.', 401);
  }

  if (!user.activo) {
    throw new AppError('La cuenta se encuentra desactivada.', 403);
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password_hash);

  if (!isPasswordValid) {
    throw new AppError('Credenciales invalidas.', 401);
  }

  const token = signAccessToken(user);

  return buildAuthResponse(user, token);
}

async function getAuthenticatedUser(userId) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError('Usuario no encontrado.', 404);
  }

  return user;
}

async function resendVerificationEmail(userId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userResult = await client.query(
      `
        SELECT
          u.id,
          u.nombre,
          u.apellido,
          u.email,
          u.email_verificado,
          r.nombre AS role_name
        FROM usuarios u
        INNER JOIN roles r ON r.id = u.rol_id
        WHERE u.id = $1
        LIMIT 1
      `,
      [userId]
    );

    const user = userResult.rows[0];

    if (!user) {
      throw new AppError('Usuario no encontrado.', 404);
    }

    if (user.email_verificado) {
      throw new AppError('El correo ya fue validado previamente.', 409);
    }

    const verificationToken = await createEmailVerificationToken(client, user.id);

    await client.query('COMMIT');

    const result = {
      user,
      verificationToken
    };

    try {
      result.mail = await mailService.sendAccountVerificationEmail({
        user,
        verificationToken
      });
    } catch (mailError) {
      console.error('No se pudo reenviar el correo de validacion:', mailError.message);
    }

    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function verifyEmailToken(plainToken) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const tokenHash = hashToken(plainToken);

    const tokenResult = await client.query(
      `
        SELECT
          evt.id,
          evt.usuario_id,
          evt.expires_at,
          evt.used_at,
          u.email_verificado
        FROM email_verification_tokens evt
        INNER JOIN usuarios u ON u.id = evt.usuario_id
        WHERE evt.token_hash = $1
        LIMIT 1
      `,
      [tokenHash]
    );

    if (tokenResult.rowCount === 0) {
      throw new AppError('El token de verificacion no existe o es invalido.', 404);
    }

    const tokenRecord = tokenResult.rows[0];

    if (tokenRecord.used_at) {
      throw new AppError('El token de verificacion ya fue utilizado.', 409);
    }

    if (tokenRecord.email_verificado) {
      throw new AppError('El correo ya fue validado previamente.', 409);
    }

    if (new Date(tokenRecord.expires_at) < new Date()) {
      throw new AppError('El token de verificacion ha expirado.', 400);
    }

    await client.query(
      `
        UPDATE usuarios
        SET
          email_verificado = TRUE,
          email_verificado_at = NOW(),
          updated_at = NOW()
        WHERE id = $1
      `,
      [tokenRecord.usuario_id]
    );

    await client.query(
      `
        UPDATE email_verification_tokens
        SET used_at = NOW()
        WHERE id = $1
      `,
      [tokenRecord.id]
    );

    const userResult = await client.query(
      `
        SELECT
          u.id,
          u.nombre,
          u.apellido,
          u.email,
          u.email_verificado,
          u.email_verificado_at,
          r.nombre AS role_name
        FROM usuarios u
        INNER JOIN roles r ON r.id = u.rol_id
        WHERE u.id = $1
        LIMIT 1
      `,
      [tokenRecord.usuario_id]
    );

    await client.query('COMMIT');

    return userResult.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  registerUser,
  loginUser,
  getAuthenticatedUser,
  resendVerificationEmail,
  verifyEmailToken,
  findUserById
};
