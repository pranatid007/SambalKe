# SambalKe — Modern Handbags Handcrafted with Love

A bespoke, responsive luxury e-commerce web storefront for Sambalpuri handloom handbags and textiles.

## Overview

SambalKe reimagines 800+ years of Odisha's Bandha Kala (double ikat handloom) into modern, ergonomic silhouettes. This project is a lightweight, zero-dependency static web application built with semantic HTML5, modern CSS3, and vanilla JavaScript.

### Core Features

- **Lululemon-Style Interactive Bag Studio**: Centerpiece product experience showcasing our signature Everyday Crescent Hobo across all 36 authentic weaves. Click any circular print swatch to dynamically change the bag in real time, view tier badge, and update pricing.
- **Two Distinct Craftsmanship Tiers (All 36 Weaves)**:
  - ✨ **Luxe Edition (₹2,990)**: 16 intricate, high-density double ikat weaves (+20% value).
  - 🌿 **Premium Edition (₹2,490)**: 20 heritage and Winter Sweet collection weaves.
- **Editorial Travertine Stone Staging**: All bag photographs are staged resting on a luxury travertine stone plinth with warm morning sunlight, natural contact shadows, and lime-washed architectural textures for an authentic, tangible photoshoot aesthetic.
- **Zero Redundant Repetitions**: Clean storefront flow without duplicate sub-grids beneath the interactive studio, transitioning smoothly into the artisan heritage, trending reels, and customer community.
- **Rock-Solid Wishlist & Favorites System**:
  - Top-right heart icon opens a dedicated slide-out drawer displaying all favorited bags with instant thumbnail, tier pill, and price.
  - Universal item resolver supports products from both direct weaves and custom configurations.
  - Dual-layer storage synchronization utilizing `localStorage` and 1-year browser cookies (`SameSite=Lax`).
  - Single-click **"Move to Bag"**, **"Move All Favorites to Bag 👜"**, and direct WhatsApp inquiry link.
- **Currency Switcher**: Real-time price conversion between INR (₹) and USD ($).
- **Direct WhatsApp Ordering**: Direct order and inquiry integration to `+918971188019` with prefilled bag details, custom messages, and gift notes.
- **Asset Optimization**: Multi-resolution favicon suite and responsive image layout.

## File Structure

- `index.html`: Main page layout, navigation, interactive bag studio, and slide-out drawers.
- `styles.css`: Luxury design tokens, typography, grid layouts, animations, and responsive drawer styles.
- `app.js`: Application logic, universal item resolver, wishlist/cart state managers, and dual-layer cookie persistence.
- `data.js`: Structured catalogue of all 36 authentic studio weaves.
- `images/`: High-resolution product photography on stone plinths, circular swatches, and branding assets.

## Running Locally

Run a local HTTP server from the `website1` directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your web browser.
