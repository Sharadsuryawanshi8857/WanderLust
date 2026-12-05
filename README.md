# Wanderlust

> **Discover stays. Create memories.**

A full-stack MERN accommodation booking platform built with **React, Vite, Tailwind CSS, Node.js, Express, and MongoDB**, featuring JWT role-based authentication (`guest` & `host`), Cloudinary multi-image uploads, interactive Leaflet/OpenStreetMap property locations, overlap-safe reservation booking, stay-verified reviews, wishlists, and Stripe Test Checkout.

---

## Tech Stack

* **Frontend:** React 18, Vite, React Router DOM, Tailwind CSS, Axios, Context API, Leaflet (`react-leaflet`), Lucide Icons, `react-hot-toast`
* **Backend:** Node.js, Express.js (MVC), MongoDB & Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `express-rate-limit`
* **Integrations:** Cloudinary + Multer (multi-image uploads), OpenStreetMap / Leaflet (interactive maps), Stripe Checkout (test mode + webhook)

---

## Project Structure

```text
wanderlust/
├── render.yaml             # Render backend deployment blueprint
├── frontend/               # React + Vite + Tailwind CSS client
│   ├── public/_redirects   # Netlify SPA rewrite
│   ├── vercel.json         # Vercel SPA rewrite
│   └── src/
│       ├── components/     # layout/ (Navbar, Footer), stays/, ui/ (ErrorBoundary, Button, Modal...)
│       ├── context/        # AuthContext, StayContext
│       ├── data/           # Fallback sample data
│       ├── pages/          # Lazy-loaded route pages (Home, Listings, Detail, Host, Bookings, Wishlist, Profile)
│       ├── services/       # Axios client with JWT interceptors & REST service modules
│       └── utils/          # Date, currency, and classname utilities
└── backend/                # Node.js + Express + MongoDB REST API
    ├── tests/              # Built-in Node test runner unit & API tests
    └── src/
        ├── config/         # Env validation, MongoDB SRV fallback, Cloudinary, Stripe
        ├── controllers/    # Auth, Property, Booking, Review, Wishlist, Payment, Health
        ├── middleware/     # JWT protect/authorize, NoSQL sanitize, rate limiters, upload, errorHandler
        ├── models/         # User, Property, Booking, Review, Wishlist
        ├── routes/         # Versioned /api/v1/* Express routers
        ├── utils/          # ApiError, asyncHandler, pricing calculator, JWT, seed script
        └── validators/     # express-validator rules per resource
```

---

## Local Development Setup

### 1. Prerequisites
* Node.js 18+
* MongoDB (local instance or MongoDB Atlas URI)

### 2. Configure Backend
```bash
cd backend
cp .env.example .env
# Edit .env with MONGODB_URI, JWT_SECRET, and optional Cloudinary / Stripe test keys
npm install
npm run seed    # Seeds 8 properties, Guest & Host demo accounts, bookings, review, wishlist
npm run dev     # Starts API on http://localhost:5000
```

**Seeded Demo Accounts:**
* **Guest:** `maya@wanderlust.app` / `Password123!`
* **Host:** `aarav@wanderlust.app` / `Password123!`

### 3. Configure Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev     # Starts Vite on http://localhost:5173
```

---

## Running Tests & Production Build

```bash
# Backend unit & API integration tests (Node built-in test runner)
cd backend
npm test

# Frontend optimized production build
cd frontend
npm run build
```

---

## Deployment

1. **Database:** Create a free M0 cluster on MongoDB Atlas and copy your `MONGODB_URI`.
2. **Backend (`backend/`):** Deploy to **Render** (using `render.yaml`) or Railway with `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` (your deployed frontend origin).
3. **Frontend (`frontend/`):** Deploy to **Vercel** (root directory `frontend`, `vercel.json` handles SPA routing) or Netlify, setting `VITE_API_BASE_URL=https://<your-backend-url>/api/v1`.
