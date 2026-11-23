# Antigravity Functional Requirements Playbook & Prompt Recipe 👜✨
*The Founder-to-AI Functional Requirements Specification: How to Prompt Antigravity to Build and Scale an Artisanal Luxury E-Commerce Brand, Headless Visual Studio Manager, High-Speed Media Cloud, Custom Domain, Hosting Strategy & Business Email*

---

## 🏛️ 1. The Functional Prompting Philosophy

### Why Functional Requirements Beat Technical Micromanagement
When instructing advanced AI agents like Antigravity, you do not need to micromanage low-level technical code, specific database queries, or serverless function syntax. Antigravity is an autonomous senior engineer and cloud architect that excels when given rich, detailed **functional specifications**: customer journeys, brand aesthetics, visual behaviors, business logic, operational needs, hosting decisions, and repository ownership.

- **Focus on Experience & Product:** Describe the customer journey, visual hierarchy, tactile styling, and conversion features instead of dictating framework boilerplate.
- **Focus on Business Capabilities:** State what the store manager must be able to do visually (e.g., *"reorder sections, change bag prices across entire collections, upload photos without coding"*) rather than detailing SQL statements.
- **Focus on Outbound & Inbound Outcomes:** Specify real-world results like *"inbound customer emails must forward to my Gmail, and replies must come from `info@sambalke.com` with 100% inbox deliverability"* instead of writing raw SMTP protocols.
- **Focus on Hosting & IP Security:** Define hosting and code repository requirements in terms of brand ownership, automated zero-downtime publishing, global speed, and disaster recovery.

---

## ☁️ 2. Foundational Strategy: Hosting & Code Repository (Founder's Guide & FAQ)

Before building a single line of code, every founder faces fundamental questions about hosting, code ownership, and continuous publishing. Here is the non-technical breakdown of how SambalKe is architected:

| Key Question | Solution | Founder's Non-Technical Explanation |
| :--- | :--- | :--- |
| **1. Where does our code live?** | **GitHub** (Cloud Digital Vault) | A secure, private "digital vault" under the brand's official account (`pranatid007/SambalKe`). Contains 100% of storefront code, assets, and design history with full legal brand ownership. |
| **2. Where is the website hosted?** | **Vercel** (Global Edge Cloud) | Serverless edge hosting. There are zero servers to maintain, no Linux updates, no software patches, and automated DDoS/bot protection built-in. |
| **3. How do live updates work?** | **Automated CI/CD Deployment** | Whenever a change is approved in GitHub, the hosting platform automatically detects it, builds it, tests it, and publishes it live to the world in under 30 seconds with zero downtime. |
| **4. What happens during traffic spikes?** | **Elastic Auto-Scaling** | If an Instagram reel goes viral and 50,000 shoppers visit at once, edge nodes scale automatically without slowdowns or server crashes. |
| **5. How do we test changes safely?** | **Instant Preview Deployments** | Every update generates a private preview link so the studio team can inspect changes on mobile and desktop before pushing to the live store. |
| **6. Who owns the repository?** | **Brand-Owned Identity** | The Git repository is 100% clean with zero references to outside contractors or personal emails, ensuring clean intellectual property ownership. |

---

## 📋 The 10-Milestone Functional Requirement Prompts

### Milestone 0 — Hosting & Brand Repository Strategy

**Goal:** Establish clean brand ownership of the code repository and connect zero-maintenance global edge hosting.

> **Antigravity Functional Prompt 0:**
> ```text
> I want to set up our brand's hosting infrastructure and source code repository for 'SambalKe'.
> 
> Functional Requirements:
> 1. Brand-Owned Digital Vault (GitHub Repository):
>    - Set up a clean, secure Git repository under our official brand account ('pranatid007/SambalKe').
>    - Clean Ownership: Ensure all commits and history are 100% attributed to our official brand account ('pranatid007 <pranatid007@gmail.com>'). No references to outside freelancers, personal emails, or private test accounts should exist anywhere in the history.
>    - Disaster Recovery: The repository must serve as an immutable backup. If any computer is lost, we can clone the entire brand storefront, CMS, and configurations in seconds.
> 
> 2. Zero-Maintenance Global Edge Hosting (Vercel):
>    - Connect the brand's GitHub repository directly to a zero-maintenance cloud hosting platform.
>    - Continuous Publishing: Whenever an approved update is pushed to the 'main' branch, the platform must automatically build and deploy the update live to 'https://www.sambalke.com' within seconds.
>    - Zero-Downtime Guarantee: Deployments must be atomic. Visitors should never see a half-loaded, broken, or 'maintenance' page while an update is rolling out.
>    - Global Edge Speed: Storefront assets must be automatically cached on edge servers across India, the US, and worldwide so visitors experience instantaneous page loads regardless of location.
>    - Automatic Security: The hosting platform must automatically issue and renew our free SSL security certificates (HTTPS) and provide automated DDoS mitigation.
> 
> 3. Team Collaboration & Previews:
>    - Provide private preview links for any draft updates so the studio team can review new products or design changes before making them public.
> ```

---

### Milestone 1 — Brand Identity, Luxury Styling & Storefront Foundation

**Goal:** Establish the emotional tone, artisanal narrative, luxury design system, and responsive layout of the storefront.

> **Antigravity Functional Prompt 1:**
> ```text
> I want to build an ultra-luxury artisanal e-commerce storefront called 'SambalKe'. 
> 
> Brand Narrative:
> SambalKe reimagines 800+ years of Odisha's sacred Bandha Kala (double ikat handloom weaving) into modern, high-fashion ergonomic handbags. It bridges traditional village weaver masteries from Bargarh with modern luxury sensibilities.
> 
> Visual Identity & Design Aesthetic:
> 1. Palette: Quiet luxury rooted in Indian heritage:
>    - Deep Handloom Crimson / Odisha Terracotta as the primary hero color.
>    - Warm Turmeric Gold as an artisanal accent.
>    - Natural Travertine Stone and warm silk ivory backgrounds.
>    - Deep Charcoal for crisp, high-fashion typography (avoid harsh pure blacks).
> 2. Look & Feel: Clean, tactile, and editorial like Lululemon or Apple, but infused with Indian artisanal warmth.
> 3. Performance Goal: The website must load in sub-milliseconds on mobile phones with zero lag, instant image renders, and zero framework load screens.
> 
> Layout Requirements:
> - A top announcement ticker for seasonal updates or artisan drops.
> - A floating, glass-morphism sticky header featuring our brand mark, clear navigation links, search, a currency toggle (₹ INR / $ USD), and an interactive shopping bag count.
> - An editorial Hero section featuring a high-fashion bag silhouette, evocative headline, brand story snippet, and clear call-to-action buttons ('Explore Crescent Collection' and 'Our Artisan Craft').
> - Clear visual sections ready for our collection studio, craft heritage timeline, video reels, customer love, and studio contact footer.
> ```

---

### Milestone 2 — The Interactive Bag Studio & Shopping Experience

**Goal:** An immersive, tactile bag exploration studio that lets shoppers inspect handwoven fabrics, switch editions, and order directly.

> **Antigravity Functional Prompt 2:**
> ```text
> Build the signature interactive customer shopping experience for SambalKe:
> 
> 1. Interactive Crescent Bag Studio:
> - Create a visual centerpiece where our hero Crescent handbag is staged resting on an authentic travertine stone plinth with soft morning sunlight contact shadows.
> - Below the bag, present a circular swatch matrix of different authentic Sambalpuri Ikat handloom fabric prints.
> - Swatch Behavior: When a shopper clicks any fabric swatch:
>   a) The main bag image must immediately swap to that specific print smoothly with zero page reload or jumping.
>   b) The edition badge must update automatically ('✨ Luxe Edition' for silk/master weaves vs '🌿 Premium Edition' for everyday handloom cotton).
>   c) The product title, artisan weave story, and price must update in real time.
> - Inspection Zoom: On desktop, hovering over the bag should trigger a smooth lens inspection zoom so customers can admire the handwoven threads. On mobile, allow intuitive pinch-and-explore.
> 
> 2. Global Currency Switcher:
> - Allow visitors to toggle between Indian Rupees (₹) and US Dollars ($).
> - When toggled, all product prices, discount tags, cart subtotals, and checkout messages must immediately recalculate.
> 
> 3. Dual-Layer Shopping Bag & Wishlist Drawer:
> - Customers can favorite bags (saving to a wishlist) or add them to their shopping bag.
> - Wishlist and cart items must be remembered even if the customer leaves the site and comes back months later.
> - Provide a slide-out drawer from the right showing all items, individual print names, quantities, estimated delivery times, and a dedicated text box where customers can enter a personalized note to be hand-written by our studio team on an artisan card.
> 
> 4. Direct WhatsApp Concierge Ordering:
> - Instead of forcing customers through a cold, generic checkout form, give them a prominent 'Order via WhatsApp Concierge' button.
> - Clicking this button must automatically open WhatsApp with our studio team (+91 89711 88019) with a pre-filled, beautifully formatted order summary listing the selected bags, edition tiers, fabric print names, calculated totals, and personalized gift notes.
> 
> 5. Artisanal Heritage & Video Reels:
> - A 14-day craft timeline explaining how yarn is tied, resist-dyed, and hand-loomed over two weeks.
> - An interactive Instagram Reels video gallery allowing shoppers to watch our Bargarh weavers at their looms with a lightweight modal video player.
> - Customer testimonials and a genuine handloom authenticity guarantee badge.
> - An infinitely looping, smooth promotional announcement ticker below the hero banner that pauses when hovered.
> ```

---

### Milestone 3 — WordPress-Grade Headless Studio Manager (CMS)

**Goal:** A non-technical, visual control room allowing the studio team to manage the website without developers or code deployments.

> **Antigravity Functional Prompt 3:**
> ```text
> I need a complete, standalone, WordPress-grade administrative studio manager (admin dashboard) that allows me to run my entire brand without touching code:
> 
> 1. Modular Visual Page Builder:
> - Provide a clean dashboard showing all 13 sections of the website (Announcement Bar, Hero Banner, Promotional Marquee, Crescent Bag Studio, Full Catalogue, Bespoke Orders, Artisan Lore, 14-Day Timeline, Customer Reviews, Video Reels, FAQs, Contact Footer).
> - Every section must have an instant visual On/Off toggle so I can hide or reveal seasonal sections with one click.
> - Each section must have an in-context 'Configure ⚙️' button that smoothly scrolls down and pulses an attention highlight around that section's configuration card.
> 
> 2. Product & Collection Management:
> - A comprehensive catalog table listing all handbag prints with thumbnail photos, edition labels (Luxe vs Premium), prices, and swatch triggers.
> - Ability to edit bag titles, descriptions, and swap photos.
> - Bulk Edition Pricing Editor: A master pricing card where I can change the price for all Luxe bags or all Premium bags in one place, instantly updating across the entire store.
> 
> 3. Universal Cloud Media Library:
> - A visual media gallery displaying all uploaded photos and assets.
> - A drag-and-drop image uploader where I can drop new product photography directly from my computer.
> - One-click 'Copy Link' buttons to quickly grab the URL of any photo, plus the ability to delete outdated photos.
> 
> 4. Brand Story, FAQs & Studio Settings:
> - Simple form editors to update artisan biographies, craft timeline steps, customer care FAQs, and studio contact channels (customer support email, WhatsApp concierge number, and Instagram handle).
> 
> 5. Security & Saving:
> - Secure the entire manager with a private studio master password.
> - Provide a clear 'Save All Changes to Cloud' action that confirms updates with a success alert so I always know when the live website is updated.
> ```

---

### Milestone 3B — Order Management & Customer Shipping Dispatch

**Goal:** An integrated studio order management dashboard to log customer orders, track fulfillment parameters, and notify customers with courier tracking via WhatsApp and Email in one click.

> **Antigravity Functional Prompt 3B:**
> ```text
> Add an Order Management & Customer Shipping Dispatch tab inside the Studio Manager (admin.html):
> 
> 1. Order Logging & Parameter Tracking:
> - Allow the studio team to log new orders received via WhatsApp, Instagram DM, Phone Call, or Website.
> - Track all essential order parameters:
>   a) Order Identity: Auto-generated Order ID (e.g. SBK-1001), order date, order source, and lifecycle status (Pending Crafting, Ready to Ship, Shipped, Delivered, Cancelled).
>   b) Customer Information: Full Name, Phone / WhatsApp number, Email, complete street delivery address, City, State, and PIN code.
>   c) Item Details: Bag selection dropdown (automatically filling edition tier and price from our catalog), quantity, and total amount.
>   d) Payment Details: Payment method (UPI, Bank Transfer, Card, COD) and payment status (Paid / Pending).
>   e) Artisan Gift Note: Text area for personalized messages to be hand-written on artisan cards.
>   f) Studio Notes: Private internal notes (weaver name, specific fabric batch).
> 
> 2. Courier Tracking & Fulfillment:
> - Courier Partner dropdown (Delhivery Express, Blue Dart, DTDC, India Post Speed Post, Shiprocket, DHL Express, FedEx).
> - Tracking Number / AWB input that automatically constructs the live tracking web link.
> - Shipping / Dispatch date recording.
> 
> 3. Instant Customer Shipping Notification Buttons:
> - Add a prominent '💬 WhatsApp Update' button on every shipped order.
> - Clicking this button must open WhatsApp directly with the customer's phone number with a beautifully formatted, polite dispatch notification containing the Order ID, bag name, courier name, tracking number, and live tracking link.
> - Also provide an Email notification button and a 1-click tracking details copy button.
> 
> 4. Dashboard Views & Bookkeeping:
> - Top metrics summary row: Total Orders, Pending Crafting, Shipped in Transit, and Total Studio Revenue.
> - Real-time search across customer names, phone numbers, order numbers, and tracking AWBs.
> - Filter pills: All, Pending, Ready, Shipped, Delivered.
> - One-click 'Export CSV' button to download an Excel-compatible spreadsheet of all orders for bookkeeping and courier partner pickup sheets.
> 
> 5. Secure Cloud Persistence:
> - Store orders securely in Neon Postgres with admin authentication, ensuring customer personal details (addresses, phone numbers) are never exposed to public storefront visitors.
> ```

---

### Milestone 4 — Real-Time Cloud Synchronization & 100% Uptime

**Goal:** Ensuring the storefront and studio manager stay in sync globally with zero maintenance and unbreakable reliability.

> **Antigravity Functional Prompt 4:**
> ```text
> Set up the cloud database and real-time synchronization system for SambalKe:
> 
> 1. Global Real-Time Sync:
> - Connect a modern, serverless cloud database so that whenever I update prices, change an announcement, or add a product in the Studio Manager, the live website updates instantly for every visitor worldwide.
> 
> 2. Bulletproof 100% Uptime Guarantee (Graceful Degradation):
> - The website must never crash or show an ugly database error screen to shoppers.
> - Implement a 3-tier fallback safety net:
>   a) Default Catalog: The site must have a built-in local catalog of all 36 prints and brand stories ready to display instantly.
>   b) Shopper Cache: The shopper's browser should remember recently loaded data so browsing is instant even on weak mobile connections.
>   c) Live Cloud Revalidation: In the background, the site checks for live cloud updates and refreshes the items without interrupting the user.
> - If the cloud database is ever undergoing maintenance or unreachable, the customer should still experience a fast, fully functional storefront without interruption.
> ```

---

### Milestone 5 — High-Speed Cloud Image Delivery Network

**Goal:** Delivering high-resolution product photography with sub-second speeds and zero server bottlenecks.

> **Antigravity Functional Prompt 5:**
> ```text
> Set up a high-performance cloud asset storage system for SambalKe:
> 
> 1. Fast Global Asset Storage:
> - All 200+ high-resolution product photos, circular fabric swatches, artisan portraits, and brand assets must be hosted on a global cloud content delivery network (CDN).
> - Images must load lightning-fast on mobile devices across India, the US, and worldwide with automatic edge caching.
> 
> 2. Clean, Permanent URLs:
> - Image links should have clean, readable, canonical paths (e.g., /images/products/luxe_crimson_passapalli.jpg) rather than messy, temporary strings, ensuring they can be safely shared and indexed by search engines.
> 
> 3. Automated Asset Migration:
> - Provide an automated migration script that can transfer all our product photos into the cloud storage in parallel, verify that every image uploaded with zero corruption, and automatically update all website links to point to the new high-speed storage.
> ```

---

### Milestone 6 — Custom Domain, Clean Redirection & Edge Security

**Goal:** Connecting the official brand domain with SSL encryption, canonical redirection, and bot protection.

> **Antigravity Functional Prompt 6:**
> ```text
> Configure our custom domain 'sambalke.com' for production:
> 
> 1. Production Storefront Address:
> - Link our official domain 'www.sambalke.com' as the primary storefront address with an automatic, free SSL security certificate (HTTPS).
> 
> 2. Canonical Domain Redirection:
> - When a customer types 'sambalke.com' (without www), it must instantly and permanently redirect (HTTP 308) to 'https://www.sambalke.com/'. This ensures brand consistency and prevents Google from penalizing us for duplicate content.
> 
> 3. Cloudflare DNS & Proxy Protection:
> - Configure Cloudflare DNS records to direct traffic directly to our hosting platform.
> - Ensure the records are configured as 'DNS Only' to allow direct SSL issuance and prevent 'Proxy Loop' or DDOS mitigation conflicts.
> - Remove any old parking IP addresses or conflicting records so the domain resolves cleanly worldwide.
> ```

---

### Milestone 7 — Zero-Cost Business Email Infrastructure (`info@sambalke.com`)

**Goal:** Inbound forwarding and authenticated outbound replies directly inside personal Gmail without paid subscriptions.

> **Antigravity Functional Prompt 7:**
> ```text
> Set up a professional business email address for our brand at 'info@sambalke.com':
> 
> 1. Inbound Customer Emails (Cloudflare Email Routing):
> - Whenever a customer, wholesale partner, or press contact sends an email to 'info@sambalke.com' (or 'care@sambalke.com'), it must immediately forward straight into my personal Gmail inbox for free.
> - Configure Cloudflare Email Routing with destination address verification and custom address routing rules.
> 
> 2. Outbound Replying & Sending from Gmail (Send-As):
> - When I reply to a customer from my personal Gmail, the customer must see 'From: info@sambalke.com' (SambalKe Studio) — NOT my personal Gmail address.
> - Connect an authenticated outbound SMTP relay service (e.g. Brevo) to Gmail's 'Send mail as' setting so outbound messages are properly sent.
> 
> 3. 100% Deliverability & Anti-Spam Security:
> - Configure all essential domain security records in Cloudflare DNS:
>   a) Unified SPF record authorizing both Cloudflare forwarding and our outbound sending service.
>   b) Cryptographic DKIM keys so recipient mailboxes (Gmail, Yahoo, Outlook) verify the email is authentic.
>   c) A DMARC policy so our emails land straight in the customer's inbox and never get dumped into the Spam/Junk folder.
> 
> 4. Website Integration:
> - Add a direct, clickable 'info@sambalke.com' contact link in the website footer alongside our WhatsApp and Instagram links, and set it as the default studio email in the Studio Manager.
> ```

---

### Milestone 8 — Search Engine Discovery & Social Share Cards

**Goal:** High-conversion social preview cards on WhatsApp, iMessage, and Twitter, with Google Image indexing.

> **Antigravity Functional Prompt 8:**
> ```text
> Optimize SambalKe for search engines and social media sharing:
> 
> 1. High-Converting Social Share Cards (OpenGraph & Twitter):
> - When anyone shares a link to 'sambalke.com' on WhatsApp, iMessage, Instagram, Facebook, or Twitter/X, a rich, editorial preview card must automatically appear.
> - The card must feature our flagship Crimson Passapalli handbag photo, our verified brand title ('SambalKe — Sambalpuri, Reimagined | Handcrafted Artisanal Bags'), and an evocative description.
> 
> 2. Search Engine Crawler Directives (robots.txt):
> - Provide a clean robots.txt file that invites search engines to index our storefront, product collections, and heritage pages, while keeping the administrative studio manager (/admin.html) and internal APIs protected from public indexing.
> 
> 3. Google Image Sitemap:
> - Generate a comprehensive sitemap.xml featuring rich Google Image extensions for every one of our 36 handcrafted bags and our brand logo, ensuring Google Image Search shows our products to shoppers searching for authentic Indian handloom luxury.
> ```

---

### Milestone 9 — Automated Cloud Publishing & Source Repository Hygiene

**Goal:** Clean version control, single brand author identity, and zero-downtime automated publishing.

> **Antigravity Functional Prompt 9:**
> ```text
> Set up a professional automated publishing pipeline for SambalKe:
> 
> 1. Clean Author Identity:
> - Ensure all repository history and future commits are 100% attributed to our official brand account ('pranatid007 <pranatid007@gmail.com>'), eliminating any historical references to older or personal accounts.
> 
> 2. Automated Zero-Downtime Deployment:
> - Connect our GitHub repository directly to our cloud hosting platform.
> - Every time we approve a change on the main branch, the platform must automatically build, test, and deploy the update live to 'https://www.sambalke.com' within seconds with zero website downtime.
> 
> 3. Local Workspace Organization:
> - Ensure our local development directory is cleanly organized under 'sambalke/' with distinct folders for original raw catalogues ('SambalKe-catalogues/') to prevent naming collisions.
> ```

---

## ⚡ Master Quick-Reference Sequence (Milestones 0 through 9)

| Step | Milestone | Functional Deliverable | Customer / Business Outcome |
| :---: | :--- | :--- | :--- |
| **00** | Hosting & Repository | Brand GitHub digital vault, zero-maintenance Vercel edge cloud | Immutable IP ownership; zero-downtime automated publishing |
| **01** | Brand Vision & Styling | Luxury terracotta/gold theme, fluid typography, sticky header | High-fashion editorial look; sub-second mobile page loads |
| **02** | Interactive Studio | Travertine plinth canvas, Ikat swatch matrix, WhatsApp cart | Tactile bag exploration, custom gift cards, WhatsApp orders |
| **03** | Visual Studio Manager | 13-section visual page builder, bulk pricing editor | Founder can run the website without developers or coding |
| **03B** | Order Fulfillment & Tracking | Customer order logging, courier tracking, 1-click WhatsApp dispatch | Complete studio order tracking and customer updates |
| **04** | Real-Time Sync & Uptime | Global cloud database, 3-tier offline fallback | Instant global updates; site never crashes even if offline |
| **05** | High-Speed Media CDN | 200+ assets hosted on global edge CDN with clean URLs | Photos load instantly across India, US, and worldwide |
| **06** | Custom Domain & Routing | `sambalke.com` 308 redirect to `www.sambalke.com` | Official brand domain with direct SSL and DDoS protection |
| **07** | Professional Business Email | Inbound Cloudflare routing + Brevo SMTP Send-As | Receive and reply as `info@sambalke.com` in Gmail for free |
| **08** | SEO & Social Preview Cards | OpenGraph cards for WhatsApp/iMessage, image sitemap | High-conversion preview cards and Google image indexing |
| **09** | Automated Publishing | Single-author Git commits, automated cloud CI/CD | One-click updates published live with zero downtime |

---

## 🔄 Living Document Protocol

To ensure this functional playbook remains evergreen as SambalKe expands:
1. **New Customer Features:** When adding capabilities like online credit card payments, international courier calculators, or SMS order tracking, draft the customer experience and user journey in a new Milestone section first.
2. **New Business Email Channels:** When creating team aliases (e.g. `orders@sambalke.com`, `press@sambalke.com`), update Milestone 7.
3. **Dual-Format Parity:** Both the Markdown document (`ANTIGRAVITY_BUILD_PLAYBOOK.md`) and Word document (`SambalKe_Antigravity_Master_Build_Playbook.docx`) are maintained together.
