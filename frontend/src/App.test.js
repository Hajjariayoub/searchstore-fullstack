import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

const products = [
  { id: 1, title: 'Backpack', price: 10, category: 'bags', description: '' },
  { id: 2, title: 'Ring', price: 20, category: 'jewelery', description: '' },
];
beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => products });
});

test('shows products and filters them by search', async () => {
  render(<App />);
  expect(await screen.findByText('Backpack')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Search products'), { target: { value: 'ring' } });
  expect(screen.queryByText('Backpack')).not.toBeInTheDocument();
  expect(screen.getByText('Ring')).toBeInTheDocument();
});

test('adds a product to the cart', async () => {
  render(<App />);
  fireEvent.click((await screen.findAllByText('Add to cart'))[0]);
  expect(screen.getByText('Cart (1)')).toBeInTheDocument();
});
