function renderPage(view, extra = {}) {
  return function render(req, res) {
    res.render(view, {
      pageTitle: extra.pageTitle,
      pageClass: extra.pageClass,
      bodyScript: extra.bodyScript,
      currentPath: req.path,
      developerName: 'Fabo',
      ...extra
    });
  };
}

module.exports = {
  home: renderPage('pages/home', {
    pageTitle: 'Inicio',
    pageClass: 'page-home',
    bodyScript: 'home.js'
  }),
  catalog: renderPage('pages/catalog', {
    pageTitle: 'Catalogo',
    pageClass: 'page-catalog',
    bodyScript: 'catalog.js'
  }),
  productDetail: renderPage('pages/product-detail', {
    pageTitle: 'Detalle de producto',
    pageClass: 'page-product-detail',
    bodyScript: 'product-detail.js'
  }),
  login: renderPage('pages/login', {
    pageTitle: 'Iniciar sesion',
    pageClass: 'page-auth',
    bodyScript: 'auth-pages.js'
  }),
  register: renderPage('pages/register', {
    pageTitle: 'Crear cuenta',
    pageClass: 'page-auth',
    bodyScript: 'auth-pages.js'
  }),
  cart: renderPage('pages/cart', {
    pageTitle: 'Carrito',
    pageClass: 'page-cart',
    bodyScript: 'cart.js'
  }),
  checkout: renderPage('pages/checkout', {
    pageTitle: 'Checkout',
    pageClass: 'page-checkout',
    bodyScript: 'checkout.js'
  }),
  confirmation: renderPage('pages/confirmation', {
    pageTitle: 'Compra confirmada',
    pageClass: 'page-confirmation',
    bodyScript: 'confirmation.js'
  })
};
