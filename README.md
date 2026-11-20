# Handcrafted Handbag Storefront

A responsive e-commerce web storefront for handcrafted bags and textiles.

## Overview

This project is a lightweight, zero-dependency static web application built with semantic HTML5, modern CSS3, and vanilla JavaScript.

### Core Features

- **Product Catalog**: Responsive grid layout with search, category filtering, and detailed quick view modals.
- **Custom Product Configurator**: Matrix-based silhouette and motif selector with live image switching and quote calculation.
- **State Persistence**: Dual-layer storage synchronization utilizing `localStorage` and browser cookies for persistent wishlist and cart items across reloads.
- **Currency Switcher**: Real-time price conversion between INR and USD.
- **Direct Messaging Integration**: WhatsApp direct inquiry links with prefilled product details and cart summaries.
- **Asset Optimization**: Multi-resolution favicon suite and responsive image layout.

## File Structure

- `index.html`: Main page layout and UI components.
- `styles.css`: Design tokens, layout styling, and animations.
- `app.js`: Application logic, configurator matrix, and storage handlers.
- `data.js`: Structured product catalogue and configuration data.
- `images/`: Product photography and media assets.

## Running Locally

Run a local HTTP server from the root directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in a web browser.
