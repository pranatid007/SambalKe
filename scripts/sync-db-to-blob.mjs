import fs from 'fs';
import { put } from '@vercel/blob';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MAP_FILE = path.join(ROOT_DIR, 'scripts', 'blob-migration-map.json');
const migrationMap = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8'));

// Read BLOB_READ_WRITE_TOKEN from .env.local
const envContent = fs.readFileSync(path.join(ROOT_DIR, '.env.local'), 'utf8');
const tokenMatch = envContent.match(/BLOB_READ_WRITE_TOKEN="?([^"\r\n]+)/);
const token = tokenMatch ? tokenMatch[1].trim() : null;

async function syncDb() {
  console.log('Fetching live catalogue from Neon via /api/products...');
  const resp = await fetch('https://sambhalkeweb.vercel.app/api/products');
  const cloudData = await resp.json();

  let prints = cloudData.prints || [];
  let otherProducts = cloudData.other_products || [];
  let editionPricing = cloudData.edition_pricing || {};

  console.log(`Found ${prints.length} prints and ${otherProducts.length} other products in Neon DB.`);

  let replacedCount = 0;

  async function fixImageValue(val, filenamePrefix = 'custom') {
    if (!val || typeof val !== 'string') return val;

    // Check if it's in migrationMap
    if (migrationMap[val]) {
      replacedCount++;
      return migrationMap[val];
    }

    // Check if it starts with images/
    if (val.startsWith('images/')) {
      replacedCount++;
      return `https://6hfax9z8veommp0v.public.blob.vercel-storage.com/${val}`;
    }

    // Check if it's a dataUrl (base64)
    if (val.startsWith('data:image/')) {
      console.log(`Found base64 image, uploading to Vercel Blob...`);
      try {
        const matches = val.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches) {
          const contentType = matches[1];
          const buffer = Buffer.from(matches[2], 'base64');
          const ext = contentType.includes('png') ? '.png' : '.jpg';
          const filename = `products/${filenamePrefix}-${Date.now()}${ext}`;

          const blob = await put(filename, buffer, {
            access: 'public',
            token,
            contentType,
            addRandomSuffix: false
          });

          console.log(`✓ Base64 converted to Blob URL: ${blob.url}`);
          replacedCount++;
          return blob.url;
        }
      } catch (err) {
        console.error('Error uploading base64 to blob:', err.message);
      }
    }

    return val;
  }

  // Update prints
  for (let i = 0; i < prints.length; i++) {
    const item = prints[i];
    item.image = await fixImageValue(item.image, `print-${item.id}`);
    item.swatch = await fixImageValue(item.swatch, `swatch-${item.id}`);

    if (item.views) {
      if (item.views.studio) item.views.studio = await fixImageValue(item.views.studio, `studio-${item.id}`);
      if (item.views.front) item.views.front = await fixImageValue(item.views.front, `front-${item.id}`);
      if (item.views.back) item.views.back = await fixImageValue(item.views.back, `back-${item.id}`);
      if (item.views.side) item.views.side = await fixImageValue(item.views.side, `side-${item.id}`);
      if (item.views.bottom) item.views.bottom = await fixImageValue(item.views.bottom, `bottom-${item.id}`);
    }
  }

  // Update other_products
  for (let i = 0; i < otherProducts.length; i++) {
    const item = otherProducts[i];
    item.image = await fixImageValue(item.image, `other-${item.id}`);
    item.swatch = await fixImageValue(item.swatch, `swatch-${item.id}`);
    if (item.views) {
      if (item.views.front) item.views.front = await fixImageValue(item.views.front, `other-front-${item.id}`);
      if (item.views.back) item.views.back = await fixImageValue(item.views.back, `other-back-${item.id}`);
      if (item.views.side) item.views.side = await fixImageValue(item.views.side, `other-side-${item.id}`);
      if (item.views.bottom) item.views.bottom = await fixImageValue(item.views.bottom, `other-bottom-${item.id}`);
    }
  }

  console.log(`Replaced ${replacedCount} image paths with Blob CDN URLs!`);

  console.log('Pushing updated catalogue to Neon Postgres via /api/products...');
  const saveResp = await fetch('https://sambhalkeweb.vercel.app/api/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer sambalke2026'
    },
    body: JSON.stringify({
      prints,
      other_products: otherProducts,
      edition_pricing: editionPricing
    })
  });

  const saveResult = await saveResp.json();
  console.log('Neon DB update result:', saveResult);
}

syncDb().catch(console.error);
