# Maison Valençon — Artisanal Luxury Textiles & Fabrics

A full-stack MERN e-commerce storefront for luxury textiles and fabrics by the meter, built with **React (Vite)**, **Tailwind CSS**, **Framer Motion**, **Node.js / Express**, and **MongoDB**.

## Features

- **Immersive Landing Page**: Parallax hero showcase, magnetic CTA, infinite sustainability & shipping marquee, interactive fiber category cards, and a best-sellers carousel.
- **Shop & Filtering**: Filter by fabric house (`Pure Silk`, `Organic Linen`, `Handwoven Cotton`, `Velvet`), color swatch, max price per meter, weave pattern, search, and sorting.
- **Product Detail Page (PDP)**: Hover-to-zoom weave magnification, interactive color swatch switching, fabric specification accordion, and celebratory add-to-cart micro-interactions.
- **Slide-Over Cart & Multi-Step Checkout**: Real-time subtotal, `$250` free shipping progress bar, promo code validation (`ATELIER15`, `SILK10`, `FIRST20`), and a 3-step checkout flow backed by MongoDB.
- **MVC REST API**: Clean Express + Mongoose models (`Product`, `Cart`, `Order`) with automatic database seeding and in-memory fallback if MongoDB is unavailable.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide React, React Router
- **Backend**: Node.js, Express.js, Mongoose, CORS, dotenv
- **Database**: MongoDB (`mongodb://localhost:27017/`, `atelier_textiles` database)

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   npm --prefix server install
   ```

2. **Configure environment**
   Copy `server/.env.example` to `server/.env` (default uses `mongodb://localhost:27017/`).

3. **Run both Frontend & Backend**
   ```bash
   npm run dev:full
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
