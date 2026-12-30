# 7 Days Fitness Unisex Gym — Website & Supplement Store

A modern, responsive gym website + full e-commerce supplement store + two dedicated Admin Panels (**Clients Tracker** and **Store & Sales Manager**) + live **Website Content Editor**, built with **React + TypeScript + Vite + Tailwind CSS** and configured for **Git + Netlify** hosting.

## Gym Details Included
- **Name:** 7 Days Fitness Unisex Gym
- **Address:** Glory Tower, ITI Square, Near RTO Office, Balasore, Odisha
- **Phone / WhatsApp:** +91 96922 73533 (Biplab)
- **Instagram:** [@7daysfitness.balasore](https://www.instagram.com/7daysfitness.balasore/)
- **Google Maps:** [Open Location](https://maps.app.goo.gl/xoR5yRX3d3QPMs2V7)
- **Offer Flyer & Rate Card:** Included in `public/assets/` and featured on the homepage.

---

## Features

### 1. Public Website (`/`)
- Editable **Top Offer Banner** (pre-loaded with *New Year Dhamaka Offer: Flat 50% OFF Admission Fee — ₹1,049*).
- Hero section, key stats bar, and official flyer lightbox preview.
- All **10 Training Services** with category filters and WhatsApp inquiry links:
  *Weight Loss, Weight Gain, Muscle Gain, Cutting, Bulking, Weight Training, Strength Training, Cardio, Diet Plan, Personal Trainer*.
- Complete **Membership Pricing** matching the official rate cards (With Admission Offer & Standard, Without Admission 1/3/6/12 Months, Couple 40% Off, Group 30% Off, Personal Training 1 & 3 Months) with online slot booking modal.
- Interactive **BMI & Goal Calculator**.
- Featured Supplements preview.
- Embedded Google Map, Instagram link, **Netlify Email Contact Form**, and floating **WhatsApp** chat button.

### 2. Supplement E-Commerce Store (`/store`)
- Search, category filtering, stock filter, sorting, quick-view product modal, flavor selector, and quantity controls.
- Slide-over shopping cart with coupon support (default: **`7DAYS10`** for 10% off), Gym Pickup (Free) vs Balasore Local Delivery (₹50).
- Checkout saves orders straight to the **Store & Sales Admin**, decrements stock automatically, triggers a **Netlify Form** email alert when hosted on Netlify, and generates a one-click **WhatsApp order confirmation message**.

### 3. Two Dedicated Admin Panels + Website Editor (`/admin`)
- Passcode-protected (SHA-256 hashed, changeable inside **Website Editor**). Admin routes are not linked anywhere in the public header or footer.
- **Clients Admin Panel (`/admin/clients`):**
  - Track members, active/expiring/expired/pending leads, payment dues, revenue charts, and fitness goals.
  - Add / Edit / Delete clients with auto-calculated expiry dates.
  - One-click **WhatsApp Welcome / Renewal / Fee Reminder** buttons.
  - Export clients to **CSV**.
- **Store & Sales Admin Panel (`/admin/store`):**
  - **Sales & Orders tab:** Revenue KPIs, category & channel charts, order status workflow (`Pending` → `Confirmed` → `Packed` → `Delivered`), **Walk-in Counter Sale POS recorder**, WhatsApp status updates, Export sales **CSV**.
  - **Products Inventory tab:** Add, Edit, or Remove supplement products, upload images (or pick presets / paste URL), set stock, MRP, sale price, flavors, highlights, featured flag.
- **Website Content Editor (`/admin/editor`):**
  - Edit gym name, hero headline, offer banner toggle & text, contact phone/WhatsApp/email/address, Instagram & Google Maps links, coupon code, membership prices, services, and admin passcode.
  - Full **Backup (Export JSON)** and **Restore (Import JSON)** in the admin top bar.

> **Important Note on Persistence & Security:**
> Because Netlify hosts static files with no built-in database, edits/clients/orders currently save in browser `localStorage` so the entire system works immediately out of the box with zero setup. Always use the **Backup** button regularly to save a JSON copy. For multi-device live cloud sync and production login security across staff phones/laptops, connect a backend such as **Supabase** (Auth + Postgres) or **Netlify Identity + Netlify Blobs/Functions**.

---

## Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:5173`.

## Build for Production
```bash
npm run build
```
Output is generated in `dist/`.

## Push to Git & Deploy to Netlify
1. Initialize git (once Git is installed on your machine):
   ```bash
   git init
   git add .
   git commit -m "Initial 7 Days Fitness website & supplement store"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```
2. Log in to [Netlify](https://app.netlify.com/) → **Add new site** → **Import an existing project** → choose your GitHub repo.
3. Netlify automatically detects `netlify.toml` (`npm run build` and `dist` publish folder) and SPA routing (`/* -> /index.html`).
4. **Enable Email Alerts (Netlify Forms):**
   - After deploying, go to **Site configuration → Forms** in Netlify.
   - You will see `contact`, `membership-booking`, and `supplement-order` detected automatically.
   - Add an **Email notification** pointing to your gym email address!

## Folder Structure
```
public/
  assets/          # Official logo, offer flyer, rate card, hero & product images
src/
  components/      # Navbar, Footer, CartDrawer, Modals, BMI Calculator, AdminLayout
  context/         # AppContext (local state + persistence + cart + auth)
  data/            # Editable default content, products, demo clients & orders
  pages/           # HomePage, StorePage, AdminHub, ClientsAdmin, StoreAdmin, SiteEditor
  types/           # TypeScript interfaces
  utils/           # INR formatting, WhatsApp URL builder, CSV/JSON export, Netlify Forms
netlify.toml       # Build & SPA redirect config for Netlify
```
