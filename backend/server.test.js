process.env.JWT_SECRET = 'test-secret';
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('./server');
const { Product } = require('./models');

// The database is mocked: these tests run without MongoDB
test('GET categories', async () => {
  jest.spyOn(Product, 'distinct').mockResolvedValue(['electronics']);
  const res = await request(app).get('/api/products/categories');
  expect(res.status).toBe(200);
  expect(res.body).toEqual(['electronics']);
});

test('unknown product gives 404', async () => {
  jest.spyOn(Product, 'findOne').mockResolvedValue(null);
  expect((await request(app).get('/api/products/999')).status).toBe(404);
});

test('delete without token gives 401', async () => {
  expect((await request(app).delete('/api/products/1')).status).toBe(401);
});

test('delete as normal user gives 403', async () => {
  const token = jwt.sign({ id: 2, role: 'user' }, 'test-secret');
  const res = await request(app).delete('/api/products/1').set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(403);
});

test('register refuses a short password', async () => {
  const res = await request(app).post('/api/users').send({ username: 'a', password: '1' });
  expect(res.status).toBe(400);
});
