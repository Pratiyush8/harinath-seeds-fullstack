# Harinath Seeds — Full-Stack E-Commerce Platform

A complete, end-to-end seed e-commerce site for **Harinath Seeds** ("Since 1998 · From Our Fields to Your Future"), built with:

- **Frontend:** React 18 + Vite + React Router
- **Backend:** Node.js + Express + SQLite (better-sqlite3)
- **Auth:** JWT-based admin sessions

It includes a public storefront (browse, search, cart, checkout, order tracking) and a password-protected admin console (inventory CRUD, category management, order fulfilment, dashboard analytics).

---

## 1. Project structure

```
harinath-fullstack/
├── backend/           Express + SQLite REST API
│   ├── routes/         products, categories, orders, auth, stats
│   ├── middleware/      JWT auth guard
│   ├── db.js            SQLite connection + schema
│   ├── seed.js           populates demo categories/products
│   └── server.js          app entry point
└── frontend/          React (Vite) storefront + admin console
    ├── src/pages/       Home, Shop, Product, Checkout, Track, Admin*
    ├── src/components/   Header, Footer, ProductCard, modals, etc.
    ├── src/context/       Cart, Auth, Toast, Categories (React context)
    └── src/api/client.js  fetch wrapper for the backend API
```

## 2. Prerequisites

- [Node.js](https://nodejs.org) 18 or newer (tested on Node 22)
- npm (comes with Node)

## 3. Run the backend

```bash
cd backend
cp .env.example .env      # review/edit the values inside if you like
npm install
npm run seed               # creates harinath.db and fills it with demo categories & seeds
npm run dev                 # starts the API at http://localhost:4000
```

Health check: open http://localhost:4000/api/health — you should see `{"ok":true, ...}`.

### Backend environment variables (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | Port the API listens on |
| `DB_PATH` | `./harinath.db` | SQLite database file location |
| `ADMIN_PASSWORD` | `harinath@admin123` | Password to log in to `/admin` |
| `JWT_SECRET` | *(placeholder)* | Signs admin session tokens — **change this for real use** |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |

## 4. Run the frontend

In a **second terminal**:

```bash
cd frontend
cp .env.example .env       # points the app at the backend API
npm install
npm run dev                 # starts the site at http://localhost:5173
```

Open http://localhost:5173 in your browser. The storefront and `/admin` console are both served from here.

**Default admin login:** go to `/admin`, password `harinath@admin123` (or whatever you set in `backend/.env`).

## 5. Building for production

```bash
cd frontend
npm run build      # outputs static files to frontend/dist
```

The Express server (`backend/server.js`) is already set up to serve `frontend/dist` automatically if that folder exists — so in production you can run just the backend (`npm start` inside `backend/`) and it will serve both the API and the built site on the same port. Nothing extra to configure.

## 6. Deploying for real, pan-India traffic

This project is fully functional locally. To put it live for real customers, you'd typically:

1. **Backend:** deploy `backend/` to a Node host (Render, Railway, Fly.io, a VPS, etc.). Set real environment variables — especially a strong random `JWT_SECRET` and a non-default `ADMIN_PASSWORD`.
2. **Database:** SQLite works fine for a single-server small/medium shop. For higher traffic or multi-server deployments, swap `better-sqlite3` for a hosted Postgres/MySQL database (the route files are small and would need only minor query changes).
3. **Frontend:** either let the backend serve the built `frontend/dist` (simplest), or deploy `frontend/` separately to Vercel/Netlify and point `VITE_API_BASE` at your backend's public URL.
4. **Payments:** the checkout currently simulates "Online / UPI" payment — wire in a real gateway (Razorpay, PayU, Cashfree are popular for India) before accepting real online payments. Cash on Delivery works as-is.
5. **Shipping:** integrate a courier aggregator (Shiprocket, Delhivery) if you want real waybill generation and live tracking instead of the built-in status stepper.
6. **Domain & HTTPS:** point your domain at the frontend host and enable HTTPS (most hosts above do this automatically).

## 7. Feature summary

**Storefront**
- Home page, full catalogue with live search/filter/sort
- Product detail pages (sowing season, germination rate, pack size, stock)
- Cart drawer, persisted locally per browser
- Checkout with all-India state list, pincode/phone validation, COD or Online/UPI, free delivery over ₹499, remote-area surcharge (Andaman & Nicobar, Lakshadweep, Ladakh)
- Order confirmation + "Track Order" page (Order ID + phone) with a live status timeline

**Admin console** (`/admin`, JWT-protected)
- Dashboard: revenue, inventory value, low-stock/out-of-stock alerts, orders-by-status breakdown, recent orders
- Seed inventory: add / edit / delete entries, search & filter, low-stock highlighting
- Category management: add / rename / delete (blocked while seeds still reference it)
- Order management: search/filter, view full order detail, update fulfilment status

## 8. Notes & honest limitations

- The admin password is a single shared secret checked against an environment variable — fine for a small shop run by one or two people, but if you need per-staff logins or roles, add a real users table.
- Stock is decremented atomically inside a database transaction when an order is placed, so overselling under concurrent checkouts is prevented.
- There's no email/SMS notification wiring yet (order confirmation, status updates) — the `orders` table has everything needed to plug that in.
