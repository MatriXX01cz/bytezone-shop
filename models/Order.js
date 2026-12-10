const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
  customer: {
    firstName: { type: String, required: true }, lastName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true }, phone: { type: String, required: true },
    street: { type: String, required: true }, city: { type: String, required: true }, zip: { type: String, required: true }
  },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, name: String, price: Number, quantity: Number }],
  total: { type: Number, required: true, min: 0 }, status: { type: String, default: 'Nová' }
}, { timestamps: true });
module.exports = mongoose.model('Order', orderSchema);
