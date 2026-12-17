require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const Product = require('./models/Product');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint neexistuje.' }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.status === 400 ? 'Neplatný požadavek.' : 'Chyba serveru.' }));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bytezone')
  .then(async () => {
    console.log('MongoDB připojeno.');
    if (await Product.countDocuments() === 0) {
      await Product.insertMany(require('./scripts/seed'));
      console.log('Databáze byla prázdná – vloženy ukázkové produkty.');
    }
    app.listen(PORT, () => console.log(`ByteZone běží na http://localhost:${PORT}`))
      .on('error', err => {
        console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} už používá jiný program (běží server z minula?). Ukonči ho nebo změň PORT v .env.` : err.message);
        process.exit(1);
      });
  })
  .catch(err => {
    console.error('Nepodařilo se připojit k MongoDB:', err.message);
    process.exit(1);
  });