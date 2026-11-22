/**
 * SambalKe Studio Manager — Tab: Media Library (Vercel Blob Cloud Assets)
 */

let mediaFilter = 'all';
let mediaSearchQuery = '';

async function loadMediaLibrary() {
  const grid = document.getElementById('mediaGrid');
  const countEl = document.getElementById('mediaCount');
  if (!grid) return;

  grid.innerHTML = `
    <div style="grid-column: 1 / -1; padding: 3rem; text-align: center; color: var(--admin-text-muted);">
      <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⏳</div>
      Loading cloud media assets from Vercel Blob CDN...
    </div>
  `;

  let assets = [];
  const seenUrls = new Set();

  // 1. Fetch from /api/media (Vercel Blob CDN)
  try {
    const creds = getAdminCredentials();
    const resp = await fetch('/api/media', {
      headers: {
        'Authorization': `Bearer ${creds.password}`
      }
    });

    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data.blobs)) {
        data.blobs.forEach(b => {
          if (!seenUrls.has(b.url)) {
            seenUrls.add(b.url);
            assets.push({
              url: b.url,
              pathname: b.pathname || b.url.split('/').pop(),
              size: b.size,
              uploadedAt: b.uploadedAt
            });
          }
        });
      }
    }
  } catch (err) {
    console.warn("Could not fetch remote blob list, compiling from catalogue:", err);
  }

  // 2. Also harvest all images in catalogue to guarantee 100% asset coverage
  const allProds = [...window.AdminState.printsList, ...window.AdminState.otherProductsList];
  allProds.forEach(p => {
    if (p.image && !seenUrls.has(p.image)) {
      seenUrls.add(p.image);
      assets.push({
        url: p.image,
        pathname: p.image.split('/').pop(),
        productName: p.name,
        type: 'bag'
      });
    }
    if (p.swatch && !seenUrls.has(p.swatch)) {
      seenUrls.add(p.swatch);
      assets.push({
        url: p.swatch,
        pathname: p.swatch.split('/').pop(),
        productName: p.name,
        type: 'swatch'
      });
    }
  });

  // Always include brand logo
  const brandLogo = `${VERCEL_BLOB_BASE}/images/brand_logo.jpg`;
  if (!seenUrls.has(brandLogo)) {
    assets.unshift({
      url: brandLogo,
      pathname: 'brand_logo.jpg',
      type: 'brand'
    });
  }

  window.AdminState.mediaList = assets;
  renderMediaGrid();
}

function renderMediaGrid() {
  const grid = document.getElementById('mediaGrid');
  const countEl = document.getElementById('mediaCount');
  if (!grid) return;

  const filtered = window.AdminState.mediaList.filter(asset => {
    const name = (asset.pathname || asset.url || '').toLowerCase();

    // Search filter
    if (mediaSearchQuery) {
      const q = mediaSearchQuery.toLowerCase();
      if (!name.includes(q) && !(asset.productName || '').toLowerCase().includes(q)) {
        return false;
      }
    }

    // Category chip filter
    if (mediaFilter === 'bags') {
      if (name.includes('swatch')) return false;
    } else if (mediaFilter === 'swatches') {
      if (!name.includes('swatch') && asset.type !== 'swatch') return false;
    } else if (mediaFilter === 'brand') {
      if (!name.includes('brand') && !name.includes('logo')) return false;
    }

    return true;
  });

  if (countEl) countEl.textContent = `${filtered.length} Assets Found`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 3rem; text-align: center; color: var(--admin-text-muted);">
        No media assets match "${mediaSearchQuery || mediaFilter}".
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map((asset, idx) => {
    const filename = asset.pathname ? asset.pathname.split('/').pop() : 'image.jpg';
    const isSwatch = filename.includes('swatch') || asset.type === 'swatch';
    const tag = isSwatch ? 'Swatch' : (filename.includes('logo') ? 'Brand' : 'Photo');

    return `
      <div class="media-card">
        <div class="media-card-thumb-wrap">
          <img src="${asset.url}" alt="${filename}" class="media-card-img" loading="lazy" onerror="this.src='https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg'">
          <span class="media-card-badge">${tag}</span>
        </div>
        <div class="media-card-info">
          <span class="media-card-name" title="${filename}">${filename}</span>
          ${asset.productName ? `<span class="media-card-meta">${asset.productName}</span>` : ''}
          <div class="media-card-actions">
            <button class="btn-copy-cdn" id="copyBtn_${idx}" onclick="copyMediaCdnUrl('${asset.url}', 'copyBtn_${idx}')">
              <span>📋</span> Copy CDN URL
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function copyMediaCdnUrl(url, btnId) {
  navigator.clipboard.writeText(url).then(() => {
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.classList.add('copied');
      btn.innerHTML = '<span>✓</span> Copied!';
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = '<span>📋</span> Copy CDN URL';
      }, 2000);
    }
    showToast('✓ CDN URL copied to clipboard');
  }).catch(() => {
    prompt('Copy this CDN URL:', url);
  });
}

function filterMedia(type, btn) {
  mediaFilter = type;
  document.querySelectorAll('.media-filter-chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderMediaGrid();
}

function onMediaSearchInput(val) {
  mediaSearchQuery = val;
  renderMediaGrid();
}

/* Bulk Media Upload Handler */
async function handleBulkMediaFiles(files) {
  if (!files || files.length === 0) return;

  const validFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
  if (validFiles.length === 0) {
    alert('Please drop valid image files (JPG, PNG, WebP).');
    return;
  }

  showToast(`Uploading ${validFiles.length} images to Vercel Blob...`);

  let successCount = 0;
  for (const file of validFiles) {
    try {
      const url = await uploadFileToBlob(file);
      window.AdminState.mediaList.unshift({
        url,
        pathname: file.name,
        type: file.name.includes('swatch') ? 'swatch' : 'bag'
      });
      successCount++;
    } catch (err) {
      console.error('Failed to upload file:', file.name, err);
    }
  }

  renderMediaGrid();
  showToast(`✓ Uploaded ${successCount} of ${validFiles.length} images to CDN.`);
}
