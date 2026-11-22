/**
 * Migrate All Local Images to Vercel Blob Storage CDN
 *
 * Usage:
 *   node scripts/migrate-to-blob.mjs
 *
 * Features:
 *   - Concurrent parallel uploads (6 at a time) for high speed.
 *   - Clean 1-to-1 canonical path mapping (addRandomSuffix: false).
 *   - Resumable: saves progress to blob-migration-map.json.
 *   - Auto-replaces all image links across data.js, index.html, admin.html, styles.css, app.js, admin.js.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { put } from '@vercel/blob';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT_DIR, 'images');
const MAP_FILE = path.join(ROOT_DIR, 'scripts', 'blob-migration-map.json');

// 1. Resolve BLOB token
let token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  for (const envFile of ['.env.local', '.env']) {
    const fullPath = path.join(ROOT_DIR, envFile);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const match = content.match(/BLOB_READ_WRITE_TOKEN\s*=\s*["']?([^"'\r\n]+)["']?/);
      if (match) {
        token = match[1].trim();
        break;
      }
    }
  }
}

if (!token) {
  console.error('\n❌ ERROR: BLOB_READ_WRITE_TOKEN is required in .env.local or .env');
  process.exit(1);
}

console.log('Using Vercel Blob Token:', token.substring(0, 22) + '...');

// 2. Load existing migration map (for resuming)
let migrationMap = {};
if (fs.existsSync(MAP_FILE)) {
  try {
    migrationMap = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8'));
    console.log(`Loaded ${Object.keys(migrationMap).length} previously uploaded images from cache.`);
  } catch (e) {
    migrationMap = {};
  }
}

// 3. Collect all files in images/
function getFilesRecursively(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (file.startsWith('.')) continue;
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(filePath));
    } else {
      results.push(filePath);
    }
  }
  return results;
}

const allImageFiles = getFilesRecursively(IMAGES_DIR);
console.log(`Total files to migrate: ${allImageFiles.length}`);

// 4. Parallel Upload Queue
const CONCURRENCY = 6;
let completed = 0;
let errors = 0;

async function uploadSingle(fullPath) {
  const relFromRoot = path.relative(ROOT_DIR, fullPath).replace(/\\/g, '/'); // e.g. "images/products/luxe_crimson.jpg"
  const blobPath = relFromRoot;

  if (migrationMap[relFromRoot]) {
    completed++;
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  let contentType = 'image/jpeg';
  if (ext === '.png') contentType = 'image/png';
  else if (ext === '.svg') contentType = 'image/svg+xml';
  else if (ext === '.webp') contentType = 'image/webp';
  else if (ext === '.json') contentType = 'application/json';

  try {
    const fileBuffer = fs.readFileSync(fullPath);
    const blob = await put(blobPath, fileBuffer, {
      access: 'public',
      token,
      contentType,
      addRandomSuffix: false
    });

    migrationMap[relFromRoot] = blob.url;
    completed++;
    console.log(`[${completed}/${allImageFiles.length}] ✓ ${relFromRoot} -> ${blob.url}`);

    if (completed % 10 === 0) {
      fs.writeFileSync(MAP_FILE, JSON.stringify(migrationMap, null, 2));
    }
  } catch (err) {
    errors++;
    console.error(`[FAIL] ${relFromRoot}: ${err.message}`);
  }
}

async function runPool(items, limit, fn) {
  const executing = new Set();
  for (const item of items) {
    const p = Promise.resolve().then(() => fn(item)).then(() => executing.delete(p));
    executing.add(p);
    if (executing.size >= limit) {
      await Promise.race(executing);
    }
  }
  await Promise.all(executing);
}

async function main() {
  console.log(`\nStarting concurrent upload (concurrency: ${CONCURRENCY})...\n`);
  const startTime = Date.now();
  await runPool(allImageFiles, CONCURRENCY, uploadSingle);
  fs.writeFileSync(MAP_FILE, JSON.stringify(migrationMap, null, 2));

  const duration = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n======================================================`);
  console.log(`Upload phase finished in ${duration}s!`);
  console.log(`Completed: ${completed}, Failed: ${errors}`);
  console.log(`Total mapped URLs: ${Object.keys(migrationMap).length}`);
  console.log(`======================================================\n`);

  if (errors > 0) {
    console.error(`⚠️ ${errors} files failed. Please re-run to retry failed files.`);
    process.exit(1);
  }

  // 5. Replace references in codebase
  console.log('Replacing relative image references across codebase...');
  const filesToUpdate = [
    'data.js',
    'index.html',
    'admin.html',
    'styles.css',
    'app.js',
    'admin.js'
  ];

  // Sort keys descending by length so longer paths match first
  const sortedKeys = Object.keys(migrationMap).sort((a, b) => b.length - a.length);

  for (const relFile of filesToUpdate) {
    const fullPath = path.join(ROOT_DIR, relFile);
    if (!fs.existsSync(fullPath)) continue;

    let content = fs.readFileSync(fullPath, 'utf8');
    let replacementCount = 0;

    for (const oldPath of sortedKeys) {
      const newUrl = migrationMap[oldPath];
      if (content.includes(oldPath)) {
        const occurrences = content.split(oldPath).length - 1;
        content = content.split(oldPath).join(newUrl);
        replacementCount += occurrences;
      }
    }

    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`✓ ${relFile}: replaced ${replacementCount} references.`);
  }

  console.log('\n🎉 ALL image references successfully replaced with Vercel Blob CDN URLs!');
}

main().catch(err => {
  console.error('Fatal error in migration:', err);
  process.exit(1);
});
