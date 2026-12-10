const router = require('express').Router();
const Product = require('../models/Product');
router.get('/', async (req, res) => {
  try {
    const sort = req.query.sort === 'price' ? { price: 1 } : { createdAt: -1 };
    res.json(await Product.find().sort(sort));
  } catch { res.status(500).json({ message: 'Nepodařilo se načíst produkty.' }); }
});
router.get('/popular', async (req, res) => {
  try { res.json(await Product.find().sort({ orderCount: -1, createdAt: -1 }).limit(4)); }
  catch { res.status(500).json({ message: 'Nepodařilo se načíst oblíbené produkty.' }); }
});
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produkt nebyl nalezen.' });
    res.json(product);
  } catch { res.status(400).json({ message: 'Neplatné ID produktu.' }); }
});
module.exports = router;
