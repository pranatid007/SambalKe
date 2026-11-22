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
          <img src="${asset.url}" alt="${filename}" class="media-card-img" loading="lazy" onerror="this.src='https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg'">
          <span class="media-card-badge">${tag}</span>
        </div>
        <div class="media-card-info">
          <span class="media-card-name" title="${filename}">${filename}</span>
          ${asset.productName ? `<span class="media-card-meta">${asset.productName}</span>` : ''}
          <div class="media-card-actions">
            <button class="btn-copy-cdn" data-url="${asset.url}" onclick="copyMediaCdnUrl(this)">
              <span>📋</span> Copy CDN URL
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function copyMediaCdnUrl(btn) {
  if (!btn) return;
  const url = btn.getAttribute('data-url');
  if (!url) return;

  navigator.clipboard.writeText(url).then(() => {
    btn.classList.add('copied');
    btn.innerHTML = '<span>✓</span> Copied!';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = '<span>📋</span> Copy CDN URL';
    }, 2000);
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

/* ==========================================================================
   Universal Media Picker (WordPress-Style Asset Chooser)
   ========================================================================== */
let mediaPickerTargetInputId = null;
let mediaPickerPreviewImgId = null;
let mediaPickerFilter = 'all';
let mediaPickerSearchQuery = '';

function openMediaPicker(targetInputId, previewImgId) {
  mediaPickerTargetInputId = targetInputId;
  mediaPickerPreviewImgId = previewImgId;
  mediaPickerSearchQuery = '';
  mediaPickerFilter = 'all';

  let modal = document.getElementById('universalMediaPickerModal');
  if (!modal) {
    createMediaPickerModalDom();
    modal = document.getElementById('universalMediaPickerModal');
  }

  // Ensure assets are harvested
  if (!window.AdminState.mediaList || window.AdminState.mediaList.length === 0) {
    loadMediaLibrary().then(() => {
      renderMediaPickerItems();
    });
  } else {
    renderMediaPickerItems();
  }

  modal.classList.add('show');
}

function closeMediaPicker() {
  const modal = document.getElementById('universalMediaPickerModal');
  if (modal) modal.classList.remove('show');
}

function createMediaPickerModalDom() {
  const div = document.createElement('div');
  div.id = 'universalMediaPickerModal';
  div.className = 'media-picker-modal-backdrop';
  div.innerHTML = `
    <div class="media-picker-modal-window">
      <div class="media-picker-header">
        <div class="media-picker-title">
          <h3>Choose from Media Library</h3>
          <p>Click any photo to instantly assign it to your selected field</p>
        </div>
        <button type="button" class="media-picker-close-btn" onclick="closeMediaPicker()">&times;</button>
      </div>

      <div class="media-picker-toolbar">
        <input type="text" class="media-picker-search" placeholder="Search images by name..." oninput="onMediaPickerSearch(this.value)">
        <div style="display: flex; gap: 0.4rem;">
          <button type="button" class="media-filter-chip active" onclick="setMediaPickerFilter('all', this)">All</button>
          <button type="button" class="media-filter-chip" onclick="setMediaPickerFilter('bag', this)">Bags</button>
          <button type="button" class="media-filter-chip" onclick="setMediaPickerFilter('swatch', this)">Swatches</button>
        </div>
      </div>

      <div class="media-picker-body">
        <div class="media-picker-grid" id="mediaPickerGrid">
          <!-- Items injected here -->
        </div>
      </div>

      <div class="media-picker-footer">
        <span id="mediaPickerItemCount">Loading assets...</span>
        <button type="button" class="admin-btn admin-btn-outline" onclick="closeMediaPicker()">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(div);

  // Close on backdrop click
  div.addEventListener('click', (e) => {
    if (e.target === div) closeMediaPicker();
  });
}

function setMediaPickerFilter(filter, btn) {
  mediaPickerFilter = filter;
  const modal = document.getElementById('universalMediaPickerModal');
  if (modal) {
    modal.querySelectorAll('.media-filter-chip').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');
  }
  renderMediaPickerItems();
}

function onMediaPickerSearch(val) {
  mediaPickerSearchQuery = (val || '').toLowerCase();
  renderMediaPickerItems();
}

function renderMediaPickerItems() {
  const grid = document.getElementById('mediaPickerGrid');
  const countEl = document.getElementById('mediaPickerItemCount');
  if (!grid) return;

  const assets = window.AdminState.mediaList || [];
  const filtered = assets.filter(asset => {
    const name = (asset.pathname || asset.url || '').toLowerCase();
    if (mediaPickerSearchQuery && !name.includes(mediaPickerSearchQuery)) {
      return false;
    }
    if (mediaPickerFilter === 'bag' && asset.type !== 'bag') return false;
    if (mediaPickerFilter === 'swatch' && asset.type !== 'swatch') return false;
    return true;
  });

  if (countEl) countEl.textContent = `${filtered.length} photos ready in library`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--admin-text-muted);">
        No matching photos found in Media Library.
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(a => {
    const rawName = a.pathname || a.url.split('/').pop() || 'photo';
    const cleanName = rawName.replace(/^images\//, '');
    return `
      <div class="media-picker-item" onclick="selectMediaItem('${a.url}')" title="Select: ${cleanName}">
        <img src="${a.url}" class="media-picker-item-thumb" alt="${cleanName}" loading="lazy">
        <span class="media-picker-item-name">${cleanName}</span>
      </div>
    `;
  }).join('');
}

function selectMediaItem(url) {
  if (mediaPickerTargetInputId) {
    const input = document.getElementById(mediaPickerTargetInputId);
    if (input) {
      input.value = url;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  if (mediaPickerPreviewImgId) {
    const img = document.getElementById(mediaPickerPreviewImgId);
    if (img) img.src = url;
  }
  closeMediaPicker();
  showToast('✓ Image selected from Media Library');
}
