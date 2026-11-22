/**
 * SambalKe Studio Manager — Tab: Products & Catalogue
 */

function updateMetrics() {
  const totalItems = (window.AdminState.printsList.length || 0) + (window.AdminState.otherProductsList.length || 0);
  const metricTotal = document.getElementById('metricTotal');
  if (metricTotal) metricTotal.textContent = totalItems;

  const numTiers = Object.keys(window.AdminState.editionPricing || {}).length;
  const metricCats = document.getElementById('metricCategories');
  if (metricCats) metricCats.textContent = `${numTiers} ⚙️ (Edit)`;

  const navCount = document.getElementById('navProductCount');
  if (navCount) navCount.textContent = totalItems;

  const navReels = document.getElementById('navReelsCount');
  if (navReels) navReels.textContent = (window.AdminState.reelsList || []).length;
}

function renderSidebarFilterChips() {
  const container = document.getElementById('sidebarFilters');
  if (!container) return;

  normalizeEditionPricing();
  const tiers = window.AdminState.editionPricing;

  let html = `
    <button class="filter-chip ${window.AdminState.activeCategoryFilter === 'all' ? 'active' : ''}" data-filter="all">All Items</button>
    <button class="filter-chip ${window.AdminState.activeCategoryFilter === 'active' ? 'active' : ''}" data-filter="active">✓ Active</button>
    <button class="filter-chip ${window.AdminState.activeCategoryFilter === 'inactive' ? 'active' : ''}" data-filter="inactive">Hidden</button>
  `;

  Object.entries(tiers).forEach(([key, tier]) => {
    const isActive = window.AdminState.activeCategoryFilter === key;
    html += `<button class="filter-chip ${isActive ? 'active' : ''}" data-filter="${key}">${tier.emoji || '🏷️'} ${tier.name}</button>`;
  });

  html += `<button class="filter-chip ${window.AdminState.activeCategoryFilter === 'other' ? 'active' : ''}" data-filter="other">👜 Other Lines</button>`;

  container.innerHTML = html;

  container.querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', (e) => {
      container.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      window.AdminState.activeCategoryFilter = e.target.getAttribute('data-filter');
      renderSidebarList();
    });
  });
}

function getFilteredItems() {
  const all = [...window.AdminState.printsList, ...window.AdminState.otherProductsList];
  return all.filter(item => {
    if (window.AdminState.activeCategoryFilter === 'active') {
      if (item.isActive === false) return false;
    } else if (window.AdminState.activeCategoryFilter === 'inactive') {
      if (item.isActive !== false) return false;
    } else if (window.AdminState.activeCategoryFilter !== 'all') {
      if (item.tier !== window.AdminState.activeCategoryFilter) return false;
    }

    if (window.AdminState.searchQuery) {
      const q = window.AdminState.searchQuery.toLowerCase();
      const matchName = (item.name || '').toLowerCase().includes(q);
      const matchId = (item.id || '').toLowerCase().includes(q);
      const matchMotif = (item.motif || '').toLowerCase().includes(q);
      const matchBadge = (item.badge || '').toLowerCase().includes(q);
      if (!matchName && !matchId && !matchMotif && !matchBadge) return false;
    }

    return true;
  });
}

function renderSidebarList() {
  const listEl = document.getElementById('productList');
  const countEl = document.getElementById('sidebarCount');
  if (!listEl) return;

  const filtered = getFilteredItems();
  if (countEl) countEl.textContent = `Showing ${filtered.length} products`;

  listEl.innerHTML = '';
  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div style="padding: 2rem 1rem; text-align: center; color: var(--admin-text-muted); font-size: 0.85rem;">
        No products match your search or filter.
      </div>
    `;
    return;
  }

  filtered.forEach(item => {
    const li = document.createElement('li');
    const isInactive = item.isActive === false;
    const isSelected = window.AdminState.activeItem && window.AdminState.activeItem.id === item.id;
    const isHigh = item.isHighlighted === true;

    li.className = `product-list-item ${isSelected ? 'active' : ''} ${isInactive ? 'is-inactive' : ''}`;
    li.dataset.productId = item.id;
    li.onclick = () => selectProduct(item);

    const tierInfo = window.AdminState.editionPricing[item.tier];
    const editionName = tierInfo ? tierInfo.name : (item.tier === 'other' ? 'Other Line' : 'Line');
    const editionEmoji = tierInfo ? (tierInfo.emoji || '') : (item.tier === 'other' ? '👜' : '');
    const tierClass = item.tier === 'luxe' ? 'luxe' : (item.tier === 'premium' ? 'premium' : 'other');
    const thumbSrc = item.image || 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg';
    const overrideIndicator = item.isPriceOverridden ? '<span title="Custom price override" style="color: #D97706; font-size: 0.72rem; margin-left: 0.2rem;">⚡</span>' : '';

    li.innerHTML = `
      <img src="${thumbSrc}" alt="${item.name}" class="item-thumb" onerror="this.src='https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg'">
      <div class="item-info">
        <div class="item-title">
          <span>${item.name}</span>
          ${isHigh ? '<span class="highlight-badge">★ Highlight</span>' : ''}
          ${isInactive ? '<span class="inactive-tag">Hidden</span>' : ''}
        </div>
        <div class="item-meta">
          <span class="item-price">₹${(item.price || 0).toLocaleString('en-IN')}${overrideIndicator}</span>
          <span class="tier-pill ${tierClass}">${editionEmoji ? editionEmoji + ' ' : ''}${editionName}</span>
        </div>
      </div>
    `;
    listEl.appendChild(li);
  });
}

function selectProduct(item) {
  window.AdminState.activeItem = item;
  populateForm(item);

  // Update active item styling in sidebar
  document.querySelectorAll('#productList .product-list-item').forEach(el => {
    el.classList.toggle('active', el.dataset.productId === item.id);
  });
}

function toggleHighlightStatus(isHighlight) {
  if (!window.AdminState.activeItem) return;
  if (isHighlight) {
    setProductAsHighlight(window.AdminState.activeItem.id);
  } else {
    window.AdminState.activeItem.isHighlighted = false;
    updateHighlightStatusLabel(false);
    renderSidebarList();
    debouncedSaveAllChanges();
  }
}

function updateHighlightStatusLabel(isHighlighted) {
  const checkbox = document.getElementById('editHighlightForm');
  const label = document.getElementById('highlightFormText');
  const box = document.getElementById('highlightCallout');
  if (checkbox) checkbox.checked = !!isHighlighted;
  if (label) label.textContent = isHighlighted ? '★ Highlighted on Page' : 'Highlight on page';
  if (box) {
    box.style.background = isHighlighted ? '#FEF3C7' : '#FFFBEB';
    box.style.borderColor = isHighlighted ? '#D97706' : '#FCD34D';
  }
}

function setProductAsHighlight(productId) {
  [...window.AdminState.printsList, ...window.AdminState.otherProductsList].forEach(p => {
    p.isHighlighted = (p.id === productId);
  });
  if (window.AdminState.activeItem && window.AdminState.activeItem.id === productId) {
    window.AdminState.activeItem.isHighlighted = true;
  }
  updateHighlightStatusLabel(true);
  renderSidebarList();
  showToast(`★ Set "${window.AdminState.activeItem?.name}" as the featured highlight`);
  debouncedSaveAllChanges();
}

function updateActiveStatusLabel(isActive) {
  const lbl = document.getElementById('activeStatusLabel');
  if (lbl) {
    lbl.textContent = isActive ? 'Active (Visible to Customers)' : 'Hidden (Inactive Listing)';
    lbl.style.color = isActive ? '#166534' : '#DC2626';
  }
  const chk = document.getElementById('editActive');
  if (chk) chk.checked = isActive;
}

function toggleActiveStatus(isActive) {
  if (!window.AdminState.activeItem) return;
  window.AdminState.activeItem.isActive = isActive;
  updateActiveStatusLabel(isActive);
  updateLivePreview(window.AdminState.activeItem);
  renderSidebarList();
  showToast(isActive ? `✓ "${window.AdminState.activeItem.name}" is now visible to customers` : `🔒 "${window.AdminState.activeItem.name}" is now hidden from customers`);
  debouncedSaveAllChanges();
}

function updatePriceOverrideStatus(item) {
  const box = document.getElementById('priceOverrideBox');
  const badge = document.getElementById('priceOverrideBadge');
  const note = document.getElementById('priceOverrideNote');
  const btnReset = document.getElementById('btnResetToStandard');
  if (!box || !badge || !note || !btnReset) return;

  if (!item || item.tier === 'other') {
    box.style.display = 'none';
    return;
  }

  box.style.display = 'flex';
  const stdPrice = window.AdminState.editionPricing[item.tier]?.price;

  if (item.isPriceOverridden || (stdPrice && Number(item.price) !== Number(stdPrice))) {
    badge.textContent = '⚙ Custom Overridden Price';
    badge.style.background = '#FFFBEB';
    badge.style.color = '#B45309';
    badge.style.border = '1px solid #FCD34D';
    note.textContent = `Standard base price for ${window.AdminState.editionPricing[item.tier]?.name || item.tier} is ₹${stdPrice?.toLocaleString('en-IN')}`;
    btnReset.style.display = 'inline-flex';
  } else {
    badge.textContent = '✓ Standard Price';
    badge.style.background = '#EBF4EC';
    badge.style.color = '#2E7D32';
    badge.style.border = '1px solid #86EFAC';
    note.textContent = 'Matches global base price';
    btnReset.style.display = 'none';
  }

  // Update Original Strikethrough Discount % Badge
  const editBadge = document.getElementById('editDiscountBadge');
  if (editBadge) {
    const p = parseFloat(item.price) || 0;
    const orig = parseFloat(item.originalPrice) || 0;
    if (orig > p && p > 0) {
      const pct = Math.round(((orig - p) / orig) * 100);
      editBadge.textContent = `${pct}% OFF`;
      editBadge.style.display = 'inline-block';
    } else {
      editBadge.style.display = 'none';
    }
  }
}

function resetCurrentBagToStandardPrice() {
  if (!window.AdminState.activeItem || window.AdminState.activeItem.tier === 'other') return;
  const std = window.AdminState.editionPricing[window.AdminState.activeItem.tier];
  if (!std) return;

  window.AdminState.activeItem.price = std.price;
  window.AdminState.activeItem.originalPrice = std.originalPrice;
  delete window.AdminState.activeItem.isPriceOverridden;

  const priceInput = document.getElementById('editPrice');
  const origPriceInput = document.getElementById('editOriginalPrice');
  if (priceInput) priceInput.value = std.price;
  if (origPriceInput) origPriceInput.value = std.originalPrice;

  updatePriceOverrideStatus(window.AdminState.activeItem);
  updateLivePreview(window.AdminState.activeItem);
  renderSidebarList();
  showToast(`✓ Reset price to ₹${std.price.toLocaleString('en-IN')}`);
  debouncedSaveAllChanges();
}

function onTierSelectChange(newEdition) {
  if (!window.AdminState.activeItem) return;
  window.AdminState.activeItem.tier = newEdition;
  const targetTier = window.AdminState.editionPricing[newEdition];
  if (targetTier) {
    window.AdminState.activeItem.badge = `${targetTier.emoji || ''} ${targetTier.name}`.trim();
    if (!window.AdminState.activeItem.isPriceOverridden) {
      window.AdminState.activeItem.price = targetTier.price;
      window.AdminState.activeItem.originalPrice = targetTier.originalPrice;
      const pIn = document.getElementById('editPrice');
      const oIn = document.getElementById('editOriginalPrice');
      if (pIn) pIn.value = targetTier.price;
      if (oIn) oIn.value = targetTier.originalPrice;
    }
  }
  handleFormChange();
}

function populateForm(item) {
  if (!item) return;

  const editId = document.getElementById('editId');
  const editTitle = document.getElementById('editTitle');
  const editPrice = document.getElementById('editPrice');
  const editOriginalPrice = document.getElementById('editOriginalPrice');
  const editTier = document.getElementById('editTier');
  const editImage = document.getElementById('editImage');
  const editSwatch = document.getElementById('editSwatch');
  const editShortDesc = document.getElementById('editShortDesc');
  const editDescription = document.getElementById('editDescription');
  const editMotif = document.getElementById('editMotif');
  const editFabric = document.getElementById('editFabric');
  const editOrigin = document.getElementById('editOrigin');
  const editDimensions = document.getElementById('editDimensions');

  if (editId) editId.value = item.id || '';
  if (editTitle) editTitle.value = item.name || '';
  if (editPrice) editPrice.value = item.price || '';
  if (editOriginalPrice) editOriginalPrice.value = item.originalPrice || '';
  if (editTier) editTier.value = item.tier || 'luxe';
  if (editImage) editImage.value = item.image || '';
  if (editSwatch) editSwatch.value = item.swatch || '';
  if (editShortDesc) editShortDesc.value = item.shortDesc || '';
  if (editDescription) editDescription.value = item.description || '';
  if (editMotif) editMotif.value = item.motif || '';
  if (editFabric) editFabric.value = item.fabric || '';
  if (editOrigin) editOrigin.value = item.origin || '';
  if (editDimensions) editDimensions.value = item.dimensions || '';

  // Dropzone previews
  const mainPrev = document.getElementById('mainImgPreview');
  const swatchPrev = document.getElementById('swatchImgPreview');
  if (mainPrev) mainPrev.src = item.image || 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg';
  if (swatchPrev) swatchPrev.src = item.swatch || item.image || 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg';

  // Status indicators
  updateActiveStatusLabel(item.isActive !== false);
  updateHighlightStatusLabel(item.isHighlighted === true);
  updatePriceOverrideStatus(item);

  const nameDisplay = document.getElementById('activeProductNameDisplay');
  const idDisplay = document.getElementById('activeProductIdDisplay');
  if (nameDisplay) nameDisplay.textContent = item.name;
  if (idDisplay) idDisplay.textContent = `ID: ${item.id} • Category: ${item.tier || 'luxe'}`;

  updateLivePreview(item);
}

function handleFormChange() {
  if (!window.AdminState.activeItem) return;

  const item = window.AdminState.activeItem;
  item.name = document.getElementById('editTitle')?.value || item.name;
  item.price = parseFloat(document.getElementById('editPrice')?.value) || item.price;
  item.originalPrice = parseFloat(document.getElementById('editOriginalPrice')?.value) || item.originalPrice;
  item.tier = document.getElementById('editTier')?.value || item.tier;
  item.image = document.getElementById('editImage')?.value || item.image;
  item.swatch = document.getElementById('editSwatch')?.value || item.swatch;
  item.shortDesc = document.getElementById('editShortDesc')?.value || item.shortDesc;
  item.description = document.getElementById('editDescription')?.value || item.description;
  item.motif = document.getElementById('editMotif')?.value || item.motif;
  item.fabric = document.getElementById('editFabric')?.value || item.fabric;
  item.origin = document.getElementById('editOrigin')?.value || item.origin;
  item.dimensions = document.getElementById('editDimensions')?.value || item.dimensions;

  // Check price override
  if (item.tier !== 'other') {
    const stdPrice = window.AdminState.editionPricing[item.tier]?.price;
    if (stdPrice && Number(item.price) !== Number(stdPrice)) {
      item.isPriceOverridden = true;
    } else if (stdPrice && Number(item.price) === Number(stdPrice)) {
      delete item.isPriceOverridden;
    }
  }
  updatePriceOverrideStatus(item);

  const nameDisplay = document.getElementById('activeProductNameDisplay');
  if (nameDisplay) nameDisplay.textContent = item.name;

  updateLivePreview(item);
  renderSidebarList();
  updateMetrics();

  // Instant local save & debounced cloud push
  localStorage.setItem('sambalke_custom_prints', JSON.stringify(window.AdminState.printsList));
  localStorage.setItem('sambalke_custom_other_products', JSON.stringify(window.AdminState.otherProductsList));
  debouncedSaveAllChanges();
}

function updateLivePreview(item) {
  if (!item) return;

  const inactiveBanner = document.getElementById('previewInactiveBanner');
  if (inactiveBanner) {
    inactiveBanner.style.display = item.isActive === false ? 'block' : 'none';
  }

  const bagImg = document.getElementById('previewBagImg');
  const swatchImg = document.getElementById('previewSwatchImg');
  const title = document.getElementById('previewTitle');
  const badge = document.getElementById('previewBadge');
  const price = document.getElementById('previewPrice');
  const origPrice = document.getElementById('previewOrigPrice');
  const discBadge = document.getElementById('previewDiscountBadge');
  const shortDesc = document.getElementById('previewShortDesc');
  const motif = document.getElementById('previewMotif');
  const fabric = document.getElementById('previewFabric');
  const origin = document.getElementById('previewOrigin');

  if (bagImg) bagImg.src = item.image || 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg';
  if (swatchImg) swatchImg.src = item.swatch || item.image || 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg';
  if (title) title.textContent = item.name || 'Product Title';

  const tierInfo = window.AdminState.editionPricing[item.tier];
  if (badge) badge.textContent = item.badge || (tierInfo ? `${tierInfo.emoji || ''} ${tierInfo.name}`.trim() : 'Line');
  if (price) price.textContent = `₹${(item.price || 0).toLocaleString('en-IN')}`;

  if (origPrice) {
    const curP = Number(item.price) || 0;
    const origP = Number(item.originalPrice) || 0;
    if (origP > curP && curP > 0) {
      const disc = Math.round(((origP - curP) / origP) * 100);
      origPrice.textContent = `₹${origP.toLocaleString('en-IN')}`;
      origPrice.style.display = 'inline';
      if (discBadge) {
        discBadge.textContent = `${disc}% OFF`;
        discBadge.style.display = 'inline-block';
      }
    } else {
      origPrice.style.display = 'none';
      if (discBadge) discBadge.style.display = 'none';
    }
  }

  if (shortDesc) shortDesc.textContent = item.shortDesc || item.description || '';
  if (motif) motif.textContent = item.motif || item.name || '';
  if (fabric) fabric.textContent = item.fabric || '';
  if (origin) origin.textContent = item.origin || '';
}

/* Drag & Drop Imagery */
function handleDragOver(e) {
  e.preventDefault();
  e.stopPropagation();
  e.currentTarget.classList.add('drag-active');
}

function handleDragLeave(e) {
  e.preventDefault();
  e.stopPropagation();
  e.currentTarget.classList.remove('drag-active');
}

function handleFileDrop(e, targetFieldId, previewImgId, dropzoneId) {
  e.preventDefault();
  e.stopPropagation();
  const dropzone = document.getElementById(dropzoneId);
  if (dropzone) dropzone.classList.remove('drag-active');

  const files = e.dataTransfer.files;
  if (!files || files.length === 0) return;
  processSelectedImageFile(files[0], targetFieldId, previewImgId, dropzoneId);
}

function handleFileUpload(input, targetFieldId, previewImgId, dropzoneId) {
  if (!input.files || input.files.length === 0) return;
  processSelectedImageFile(input.files[0], targetFieldId, previewImgId, dropzoneId);
  input.value = ''; // Reset input so same file can be re-selected
}

async function processSelectedImageFile(file, targetFieldId, previewImgId, dropzoneId) {
  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image file (JPG, PNG, WebP).');
    return;
  }

  const dropzone = document.getElementById(dropzoneId);
  const previewImg = document.getElementById(previewImgId);
  const hiddenInput = document.getElementById(targetFieldId);

  // 1. Show immediate local preview
  const localUrl = URL.createObjectURL(file);
  if (previewImg) previewImg.src = localUrl;

  if (dropzone) {
    dropzone.classList.add('uploading');
    const titleEl = dropzone.querySelector('.dropzone-title');
    if (titleEl) titleEl.textContent = 'Uploading to Cloud CDN...';
  }

  try {
    const cloudUrl = await uploadFileToBlob(file);

    // 2. Set cloud URL on inputs and state
    if (hiddenInput) hiddenInput.value = cloudUrl;
    if (previewImg) previewImg.src = cloudUrl;

    if (window.AdminState.activeItem) {
      if (targetFieldId === 'editImage') {
        window.AdminState.activeItem.image = cloudUrl;
      } else if (targetFieldId === 'editSwatch') {
        window.AdminState.activeItem.swatch = cloudUrl;
      }
      handleFormChange();
    }

    showToast('✓ Image uploaded to Cloud CDN & saved');
  } catch (err) {
    console.error('Blob upload failed, falling back to local base64:', err);
    const reader = new FileReader();
    reader.onload = function(e) {
      const dataUrl = e.target.result;
      if (hiddenInput) hiddenInput.value = dataUrl;
      if (previewImg) previewImg.src = dataUrl;
      if (window.AdminState.activeItem) {
        if (targetFieldId === 'editImage') window.AdminState.activeItem.image = dataUrl;
        else if (targetFieldId === 'editSwatch') window.AdminState.activeItem.swatch = dataUrl;
        handleFormChange();
      }
    };
    reader.readAsDataURL(file);
    showToast('⚠️ Cloud upload failed; saved as local data.');
  } finally {
    if (dropzone) {
      dropzone.classList.remove('uploading');
      const titleEl = dropzone.querySelector('.dropzone-title');
      if (titleEl) {
        titleEl.innerHTML = 'Drag & drop new photo here, or <span class="dropzone-browse">browse</span>';
      }
    }
  }
}

/* Add / Delete Product Modals */
function openAddProductModal() {
  const modal = document.getElementById('newProdModal');
  if (modal) modal.classList.add('active');
  const nameIn = document.getElementById('newProdName');
  if (nameIn) {
    nameIn.value = '';
    nameIn.focus();
  }
  renderNewProdTierOptions();
}

function closeAddProductModal() {
  const modal = document.getElementById('newProdModal');
  if (modal) modal.classList.remove('active');
}

function renderNewProdTierOptions() {
  const select = document.getElementById('newProdTier');
  if (!select) return;

  normalizeEditionPricing();
  const tiers = window.AdminState.editionPricing;

  let html = '';
  Object.entries(tiers).forEach(([key, tier]) => {
    html += `<option value="${key}">${tier.emoji || '🏷️'} ${tier.name} (₹${tier.price.toLocaleString('en-IN')})</option>`;
  });
  html += `<option value="other">👜 Other Product Line</option>`;
  select.innerHTML = html;
}

function confirmAddNewProduct() {
  const nameEl = document.getElementById('newProdName');
  const priceEl = document.getElementById('newProdPrice');
  const tierEl = document.getElementById('newProdTier');

  const name = nameEl ? nameEl.value.trim() : '';
  if (!name) {
    alert('Please enter a weave / product name.');
    return;
  }

  const tier = tierEl ? tierEl.value : 'luxe';
  const tierInfo = window.AdminState.editionPricing[tier];
  const price = priceEl ? parseFloat(priceEl.value) || 2990 : 2990;
  const originalPrice = tierInfo ? tierInfo.originalPrice : Math.round(price * 1.2);
  const badge = tierInfo ? `${tierInfo.emoji || ''} ${tierInfo.name}`.trim() : 'Catalogue Line';

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const id = `${tier}-${slug}-${Date.now().toString().slice(-4)}`;

  const newProd = {
    id,
    name,
    tier,
    price,
    originalPrice,
    badge,
    image: 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg',
    swatch: 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg',
    shortDesc: `Exquisite handcrafted ${name} weave`,
    description: `Handcrafted with meticulous dedication by master artisans in Odisha.`,
    motif: name,
    fabric: 'Pure Handloom Silk & Cotton',
    origin: 'Bargarh, Western Odisha',
    dimensions: '12in W x 8.5in H x 3.5in D',
    isActive: true
  };

  if (tier === 'other') {
    window.AdminState.otherProductsList.unshift(newProd);
  } else {
    window.AdminState.printsList.unshift(newProd);
  }

  closeAddProductModal();
  renderSidebarList();
  selectProduct(newProd);
  updateMetrics();
  showToast(`✓ Created new product "${name}"`);
  debouncedSaveAllChanges();
}

function deleteActiveProduct() {
  if (!window.AdminState.activeItem) return;
  const id = window.AdminState.activeItem.id;
  const name = window.AdminState.activeItem.name;

  if (!confirm(`Are you sure you want to permanently delete "${name}"?`)) return;

  window.AdminState.printsList = window.AdminState.printsList.filter(p => p.id !== id);
  window.AdminState.otherProductsList = window.AdminState.otherProductsList.filter(p => p.id !== id);

  renderSidebarList();
  if (window.AdminState.printsList.length > 0) {
    selectProduct(window.AdminState.printsList[0]);
  } else if (window.AdminState.otherProductsList.length > 0) {
    selectProduct(window.AdminState.otherProductsList[0]);
  } else {
    window.AdminState.activeItem = null;
  }

  updateMetrics();
  showToast(`Deleted "${name}"`);
  debouncedSaveAllChanges();
}

function renderTierSelectOptions() {
  const select = document.getElementById('editTier');
  if (!select) return;

  normalizeEditionPricing();
  const tiers = window.AdminState.editionPricing;

  let html = '';
  Object.entries(tiers).forEach(([key, tier]) => {
    html += `<option value="${key}">${tier.emoji || '🏷️'} ${tier.name} (₹${tier.price.toLocaleString('en-IN')})</option>`;
  });
  html += `<option value="other">👜 Other Catalogue Category</option>`;
  select.innerHTML = html;
}

function renderAllTierDropdownsAndButtons() {
  renderTierSelectOptions();
  renderNewProdTierOptions();
}

function onNewProdTierChange(tierKey) {
  const priceInput = document.getElementById('newProdPrice');
  if (!priceInput) return;
  const tierInfo = window.AdminState.editionPricing[tierKey];
  if (tierInfo && tierInfo.price) {
    priceInput.value = tierInfo.price;
  }
}
