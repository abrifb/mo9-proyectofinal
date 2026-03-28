document.addEventListener('DOMContentLoaded', async () => {
  const filtersForm = document.getElementById('catalogFilters');
  const categorySelect = document.getElementById('categorySelect');
  const brandSelect = document.getElementById('brandSelect');
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogMeta = document.getElementById('catalogMeta');
  const loadMoreButton = document.getElementById('loadMoreButton');

  let currentPage = 1;
  let totalPages = 1;

  function getFormParams() {
    const params = new URLSearchParams(window.location.search);
    const formData = new FormData(filtersForm);

    formData.forEach((value, key) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    params.set('page', String(currentPage));
    params.set('limit', '9');

    return params;
  }

  function syncFormFromQuery() {
    const params = new URLSearchParams(window.location.search);
    document.getElementById('searchInput').value = params.get('search') || '';
    categorySelect.value = params.get('categoryId') || '';
    brandSelect.value = params.get('brandId') || '';
    document.getElementById('sortSelect').value = params.get('sort') || 'newest';
  }

  async function loadOptions() {
    const [categoriesResponse, brandsResponse] = await Promise.all([
      window.api.get('/categories'),
      window.api.get('/brands')
    ]);

    categorySelect.innerHTML = '<option value="">Todas</option>' +
      categoriesResponse.data
        .map((category) => `<option value="${category.id}">${category.nombre}</option>`)
        .join('');

    brandSelect.innerHTML = '<option value="">Todas</option>' +
      brandsResponse.data
        .map((brand) => `<option value="${brand.id}">${brand.nombre}</option>`)
        .join('');
  }

  async function loadProducts(append = false) {
    catalogMeta.textContent = 'Cargando productos...';
    const params = getFormParams();
    const response = await window.api.get(`/products?${params.toString()}`);
    const { items, pagination } = response.data;

    totalPages = pagination.totalPages;
    catalogMeta.textContent = `${pagination.totalItems} productos encontrados`;

    const html = items.map((item) => window.ui.renderProductCard(item)).join('');
    catalogGrid.innerHTML = append ? catalogGrid.innerHTML + html : html;
    loadMoreButton.classList.toggle('d-none', currentPage >= totalPages);
  }

  filtersForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    currentPage = 1;
    const params = getFormParams();
    params.delete('page');
    window.history.replaceState({}, '', `/catalogo?${params.toString()}`);
    await loadProducts(false);
  });

  loadMoreButton.addEventListener('click', async () => {
    currentPage += 1;
    await loadProducts(true);
  });

  try {
    await loadOptions();
    syncFormFromQuery();
    await loadProducts(false);
  } catch (error) {
    catalogGrid.innerHTML = '<div class="col-12"><p class="text-body-secondary">No se pudo cargar el catalogo.</p></div>';
  }
});
