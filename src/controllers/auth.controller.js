const env = require('../config/env');
const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken } = require('../utils/jwt');

function buildVerificationPreview(token) {
  // En un proyecto real este token se enviaria por correo.
  // Para bootcamp lo devolvemos en desarrollo para poder probar el flujo.
  if (env.nodeEnv === 'production') {
    return undefined;
  }

  return {
    token,
    verification_url: `${env.appBaseUrl}/api/v1/auth/verify-email?token=${token}`
  };
}

const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);

  res.status(201).json({
    ok: true,
    message: 'Usuario registrado correctamente. Debes validar tu correo antes de comprar.',
    data: {
      user: {
        id: result.user.id,
        nombre: result.user.nombre,
        apellido: result.user.apellido,
        email: result.user.email,
        email_verificado: result.user.email_verificado,
        rol: result.user.role_name
      },
      verification: buildVerificationPreview(result.verificationToken),
      mail: result.mail
    }
  });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);

  res.status(200).json({
    ok: true,
    message: 'Inicio de sesion correcto.',
    data: result
  });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    ok: true,
    data: {
      id: req.user.id,
      nombre: req.user.nombre,
      apellido: req.user.apellido,
      email: req.user.email,
      email_verificado: req.user.email_verificado,
      rol: req.user.role_name
    }
  });
});

const resendVerificationEmail = asyncHandler(async (req, res) => {
  const result = await authService.resendVerificationEmail(req.user.id);

  res.status(200).json({
    ok: true,
    message: 'Se genero un nuevo token de verificacion.',
    data: {
      verification: buildVerificationPreview(result.verificationToken),
      mail: result.mail
    }
  });
});

const verifyEmail = asyncHandler(async (req, res) => {
  const token = req.query.token || req.body.token;
  const user = await authService.verifyEmailToken(token);
  const accessToken = signAccessToken(user);

  res.status(200).json({
    ok: true,
    message: 'Correo verificado correctamente.',
    data: {
      user: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        email_verificado: user.email_verificado,
        rol: user.role_name
      },
      token: accessToken
    }
  });
});

module.exports = {
  register,
  login,
  me,
  resendVerificationEmail,
  verifyEmail
};
