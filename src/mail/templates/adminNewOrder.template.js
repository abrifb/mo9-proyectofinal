function adminNewOrderTemplate({ customer, order }) {
  return `
    <div style="font-family: Arial, sans-serif; color: #1b1a17; line-height: 1.6;">
      <h1>Nueva compra registrada</h1>
      <p>Se ha generado una nueva orden en Orbit Market.</p>
      <ul>
        <li><strong>Orden:</strong> ${order.numero_orden}</li>
        <li><strong>Cliente:</strong> ${customer.nombre} ${customer.apellido}</li>
        <li><strong>Email:</strong> ${customer.email}</li>
        <li><strong>Total:</strong> $${order.total}</li>
        <li><strong>Items:</strong> ${order.items.length}</li>
      </ul>
      <p>Este correo ayuda a que el administrador vea actividad de compra aunque aun no exista un panel completo.</p>
    </div>
  `;
}

module.exports = adminNewOrderTemplate;
