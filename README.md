# SambalKe — Modern Handbags Handcrafted with Love

A bespoke, responsive luxury e-commerce web storefront for Sambalpuri handloom handbags and textiles.

## Overview

SambalKe reimagines 800+ years of Odisha's Bandha Kala (double ikat handloom) into modern, ergonomic silhouettes. This project is a lightweight, zero-dependency static web application built with semantic HTML5, modern CSS3, and vanilla JavaScript.

### Core Features

- **Lululemon-Style Interactive Bag Studio**: Interactive crescent bag showcase with 21 circular swatches representing authentic studio weaves. Click any circular print to dynamically update the high-res studio photograph, tier badge, and pricing.
- **Two Distinct Craftsmanship Tiers**:
  - ✨ **Luxe Edition (₹2,990)**: 15 intricate, high-density double ikat weaves (+20% value).
  - 🌿 **Premium Edition (₹2,490)**: 6 foundational Winter Sweet collection weaves.
- **100% Consistent Studio Photography**: Every product card, modal, and swatch is unified around authentic 1084x1451 high-resolution studio photographs featuring consistent off-white cyclorama backdrops (`#F9F8F6`), studio key lighting, and curved vegan black leather shoulder straps.
- **Rock-Solid Wishlist & Favorites System**:
  - Top-right heart icon opens a dedicated slide-out drawer displaying all favorited bags.
  - Universal item resolver supports products from both the catalog grid and the interactive studio showcase.
  - Dual-layer storage synchronization utilizing `localStorage` and 1-year browser cookies (`SameSite=Lax`).
  - Single-click **"Move to Bag"**, **"Move All Favorites to Bag"**, and direct WhatsApp inquiry link.
- **Currency Switcher**: Real-time price conversion between INR (₹) and USD ($).
- **Direct WhatsApp Ordering**: Direct order and inquiry integration to `+918971188019` with prefilled bag details, custom messages, and gift notes.
- **Asset Optimization**: Multi-resolution favicon suite and responsive image layout.

## File Structure

- `index.html`: Main page layout, navigation, interactive bag studio, product grid, and slide-out drawers.
- `styles.css`: Luxury design tokens, typography, grid layouts, animations, and responsive drawer styles.
- `app.js`: Application logic, universal item resolver, wishlist/cart state managers, and dual-layer cookie persistence.
- `data.js`: Structured catalogue of 21 authentic studio weaves and 12 featured bags.
- `images/`: High-resolution product photography, circular swatches, and branding assets.

## Running Locally

Run a local HTTP server from the `website1` directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your web browser.
