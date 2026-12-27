const { Schema, model } = require('mongoose');
const id = { type: Number, unique: true };
const req = (type) => ({ type, required: true });
exports.Product = model('Product', new Schema({
  id, title: req(String), price: { ...req(Number), min: 0 }, description: String,
  category: req(String), image: String,
  rating: { rate: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
}));
exports.Cart = model('Cart', new Schema({
  id, userId: Number, date: { type: Date, default: Date.now },
  products: [{ _id: false, productId: req(Number), quantity: { ...req(Number), min: 1 } }],
}));
exports.User = model('User', new Schema({
  id, username: { ...req(String), unique: true }, email: String,
  password: req(String), role: { type: String, default: 'user' },
}));
