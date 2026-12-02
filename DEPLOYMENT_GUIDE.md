# Production Deployment Guide (Vercel + Render + Supabase/Neon)

This guide walks through deploying the full-stack Flipkart clone to production with a **PostgreSQL** cloud database, **Render / Railway** backend, **Vercel** frontend, and a **custom domain**.

---

## 1. Cloud PostgreSQL Database (Neon or Supabase)

1. Create a free PostgreSQL project on **Neon** (`https://neon.tech`) or **Supabase** (`https://supabase.com`).
2. Copy your **Pooled Connection String** (`DATABASE_URL`):
   - **Neon example:**
     `postgresql://neondb_owner:PASSWORD@ep-xyz-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
   - **Supabase example (Transaction Pooler port 6543):**
     `postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1`

---

## 2. Backend Deployment (Render or Railway)

1. Push this repository to GitHub.
2. On **Render** (`https://render.com`), click **New → Web Service** and connect your repository.
3. Configure the service settings:
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
     *(Runs `npx prisma generate && npx prisma migrate deploy`)*
   - **Start Command:** `npm start`
     *(Runs `node server.js`)*
4. Add the following **Environment Variables** in Render:

| Key | Value |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `DATABASE_URL` | Your Neon / Supabase PostgreSQL pooled connection string |
| `JWT_SECRET` | A strong 64-character random string |
| `FRONTEND_URL` | `https://your-app.vercel.app,https://www.yourdomain.com` |
| `RAZORPAY_KEY_ID` | `rzp_live_...` or `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | Your Razorpay Key Secret |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary Cloud Name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API Secret |
| `SHIPROCKET_EMAIL` | Your Shiprocket API User Email |
| `SHIPROCKET_PASSWORD` | Your Shiprocket API User Password |

5. **Seed the Cloud Database (Run Once):**
   In Render's **Shell** tab (or locally with `DATABASE_URL` set in `server/.env`), run:
   ```bash
   npm run seed
   ```
   This seeds all 25 products, `demo@flipkart.com` (`Demo@1234`), `seller@flipkart.com` (`Seller@1234`), and 2 sample orders.

---

## 3. Frontend Deployment (Vercel)

1. On **Vercel** (`https://vercel.com`), click **Add New → Project** and import your GitHub repository.
2. Configure the project:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `.` (repository root)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - *(SPA routing `/seller`, `/about`, `/policies/*` is automatically handled by `vercel.json`)*
3. Add **Environment Variable** in Vercel:

| Key | Value |
| :--- | :--- |
| `VITE_API_URL` | `https://your-render-backend.onrender.com` *(no trailing slash)* |

4. Deploy!

---

## 4. Custom Domain Setup

1. **Frontend Domain (Vercel):**
   - Go to **Vercel Project → Settings → Domains** and add `www.yourdomain.com` (and apex `yourdomain.com`).
   - Add the `CNAME` (`cname.vercel-dns.com`) and `A` (`76.76.21.21`) records in your domain registrar (GoDaddy, Namecheap, Cloudflare).
2. **Backend Domain (Render):**
   - Go to **Render Service → Settings → Custom Domains** and add `api.yourdomain.com` (CNAME to `your-service.onrender.com`).
3. **Update Environment Variables:**
   - In **Vercel**, update `VITE_API_URL` to `https://api.yourdomain.com` and redeploy.
   - In **Render**, update `FRONTEND_URL` to `https://www.yourdomain.com,https://yourdomain.com`.
