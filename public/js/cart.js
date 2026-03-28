document.addEventListener('DOMContentLoaded', async () => {
  const cartItems = document.getElementById('cartItems');
  const cartTotalItems = document.getElementById('cartTotalItems');
  const cartTotalAmount = document.getElementById('cartTotalAmount');
  const clearCartButton = document.getElementById('clearCartButton');
  const alertTarget = document.getElementById('cartAlert');

  if (!window.authStore.isAuthenticated()) {
    window.location.href = '/login';
    return;
  }

  async function loadCart() {
    try {
      const response = await window.api.get('/cart');
      const cart = response.data;

      cartTotalItems.textContent = cart.total_items;
      cartTotalAmount.textContent = window.ui.formatCurrency(cart.total);

      if (cart.items.length === 0) {
        cartItems.innerHTML = `
          <div class="empty-state">
            <h2 class="h4">Tu carrito esta vacio</h2>
            <p class="text-body-secondary mb-3">Agrega productos desde el catalogo para probar el flujo completo.</p>
            <a href="/catalogo" class="btn btn-accent">Ir al catalogo</a>
          </div>
        `;
        return;
      }

      cartItems.innerHTML = cart.items
        .map(
          (item) => `
            <article class="cart-item-card">
              <div class="row g-3 align-items-center">
                <div class="col-md-3">
                  <img class="img-fluid rounded-4" src="${item.imagen_principal || 'https://placehold.co/400x400?text=Producto'}" alt="${item.nombre}" />
                </div>
                <div class="col-md-5">
                  <h3 class="h5 mb-1">${item.nombre}</h3>
                  <p class="text-body-secondary mb-0">${window.ui.formatCurrency(item.precio_unitario)} c/u</p>
                </div>
                <div class="col-md-2">
                  <label class="form-label small">Cantidad</label>
                  <input class="form-control" type="number" min="1" value="${item.cantidad}" data-quantity-input="${item.id}" />
                </div>
                <div class="col-md-2 text-md-end">
                  <strong class="d-block mb-2">${window.ui.formatCurrency(item.subtotal)}</strong>
                  <button class="btn btn-sm btn-outline-dark" type="button" data-remove-item="${item.id}">Eliminar</button>
                </div>
              </div>
            </article>
          `
        )
        .join('');
    } catch (error) {
      window.ui.renderAlert(alertTarget, error.message);
    }
  }

  cartItems.addEventListener('change', async (event) => {
    const input = event.target.closest('[data-quantity-input]');

    if (!input) {
      return;
    }

    try {
      await window.api.patch(`/cart/items/${input.dataset.quantityInput}`, {
        cantidad: Number(input.value)
      });
      await loadCart();
      await window.ui.refreshCartCount();
    } catch (error) {
      window.ui.renderAlert(alertTarget, error.message);
    }
  });

  cartItems.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-remove-item]');

    if (!button) {
      return;
    }

    try {
      await window.api.delete(`/cart/items/${button.dataset.removeItem}`);
      await loadCart();
      await window.ui.refreshCartCount();
    } catch (error) {
      window.ui.renderAlert(alertTarget, error.message);
    }
  });

  clearCartButton.addEventListener('click', async () => {
    try {
      await window.api.delete('/cart');
      await loadCart();
      await window.ui.refreshCartCount();
    } catch (error) {
      window.ui.renderAlert(alertTarget, error.message);
    }
  });

  await loadCart();
});
