# Wanderlust

> **Discover stays. Create memories.**

A full-stack MERN accommodation booking platform built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB.

## Project Structure

```
wanderlust/
├── frontend/               # React + Vite + Tailwind CSS client
│   ├── public/
│   ├── src/
│   │   ├── assets/         # Static images & icons
│   │   ├── components/
│   │   │   ├── layout/     # Header, Footer, PageShell
│   │   │   └── ui/         # Reusable design-system primitives
│   │   ├── context/        # React Context providers (Auth, Wishlist, Search)
│   │   ├── data/           # Sample data (Phase 2)
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Route-level page components
│   │   ├── services/       # Axios API client & service modules
│   │   └── utils/          # Formatters, validators, helpers
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
└── backend/                # Node.js + Express + MongoDB REST API (MVC)
    ├── src/
    │   ├── config/         # DB, Cloudinary, payment config
    │   ├── controllers/    # Request handlers
    │   ├── middleware/     # Auth, role guard, validation, error handler
    │   ├── models/         # Mongoose schemas (User, Property, Booking, Review, Wishlist)
    │   ├── routes/         # Express routers
    │   └── utils/          # Token, error, pricing helpers
    ├── .env.example
    └── package.json
```

## Phase 1 Quick Start

```bash
# Frontend
cd frontend
npm install
npm run dev
```
