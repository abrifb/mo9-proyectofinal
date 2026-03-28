const { Resend } = require('resend');

const env = require('../config/env');
const accountVerificationTemplate = require('../mail/templates/accountVerification.template');
const orderConfirmationTemplate = require('../mail/templates/orderConfirmation.template');
const adminNewOrderTemplate = require('../mail/templates/adminNewOrder.template');

let resendClient;

function getResendClient() {
  if (resendClient) {
    return resendClient;
  }

  // Desarrollo:
  // MAIL_MODE=console evita llamar servicios externos.
  // En ese modo solo mostramos en consola el correo generado.
  if (env.mailMode !== 'resend') {
    return null;
  }

  // Resend ofrece una API muy simple para correos transaccionales.
  // Esto suele ser mas didactico que configurar SMTP manualmente.
  resendClient = new Resend(env.resendApiKey);

  return resendClient;
}

function buildFrom() {
  return `"${env.mailFromName}" <${env.mailFromEmail}>`;
}

async function sendMail({ to, subject, html }) {
  if (env.mailMode === 'console') {
    const preview = {
      from: buildFrom(),
      to,
      subject,
      html
    };

    console.log('Correo de desarrollo generado en modo console:', preview);

    return {
      provider: 'console',
      preview
    };
  }

  const resend = getResendClient();
  const { data, error } = await resend.emails.send({
    from: buildFrom(),
    to: Array.isArray(to) ? to : [to],
    subject,
    html
  });

  if (error) {
    const resendError = new Error(error.message || 'No se pudo enviar el correo con Resend.');
    resendError.details = error;
    throw resendError;
  }

  return {
    provider: 'resend',
    emailId: data?.id
  };
}

async function sendAccountVerificationEmail({ user, verificationToken }) {
  const verificationUrl = `${env.appBaseUrl}/api/v1/auth/verify-email?token=${verificationToken}`;

  return sendMail({
    to: user.email,
    subject: 'Valida tu cuenta en Orbit Market',
    html: accountVerificationTemplate({
      userName: `${user.nombre} ${user.apellido}`,
      verificationUrl
    })
  });
}

async function sendOrderConfirmationEmail({ customer, order }) {
  return sendMail({
    to: customer.email,
    subject: `Confirmacion de compra ${order.numero_orden}`,
    html: orderConfirmationTemplate({
      customerName: `${customer.nombre} ${customer.apellido}`,
      order
    })
  });
}

async function sendAdminNewOrderEmail({ customer, order }) {
  return sendMail({
    to: env.mailAdminEmail,
    subject: `Nueva compra recibida: ${order.numero_orden}`,
    html: adminNewOrderTemplate({
      customer,
      order
    })
  });
}

module.exports = {
  sendAccountVerificationEmail,
  sendOrderConfirmationEmail,
  sendAdminNewOrderEmail
};
