const express = require('express');
const { Product } = require('../models');
const router = express.Router();

// List all products
router.get('/', async (req, res) => {
  const products = await Product.findAll();
  res.json({ products });
});

// Product details
router.get('/:id', async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ product });
});

module.exports = router;
