# Search Store

## B Docker
    docker compose up --build
App: http://localhost:3000 — API: http://localhost:5000/api/products
Admin: admin / admin123 (beddlo, w beddel JWT_SECRET, qbel ay deploy)

## Bla Docker (Node 20 + MongoDB khdam)
    cd backend && npm install && npm start
    cd frontend && npm install && npm start

## API (/api)
- GET /products (?limit=5&sort=desc), /products/:id, /products/categories, /products/category/:name
- POST, PUT, PATCH, DELETE /products — admin
- POST /auth/login, POST /users, GET /users (admin)
- GET, POST, DELETE /carts — b token
Header: Authorization: Bearer <token>
