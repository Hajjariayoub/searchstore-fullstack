import { useEffect, useState } from 'react';
import { Modal, Offcanvas, Button, Form, Alert, Spinner } from 'react-bootstrap';
import { api } from './api';

const saved = () => { try { return JSON.parse(localStorage.getItem('cart')) || {}; } catch { return {}; } };
const money = (n) => `$${n.toFixed(2)}`;
const SORTS = {
  default: ['Featured', (a, b) => a.id - b.id],
  cheap: ['Price: low to high', (a, b) => a.price - b.price],
  expensive: ['Price: high to low', (a, b) => b.price - a.price],
  rating: ['Best rated', (a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0)],
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('default');
  const [open, setOpen] = useState(null);
  const [cart, setCart] = useState(saved);
  const [panel, setPanel] = useState('');
  const [token, setToken] = useState('');

  const load = () => api('/products').then(setProducts).catch((e) => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);

  const categories = [...new Set(products.map((p) => p.category))];
  const q = query.trim().toLowerCase();
  const shown = products
    .filter((p) => (!category || p.category === category) && `${p.id} ${p.title} ${p.description}`.toLowerCase().includes(q))
    .sort(SORTS[sort][1]);
  const lines = products.filter((p) => cart[p.id]).map((p) => ({ ...p, qty: cart[p.id] }));
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const add = (id, n = 1) => setCart((c) => ({ ...c, [id]: Math.max((c[id] || 0) + n, 0) }));

  const submit = (fn) => async (e) => {
    e.preventDefault();
    const form = e.target;
    setError('');
    try { await fn(Object.fromEntries(new FormData(form))); form.reset(); } catch (x) { setError(x.message); }
  };
  const login = submit(async (body) => {
    const r = await api('/auth/login', { method: 'POST', body });
    if (r.role !== 'admin') throw new Error('This account is not an admin');
    setToken(r.token);
  });
  const create = submit(async (body) => { await api('/products', { method: 'POST', body, token }); await load(); });
  const remove = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api(`/products/${id}`, { method: 'DELETE', token }); await load(); } catch (x) { setError(x.message); }
  };

  return (
    <>
      <header className="top">
        <h1>Search Store</h1>
        <input type="search" aria-label="Search products" placeholder="Search by name, description or ID" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button variant="outline-light" onClick={() => setPanel('admin')}>Admin</Button>
        <Button variant="warning" onClick={() => setPanel('cart')}>Cart ({count})</Button>
      </header>
      <main className="container py-4">
        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        <div className="filters">
          {['', ...categories].map((c) => (
            <Button key={c} size="sm" variant={c === category ? 'dark' : 'outline-dark'} onClick={() => setCategory(c)}>{c || 'All'}</Button>
          ))}
          <Form.Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
          </Form.Select>
        </div>
        {loading ? <Spinner /> : !shown.length && <p>No products match. Try another search or choose All.</p>}
        <div className="grid">
          {shown.map((p) => (
            <article key={p.id}>
              <button className="photo" onClick={() => setOpen(p)} aria-label={`Details: ${p.title}`}><img src={p.image} alt="" /></button>
              <h2>{p.title}</h2>
              <small>★ {p.rating?.rate || 0} ({p.rating?.count || 0} reviews)</small>
              <strong>{money(p.price)}</strong>
              <Button variant="dark" onClick={() => add(p.id)}>Add to cart</Button>
              {token && <Button variant="outline-danger" onClick={() => remove(p.id)}>Delete</Button>}
            </article>
          ))}
        </div>
      </main>

      <Modal show={!!open} onHide={() => setOpen(null)} centered>
        <Modal.Header closeButton><Modal.Title as="h5">{open?.title}</Modal.Title></Modal.Header>
        <Modal.Body><p>{open?.description}</p><p>{open?.category}</p><strong>{open && money(open.price)}</strong></Modal.Body>
      </Modal>

      <Offcanvas show={!!panel} onHide={() => setPanel('')} placement="end">
        <Offcanvas.Header closeButton><Offcanvas.Title>{panel === 'cart' ? 'Your cart' : 'Admin'}</Offcanvas.Title></Offcanvas.Header>
        <Offcanvas.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {panel === 'cart' && <>
            {!lines.length && <p>Your cart is empty.</p>}
            {lines.map((l) => (
              <div key={l.id} className="line">
                <span>{l.title}</span>
                <Button size="sm" variant="light" onClick={() => add(l.id, -1)}>−</Button>
                <span>{l.qty}</span>
                <Button size="sm" variant="light" onClick={() => add(l.id)}>+</Button>
              </div>
            ))}
            <h5>Total: {money(lines.reduce((s, l) => s + l.qty * l.price, 0))}</h5>
          </>}
          {panel === 'admin' && !token && (
            <form onSubmit={login} className="stack">
              <Form.Control name="username" placeholder="Username" required />
              <Form.Control name="password" type="password" placeholder="Password" required />
              <Button type="submit">Log in</Button>
            </form>
          )}
          {panel === 'admin' && token && (
            <form onSubmit={create} className="stack">
              <Form.Control name="title" placeholder="Title" required />
              <Form.Control name="price" type="number" step="0.01" min="0" placeholder="Price" required />
              <Form.Control name="category" placeholder="Category" required />
              <Form.Control name="image" type="url" placeholder="Image URL" />
              <Form.Control name="description" as="textarea" placeholder="Description" />
              <Button type="submit">Add product</Button>
              <Button variant="outline-secondary" onClick={() => setToken('')}>Log out</Button>
            </form>
          )}
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
