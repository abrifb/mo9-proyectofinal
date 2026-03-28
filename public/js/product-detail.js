document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('productDetailContainer');
  const slug = window.location.pathname.split('/').pop();

  try {
    const response = await window.api.get(`/products/slug/${slug}`);
    const product = response.data;
    const mainImage = product.imagenes[0]?.url || 'https://placehold.co/800x800?text=Producto';

    container.innerHTML = `
      <div class="col-lg-6">
        <img class="product-detail-image rounded-5 shadow-soft" src="${mainImage}" alt="${product.nombre}" />
        <div class="row g-3 mt-1">
          ${product.imagenes
            .map(
              (image) => `
                <div class="col-4">
                  <img class="img-fluid rounded-4 border" src="${image.url}" alt="${image.texto_alternativo || product.nombre}" />
                </div>
              `
            )
            .join('')}
        </div>
      </div>
      <div class="col-lg-6">
        <span class="eyebrow">${product.marca.nombre}</span>
        <h1 class="display-6 mb-3">${product.nombre}</h1>
        <p class="text-body-secondary">${product.descripcion_larga || product.descripcion_corta}</p>
        <div class="d-flex flex-wrap gap-3 align-items-center mb-4">
          <span class="product-card-price">${window.ui.formatCurrency(product.precio)}</span>
          <span class="badge text-bg-light">Stock: ${product.stock}</span>
          ${
            product.destacado
              ? '<span class="badge text-bg-dark">Producto destacado</span>'
              : ''
          }
        </div>
        <div class="d-grid gap-2 d-sm-flex">
          <button class="btn btn-accent btn-lg" type="button" data-add-to-cart="${product.id}">Agregar al carrito</button>
          <a href="/catalogo" class="btn btn-outline-dark btn-lg">Volver al catalogo</a>
        </div>
      </div>
    `;
  } catch (error) {
    container.innerHTML = '<div class="col-12"><p class="text-body-secondary">No se pudo cargar el producto.</p></div>';
  }
});
