function accountVerificationTemplate({ userName, verificationUrl }) {
  return `
    <div style="font-family: Arial, sans-serif; color: #1b1a17; line-height: 1.6;">
      <h1 style="margin-bottom: 8px;">Bienvenido a Orbit Market</h1>
      <p>Hola ${userName}, gracias por registrarte en nuestro ecommerce de practica.</p>
      <p>Para activar tu cuenta y poder comprar, valida tu correo haciendo clic en el siguiente boton:</p>
      <p style="margin: 24px 0;">
        <a
          href="${verificationUrl}"
          style="background: #d95d39; color: #ffffff; padding: 12px 18px; text-decoration: none; border-radius: 8px; display: inline-block;"
        >
          Validar cuenta
        </a>
      </p>
      <p>Si no solicitaste esta cuenta, puedes ignorar este mensaje.</p>
      <p style="color: #6d6256; font-size: 14px;">Orbit Market | Ecommerce Bootcamp</p>
    </div>
  `;
}

module.exports = accountVerificationTemplate;
