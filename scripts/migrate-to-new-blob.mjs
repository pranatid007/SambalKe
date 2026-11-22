import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { put } from '@vercel/blob';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MAP_FILE = path.join(__dirname, 'blob-migration-map.json');

const NEW_TOKEN = 'vercel_blob_rw_6hFax9z8vEommP0V_atiorE2Cj9c8zO72Er8WqUyu43O2rM';
const OLD_BASE = 'https://svmvajktxq5173vq.public.blob.vercel-storage.com';
const NEW_BASE = 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com';

const map = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8'));
const entries = Object.entries(map);

console.log(`Starting migration of ${entries.length} images to new Vercel Blob store...`);

let completed = 0;
let errors = 0;
const CONCURRENCY = 10;

async function migrateOne([relPath, oldUrl]) {
  try {
    const resp = await fetch(oldUrl);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const buffer = Buffer.from(await resp.arrayBuffer());
    
    await put(relPath, buffer, {
      access: 'public',
      addRandomSuffix: false,
      token: NEW_TOKEN
    });
    completed++;
    if (completed % 20 === 0 || completed === entries.length) {
      console.log(`Progress: ${completed}/${entries.length} images migrated (${Math.round(completed/entries.length*100)}%)`);
    }
  } catch (err) {
    errors++;
    console.error(`Failed ${relPath}:`, err.message);
  }
}

async function run() {
  const queue = [...entries];
  const workers = Array(CONCURRENCY).fill(0).map(async () => {
    while (queue.length > 0) {
      const item = queue.shift();
      if (item) await migrateOne(item);
    }
  });

  await Promise.all(workers);
  console.log(`\n🎉 Migration Complete! Successfully migrated: ${completed}, Errors: ${errors}`);
}

run();
