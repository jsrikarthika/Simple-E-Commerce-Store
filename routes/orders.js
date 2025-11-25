const express = require('express');
const { Order, OrderItem, Product } = require('../models');
const router = express.Router();

// helper middleware to ensure logged-in
function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

// Create order (checkout)
router.post('/checkout', requireAuth, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'No items' });

    // compute total and validate prices
    let total = 0;
    const validItems = [];
    for (const i of items) {
      const product = await Product.findByPk(i.productId);
      if (!product) return res.status(400).json({ error: `Product ${i.productId} not found` });
      const price = product.price;
      const quantity = parseInt(i.quantity, 10) || 1;
      total += price * quantity;
      validItems.push({ product, price, quantity });
    }

    const order = await Order.create({
      total,
      shippingAddress,
      UserId: req.session.user.id
    });

    for (const vi of validItems) {
      await OrderItem.create({
        OrderId: order.id,
        ProductId: vi.product.id,
        quantity: vi.quantity,
        price: vi.price
      });
    }

    res.json({ success: true, orderId: order.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get orders for logged-in user
router.get('/', requireAuth, async (req, res) => {
  const orders = await Order.findAll({
    where: { UserId: req.session.user.id },
    include: [{ model: OrderItem, as: 'items' }]
  });
  res.json({ orders });
});

module.exports = router;
