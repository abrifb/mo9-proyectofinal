document.addEventListener('DOMContentLoaded', async () => {
  const itemsTarget = document.getElementById('checkoutItems');
  const totalTarget = document.getElementById('checkoutTotal');
  const form = document.getElementById('checkoutForm');
  const alertTarget = document.getElementById('checkoutAlert');
  const emailStatusField = document.getElementById('checkoutEmailStatus');

  if (!window.authStore.isAuthenticated()) {
    window.location.href = '/login';
    return;
  }

  const user = window.authStore.getUser();
  emailStatusField.value = user?.email_verificado ? 'Correo verificado' : 'Correo pendiente de verificacion';

  async function loadCart() {
    const response = await window.api.get('/cart');
    const cart = response.data;

    totalTarget.textContent = window.ui.formatCurrency(cart.total);

    if (cart.items.length === 0) {
      itemsTarget.innerHTML = `
        <div class="empty-state">
          <h2 class="h5">No hay items en el carrito</h2>
          <a href="/catalogo" class="btn btn-accent mt-3">Ir al catalogo</a>
        </div>
      `;
      return;
    }

    itemsTarget.innerHTML = cart.items
      .map(
        (item) => `
          <article class="checkout-item-card">
            <div class="d-flex justify-content-between align-items-start gap-3">
              <div>
                <h3 class="h6 mb-1">${item.nombre}</h3>
                <p class="text-body-secondary mb-0">Cantidad: ${item.cantidad}</p>
              </div>
              <strong>${window.ui.formatCurrency(item.subtotal)}</strong>
            </div>
          </article>
        `
      )
      .join('');
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    window.ui.clearAlert(alertTarget);

    try {
      const response = await window.api.post('/checkout', {
        notes: document.getElementById('checkoutNotes').value
      });

      window.sessionStorage.setItem('lastOrder', JSON.stringify(response.data.order));
      await window.ui.refreshCartCount();
      window.location.href = '/confirmacion';
    } catch (error) {
      const details = error.payload?.errors?.map((item) => item.message).join(' ') || error.message;
      window.ui.renderAlert(alertTarget, details);
    }
  });

  try {
    await loadCart();
  } catch (error) {
    window.ui.renderAlert(alertTarget, error.message);
  }
});
