const express = require('express');

const brandController = require('../controllers/brand.controller');

const router = express.Router();

router.get('/', brandController.listBrands);

module.exports = router;
