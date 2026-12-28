const bcrypt = require('bcryptjs');
const { Product, User } = require('./models');

// Runs once: fills an empty database
module.exports = async function seed() {
  if (!(await User.exists({ role: 'admin' }))) {
    await User.create({ id: 1, username: 'admin', role: 'admin',
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10) });
  }
  if (await Product.exists({})) return;
  await Product.insertMany(require('./products.json'));
};