function formatCurrency(value) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(value || 0);
}

function renderAlert(target, message, type = 'danger') {
  if (!target) {
    return;
  }

  target.innerHTML = `
    <div class="alert alert-${type}" role="alert">
      ${message}
    </div>
  `;
}

function clearAlert(target) {
  if (target) {
    target.innerHTML = '';
  }
}

function renderProductCard(product, withCartButton = true) {
  return `
    <div class="col-sm-6 col-xl-4">
      <article class="product-card">
        <a class="product-card-media-link" href="/productos/${product.slug}">
          <img
            src="${product.imagen_principal || 'https://placehold.co/800x800?text=Producto'}"
            alt="${product.nombre}"
          />
        </a>
        <div class="product-card-body d-flex flex-column h-100">
          <div class="d-flex justify-content-between align-items-start gap-3 mb-2">
            <span class="badge text-bg-light">${product.marca || 'Catalogo'}</span>
            ${product.destacado ? '<span class="badge text-bg-dark">Destacado</span>' : ''}
          </div>
          <h3 class="h5 mb-2">
            <a class="product-card-title-link" href="/productos/${product.slug}">${product.nombre}</a>
          </h3>
          <p class="text-body-secondary small">${product.descripcion_corta || 'Producto listo para demo.'}</p>
          <div class="d-flex justify-content-between align-items-center mt-3">
            <span class="product-card-price">${formatCurrency(product.precio)}</span>
          </div>
          <div class="product-card-actions-shell">
            <p class="small text-body-secondary mb-2">Acciones</p>
            <div class="product-card-actions">
              <a class="btn btn-outline-dark" href="/productos/${product.slug}">Ver detalle</a>
            ${
              withCartButton
                ? `<button class="btn btn-accent" type="button" data-add-to-cart="${product.id}">Agregar al carrito</button>`
                : ''
            }
            </div>
          </div>
        </div>
      </article>
    </div>
  `;
}

async function refreshCartCount() {
  const badges = document.querySelectorAll('[data-cart-count]');

  if (badges.length === 0) {
    return;
  }

  if (!window.authStore.isAuthenticated()) {
    badges.forEach((badge) => {
      badge.textContent = '0';
    });
    updateCartOffcanvas(null);
    return;
  }

  try {
    const response = await window.api.get('/cart');
    badges.forEach((badge) => {
      badge.textContent = response.data.total_items || 0;
    });
    updateCartOffcanvas(response.data);
  } catch (error) {
    badges.forEach((badge) => {
      badge.textContent = '0';
    });
    updateCartOffcanvas(null, error.message);
  }
}

function updateCartOffcanvas(cart, errorMessage = '') {
  const content = document.querySelector('[data-cart-offcanvas-content]');
  const total = document.querySelector('[data-cart-offcanvas-total]');
  const alertTarget = document.querySelector('[data-cart-offcanvas-alert]');

  if (!content || !total) {
    return;
  }

  clearAlert(alertTarget);

  if (!window.authStore.isAuthenticated()) {
    content.innerHTML = `
      <div class="empty-state">
        <h3 class="h5">Inicia sesion para usar el carrito</h3>
        <p class="text-body-secondary mb-3">El carrito lateral muestra el estado actual de tu compra sin salir de la pagina.</p>
        <a href="/login" class="btn btn-accent">Ir a login</a>
      </div>
    `;
    total.textContent = formatCurrency(0);
    return;
  }

  if (errorMessage) {
    renderAlert(alertTarget, errorMessage);
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    content.innerHTML = `
      <div class="empty-state">
        <h3 class="h5">Tu carrito esta vacio</h3>
        <p class="text-body-secondary mb-0">Agrega productos desde el home o el catalogo para verlos aqui.</p>
      </div>
    `;
    total.textContent = formatCurrency(0);
    return;
  }

  content.innerHTML = cart.items
    .map(
      (item) => `
        <article class="offcanvas-cart-item">
          <div class="d-flex gap-3">
            <img src="${item.imagen_principal || 'https://placehold.co/400x400?text=Producto'}" alt="${item.nombre}" />
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between gap-2">
                <h3 class="h6 mb-1">${item.nombre}</h3>
                <button class="btn btn-sm btn-link text-danger p-0" type="button" data-remove-item="${item.id}">
                  Quitar
                </button>
              </div>
              <p class="text-body-secondary small mb-2">${formatCurrency(item.precio_unitario)} c/u</p>
              <div class="d-flex justify-content-between align-items-center gap-3">
                <input
                  class="form-control form-control-sm"
                  style="max-width: 88px;"
                  type="number"
                  min="1"
                  value="${item.cantidad}"
                  data-quantity-input="${item.id}"
                />
                <strong>${formatCurrency(item.subtotal)}</strong>
              </div>
            </div>
          </div>
        </article>
      `
    )
    .join('');

  total.textContent = formatCurrency(cart.total);
}

async function changeCartItemQuantity(itemId, quantity) {
  await window.api.patch(`/cart/items/${itemId}`, {
    cantidad: Number(quantity)
  });
  await refreshCartCount();
}

async function removeCartItem(itemId) {
  await window.api.delete(`/cart/items/${itemId}`);
  await refreshCartCount();
}

function openCartOffcanvas() {
  const offcanvasElement = document.getElementById('cartOffcanvas');

  if (!offcanvasElement || typeof window.bootstrap === 'undefined') {
    return;
  }

  const instance = window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasElement);
  instance.show();
}

function syncNavbarAuth() {
  const user = window.authStore.getUser();
  const authOnlyNodes = document.querySelectorAll('.auth-user-only');
  const anonOnlyNodes = document.querySelectorAll('.auth-anon-only');
  const emailNode = document.querySelector('[data-auth-email]');

  document.documentElement.classList.toggle('auth-logged-in', Boolean(user));
  document.documentElement.classList.toggle('auth-logged-out', !user);

  authOnlyNodes.forEach((node) => node.classList.toggle('d-none', !user));
  anonOnlyNodes.forEach((node) => node.classList.toggle('d-none', Boolean(user)));

  if (emailNode && user) {
    emailNode.textContent = user.email;
  }
}

document.addEventListener('click', async (event) => {
  const addButton = event.target.closest('[data-add-to-cart]');
  const logoutButton = event.target.closest('[data-action="logout"]');

  if (logoutButton) {
    window.authStore.logout();
    window.location.href = '/login';
    return;
  }

  if (!addButton) {
    return;
  }

  if (!window.authStore.isAuthenticated()) {
    window.location.href = '/login';
    return;
  }

  const productId = Number(addButton.dataset.addToCart);

  try {
    addButton.disabled = true;
    addButton.textContent = 'Agregando...';
    await window.api.post('/cart/items', {
      producto_id: productId,
      cantidad: 1
    });
    await refreshCartCount();
    addButton.textContent = 'Agregado';
    openCartOffcanvas();
  } catch (error) {
    addButton.textContent = 'Error';
  } finally {
    window.setTimeout(() => {
      addButton.disabled = false;
      addButton.textContent = 'Agregar';
    }, 1200);
  }
});

document.addEventListener('change', async (event) => {
  const quantityInput = event.target.closest('[data-quantity-input]');

  if (!quantityInput) {
    return;
  }

  try {
    await changeCartItemQuantity(quantityInput.dataset.quantityInput, quantityInput.value);
  } catch (error) {
    await refreshCartCount();
  }
});

document.addEventListener('click', async (event) => {
  const removeButton = event.target.closest('[data-remove-item]');

  if (!removeButton) {
    return;
  }

  try {
    await removeCartItem(removeButton.dataset.removeItem);
  } catch (error) {
    await refreshCartCount();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  syncNavbarAuth();
  refreshCartCount();
});

window.ui = {
  formatCurrency,
  renderAlert,
  clearAlert,
  renderProductCard,
  refreshCartCount
};
