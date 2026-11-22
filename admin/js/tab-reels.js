/**
 * SambalKe Studio Manager — Tab: Instagram Reels Manager
 */

let activeEditingReelId = null;

function renderReelsTab() {
  const container = document.getElementById('reelsGridContainer');
  const countEl = document.getElementById('reelsCountBadge');
  if (!container) return;

  const reels = window.AdminState.reelsList || [];
  if (countEl) countEl.textContent = `${reels.length} Reels Active`;

  if (reels.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 3rem; text-align: center; color: var(--admin-text-muted);">
        No reels added yet. Click "+ Add New Reel" to create your first showcase!
      </div>
    `;
    return;
  }

  container.innerHTML = reels.map(r => {
    return `
      <div class="reel-admin-card" data-reel-id="${r.id}">
        <div class="reel-card-preview-wrap">
          <img src="${r.image || 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg'}" alt="${r.title}" class="reel-card-img" onerror="this.src='https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg'">
          <span class="reel-badge-pill">${r.badge || 'Featured'}</span>
          <span class="reel-stats-pill">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            ${r.views || '10K'}
          </span>
          <div class="reel-play-indicator">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          </div>
        </div>

        <div class="reel-card-body">
          <div class="reel-card-title">${r.title || 'Untitled Reel'}</div>
          <div class="reel-card-quote">"${r.quote || r.caption || ''}"</div>
          
          <a href="${r.url || 'https://www.instagram.com/sambal.ke/'}" target="_blank" rel="noopener" class="reel-external-link" title="Open this reel on Instagram: ${r.url || 'https://www.instagram.com/sambal.ke/'}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            ${r.url ? '🔗 View on Instagram ↗' : '🔗 Set Reel URL'}
          </a>

          <div class="reel-sound-tag">
            <span>🎵</span> ${r.sound || 'SambalKe Original • Artisan Loom Beats'}
          </div>
        </div>

        <div class="reel-card-footer">
          <button class="admin-btn admin-btn-outline" style="font-size: 0.76rem; padding: 0.35rem 0.65rem;" onclick="openReelModal('${r.id}')">
            ✏️ Edit Reel
          </button>
          <button class="admin-btn admin-btn-danger" style="font-size: 0.76rem; padding: 0.35rem 0.65rem;" onclick="deleteReel('${r.id}')">
            Delete
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function openReelModal(reelId = null) {
  activeEditingReelId = reelId;
  const modal = document.getElementById('reelEditModal');
  const modalTitle = document.getElementById('reelModalHeading');
  if (!modal) return;

  const existing = reelId ? window.AdminState.reelsList.find(r => r.id === reelId) : null;

  if (modalTitle) {
    modalTitle.textContent = existing ? `Edit Reel: ${existing.title}` : 'Add New Instagram Reel';
  }

  document.getElementById('editReelTitle').value = existing ? existing.title : '';
  const reelUrlEl = document.getElementById('editReelUrl');
  if (reelUrlEl) {
    reelUrlEl.value = existing ? (existing.url || existing.reelUrl || '') : '';
  }
  const reelVideoUrlEl = document.getElementById('editReelVideoUrl');
  if (reelVideoUrlEl) {
    reelVideoUrlEl.value = existing ? (existing.videoUrl || '') : '';
  }
  document.getElementById('editReelTag').value = existing ? existing.tag : 'Trending';
  document.getElementById('editReelBadge').value = existing ? existing.badge : 'Viral';
  document.getElementById('editReelViews').value = existing ? existing.views : '18.5K';
  document.getElementById('editReelLikes').value = existing ? existing.likes : '2.4K';
  document.getElementById('editReelSound').value = existing ? existing.sound : 'SambalKe Original • Artisan Loom Beats';
  document.getElementById('editReelQuote').value = existing ? existing.quote : '';
  document.getElementById('editReelCaption').value = existing ? existing.caption : '';
  document.getElementById('editReelImage').value = existing ? existing.image : '';

  const preview = document.getElementById('reelCoverPreview');
  if (preview) {
    preview.src = existing && existing.image ? existing.image : 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg';
  }

  modal.classList.add('active');
}

function closeReelModal() {
  const modal = document.getElementById('reelEditModal');
  if (modal) modal.classList.remove('active');
  activeEditingReelId = null;
}

async function handleReelCoverUpload(input) {
  if (!input.files || input.files.length === 0) return;
  const file = input.files[0];
  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image file (JPG, PNG, WebP).');
    return;
  }

  const preview = document.getElementById('reelCoverPreview');
  if (preview) preview.src = URL.createObjectURL(file);

  try {
    showToast('Uploading reel cover to Vercel Blob...');
    const url = await uploadFileToBlob(file);
    document.getElementById('editReelImage').value = url;
    if (preview) preview.src = url;
    showToast('✓ Reel cover uploaded to CDN');
  } catch (err) {
    console.error('Reel cover upload failed:', err);
    showToast('⚠️ Cloud upload failed; using local preview.');
  }
}

function saveReelFromModal() {
  const title = document.getElementById('editReelTitle')?.value.trim();
  if (!title) {
    alert('Please enter a reel title.');
    return;
  }

  const tag = document.getElementById('editReelTag')?.value.trim() || 'Trending';
  const url = document.getElementById('editReelUrl')?.value.trim() || 'https://www.instagram.com/sambal.ke/';
  const videoUrl = document.getElementById('editReelVideoUrl')?.value.trim() || '';
  const badge = document.getElementById('editReelBadge')?.value.trim() || 'Viral';
  const views = document.getElementById('editReelViews')?.value.trim() || '15K';
  const likes = document.getElementById('editReelLikes')?.value.trim() || '1.8K';
  const sound = document.getElementById('editReelSound')?.value.trim() || 'SambalKe Original • Artisan Loom Beats';
  const quote = document.getElementById('editReelQuote')?.value.trim() || '';
  const caption = document.getElementById('editReelCaption')?.value.trim() || '';
  const image = document.getElementById('editReelImage')?.value.trim() || 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg';

  if (activeEditingReelId) {
    // Update existing
    const existing = window.AdminState.reelsList.find(r => r.id === activeEditingReelId);
    if (existing) {
      existing.title = title;
      existing.url = url;
      existing.videoUrl = videoUrl;
      existing.tag = tag;
      existing.badge = badge;
      existing.views = views;
      existing.likes = likes;
      existing.sound = sound;
      existing.quote = quote;
      existing.caption = caption;
      existing.image = image;
    }
    showToast(`✓ Updated reel "${title}"`);
  } else {
    // Add new
    const id = `reel-${Date.now()}`;
    window.AdminState.reelsList.unshift({
      id,
      title,
      url,
      videoUrl,
      tag,
      badge,
      views,
      likes,
      sound,
      quote,
      caption,
      image
    });
    showToast(`✓ Created new reel "${title}"`);
  }

  closeReelModal();
  renderReelsTab();
  saveAllChanges(false);
}

function deleteReel(reelId) {
  const reel = window.AdminState.reelsList.find(r => r.id === reelId);
  if (!confirm(`Are you sure you want to delete the reel "${reel?.title || reelId}"?`)) return;

  window.AdminState.reelsList = window.AdminState.reelsList.filter(r => r.id !== reelId);
  renderReelsTab();
  showToast(`Deleted reel "${reel?.title || reelId}"`);
  saveAllChanges(false);
}
