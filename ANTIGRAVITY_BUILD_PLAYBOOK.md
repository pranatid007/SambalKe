# Antigravity Master Build Playbook & Prompt Recipe 👜✨
*The Complete Step-by-Step Blueprint to Build, Scale, and Deploy the SambalKe Artisanal Luxury Storefront, Headless CMS Studio Manager, Neon Postgres Database, Vercel Blob CDN, Custom Domain & Email Infrastructure*

---

## 🏛️ Executive Summary & Architecture Philosophy

This document contains the exact prompts, system design, and execution sequence required to build SambalKe. It is engineered as a reference recipe that anyone can hand to Antigravity to reproduce or recreate the exact same high-performance e-commerce architecture from scratch.

### Why Zero Frontend Framework Dependencies?
1. **0kb Runtime Bundle:** Traditional e-commerce templates rely on bulky React, Next.js, or Vue runtime bundles that introduce 300kB–800kB of JavaScript overhead before rendering product photography. SambalKe is built using Vanilla ES6+ and modern CSS3 Custom Properties. Storefront DOM updates occur in sub-milliseconds, image swaps are instantaneous, and Mobile PageSpeed scores achieve 98–100.
2. **Decoupled Serverless Topology:** Storefront logic is strictly decoupled from the WordPress-grade CMS Studio Manager (`admin.html`), serverless APIs (Vercel Lambdas), and database (Neon Postgres).
3. **Graceful Degradation:** If the database or serverless endpoints become unavailable, the frontend automatically falls back to local `data.js` ground-truth catalogs without throwing an error to shoppers.

### High-Level System Topology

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

## 📋 10-Phase Step-by-Step Prompt Sequence

### Phase 1 — Project Scaffolding & Design System Foundation

**Goal:** Establish the semantic structure, modern CSS variables, fluid typography, and clean directory hierarchy.

> **Antigravity Prompt 1:**
> ```text
> Create a modern, luxury artisanal e-commerce web application called "SambalKe" celebrating authentic Sambalpuri Bandha handloom handbags.
> 
> Requirements:
> 1. Zero framework dependencies: Use pure HTML5, modern CSS3, and modular Vanilla ES6+ JavaScript.
> 2. Design System Tokens: In styles.css, define a luxury color palette inspired by Odisha handloom heritage:
>    - Primary Crimson / Terracotta: #8B1E2B
>    - Turmeric Accent Gold: #C59B27
>    - Travertine Stone Neutral: #F9F8F6
>    - Deep Charcoal Typography: #1A1A1A
>    - Border Subtle Gray: #E8E5DF
> 3. Fluid Typography: Use CSS clamp() for fluid headings and readable body text across Mobile, Tablet, and 4K screens.
> 4. Layout Architecture:
>    - Sticky glass-morphism header with navigation, search trigger, currency selector, and cart badge.
>    - Promotional announcement bar at the top.
>    - Clean semantic structure: #hero, #collection, #heritage, #reels, #faq, and footer.
> 5. Directory Structure: Set up index.html, styles.css, app.js, and data.js.
> ```

---

### Phase 2 — Luxury Storefront & Interactive Bag Studio

**Goal:** Build the Lululemon-style interactive product previewer, real-time swatch matrix, multi-currency engine, and direct WhatsApp concierge checkout.

> **Antigravity Prompt 2:**
> ```text
> Build the interactive customer shopping experience inside index.html and app.js:
> 
> 1. Interactive Crescent Bag Studio:
>    - Stage the hero handbag on a realistic travertine stone plinth with soft morning sunlight contact shadows.
>    - Display a circular swatch matrix of Bandha Ikat prints. Clicking any swatch must instantly:
>      a) Swap the high-resolution bag photograph with zero layout shift.
>      b) Update the edition badge ('✨ Luxe Edition' vs '🌿 Premium Edition').
>      c) Update title, artisan craft description, and pricing.
>    - Implement deep-hover inspection zoom for desktop and touch pinch-zoom for mobile.
> 
> 2. Multi-Currency Engine:
>    - Support instant switching between INR (₹) and USD ($).
>    - Recalculate all product prices, cart subtotals, and strike-through discount tags in real time.
> 
> 3. Dual-Layer Shopping Cart & Wishlist:
>    - Persist cart items and wishlist state simultaneously across client localStorage and 1-year SameSite=Lax cookies.
>    - Implement a slide-over bag drawer (#cartDrawer) with line-item quantity controls, estimated shipping tags, and handwritten artisan card gift note textarea.
> 
> 4. Direct Concierge Checkout:
>    - Clicking 'Checkout via WhatsApp Concierge' dynamically formats an order message containing item names, editions, prices, selected fabric prints, and gift notes, opening https://wa.me/918971188019 directly.
> 
> 5. Artisan Heritage Lore & Craft Steps:
>    - Include a 14-day Bandha tie-and-dye weaving timeline, artisan quotes from Bargarh weavers, and genuine handloom guarantee badges.
> 
> 6. Trending Reels Video Grid:
>    - Responsive video card grid with play overlay opening a lightweight inline video modal.
> 
> 7. Infinite Marquee Ticker:
>    - Running promotional ticker beneath the hero using pure CSS keyframes with pause-on-hover.
> ```

---

### Phase 3 — WordPress-Grade Headless CMS Studio Manager

**Goal:** Build a complete administrative dashboard (`admin.html`) giving non-technical store managers full visual control over pages, products, pricing, and assets.

> **Antigravity Prompt 3:**
> ```text
> Build a comprehensive, standalone WordPress-grade headless CMS dashboard in admin.html with modular JavaScript (admin/js/) and modular CSS (admin/css/):
> 
> 1. Modular Architecture:
>    - Create admin/js/state.js, admin/js/auth.js, admin/js/api.js, admin/js/navigation.js, admin/js/tab-products.js, admin/js/tab-storefront.js, admin/js/tab-reels.js, admin/js/tab-content.js, admin/js/tab-media.js, and admin/js/settings.js.
> 
> 2. Modular Page Builder & Reorder:
>    - Provide visual toggle switches to enable/disable any of the 13 homepage sections (Announcement Bar, Hero, Marquee, Crescent Studio, Catalogue, Reels, Artisans, Timeline, Reviews, FAQs).
>    - Add in-context 'Configure ⚙️' buttons that smoothly scroll the page and pulse-highlight the exact setting card.
> 
> 3. Live Product & Pricing Tier Manager:
>    - Table view of all prints with edition badges (Luxe / Premium), prices, image previews, and swatch triggers.
>    - Modal dialogs for editing print details and uploading new photography.
>    - Real-time pricing tier configurator to adjust base prices across entire editions simultaneously.
> 
> 4. Universal Media Library:
>    - Integrated browser for Vercel Blob CDN assets with thumbnail previews, file size badges, copy clean URL buttons, and delete actions.
>    - Direct image uploader converting files to Base64 and sending to /api/upload.
> 
> 5. Brand & Content Lore Editor:
>    - Rich form controls for artisan biographies, craft steps, care FAQs, and studio contact channels (support email, WhatsApp number, Instagram handle).
> 
> 6. Security & State Management:
>    - Gate administrative writes behind an admin key (x-admin-key: sambalke2026).
>    - Instant local state synchronization with a global 'Save All Changes to Cloud' button persisting to Neon Postgres.
> ```

---

### Phase 4 — Vercel Serverless Function Edge API Layer

**Goal:** Write lightweight Node.js serverless functions running on Vercel's edge network for product catalog sync and media uploads.

> **Antigravity Prompt 4:**
> ```text
> Implement serverless micro-APIs inside the api/ directory for Vercel deployment:
> 
> 1. api/products.js:
>    - GET handler: Connects to Neon Postgres, queries the 'catalogue' table, and returns prints, other_products, edition_pricing, storefront_settings, reels, and brand_content. Returns HTTP 200 with Cache-Control: s-maxage=60, stale-while-revalidate.
>    - POST handler: Verifies header x-admin-key against process.env.ADMIN_PASSWORD. Executes an atomic upsert into Neon Postgres (INSERT INTO catalogue (key, data, updated_at) VALUES ($1, $2, NOW()) ON CONFLICT (key) DO UPDATE SET data = $2, updated_at = NOW()).
> 
> 2. api/media.js:
>    - GET handler: Verifies admin key and invokes @vercel/blob list() to return an array of { url, pathname, size, uploadedAt }.
>    - DELETE handler: Verifies admin key and invokes del() to remove assets by URL.
> 
> 3. api/upload.js:
>    - POST handler: Accepts JSON payload { filename, data } where data is a Base64 data URI. Converts data to a binary buffer and streams to @vercel/blob put(filename, buffer, { access: 'public', addRandomSuffix: false }). Returns canonical URL.
> 
> 4. CORS & Resilience:
>    - Set Access-Control-Allow-Origin: * and handle OPTIONS preflight requests on all endpoints.
> ```

---

### Phase 5 — Neon Serverless Postgres Database Engine

**Goal:** Establish cloud database storage using Neon Postgres with connection pooling and a 3-tier fallback hierarchy.

> **Antigravity Prompt 5:**
> ```text
> Set up Neon Serverless Postgres for SambalKe:
> 
> 1. Database Schema:
>    - Create a single, hyper-resilient JSONB key-value table:
>      CREATE TABLE IF NOT EXISTS catalogue (
>        key VARCHAR(64) PRIMARY KEY,
>        data JSONB NOT NULL,
>        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
>      );
> 
> 2. Data Seeding:
>    - Write a migration script to seed initial rows for keys:
>      'prints' (36 Crescent bags), 'other_products' (9 totes/potlis), 'edition_pricing' (Luxe ₹2,990 / Premium ₹2,490), 'storefront_settings', 'reels', and 'brand_content'.
> 
> 3. 3-Tier Fallback Hierarchy in Frontend:
>    - Tier 1: Local hardcoded defaults in data.js (ensures instant render and offline survival).
>    - Tier 2: Client LocalStorage cache of previously loaded data.
>    - Tier 3: Asynchronous background fetch to /api/products; seamlessly updates DOM on arrival.
> ```

---

### Phase 6 — Vercel Blob CDN & 200+ Asset Automated Migration

**Goal:** Store high-resolution photography on Vercel Blob CDN with canonical, clean URL paths and parallel migration.

> **Antigravity Prompt 6:**
> ```text
> Configure Vercel Blob storage and migrate all assets:
> 
> 1. Environment Configuration:
>    - Connect Vercel Blob store (BLOB_READ_WRITE_TOKEN) in Vercel Project Settings.
> 
> 2. Migration Script (scripts/migrate-to-new-blob.mjs):
>    - Write a Node.js script using @vercel/blob that downloads all 218 images from the legacy CDN, converts them to streams, and uploads them to the new Blob store using canonical paths (addRandomSuffix: false).
>    - Generate a JSON mapping file (scripts/blob-migration-map.json) recording oldUrl -> newUrl.
> 
> 3. Codebase URL Replacement:
>    - Batch-replace all references to the legacy CDN across index.html, data.js, admin.html, and documentation with the new canonical CDN base URL. Verify 0 legacy URLs remain.
> ```

---

### Phase 7 — Custom Domain, Cloudflare DNS & Direct SSL Termination

**Goal:** Route the custom domain `sambalke.com` and `www.sambalke.com` with 308 canonical redirection and zero proxy conflicts.

> **Antigravity Prompt 7:**
> ```text
> Configure production domains for SambalKe:
> 
> 1. Vercel Domain Assignment:
>    - Add custom domain 'www.sambalke.com' as the primary production domain.
>    - Add apex domain 'sambalke.com' configured with a 308 Permanent Redirect to 'www.sambalke.com'.
> 
> 2. Cloudflare DNS Records:
>    - Point A record for '@' (sambalke.com) to Vercel IP: 76.76.21.21.
>    - Point A record for 'www' (www.sambalke.com) to Vercel IP: 76.76.21.21.
>    - CRITICAL: Set Proxy Status to 'DNS only' (Grey Cloud). This prevents Vercel's 'Proxy Detected' warning and lets Vercel issue direct Let's Encrypt SSL certificates.
> 
> 3. Conflict Resolution:
>    - Delete any older parking A records or conflicting CNAME records prior to adding the 76.76.21.21 entries.
> ```

---

### Phase 8 — Enterprise Business Email Infrastructure (`info@sambalke.com`)

**Goal:** Zero-cost business email routing: inbound mail forwards to Gmail, outbound replies send from Gmail as `info@sambalke.com` with authenticated Brevo SMTP.

> **Antigravity Prompt 8:**
> ```text
> Configure business email for info@sambalke.com:
> 
> 1. Inbound Routing (Cloudflare Email Routing):
>    - In Cloudflare Dashboard -> sambalke.com -> Email Routing:
>      a) Add destination address: Your personal Gmail address and click the verification link.
>      b) Create routing rule: Custom address 'info' -> Send to verified Gmail.
>      c) Add Cloudflare MX records to DNS: route1.mx.cloudflare.net (86), route2.mx.cloudflare.net (15), route3.mx.cloudflare.net (38).
> 
> 2. Outbound Sending (Gmail + Brevo SMTP):
>    - In Brevo (app.brevo.com): Generate master SMTP key under Profile -> SMTP & API.
>    - In Cloudflare DNS: Update SPF TXT record on '@' to:
>      v=spf1 include:_spf.mx.cloudflare.net include:spf.brevo.com ~all
>    - Add Brevo DKIM CNAME records: brevo1._domainkey and brevo2._domainkey.
>    - In Gmail: Settings -> Accounts and Import -> 'Send mail as' -> Add info@sambalke.com.
>      Configure host: smtp-relay.brevo.com, port: 587, TLS, and enter Brevo SMTP key.
>      Verify via the confirmation email received in Gmail.
> 
> 3. Storefront Integration:
>    - Add mailto:info@sambalke.com link to footer in index.html and update supportEmail in admin/js/state.js.
> ```

---

### Phase 9 — SEO, OpenGraph Social Preview & Image Sitemap

**Goal:** High-conversion social preview cards on WhatsApp, iMessage, and Twitter, with Google Image indexing.

> **Antigravity Prompt 9:**
> ```text
> Implement search engine optimization and social preview cards:
> 
> 1. Canonical & OpenGraph Meta Tags (index.html):
>    - Add <link rel='canonical' href='https://www.sambalke.com/'>.
>    - Add og:title, og:description, og:url, og:type ('website'), and og:image pointing to the high-res Crimson Passapalli bag on Vercel Blob.
>    - Add twitter:card ('summary_large_image'), twitter:site ('@sambal.ke'), and twitter:image.
> 
> 2. robots.txt:
>    - Allow root crawling, disallow /admin.html and /api/, and link to Sitemap: https://www.sambalke.com/sitemap.xml.
> 
> 3. sitemap.xml with Google Image Sitemap Extensions:
>    - Include URLs for /, /#collection, /#heritage, /#reels, and /#faq.
>    - Embed <image:image> tags with <image:loc>, <image:title>, and <image:caption> for hero handbags and brand logos.
> ```

---

### Phase 10 — Git Clean History, Repository Hygiene & CI/CD Pipeline

**Goal:** Clean author commits, zero references to past contributors, and automated production deploys on `main`.

> **Antigravity Prompt 10:**
> ```text
> Finalize repository hygiene and automated deployment:
> 
> 1. Git Identity Configuration:
>    - git config user.name 'pranatid007'
>    - git config user.email 'pranatid007@gmail.com'
> 
> 2. History Rewrite (if needed):
>    - If migrating from another account, run git filter-branch or git-filter-repo to rewrite 100% of historical commits to the new author name and email.
>    - Clean backup refs (git for-each-ref --format='delete %(refname)' refs/original | git update-ref --stdin).
> 
> 3. Connect GitHub to Vercel:
>    - Set remote origin to https://github.com/pranatid007/SambalKe.git.
>    - Push to main. Vercel automatically deploys commits to production with instant preview links.
> ```

---

## ⚡ Master Quick-Reference Execution Matrix

| Step | Milestone | Key Deliverables | Verification Command / Check |
| :---: | :--- | :--- | :--- |
| **01** | Scaffolding & Tokens | `index.html`, `styles.css`, `app.js`, `data.js` | Zero npm build errors; sub-millisecond local launch |
| **02** | Interactive Studio | Travertine plinth canvas, swatch matrix, cart drawer | Clicking swatches updates image, price, and tier instantly |
| **03** | Headless CMS | `admin.html`, 13 modular sections, media picker | `admin.html` loads with `x-admin-key: sambalke2026` |
| **04** | Serverless APIs | `/api/products`, `/api/media`, `/api/upload` | `curl -s https://www.sambalke.com/api/products` returns JSON |
| **05** | Neon Postgres | `catalogue` table with JSONB key-value schema | `SELECT * FROM catalogue;` returns seeded rows |
| **06** | Vercel Blob CDN | 218+ assets on `@vercel/blob` with clean paths | Zero legacy CDN URLs remain in codebase |
| **07** | Custom Domain | `sambalke.com` 308 redirect to `www.sambalke.com` | `curl -I https://sambalke.com` returns HTTP 308 |
| **08** | Business Email | Inbound Cloudflare routing + Brevo SMTP Send-As | Test email to `info@sambalke.com` arrives in Gmail |
| **09** | SEO & Social Cards | OpenGraph tags, `robots.txt`, and `sitemap.xml` | `curl -s https://www.sambalke.com/robots.txt` returns 200 |
| **10** | Clean Git & CI/CD | 100% single-author commits pushed to `origin main` | GitHub commits show verified author `pranatid007` |

---

## 🔄 Document Maintenance Protocol

To ensure this document remains an evergreen, living blueprint as SambalKe evolves:
1. **Adding New Serverless Endpoints:** When new APIs (e.g. Stripe/Razorpay payment webhooks, SMS alerts) are added, document the endpoint in Phase 4 and the database schema in Phase 5.
2. **Adding Email Aliases:** If additional addresses (e.g. `orders@sambalke.com`, `press@sambalke.com`) are activated, append the routing rule to Phase 8.
3. **Dual-Format Parity:** Both this Markdown playbook (`ANTIGRAVITY_BUILD_PLAYBOOK.md`) and the Microsoft Word document (`SambalKe_Antigravity_Master_Build_Playbook.docx`) must be updated simultaneously upon each major architectural release.

---
*© 2026 SambalKe. Authored for the Antigravity Autonomous Agent Engineering Suite.*
