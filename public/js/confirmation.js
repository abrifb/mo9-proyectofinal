document.addEventListener('DOMContentLoaded', () => {
  const target = document.getElementById('confirmationContent');
  const rawOrder = window.sessionStorage.getItem('lastOrder');

  if (!rawOrder) {
    target.innerHTML = `
      <div class="empty-state text-center">
        <p class="mb-0">No hay una orden reciente para mostrar.</p>
      </div>
    `;
    return;
  }

  const order = JSON.parse(rawOrder);

  target.innerHTML = `
    <div class="summary-card">
      <div class="d-flex justify-content-between flex-wrap gap-3 mb-3">
        <div>
          <span class="eyebrow">Numero de orden</span>
          <h2 class="h4 mb-0">${order.numero_orden}</h2>
        </div>
        <span class="badge text-bg-dark align-self-start">${order.estado}</span>
      </div>
      <div class="d-grid gap-3">
        ${order.items
          .map(
            (item) => `
              <div class="d-flex justify-content-between gap-3">
                <div>
                  <strong>${item.nombre_producto}</strong>
                  <div class="text-body-secondary small">Cantidad: ${item.cantidad}</div>
                </div>
                <strong>${window.ui.formatCurrency(item.subtotal)}</strong>
              </div>
            `
          )
          .join('')}
      </div>
      <hr />
      <div class="d-flex justify-content-between">
        <span>Total pagado</span>
        <strong>${window.ui.formatCurrency(order.total)}</strong>
      </div>
    </div>
  `;
});
