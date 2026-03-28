function isEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const registerValidations = [
  (req) => {
    const value = req.body.nombre;
    if (!value || typeof value !== 'string' || value.trim().length < 2) {
      return { field: 'nombre', message: 'El nombre es obligatorio y debe tener al menos 2 caracteres.' };
    }
    return null;
  },
  (req) => {
    const value = req.body.apellido;
    if (!value || typeof value !== 'string' || value.trim().length < 2) {
      return { field: 'apellido', message: 'El apellido es obligatorio y debe tener al menos 2 caracteres.' };
    }
    return null;
  },
  (req) => {
    const value = req.body.email;
    if (!value || typeof value !== 'string' || !isEmail(value.trim())) {
      return { field: 'email', message: 'Debes enviar un correo valido.' };
    }
    req.body.email = value.trim().toLowerCase();
    return null;
  },
  (req) => {
    const value = req.body.password;
    if (!value || typeof value !== 'string' || value.length < 8) {
      return { field: 'password', message: 'La contrasena es obligatoria y debe tener al menos 8 caracteres.' };
    }
    return null;
  }
];

const loginValidations = [
  (req) => {
    const value = req.body.email;
    if (!value || typeof value !== 'string' || !isEmail(value.trim())) {
      return { field: 'email', message: 'Debes enviar un correo valido.' };
    }
    req.body.email = value.trim().toLowerCase();
    return null;
  },
  (req) => {
    const value = req.body.password;
    if (!value || typeof value !== 'string' || value.length < 8) {
      return { field: 'password', message: 'La contrasena es obligatoria y debe tener al menos 8 caracteres.' };
    }
    return null;
  }
];

const verifyEmailValidations = [
  (req) => {
    const token = req.query.token || req.body.token;
    if (!token || typeof token !== 'string' || token.trim().length < 20) {
      return { field: 'token', message: 'Debes enviar un token de verificacion valido.' };
    }
    return null;
  }
];

module.exports = {
  registerValidations,
  loginValidations,
  verifyEmailValidations
};
