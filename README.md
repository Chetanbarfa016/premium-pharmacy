# VitalCare Pharmacy — Modern Bilingual Healthcare Website

A modern, responsive, and accessible pharmacy & healthcare store website built with **React 19**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, and **Supabase** (PostgreSQL + Auth + Storage + Realtime). Includes **Light & Dark Mode**, **English & Hindi (`EN | हिन्दी`)** bilingual support, WhatsApp direct enquiry integration, and a protected Cloud-Synced Admin Portal (`#/admin`).

> **Live Demo:** [https://chetanbarfa016.github.io/premium-pharmacy/](https://chetanbarfa016.github.io/premium-pharmacy/)

---

## Screenshots

### Light Mode (English)
![VitalCare Pharmacy Hero Light Mode](./docs/screenshots/hero-light.png)

### Dark Mode (English)
![VitalCare Pharmacy Hero Dark Mode](./docs/screenshots/hero-dark.png)

### Bilingual Hindi Mode (`हिन्दी`)
![VitalCare Pharmacy Hindi Dark Mode](./docs/screenshots/hero-hindi-dark.png)

### Pharmacy & Healthcare Services
![Pharmacy & Healthcare Services Section](./docs/screenshots/services-light.png)

### Featured Products & Category Filtering
![Featured Products & Category Filtering](./docs/screenshots/products-light.png)

### Store Owner Admin Portal (`#/admin` — Protected Login + Enquiries Dashboard)
![Admin Portal Login Screen](./docs/screenshots/admin-login.png)

![Store Owner Admin Panel & Enquiries](./docs/screenshots/admin-panel.png)

---

## Key Features

- **Dark & Light Mode (`color-scheme` + `light-dark()`)**: Automatically respects the visitor's OS preference and provides a manual Sun/Moon override toggle persisted in `localStorage` with zero flash of unstyled content (FOUC).
- **Bilingual English & Hindi (`EN | हिन्दी`)**: Instant language switcher in the header (with `Noto Sans Devanagari` typography) translating navigation, hero, services, default products & seasonal offers, testimonials, contact form validation, and legal/editor dialogs.
- **WhatsApp Business Integration**: Floating WhatsApp button plus pre-filled context-aware enquiry links across services, product cards, promotional campaigns, and contact form submissions.
- **Product Search & Category Filtering**: Live search bar and category filter chips for browsing healthcare categories.
- **Hidden Admin Portal (`#/admin` / `?admin`) with Login**: Separate private Admin route (no admin buttons shown on the public storefront) protected by an Admin Login screen before accessing the dashboard.
- **Customer Enquiries Dashboard**: Contact form submissions are logged in the Admin Panel's **Enquiries** tab with status tracking (`New` / `Contacted` / `Resolved`) and one-click WhatsApp reply.
- **Full Medical Store Admin Panel**: 8-tab Admin Dashboard (`Enquiries`, `Brand & Logo`, `Theme & Colors`, `Photos`, `Contact & Hours`, `Products`, `Services & Offers`, `Reviews & Backup`) supporting custom logo/photo uploads, theme color presets + custom color pickers, full website text/service/product/offer/review editing, and JSON config Export/Import.
- **Accessible & Standards-First**: Native `<dialog>` modals with light-dismiss, ARIA live regions for form validation, `prefers-reduced-motion` support, and forced-colors compatibility.

---

## Tech Stack

- **Framework:** React 19 + Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Backend / Cloud Sync:** Supabase (PostgreSQL + Auth + Storage + Realtime)
- **Linting:** Oxlint

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Lint & Production Build
```bash
npm run lint
npm run build
```

### 4. Preview Production Build Locally
```bash
npm run preview
```

---

## Admin Access & Cloud Database Setup (Supabase)

- **Accessing Admin:** Open `#/admin` or `?admin` in the URL (`https://chetanbarfa016.github.io/premium-pharmacy/#/admin`).
- **Multi-Device Cloud Sync:** Storefront settings, services, products, testimonials, uploaded photos (`pharmacy-media` bucket), and customer enquiries sync across all phones and computers via **Supabase** (`pharmacy_settings`, `pharmacy_services`, `pharmacy_products`, `pharmacy_testimonials`, `pharmacy_enquiries`) with `localStorage` as an instant cache.
- **One-Time Supabase Setup:**
  1. Open your Supabase project → **SQL Editor** → paste and run [`supabase/schema.sql`](supabase/schema.sql) (uses dedicated `pharmacy_*` tables so it never collides with other projects).
  2. Go to **Authentication → Users → Add user** and create your Admin email & password (enable **Auto Confirm User**).
  3. (Recommended) Disable public sign-ups under **Authentication → Sign In / Providers** so only your created Admin user can sign in.
  4. Sign in at `#/admin`, edit anything (including **Store Map Location Studio** & cloud photo uploads), and click **Save & Publish Live**.

---

## Customizing Before Commercial Launch

1. **Store Details & WhatsApp Number**: Update `STORE_CONFIG` in `src/data/storeConfig.js` with your registered pharmacy name, real WhatsApp number (`whatsappBusinessNumber`), phone, email, address, and Google Maps link.
2. **Bilingual Copy & Brand Name**: Replace demo `VitalCare Pharmacy` branding and sample reviews in `src/i18n/translations.js`, `src/data/testimonials.js`, and `index.html`.
3. **Catalog & Offers**: Edit defaults in `src/data/defaultCatalog.js` or update them live via the in-app **Store Owner Catalog Editor**.

---

## Project Structure

```text
├── docs/screenshots/          # README preview screenshots
├── public/favicon.svg         # Brand SVG icon
├── src/
│   ├── assets/images/         # Clean studio pharmacy & product visuals
│   ├── components/            # Navbar, Hero, AboutUs, Services, Products, Offers, Contact, Footer, Dialogs
│   ├── context/               # ThemeContext & LanguageContext providers + hooks
│   ├── data/                  # Store configuration, default catalog, services, testimonials
│   ├── i18n/                  # English & Hindi translations dictionary
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js             # Configured with base: './' for GitHub Pages
```
