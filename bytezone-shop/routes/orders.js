const router = require('express').Router();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');

function validateCustomer(c) {
  const errors = {};
  const name = (v) => typeof v === 'string' && v.trim().length >= 2 && v.trim().length <= 40;
  if (!name(c.firstName)) errors.firstName = 'Jméno musí mít 2–40 znaků.';
  if (!name(c.lastName)) errors.lastName = 'Příjmení musí mít 2–40 znaků.';
  if (typeof c.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) errors.email = 'Zadej platný e-mail.';
  if (typeof c.phone !== 'string' || !/^\+?[0-9 ]{9,16}$/.test(c.phone.trim())) errors.phone = 'Zadej platné telefonní číslo.';
  for (const field of ['street', 'city']) if (typeof c[field] !== 'string' || c[field].trim().length < 3 || c[field].trim().length > 100) errors[field] = 'Vyplň údaj (3–100 znaků).';
  if (typeof c.zip !== 'string' || !/^\d{3}\s?\d{2}$/.test(c.zip.trim())) errors.zip = 'PSČ musí mít formát 123 45.';
  return errors;
}
router.post('/', async (req, res) => {
  try {
    const { customer, items } = req.body;
    if (!customer || typeof customer !== 'object') return res.status(400).json({ message: 'Chybí dodací údaje.' });
    const errors = validateCustomer(customer);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Zkontroluj vyplněné údaje.', errors });
    if (!Array.isArray(items) || items.length < 1 || items.length > 30) return res.status(400).json({ message: 'Košík je prázdný nebo obsahuje příliš mnoho položek.' });

    const normalized = [];
    for (const item of items) {
      if (!mongoose.isValidObjectId(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)
        return res.status(400).json({ message: 'Neplatná položka nebo množství.' });
      const product = await Product.findById(item.productId);
      if (!product) return res.status(400).json({ message: 'Jeden z produktů již není dostupný.' });
      normalized.push({ product, quantity: item.quantity });
    }
    const orderItems = normalized.map(({ product, quantity }) => ({ product: product._id, name: product.name, price: product.price, quantity }));
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({ customer: Object.fromEntries(Object.entries(customer).map(([k,v]) => [k, String(v).trim()])), items: orderItems, total });
    await Promise.all(normalized.map(({ product, quantity }) => Product.updateOne({ _id: product._id }, { $inc: { orderCount: quantity } })));
    res.status(201).json({ message: 'Objednávka byla úspěšně uložena.', orderId: order._id, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Při ukládání objednávky nastala chyba.' });
  }
});
module.exports = router;
