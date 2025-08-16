# Marketplace API (Real Implementation)

Node.js + Express + MongoDB app covering the full assignment with **real uploads**, **refresh tokens**, **validation**, **pagination**, and **proper error handling**.

## Features
- JWT auth with roles: `ADMIN`, `SELLER`
- **Access token (15m)** + **Refresh token (7d)**, refresh & logout endpoints
- Admin: login, create seller, list sellers (pagination)
- Seller: login, add product (multiple brands + image uploads), list own products (pagination), delete own product
- **Uploads** via Multer -> `/uploads` (served statically)
- Validation with `express-validator`
- Security: Helmet, Compression, Rate limiting
- Structured error responses

## Quick Start
```bash
npm install
cp .env.example .env
# set MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run dev
```
Seed admin will be created automatically from `.env` on first run.

## API

### Auth
- `POST /api/auth/refresh` → `{ refreshToken }` → returns new `{ accessToken, refreshToken }`
- `POST /api/auth/logout` → `{ refreshToken }` → revokes token

### Admin
- `POST /api/admin/login` → `{ email, password }` → `{ accessToken, refreshToken, role }`
- `POST /api/admin/sellers` (ADMIN) → create seller
- `GET /api/admin/sellers?page&limit` (ADMIN) → list sellers

### Seller
- `POST /api/seller/login` → `{ email, password }` → `{ accessToken, refreshToken, role }`
- `POST /api/seller/products` (SELLER) → **multipart/form-data**
  - fields:
    - `name`: string
    - `description`: string (optional)
    - `brands`: JSON string array. Example:
      ```json
      [
        {"name":"Dell","detail":"Test","price":1000},
        {"name":"HP","detail":"Test","price":2000}
      ]
      ```
    - `images`: multiple files (order aligned with `brands`)
  - Response includes stored image paths like `/uploads/FILE.jpg`
- `GET /api/seller/products?page&limit` (SELLER) → own products
- `DELETE /api/seller/products/:id` (SELLER) → only own product

## Notes
- You can also provide `brands[i].image` as a URL; file upload takes precedence only when `image` is missing.
- Adjust file size/type limits in `middleware/upload.js`.

## Postman
Import `postman_collection.json`. Set `baseUrl`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
Workflows included for login → create/list → seller login → add/list/delete → refresh/logout.
"# Codetentacles_Technologies_task" 
