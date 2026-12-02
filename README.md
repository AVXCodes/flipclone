# Flipkart Full-Stack E-Commerce Clone

Production-grade Flipkart India clone built with **React (Vite) + Tailwind CSS + Lucide Icons** on the frontend and **Node.js + Express + Prisma (SQLite) + JWT** on the backend.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide React
- **Backend:** Node.js, Express.js, Prisma ORM, SQLite (`server/prisma/dev.db`)
- **Auth:** JWT (`jsonwebtoken`) + `bcryptjs`

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   cd server && npm install && cd ..
   ```

2. **Initialize & seed the SQLite database (25 products, demo user, 2 past orders):**
   ```bash
   npm run seed
   ```

3. **Run both Frontend & Backend with one command:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

## Demo Credentials

- **Email:** `demo@flipkart.com`
- **Password:** `Demo@1234`
- Or click **"1-Click Login as Demo User"** inside the Login modal.
