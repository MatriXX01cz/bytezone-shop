require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bytezone')
  .then(() => {
    console.log('MongoDB připojeno.');
    app.listen(PORT, () => console.log(`ByteZone běží na http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('Nepodařilo se připojit k MongoDB:', err.message);
    process.exit(1);
  });
