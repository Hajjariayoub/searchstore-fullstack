const bcrypt = require('bcryptjs');
const { Product, User } = require('./models');

// Runs once: fills an empty database
module.exports = async function seed() {
  if (!(await User.exists({ role: 'admin' }))) {
    await User.create({ id: 1, username: 'admin', role: 'admin',
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10) });
  }
  if (await Product.exists({})) return;
  try {
    const r = await fetch('https://fakestoreapi.com/products', { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(r.status);
    await Product.insertMany(await r.json());
  } catch {
    console.warn('fakestoreapi unreachable, using sample products');
    await Product.insertMany([
      { id: 1, title: 'Backpack', price: 49.9, category: "men's clothing", description: 'Everyday backpack' },
      { id: 2, title: 'Silver ring', price: 19.5, category: 'jewelery', description: 'Simple silver ring' },
      { id: 3, title: 'SSD 1TB', price: 89, category: 'electronics', description: 'Fast storage' },
    ]);
  }
};
