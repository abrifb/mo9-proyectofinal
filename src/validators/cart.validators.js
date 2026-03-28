function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

const addCartItemValidations = [
  (req) => {
    const productoId = Number(req.body.producto_id);

    if (!isPositiveInteger(productoId)) {
      return { field: 'producto_id', message: 'producto_id debe ser un entero positivo.' };
    }

    req.body.producto_id = productoId;
    return null;
  },
  (req) => {
    const cantidad = Number(req.body.cantidad);

    if (!isPositiveInteger(cantidad)) {
      return { field: 'cantidad', message: 'cantidad debe ser un entero positivo.' };
    }

    req.body.cantidad = cantidad;
    return null;
  }
];

const updateCartItemValidations = [
  (req) => {
    const cantidad = Number(req.body.cantidad);

    if (!isPositiveInteger(cantidad)) {
      return { field: 'cantidad', message: 'cantidad debe ser un entero positivo.' };
    }

    req.body.cantidad = cantidad;
    return null;
  }
];

const itemIdParamValidations = [
  (req) => {
    const itemId = Number(req.params.itemId);

    if (!isPositiveInteger(itemId)) {
      return { field: 'itemId', message: 'itemId debe ser un entero positivo.' };
    }

    req.params.itemId = String(itemId);
    return null;
  }
];

module.exports = {
  addCartItemValidations,
  updateCartItemValidations,
  itemIdParamValidations
};
