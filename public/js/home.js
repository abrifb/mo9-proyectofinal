document.addEventListener('DOMContentLoaded', async () => {
  const featuredGrid = document.getElementById('featuredProducts');
  const latestGrid = document.getElementById('latestProducts');
  const categoriesGrid = document.getElementById('categoriesGrid');
  const testimonialsGrid = document.getElementById('testimonialsGrid');
  const brandsGrid = document.getElementById('brandsGrid');

  try {
    const response = await window.api.get('/home');
    const { featuredProducts, latestProducts, categories, testimonials, brands } = response.data;

    featuredGrid.innerHTML = featuredProducts.map((product) => window.ui.renderProductCard(product)).join('');
    latestGrid.innerHTML = latestProducts.map((product) => window.ui.renderProductCard(product)).join('');

    categoriesGrid.innerHTML = categories
      .map(
        (category) => `
          <div class="col-sm-6 col-xl-4">
            <article class="category-card">
              <span class="eyebrow mb-2">Categoria</span>
              <h3 class="h4">${category.nombre}</h3>
              <p class="text-body-secondary">Productos disponibles: ${category.total_productos}</p>
              <a href="/catalogo?categoryId=${category.id}" class="btn btn-outline-dark">Explorar</a>
            </article>
          </div>
        `
      )
      .join('');

    testimonialsGrid.innerHTML = testimonials
      .map(
        (item) => `
          <div class="col-lg-6">
            <article class="testimonial-card">
              <div class="testimonial-stars mb-3">${'★'.repeat(item.calificacion)}</div>
              <h3 class="h5">${item.titulo || 'Experiencia positiva'}</h3>
              <p class="text-body-secondary">${item.contenido}</p>
              <strong>${item.autor}</strong>
            </article>
          </div>
        `
      )
      .join('');

    brandsGrid.innerHTML = brands
      .map(
        (brand) => `
          <div class="col-6 col-lg-4 col-xl-2">
            <article class="brand-card text-center">
              <div class="brand-logo mb-3">
                <img src="${brand.logo_url}" alt="${brand.nombre}" class="img-fluid" />
              </div>
              <h3 class="h6 mb-0">${brand.nombre}</h3>
            </article>
          </div>
        `
      )
      .join('');
  } catch (error) {
    featuredGrid.innerHTML = '<p class="text-body-secondary">No se pudieron cargar los destacados.</p>';
    latestGrid.innerHTML = '<p class="text-body-secondary">No se pudieron cargar las novedades.</p>';
  }
});
