const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Product, Cart, User } = require('./models');
const seed = require('./seed');

const SECRET = process.env.JWT_SECRET || require('crypto').randomBytes(32).toString('hex');
const api = express.Router();
const fail = (res, code, message) => res.status(code).json({ message });
const hide = '-_id -__v';
const nextId = async (M) => ((await M.findOne().sort('-id'))?.id || 0) + 1;
const pick = (body = {}, keys) => Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const list = (M, filter, q) => M.find(filter, hide)
  .sort({ id: q.sort === 'desc' ? -1 : 1 }).limit(Math.max(Number(q.limit) || 0, 0));

function auth(req, res, next) {
  try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET); next(); }
  catch { fail(res, 401, 'Login required'); }
}
const admin = [auth, (req, res, next) => (req.user.role === 'admin' ? next() : fail(res, 403, 'Admin only'))];
const found = (res, doc) => (doc ? res.json(doc) : fail(res, 404, 'Not found'));

// Products
const FIELDS = ['title', 'price', 'description', 'category', 'image'];
api.get('/products', async (req, res) => res.json(await list(Product, {}, req.query)));
api.get('/products/categories', async (req, res) => res.json(await Product.distinct('category')));
api.get('/products/category/:c', async (req, res) => res.json(await list(Product, { category: req.params.c }, req.query)));
api.get('/products/:id', async (req, res) => found(res, await Product.findOne({ id: Number(req.params.id) }, hide)));
api.post('/products', admin, async (req, res) =>
  res.status(201).json(await Product.create({ ...pick(req.body, FIELDS), id: await nextId(Product) })));
const update = async (req, res) => found(res, await Product.findOneAndUpdate(
  { id: Number(req.params.id) }, pick(req.body, FIELDS), { new: true, runValidators: true, projection: hide }));
api.put('/products/:id', admin, update);
api.patch('/products/:id', admin, update);
api.delete('/products/:id', admin, async (req, res) => found(res, await Product.findOneAndDelete({ id: Number(req.params.id) })));

// Auth + users
api.post('/auth/login', async (req, res) => {
  const user = await User.findOne({ username: String(req.body?.username) });
  if (!user || !(await bcrypt.compare(String(req.body?.password), user.password))) return fail(res, 401, 'Wrong username or password');
  res.json({ token: jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '1d' }), role: user.role });
});
api.post('/users', async (req, res) => {
  const { username, password, email } = req.body || {};
  if (!username || String(password || '').length < 6) return fail(res, 400, 'Username and password (6+ characters) required');
  const u = await User.create({ id: await nextId(User), username, email, password: await bcrypt.hash(String(password), 10) });
  res.status(201).json({ id: u.id, username: u.username });
});
api.get('/users', admin, async (req, res) => res.json(await list(User, {}, req.query).select('-password')));

// Carts: each user sees only their own, admin sees all
const own = (req) => (req.user.role === 'admin' ? {} : { userId: req.user.id });
const one = (req) => ({ ...own(req), id: Number(req.params.id) });
api.get('/carts', auth, async (req, res) => res.json(await list(Cart, own(req), req.query)));
api.get('/carts/:id', auth, async (req, res) => found(res, await Cart.findOne(one(req), hide)));
api.post('/carts', auth, async (req, res) =>
  res.status(201).json(await Cart.create({ id: await nextId(Cart), userId: req.user.id, products: req.body?.products })));
api.delete('/carts/:id', auth, async (req, res) => found(res, await Cart.findOneAndDelete(one(req))));

const app = express();
app.use(express.json({ limit: '1mb' })); // pictures are sent inside the JSON
app.use('/api', api);
app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError'].includes(err.name) || err.code === 11000 || err.status === 400;
  if (!bad) console.error(err);
  fail(res, bad ? 400 : 500, bad ? err.message : 'Server error');
});

if (require.main === module) mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/store')
  .then(seed)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('API ready on /api')))
  .catch((e) => { console.error(e); process.exit(1); });
module.exports = app;
