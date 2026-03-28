function orderConfirmationTemplate({ customerName, order }) {
  const itemsHtml = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 8px 0;">${item.nombre_producto}</td>
          <td style="padding: 8px 0; text-align: center;">${item.cantidad}</td>
          <td style="padding: 8px 0; text-align: right;">$${item.subtotal}</td>
        </tr>
      `
    )
    .join('');

  return `
    <div style="font-family: Arial, sans-serif; color: #1b1a17; line-height: 1.6;">
      <h1 style="margin-bottom: 8px;">Compra confirmada</h1>
      <p>Hola ${customerName}, tu orden <strong>${order.numero_orden}</strong> fue registrada correctamente.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
        <thead>
          <tr>
            <th style="text-align: left; border-bottom: 1px solid #ddd; padding-bottom: 8px;">Producto</th>
            <th style="text-align: center; border-bottom: 1px solid #ddd; padding-bottom: 8px;">Cantidad</th>
            <th style="text-align: right; border-bottom: 1px solid #ddd; padding-bottom: 8px;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
      <p><strong>Total pagado:</strong> $${order.total}</p>
      <p>Gracias por probar el flujo de compra del proyecto.</p>
    </div>
  `;
}

module.exports = orderConfirmationTemplate;
