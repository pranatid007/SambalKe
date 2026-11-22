# SambalKe — Modern Handloom Luxury Storefront & Headless CMS 👜✨

[![Live Storefront](https://img.shields.io/badge/Live_Storefront-sambalke--beta.vercel.app-8B1E2B?style=for-the-badge&logo=vercel)](https://sambalke-beta.vercel.app)
[![Admin CMS](https://img.shields.io/badge/CMS_Studio_Manager-Admin_Dashboard-C59B27?style=for-the-badge&logo=wordpress)](https://sambalke-beta.vercel.app/admin.html)
[![Database: Neon Postgres](https://img.shields.io/badge/Database-Neon_Serverless_Postgres-00E599?style=for-the-badge&logo=postgresql)](https://neon.tech)
[![Storage: Vercel Blob](https://img.shields.io/badge/Storage-Vercel_Blob_CDN-000000?style=for-the-badge&logo=vercel)](https://vercel.com/storage/blob)
[![Architecture: Zero Dependency](https://img.shields.io/badge/Frontend-Vanilla_ES6%2B_&_CSS3-F7DF1E?style=for-the-badge&logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> **Sambalpuri, Reimagined.** A high-performance, artisanal luxury e-commerce storefront and WordPress-grade headless CMS. Merges 800+ years of Odisha's sacred Bandha Kala (double ikat handloom) with contemporary ergonomic handbag silhouettes. Engineered as a zero-dependency, hyper-fast static web app powered by serverless cloud infrastructure.

---

## 🏛️ System Architecture

SambalKe utilizes a **decoupled hybrid architecture**: a static, edge-cached customer storefront backed by serverless micro-APIs, Neon Serverless Postgres for global state synchronization, and Vercel Blob for high-speed edge image delivery.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT / BROWSER LAYER                            │
├──────────────────────────────────────┬──────────────────────────────────────┤
│    Customer Storefront (index.html)  │    Studio Manager CMS (admin.html)   │
│    • Interactive Crescent Studio     │    • Modular Page Builder & Reorder  │
│    • Travertine Stone Bag Canvas     │    • Master Artisans & Craft Lore    │
│    • Running Marquee Ticker          │    • Universal Media Library         │
│    • Dual-Layer Cookie/Storage Cart  │    • Real-time Pricing Tier Manager  │
└──────────────────┬───────────────────┴──────────────────┬───────────────────┘
                   │                                      │
                   │ HTTP / JSON                          │ HTTPS / Auth Key
                   ▼                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                   VERCEL SERVERLESS EDGE API LAYER (Node.js)                │
├─────────────────────────────────────────────────────────────────────────────┤
│  • GET  /api/products  → Fetches catalog, pricing, brand lore & reels       │
│  • POST /api/products  → Authenticated write to Neon Postgres (x-admin-key) │
│  • GET  /api/media     → Lists all uploaded assets on Vercel Blob CDN       │
│  • POST /api/upload    → Decodes Base64 payloads & streams to Blob store    │
└──────────────────┬──────────────────────────────────────┬───────────────────┘
                   │                                      │
                   ▼                                      ▼
┌──────────────────────────────────────┐┌─────────────────────────────────────┐
│       NEON SERVERLESS POSTGRES       ││        VERCEL BLOB STORAGE          │
├──────────────────────────────────────┤├─────────────────────────────────────┤
│  • Table: catalogue (JSONB Key-Value)││  • 218+ Optimized Assets on CDN     │
│  • Keys: prints, other_products,     ││  • Canonical Path URLs (No Suffix)  │
│    edition_pricing, storefront,      ││  • Global Edge Caching & WebP/JPEG  │
│    brand_content, reels              ││  • High-Res Travertine Stone Plinths│
└──────────────────────────────────────┘└─────────────────────────────────────┘
```

---

## 🛠️ Technology Stack & Specifications

| Layer | Technology | Specification / Details |
| :--- | :--- | :--- |
| **Frontend Framework** | Vanilla ES6+ | Zero external framework runtime overhead (0kb React/Vue bundle). Sub-millisecond DOM updates. |
| **Styling & Design System** | Modern CSS3 | Custom Properties design system, CSS Grid layouts, fluid clamp typography, hardware-accelerated animations (`will-change: transform`). |
| **Hosting & Edge Routing** | Vercel Platform | Edge-network static deployment with automatic immutable asset caching and HTTP/2 SSL. |
| **Serverless Functions** | Vercel Lambdas (Node.js) | Micro-APIs running in `iad1` (US East) with CORS headers, cache busters, and connection reuse. |
| **Database** | Neon Serverless Postgres | Cloud PostgreSQL with WebSocket connection pooling (`@neondatabase/serverless`). |
| **Database Schema** | JSONB Key-Value Engine | High-throughput `catalogue` table with schema-free JSONB payloads and instant conflict resolution (`ON CONFLICT DO UPDATE`). |
| **Media Storage & CDN** | Vercel Blob (`@vercel/blob`) | Global asset CDN serving product photography, circular swatches, and artisan profiles. |
| **Checkout & Concierge** | WhatsApp & Instagram Deep Links | Instant multi-currency order routing (INR ₹ / USD $) to direct atelier concierge channels. |

---

## ⚙️ Key Subsystems & Technical Details

### 1. Multi-Tier Ground Truth & Graceful Degradation
To ensure 100% uptime regardless of network or database status, SambalKe implements a **3-tier hierarchical fallback system**:

1. **Tier 1 — Ground Truth Codebase (`data.js` & `state.js`):**
   * Hardcoded local fallbacks containing all 36 crescent prints, 18 catalogue collections, 6 Instagram reels, and pricing tiers (`Luxe: ₹2,990`, `Premium: ₹2,490`).
   * If Neon is unconfigured or unreachable, the frontend silently falls back to `data.js` without displaying any errors to visitors.
2. **Tier 2 — Client LocalStorage & 1-Year Cookies:**
   * Wishlist, cart selections, and active currency preferences are mirrored across `localStorage` and `SameSite=Lax` cookies.
3. **Tier 3 — Neon Postgres Cloud Sync:**
   * Client issues asynchronous background revalidation (`syncLiveProductsFromNeon()`). When remote data arrives, DOM elements update seamlessly in real time.

---

### 2. Lululemon-Style Interactive Bag Studio
The centerpiece customer product experience:
* **Travertine Stone Staging:** High-resolution bag photography staged resting on an authentic travertine stone plinth with warm morning sunlight contact shadows and lime-washed architectural backdrop.
* **Real-Time Swatch Matrix:** Clicking any circular Bandha Ikat swatch instantly resolves the canonical product asset from Vercel Blob, swaps the main preview image, adjusts the edition badge (`✨ Luxe` vs `🌿 Premium`), and recalculates local currency pricing.
* **Deep Hover Zoom:** Lens inspection zoom on both Desktop and Mobile viewport frames.

---

### 3. Unified Storefront & Page Builder CMS (`admin.html`)
A bespoke, WordPress-grade admin studio suite providing non-technical control over the entire e-commerce funnel:
* **Modular Block Customizer:** 13 granular homepage sections (`Announcement Bar`, `Hero Section`, `Marquee Ticker`, `Crescent Studio`, `Complete Catalogue`, `Bespoke Banner`, `Brand Lore`, `Master Artisans`, `Craft Timeline`, `Customer Reviews`, `Instagram Community`, `Trending Reels`, `Care FAQs`).
* **In-Context `Configure ⚙️` Anchoring:** Clicking configure on any section seamlessly scrolls and pulses an amber/ruby focus highlight around the corresponding configuration card.
* **Instant Auto-Save & Debounce:** Form inputs trigger immediate local state synchronizations with single-click persistence to Neon Postgres via `saveAllChanges()`.

---

### 4. Running Promotional Marquee Ticker Engine
* Infinitely looping marquee banner positioned directly beneath the Hero section.
* Driven by pure CSS keyframes (`transform: translateX(-50%)`) with duplicate screen-reader-safe twin tracks for seamless loop continuity.
* **Interactive UX:** Auto-pauses on hover so visitors can read promotional terms or discounts.
* Real-time content editable via the Storefront & Page Builder tab.

---

## 📡 Serverless API Specification

### 1. `GET /api/products`
Retrieves the complete live storefront catalog from Neon Postgres.

* **Response Status:** `200 OK`
* **Response Payload Structure:**
```json
{
  "prints": [
    {
      "id": "print-1",
      "name": "Crimson Passapalli",
      "tier": "luxe",
      "price": 2990,
      "originalPrice": 3590,
      "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/luxe_crimson_passapalli.jpg",
      "swatch": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/swatches/swatch_luxe_crimson_passapalli.jpg"
    }
  ],
  "other_products": [...],
  "edition_pricing": {
    "luxe": { "name": "Luxe", "price": 2990, "originalPrice": 3590 },
    "premium": { "name": "Premium", "price": 2490, "originalPrice": 2990 }
  },
  "storefront_settings": {
    "announcementText": "...",
    "marqueeText": "...",
    "heroHeadline": "...",
    "sections": [...]
  },
  "reels": [...],
  "brand_content": {
    "storyHeading": "...",
    "artisans": [...],
    "craftSteps": [...],
    "faqs": [...]
  },
  "updated_at": "2026-11-22T15:18:18.140Z"
}
```

---

### 2. `POST /api/products`
Persists storefront customizations and catalogue updates to Neon Postgres.

* **Security:** Requires header `x-admin-key: <ADMIN_PASSWORD>` or `Authorization: Bearer <ADMIN_PASSWORD>`.
* **Payload:** Accepts partial or full object updates for `prints`, `other_products`, `edition_pricing`, `storefront_settings`, `reels`, `brand_content`.
* **Database Action:** Executes atomic upsert queries (`INSERT INTO catalogue ... ON CONFLICT (key) DO UPDATE`).

---

### 3. `GET /api/media`
Lists all media assets stored in the Vercel Blob store.

* **Security:** Secured with `x-admin-key` header.
* **Response:** Returns JSON object with array of `{ url, pathname, size, uploadedAt }`.

---

### 4. `POST /api/upload`
Uploads base64-encoded image payloads from the admin media picker into Vercel Blob.

* **Security:** Secured with `x-admin-key` header.
* **Payload:** `{ filename: "weave.jpg", data: "data:image/jpeg;base64,..." }`.
* **Storage Execution:** Converts data URI to buffer and streams to `@vercel/blob` via `put()` with canonical paths.

---

## 📂 Project Directory Structure

```
website1/
├── index.html                   # Customer storefront layout & semantic structure
├── styles.css                   # Master CSS design system (tokens, components, responsive layout)
├── app.js                       # Storefront logic, cart/wishlist engines, Neon sync
├── data.js                      # Ground truth catalog (36 prints, other products, pricing, reels)
├── admin.html                   # WordPress-grade Studio Manager CMS dashboard
├── admin.css                    # Admin stylesheet base
├── admin/
│   ├── css/                     # Modular Admin CSS architecture
│   │   ├── layout.css           # Sidebar, topbar, cards, and modal styles
│   │   ├── products.css         # Product table, tier chips, and pricing grids
│   │   ├── categories.css       # Category manager styles
│   │   ├── storefront.css       # Unified Page Builder & Section Customizer styles
│   │   ├── reels.css            # Reels video grid and upload card styles
│   │   ├── content.css          # Artisans, craft timeline, and FAQ styles
│   │   ├── media.css            # Vercel Blob Universal Media Library styles
│   │   └── settings.css         # Security, credentials, and deployment settings
│   └── js/                      # Modular Admin JavaScript modules
│       ├── state.js             # Global AdminState object and default settings
│       ├── auth.js              # Authentication gate and session token verification
│       ├── api.js               # Cloud synchronization routines with Neon Postgres
│       ├── navigation.js        # Tab switching, in-context jumpers, and scroll focus
│       ├── tab-products.js      # Product creation, edition pricing, and edit modals
│       ├── tab-categories.js    # Category management routines
│       ├── tab-storefront.js    # Modular block reordering, marquee & announcement config
│       ├── tab-reels.js         # Instagram Reels catalog & video player preview
│       ├── tab-content.js       # Artisan profiles, craft steps, care FAQs, contact channels
│       ├── tab-media.js         # Blob CDN media library browser, copy link, and deletion
│       ├── tab-settings.js      # Password change and credentials management
│       └── main.js              # CMS bootstrap, event listeners, and startup lifecycle
├── api/                         # Vercel Serverless Function Edge Endpoints
│   ├── products.js              # Read/Write handler for Neon Postgres catalogue table
│   ├── upload.js                # Serverless image uploader to Vercel Blob
│   └── media.js                 # Media listing & deletion endpoint
├── scripts/                     # Operational & Migration Utilities
│   ├── migrate-to-new-blob.mjs  # Parallelized asset migration runner (CDN to CDN)
│   ├── blob-migration-map.json  # Canonical image path to CDN URL mapping
│   └── sync-db-to-blob.mjs      # Database URL consistency auditor
├── package.json                 # Node dependencies (@vercel/blob, @neondatabase/serverless)
└── README.md                    # Comprehensive technical documentation
```

---

## 🔐 Environment Variables Reference

Configure these environment variables in your Vercel Project Settings (**Settings → Environment Variables**):

| Key | Required | Purpose | Source |
| :--- | :---: | :--- | :--- |
| `POSTGRES_URL` | **Yes** | Primary pooled connection string to Neon Postgres | Automatically created via Vercel Neon Integration |
| `DATABASE_URL` | Optional | Standard Postgres fallback connection string | Generated by Neon |
| `BLOB_READ_WRITE_TOKEN` | **Yes** | Read/Write administrative token for Vercel Blob CDN | Generated in Vercel Storage (Blob) Settings |
| `ADMIN_PASSWORD` | **Yes** | Master secret key protecting CMS writes & media uploads | Set to `sambalke2026` or your custom password |

---

## 🚀 Local Development Setup

To run SambalKe locally on your machine:

### 1. Clone the Repository
```bash
git clone https://github.com/pranatid007/SambalKe.git
cd SambalKe
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Local Environment (`.env.local`)
Create a `.env.local` file in the project root:
```bash
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."
POSTGRES_URL="postgresql://<user>:<password>@<host>/neondb?sslmode=require"
ADMIN_PASSWORD="sambalke2026"
```

### 4. Run Development Server
Using Vercel CLI (recommended for serverless API emulation):
```bash
npx vercel dev
```
*Or, for static frontend preview without serverless routes:*
```bash
npx serve .
# or
python3 -m http.server 8000
```

Open `http://localhost:3000` in your web browser.

---

## 📜 License & Copyright

© 2026 **SambalKe**. All rights reserved. Handcrafted with pride in Western Odisha, India.
Architected for the modern web with zero-dependency vanilla engineering.
