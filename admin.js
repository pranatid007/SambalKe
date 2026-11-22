// ==========================================================================
// SambalKe Studio Manager & Admin Panel Logic
// ==========================================================================

const VERCEL_BLOB_BASE = 'https://svmvajktxq5173vq.public.blob.vercel-storage.com';

function resolveCdnUrl(url) {
  if (!url || typeof url !== 'string') return `${VERCEL_BLOB_BASE}/images/brand_logo.jpg`;
  if (url.startsWith('images/')) return `${VERCEL_BLOB_BASE}/${url}`;
  return url;
}

function sanitizeProductItemImages(item) {
  if (!item) return item;
  if (item.image) item.image = resolveCdnUrl(item.image);
  if (item.swatch) item.swatch = resolveCdnUrl(item.swatch);
  if (item.views) {
    if (item.views.studio) item.views.studio = resolveCdnUrl(item.views.studio);
    if (item.views.front) item.views.front = resolveCdnUrl(item.views.front);
    if (item.views.back) item.views.back = resolveCdnUrl(item.views.back);
    if (item.views.side) item.views.side = resolveCdnUrl(item.views.side);
    if (item.views.bottom) item.views.bottom = resolveCdnUrl(item.views.bottom);
  }
  return item;
}

// Authentication Configuration
const DEFAULT_AUTH = {
  username: "admin",
  password: "sambalke2026"
};

function getAdminCredentials() {
  const custom = localStorage.getItem('sambalke_admin_credentials');
  if (custom) {
    try {
      return JSON.parse(custom);
    } catch (e) {}
  }
  return DEFAULT_AUTH;
}

function checkAuthStatus() {
  const overlay = document.getElementById('adminAuthOverlay');
  const isLoggedIn = sessionStorage.getItem('sambalke_admin_logged_in') === 'true';
  if (overlay) {
    overlay.style.display = isLoggedIn ? 'none' : 'flex';
  }
}

function handleAdminLogin() {
  const userInput = document.getElementById('adminUsername').value.trim();
  const passInput = document.getElementById('adminPassword').value;
  const errorEl = document.getElementById('authErrorMsg');
  const creds = getAdminCredentials();

  if (userInput.toLowerCase() === creds.username.toLowerCase() && passInput === creds.password) {
    sessionStorage.setItem('sambalke_admin_logged_in', 'true');
    const overlay = document.getElementById('adminAuthOverlay');
    if (overlay) overlay.style.display = 'none';
    if (errorEl) errorEl.style.display = 'none';
    showToast('✓ Welcome back, Studio Manager!');
  } else {
    if (errorEl) {
      errorEl.style.display = 'block';
      errorEl.style.animation = 'none';
      errorEl.offsetHeight; // trigger reflow
      errorEl.style.animation = 'shake 0.35s ease';
    }
  }
}

function adminLogout() {
  sessionStorage.removeItem('sambalke_admin_logged_in');
  const overlay = document.getElementById('adminAuthOverlay');
  if (overlay) overlay.style.display = 'flex';
  const passInput = document.getElementById('adminPassword');
  if (passInput) passInput.value = '';
  showToast('Logged out of Studio Manager.');
}

let printsList = [];
let otherProductsList = [];
let activeItem = null;
let activeCategoryFilter = 'all';
let searchQuery = '';

// Global Edition Base Pricing (Supports Luxe, Premium, and dynamic custom tiers)
let editionPricing = {
  luxe: { name: 'Luxe', emoji: '✨', price: 2990, originalPrice: 3590 },
  premium: { name: 'Premium', emoji: '🌿', price: 2490, originalPrice: 2990 }
};

// Normalize and ensure each tier in editionPricing has required fields
function normalizeEditionPricing() {
  if (!editionPricing || typeof editionPricing !== 'object' || Object.keys(editionPricing).length === 0) {
    editionPricing = {
      luxe: { name: 'Luxe', emoji: '✨', tagline: 'Luxe • 20% Rich Ikat Weave', price: 2990, originalPrice: 3590 },
      premium: { name: 'Premium', emoji: '🌿', tagline: 'Premium Handloom Collection', price: 2490, originalPrice: 2990 }
    };
  }

  Object.entries(editionPricing).forEach(([k, t]) => {
    if (!t.name) t.name = k.charAt(0).toUpperCase() + k.slice(1);
    if (!t.emoji) t.emoji = '🏷️';
    if (!t.tagline) t.tagline = t.note || `${t.name} Handloom Collection`;
    if (typeof t.price !== 'number') t.price = parseFloat(t.price) || 2990;
    if (typeof t.originalPrice !== 'number') t.originalPrice = parseFloat(t.originalPrice) || Math.round(t.price * 1.2);
  });
}

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
  checkAuthStatus();
  loadCatalogueData();
  setupEventListeners();
  renderSidebarList();
  if (printsList.length > 0) {
    selectProduct(printsList[0]);
  }
  renderAllTierDropdownsAndButtons();
  renderSidebarFilterChips();
  renderProductSelectDropdowns();
});

// Live Cloud Database Status Indicator
function updateDbBadge(status, text) {
  const badge = document.getElementById('cloudDbBadge');
  const dot = document.getElementById('cloudDbDot');
  const label = document.getElementById('cloudDbText');
  if (!badge || !dot || !label) return;

  if (status === 'connected') {
    badge.style.background = '#DCFCE7';
    badge.style.color = '#166534';
    badge.style.borderColor = '#86EFAC';
    dot.style.background = '#16A34A';
    label.textContent = text || 'Cloud DB: Connected';
  } else if (status === 'saving') {
    badge.style.background = '#FEF3C7';
    badge.style.color = '#92400E';
    badge.style.borderColor = '#FCD34D';
    dot.style.background = '#D97706';
    label.textContent = text || 'Saving to Cloud...';
  } else if (status === 'error') {
    badge.style.background = '#FEE2E2';
    badge.style.color = '#991B1B';
    badge.style.borderColor = '#FCA5A5';
    dot.style.background = '#DC2626';
    label.textContent = text || 'Cloud DB: Offline';
  }
}

// Load Data from LocalStorage, Neon Postgres, or Fallback to data.js
async function loadCatalogueData() {
  // Load saved edition pricing
  const savedPricing = localStorage.getItem('sambalke_edition_pricing');
  if (savedPricing) {
    try {
      editionPricing = JSON.parse(savedPricing);
    } catch (e) {
      console.warn("Could not parse saved edition pricing", e);
    }
  } else if (typeof PRICING_TIERS !== 'undefined') {
    editionPricing.premium.price = PRICING_TIERS.PREMIUM_BASE || 2490;
    editionPricing.premium.originalPrice = PRICING_TIERS.PREMIUM_ORIGINAL || Math.round(editionPricing.premium.price * 1.2);
    editionPricing.luxe.price = PRICING_TIERS.LUXE_BASE || 2990;
    editionPricing.luxe.originalPrice = PRICING_TIERS.LUXE_ORIGINAL || Math.round(editionPricing.luxe.price * 1.2);
    if (PRICING_TIERS.ALL_TIERS && typeof PRICING_TIERS.ALL_TIERS === 'object') {
      editionPricing = { ...editionPricing, ...PRICING_TIERS.ALL_TIERS };
    }
  }
  normalizeEditionPricing();

  const savedPrints = localStorage.getItem('sambalke_custom_prints');
  if (savedPrints) {
    try {
      printsList = JSON.parse(savedPrints);
    } catch (e) {
      printsList = JSON.parse(JSON.stringify(typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA : []));
    }
  } else {
    printsList = JSON.parse(JSON.stringify(typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA : []));
  }
  printsList.forEach(p => sanitizeProductItemImages(p));

  const savedOther = localStorage.getItem('sambalke_custom_other_products');
  if (savedOther) {
    try {
      otherProductsList = JSON.parse(savedOther);
    } catch (e) {
      otherProductsList = JSON.parse(JSON.stringify(typeof OTHER_PRODUCTS_DATA !== 'undefined' ? OTHER_PRODUCTS_DATA : []));
    }
  } else {
    otherProductsList = JSON.parse(JSON.stringify(typeof OTHER_PRODUCTS_DATA !== 'undefined' ? OTHER_PRODUCTS_DATA : []));
  }
  otherProductsList.forEach(p => {
    sanitizeProductItemImages(p);
    if (!p.tier) p.tier = 'other';
  });

  // Guarantee single highlighted product by default if none set yet
  if (![...printsList, ...otherProductsList].some(p => p.isHighlighted === true) && printsList.length > 0) {
    const defaultHighlight = printsList.find(p => p.id === 'luxe-crimson-passapalli' || p.name === 'Crimson Passapalli') || printsList[0];
    if (defaultHighlight) defaultHighlight.isHighlighted = true;
  }

  // Asynchronously fetch live catalogue from Neon Postgres API (cache-busted)
  try {
    const resp = await fetch(`/api/products?t=${Date.now()}`);
    if (resp.ok) {
      const cloudData = await resp.json();
      let updated = false;

      if (cloudData.edition_pricing && typeof cloudData.edition_pricing === 'object') {
        // Merge cloud edition_pricing with local editionPricing to preserve newly created custom tiers
        editionPricing = { ...editionPricing, ...cloudData.edition_pricing };
        normalizeEditionPricing();
        localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));
        updated = true;
      }

      if (cloudData.prints && Array.isArray(cloudData.prints) && cloudData.prints.length > 0) {
        printsList = cloudData.prints;
        localStorage.setItem('sambalke_custom_prints', JSON.stringify(printsList));
        updated = true;
      }
      if (cloudData.other_products && Array.isArray(cloudData.other_products) && cloudData.other_products.length > 0) {
        otherProductsList = cloudData.other_products;
        otherProductsList.forEach(p => { if (!p.tier) p.tier = 'other'; });
        localStorage.setItem('sambalke_custom_other_products', JSON.stringify(otherProductsList));
        updated = true;
      }

      updateDbBadge('connected', 'Cloud DB: Connected & Synced');

      if (updated) {
        if (![...printsList, ...otherProductsList].some(p => p.isHighlighted === true) && printsList.length > 0) {
          const defaultHighlight = printsList.find(p => p.id === 'luxe-crimson-passapalli' || p.name === 'Crimson Passapalli') || printsList[0];
          if (defaultHighlight) defaultHighlight.isHighlighted = true;
        }
        renderSidebarList();
        if (activeItem) {
          const fresh = printsList.find(p => p.id === activeItem.id) || otherProductsList.find(p => p.id === activeItem.id);
          if (fresh) selectProduct(fresh);
        } else if (printsList.length > 0) {
          selectProduct(printsList[0]);
        }
        renderAllTierDropdownsAndButtons();
      }
    } else {
      const err = await resp.json().catch(() => ({}));
      console.warn("Neon Database status:", resp.status, err);
      updateDbBadge('error', 'Cloud DB: ' + (err.error || `HTTP ${resp.status}`));
    }
  } catch (err) {
    console.log("Using local/cached catalogue data (offline or local preview)", err);
    updateDbBadge('error', 'Cloud DB: Offline / Local Mode');
  }
}

// Update Top Metrics
function updateMetrics() {
  const allItems = [...printsList, ...otherProductsList];
  const total = allItems.length;
  const inactiveCount = allItems.filter(p => p.isActive === false).length;
  const totalCategories = Object.keys(editionPricing).length + 1; // Edition pricing tiers + Other Lines

  const metricsBar = document.getElementById('adminMetricsBar');
  if (metricsBar) {
    metricsBar.innerHTML = `
      <div class="metric-item">
        <span>Total Products:</span>
        <strong id="metricTotal">${total}</strong>
      </div>
      <div class="metric-item" onclick="openEditionPricingModal()" style="cursor: pointer;" title="Click to manage tier names, taglines & base pricing">
        <span>Total Category:</span>
        <strong id="metricCategories" style="color: #925C05; text-decoration: underline;">${totalCategories} ⚙️ (Edit)</strong>
      </div>
    `;
  }

  const hiddenNote = inactiveCount > 0 ? ` (${inactiveCount} hidden)` : '';
  const filteredCount = getFilteredItems().length;
  const sidebarCount = document.getElementById('sidebarCount');
  if (sidebarCount) {
    sidebarCount.textContent = `Showing ${filteredCount} of ${total} products${hiddenNote}`;
  }
}

// Render Category / Line Options in Product Editor Form
function renderTierSelectOptions() {
  const select = document.getElementById('editTier');
  if (!select) return;

  const currentVal = activeItem ? (activeItem.tier || 'luxe') : select.value;
  let html = '';

  Object.entries(editionPricing).forEach(([key, tier]) => {
    const emoji = tier.emoji || '🏷️';
    const name = tier.name || key;
    const priceStr = (tier.price || 0).toLocaleString('en-IN');
    html += `<option value="${key}">${emoji} ${name} (₹${priceStr})</option>`;
  });
  html += `<option value="other">👜 Other Catalogue Category</option>`;

  select.innerHTML = html;
  if (currentVal) {
    select.value = currentVal;
  }
}

// Render Category / Line Options in Add New Product Modal
function renderNewProdTierOptions() {
  const select = document.getElementById('newProdTier');
  if (!select) return;

  const currentVal = select.value || 'luxe';
  let html = '';

  Object.entries(editionPricing).forEach(([key, tier]) => {
    const emoji = tier.emoji || '🏷️';
    const name = tier.name || key;
    const priceStr = (tier.price || 0).toLocaleString('en-IN');
    html += `<option value="${key}">${emoji} ${name} (₹${priceStr})</option>`;
  });
  html += `<option value="other">👜 Other Product Line</option>`;

  select.innerHTML = html;
  if (editionPricing[currentVal] || currentVal === 'other') {
    select.value = currentVal;
  }
}

// 1-Click change tier in Add New Product modal (updates default price automatically)
function onNewProdTierChange(tierKey) {
  const priceInput = document.getElementById('newProdPrice');
  if (!priceInput) return;
  if (editionPricing[tierKey]) {
    priceInput.value = editionPricing[tierKey].price || 2990;
  } else if (tierKey === 'other') {
    priceInput.value = 1990;
  }
}

// Master Refresh for all Tier Dropdowns, Filters, and Metrics
function renderAllTierDropdownsAndButtons() {
  normalizeEditionPricing();
  renderTierSelectOptions();
  renderNewProdTierOptions();
  renderSidebarFilterChips();
  updateMetrics();
}

// Render Sidebar Filter Chips Dynamically
function renderSidebarFilterChips() {
  const container = document.getElementById('sidebarFilters');
  if (!container) return;

  let html = `
    <button class="filter-chip ${activeCategoryFilter === 'all' ? 'active' : ''}" data-filter="all">All Items</button>
    <button class="filter-chip ${activeCategoryFilter === 'active' ? 'active' : ''}" data-filter="active">✓ Active Only</button>
    <button class="filter-chip ${activeCategoryFilter === 'inactive' ? 'active' : ''}" data-filter="inactive">Hidden (Inactive)</button>
  `;

  Object.entries(editionPricing).forEach(([key, tier]) => {
    const emoji = tier.emoji || '🏷️';
    const name = tier.name || key;
    html += `
      <button class="filter-chip ${activeCategoryFilter === key ? 'active' : ''}" data-filter="${key}">${emoji} ${name}</button>
    `;
  });

  html += `
    <button class="filter-chip ${activeCategoryFilter === 'other' ? 'active' : ''}" data-filter="other">👜 Other Lines</button>
  `;

  container.innerHTML = html;

  // Bind click handlers
  container.querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategoryFilter = btn.getAttribute('data-filter');
      renderSidebarList();
      updateMetrics();
    });
  });
}

// Filter Items (Supports standard and custom edition tiers)
function getFilteredItems() {
  let combined = [];
  
  if (activeCategoryFilter === 'all') {
    combined = [...printsList, ...otherProductsList];
  } else if (activeCategoryFilter === 'active') {
    combined = [...printsList, ...otherProductsList].filter(p => p.isActive !== false);
  } else if (activeCategoryFilter === 'inactive') {
    combined = [...printsList, ...otherProductsList].filter(p => p.isActive === false);
  } else if (activeCategoryFilter === 'other') {
    combined = [...otherProductsList];
  } else {
    // Custom or standard tier filter
    combined = printsList.filter(p => p.tier === activeCategoryFilter);
  }

  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase();
    combined = combined.filter(item => 
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.id && item.id.toLowerCase().includes(q)) ||
      (item.motif && item.motif.toLowerCase().includes(q)) ||
      (item.desc && item.desc.toLowerCase().includes(q))
    );
  }

  return combined;
}

// Render Sidebar Product Directory
function renderSidebarList() {
  const container = document.getElementById('productList');
  const items = getFilteredItems();
  container.innerHTML = '';

  if (items.length === 0) {
    container.innerHTML = `<li style="padding: 2rem 1rem; text-align: center; color: var(--admin-text-muted); font-size: 0.85rem;">No matching products found.</li>`;
    return;
  }

  items.forEach(item => {
    const li = document.createElement('li');
    const isInactive = item.isActive === false;
    const isSelected = activeItem && activeItem.id === item.id;
    const isHighlighted = item.isHighlighted === true;
    li.className = `product-list-item ${isSelected ? 'active' : ''} ${isInactive ? 'is-inactive' : ''}`;
    li.onclick = () => selectProduct(item);

    const tierInfo = editionPricing[item.tier];
    const editionName = tierInfo ? tierInfo.name : (item.tier === 'other' ? 'Other Line' : 'Line');
    const editionEmoji = tierInfo ? (tierInfo.emoji || '') : (item.tier === 'other' ? '👜' : '');
    const tierClass = item.tier === 'luxe' ? 'luxe' : (item.tier === 'premium' ? 'premium' : 'other');
    const thumbSrc = item.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';
    const overrideIndicator = item.isPriceOverridden ? '<span title="Custom price override" style="color: #D97706; font-size: 0.72rem; margin-left: 0.2rem;">⚡</span>' : '';
    const highlightBadge = isHighlighted ? '<span class="highlight-badge">⭐ HIGHLIGHTED</span>' : '';
    const customStyle = (tierInfo && item.tier !== 'luxe' && item.tier !== 'premium')
      ? 'background: #FAF5FF; color: #6B21A8; border: 1px solid #D8B4FE;'
      : '';

    li.innerHTML = `
      <img src="${thumbSrc}" alt="${item.name}" class="item-thumb" onerror="this.src='https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg'">
      <div class="item-info">
        <div class="item-title">${item.name}${highlightBadge}</div>
        <div class="item-meta">
          <span class="item-price">₹${(item.price || 0).toLocaleString('en-IN')}${overrideIndicator}</span>
          <span class="tier-pill ${tierClass}" style="${customStyle}">${editionEmoji ? editionEmoji + ' ' : ''}${editionName}</span>
        </div>
      </div>
    `;
    container.appendChild(li);
  });
}

// Select Product to Edit
function selectProduct(item) {
  activeItem = item;
  renderSidebarList();
  populateForm(item);
  updateLivePreview(item);
  renderProductSelectDropdowns();
}

function renderProductSelectDropdowns() {}
function handleProductSelectFromDropdown() {}

// Toggle Highlight on Page Status (Only ONE product can be true at a time across the entire catalogue)
function toggleHighlightStatus(isHighlight) {
  if (!activeItem) return;

  const allItems = [...printsList, ...otherProductsList];

  if (isHighlight) {
    // Un-highlight every other product in the entire catalogue (enforcing single highlight)
    allItems.forEach(p => {
      if (p.id === activeItem.id) {
        p.isHighlighted = true;
      } else {
        delete p.isHighlighted;
        p.isHighlighted = false;
      }
    });
    activeItem.isHighlighted = true;
    showToast(`✓ "${activeItem.name}" is now Highlighted on the storefront page!`);
  } else {
    delete activeItem.isHighlighted;
    activeItem.isHighlighted = false;
    const target = allItems.find(p => p.id === activeItem.id);
    if (target) {
      delete target.isHighlighted;
      target.isHighlighted = false;
    }
    showToast(`"${activeItem.name}" is no longer highlighted.`);
  }

  updateHighlightStatusLabel(isHighlight);
  renderSidebarList();
  renderProductSelectDropdowns();
  saveAllChanges();
}

// Update Highlight Status Checkboxes & Labels
function updateHighlightStatusLabel(isHighlighted) {
  const checkTop = document.getElementById('editHighlight');
  const checkForm = document.getElementById('editHighlightForm');
  const formText = document.getElementById('highlightFormText');

  if (checkTop) checkTop.checked = !!isHighlighted;
  if (checkForm) checkForm.checked = !!isHighlighted;

  if (formText) {
    formText.textContent = isHighlighted ? '⭐ Highlighted on page' : 'Highlight on page';
  }

  const labelEl = document.getElementById('highlightStatusLabel');
  if (labelEl) {
    if (isHighlighted) {
      labelEl.textContent = '⭐ Highlighted on page';
      labelEl.style.color = '#92400E';
    } else {
      labelEl.textContent = 'Highlight on page';
      labelEl.style.color = '#78716C';
    }
  }

  const callout = document.getElementById('highlightCallout');
  if (callout) {
    if (isHighlighted) {
      callout.style.background = '#FEF3C7';
      callout.style.borderColor = '#F59E0B';
    } else {
      callout.style.background = '#FAF7F2';
      callout.style.borderColor = '#E7DFC6';
    }
  }
}

// Set Specific Product as the Single Highlighted Product (e.g. from modal list)
function setProductAsHighlight(productId) {
  const allItems = [...printsList, ...otherProductsList];
  allItems.forEach(p => {
    if (p.id === productId) {
      p.isHighlighted = true;
    } else {
      delete p.isHighlighted;
      p.isHighlighted = false;
    }
  });

  if (activeItem && activeItem.id === productId) {
    activeItem.isHighlighted = true;
    updateHighlightStatusLabel(true);
  } else if (activeItem) {
    delete activeItem.isHighlighted;
    activeItem.isHighlighted = false;
    updateHighlightStatusLabel(false);
  }

  renderSidebarList();
  renderProductSelectDropdowns();
  saveAllChanges();

  const item = allItems.find(p => p.id === productId);
  showToast(`✓ "${item ? item.name : productId}" is now Highlighted on page!`);
}

// Update Active Status Label in Editor Header
function updateActiveStatusLabel(isActive) {
  const labelEl = document.getElementById('activeStatusLabel');
  if (!labelEl) return;
  if (isActive) {
    labelEl.textContent = 'Active (Visible to Customers)';
    labelEl.style.color = '#166534';
  } else {
    labelEl.textContent = 'Inactive (Hidden from Storefront)';
    labelEl.style.color = '#DC2626';
  }
}

// Instant 1-Click Toggle Active / Inactive Status with Auto-Save
function toggleActiveStatus(isActive) {
  if (!activeItem) return;
  activeItem.isActive = isActive;
  updateActiveStatusLabel(isActive);
  updateLivePreview(activeItem);
  renderSidebarList();
  renderProductSelectDropdowns();
  updateMetrics();
  saveAllChanges();
  showToast(isActive ? `✓ "${activeItem.name}" is now Active (Visible)!` : `✓ "${activeItem.name}" is now Inactive (Hidden)!`);
}

// 1-Click Change Bag Category (Luxe vs Premium vs Custom Tier vs Other)
function changeProductEdition(newEdition) {
  if (!activeItem) return;

  activeItem.tier = newEdition;
  const selectEl = document.getElementById('editTier');
  if (selectEl) selectEl.value = newEdition;

  if (editionPricing[newEdition]) {
    const tierInfo = editionPricing[newEdition];
    activeItem.price = tierInfo.price || 2990;
    activeItem.originalPrice = tierInfo.originalPrice || Math.round(activeItem.price * 1.2);
    activeItem.badge = `${tierInfo.emoji || ''} ${tierInfo.name || newEdition}`.trim();
    activeItem.tag = activeItem.badge;
    delete activeItem.isPriceOverridden;
  } else if (newEdition === 'other') {
    activeItem.badge = 'Heritage Line';
    activeItem.tag = 'Heritage Line';
  }

  // Handle seamless migration between printsList and otherProductsList
  if (newEdition === 'other') {
    if (!otherProductsList.some(p => p.id === activeItem.id)) {
      printsList = printsList.filter(p => p.id !== activeItem.id);
      otherProductsList.unshift(activeItem);
    }
  } else {
    if (!printsList.some(p => p.id === activeItem.id)) {
      otherProductsList = otherProductsList.filter(p => p.id !== activeItem.id);
      printsList.unshift(activeItem);
    }
  }

  // Update input fields
  document.getElementById('editPrice').value = activeItem.price;
  document.getElementById('editOriginalPrice').value = activeItem.originalPrice;
  const editBadgeEl = document.getElementById('editBadge');
  if (editBadgeEl) editBadgeEl.value = activeItem.badge;

  handleFormChange();
  saveAllChanges();
  const tierInfo = editionPricing[newEdition];
  const label = tierInfo 
    ? `${tierInfo.emoji || ''} ${tierInfo.name || newEdition} (₹${(tierInfo.price || 0).toLocaleString('en-IN')})` 
    : '👜 Other Line';
  showToast(`✓ Switched to ${label}`);
}

function onTierSelectChange(newEdition) {
  if (!activeItem) return;
  changeProductEdition(newEdition);
}

// Check and Update Price Override Status for Selected Bag
function updatePriceOverrideStatus(item) {
  if (!item) return;
  const box = document.getElementById('priceOverrideBox');
  const badge = document.getElementById('priceOverrideBadge');
  const note = document.getElementById('priceOverrideNote');
  const btnReset = document.getElementById('btnResetToStandard');
  if (!box || !badge || !note || !btnReset) return;

  if (item.tier === 'other') {
    box.style.display = 'flex';
    badge.textContent = '👜 Custom Line Price';
    badge.style.background = '#ECEFF1';
    badge.style.color = '#455A64';
    note.textContent = 'Unique product from general catalogue collection.';
    btnReset.style.display = 'none';
    return;
  }

  const stdPrice = editionPricing[item.tier]?.price || (item.tier === 'luxe' ? 2990 : 2490);
  const isOverridden = Number(item.price) !== Number(stdPrice);

  box.style.display = 'flex';
  if (isOverridden) {
    badge.textContent = '⚡ Custom Price Override Active';
    badge.style.background = '#FEF3C7';
    badge.style.color = '#92400E';
    note.textContent = `Specific bag price: ₹${(item.price || 0).toLocaleString('en-IN')} (Standard ${item.tier === 'luxe' ? 'Luxe' : 'Premium'} base is ₹${stdPrice.toLocaleString('en-IN')})`;
    btnReset.style.display = 'inline-flex';
    btnReset.textContent = `↺ Reset to Standard (₹${stdPrice.toLocaleString('en-IN')})`;
  } else {
    badge.textContent = '✓ Standard Price';
    badge.style.background = '#EBF4EC';
    badge.style.color = '#2E7D32';
    note.textContent = `Matches global ${item.tier === 'luxe' ? 'Luxe' : 'Premium'} base price (₹${stdPrice.toLocaleString('en-IN')})`;
    btnReset.style.display = 'none';
  }
}

// Reset Current Bag to Standard Price
function resetCurrentBagToStandardPrice() {
  if (!activeItem || activeItem.tier === 'other') return;
  const stdPrice = editionPricing[activeItem.tier]?.price || (activeItem.tier === 'luxe' ? 2990 : 2490);
  const stdOrigPrice = editionPricing[activeItem.tier]?.originalPrice || Math.round(stdPrice * 1.2);

  activeItem.price = stdPrice;
  activeItem.originalPrice = stdOrigPrice;
  delete activeItem.isPriceOverridden;

  document.getElementById('editPrice').value = stdPrice;
  document.getElementById('editOriginalPrice').value = stdOrigPrice;

  handleFormChange();
  saveAllChanges();
  showToast(`✓ Reset "${activeItem.name}" to standard price ₹${stdPrice.toLocaleString('en-IN')}`);
}

// Populate Editor Form
function populateForm(item) {
  document.getElementById('editTitle').value = item.name || '';
  document.getElementById('editId').value = item.id || '';
  document.getElementById('editPrice').value = item.price || '';
  document.getElementById('editOriginalPrice').value = item.originalPrice || '';
  const isOther = item.tier === 'other' || otherProductsList.some(o => o.id === item.id);
  renderTierSelectOptions();
  document.getElementById('editTier').value = isOther ? 'other' : (item.tier || 'luxe');
  const editBadgeEl = document.getElementById('editBadge');
  if (editBadgeEl) editBadgeEl.value = item.badge || '';
  document.getElementById('editFabric').value = item.fabric || '';
  document.getElementById('editOrigin').value = item.origin || '';
  document.getElementById('editDimensions').value = item.dimensions || '';
  document.getElementById('editMotif').value = item.motif || '';
  document.getElementById('editShortDesc').value = item.desc || '';
  document.getElementById('editDescription').value = item.description || '';

  // Active / Inactive Listing Status
  const isActive = item.isActive !== false;
  const activeCheckbox = document.getElementById('editActive');
  if (activeCheckbox) activeCheckbox.checked = isActive;
  updateActiveStatusLabel(isActive);

  // Highlight on Page Status
  const isHighlighted = item.isHighlighted === true;
  updateHighlightStatusLabel(isHighlighted);

  // Images
  document.getElementById('editImage').value = item.image || '';
  document.getElementById('mainImgPreview').src = item.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';
  document.getElementById('editSwatch').value = item.swatch || '';
  document.getElementById('swatchImgPreview').src = item.swatch || item.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';

  // Active Title Display
  document.getElementById('activeProductNameDisplay').textContent = item.name || 'Untitled Product';
  const tierInfo = editionPricing[item.tier];
  const editionLabel = tierInfo ? tierInfo.name : (isOther ? 'Other Line' : 'Catalogue Line');
  document.getElementById('activeProductIdDisplay').textContent = `ID: ${item.id} • ${item.badge || editionLabel}`;

  // Update Price Override Status Indicator
  updatePriceOverrideStatus(item);
}

// Live Form Input Handling
function handleFormChange() {
  if (!activeItem) return;

  activeItem.name = document.getElementById('editTitle').value;
  activeItem.price = parseFloat(document.getElementById('editPrice').value) || 0;
  activeItem.originalPrice = parseFloat(document.getElementById('editOriginalPrice').value) || 0;
  
  const newTier = document.getElementById('editTier').value;
  if (newTier === 'other' && printsList.some(p => p.id === activeItem.id)) {
    printsList = printsList.filter(p => p.id !== activeItem.id);
    activeItem.tier = 'other';
    otherProductsList.unshift(activeItem);
  } else if (newTier !== 'other' && otherProductsList.some(p => p.id === activeItem.id)) {
    otherProductsList = otherProductsList.filter(p => p.id !== activeItem.id);
    activeItem.tier = newTier;
    printsList.unshift(activeItem);
  } else {
    activeItem.tier = newTier;
  }

  const tierInfo = editionPricing[activeItem.tier];
  activeItem.badge = tierInfo ? `${tierInfo.emoji || ''} ${tierInfo.name || activeItem.tier}`.trim() : (activeItem.tier === 'other' ? 'Heritage Line' : 'Artisan Collection');
  activeItem.tag = activeItem.badge;
  activeItem.fabric = document.getElementById('editFabric').value;
  activeItem.origin = document.getElementById('editOrigin').value;
  activeItem.dimensions = document.getElementById('editDimensions').value;
  activeItem.motif = document.getElementById('editMotif').value;
  activeItem.desc = document.getElementById('editShortDesc').value;
  activeItem.description = document.getElementById('editDescription').value;
  activeItem.image = document.getElementById('editImage').value;
  activeItem.swatch = document.getElementById('editSwatch').value;

  // Active Checkbox Toggle
  const activeCheckbox = document.getElementById('editActive');
  if (activeCheckbox) {
    activeItem.isActive = activeCheckbox.checked;
    updateActiveStatusLabel(activeItem.isActive);
  }

  // Update Image Previews
  document.getElementById('mainImgPreview').src = activeItem.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';
  document.getElementById('swatchImgPreview').src = activeItem.swatch || activeItem.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';

  // Update Displays
  document.getElementById('activeProductNameDisplay').textContent = activeItem.name;

  // Detect and update price override status
  if (activeItem.tier !== 'other') {
    const stdPrice = editionPricing[activeItem.tier]?.price;
    if (stdPrice && Number(activeItem.price) !== Number(stdPrice)) {
      activeItem.isPriceOverridden = true;
    } else if (stdPrice && Number(activeItem.price) === Number(stdPrice)) {
      delete activeItem.isPriceOverridden;
    }
  }
  updatePriceOverrideStatus(activeItem);

  updateLivePreview(activeItem);
  renderSidebarList();
  renderProductSelectDropdowns();
  updateMetrics();

  // Instant local cache save so changes are never lost on reload
  localStorage.setItem('sambalke_custom_prints', JSON.stringify(printsList));
  localStorage.setItem('sambalke_custom_other_products', JSON.stringify(otherProductsList));
  localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));

  // Debounce sync with cloud database while typing
  debouncedSaveAllChanges();
}

let formSaveTimer = null;
function debouncedSaveAllChanges() {
  if (formSaveTimer) clearTimeout(formSaveTimer);
  formSaveTimer = setTimeout(() => {
    saveAllChanges(true); // silent background push
  }, 750);
}

// Update Live Preview Card
function updateLivePreview(item) {
  if (!item) return;

  const inactiveBanner = document.getElementById('previewInactiveBanner');
  if (inactiveBanner) {
    inactiveBanner.style.display = item.isActive === false ? 'block' : 'none';
  }

  document.getElementById('previewBagImg').src = item.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';
  document.getElementById('previewSwatchImg').src = item.swatch || item.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';
  document.getElementById('previewTitle').textContent = item.name || 'Product Title';
  const previewTierInfo = editionPricing[item.tier];
  document.getElementById('previewBadge').textContent = item.badge || (previewTierInfo ? `${previewTierInfo.emoji || ''} ${previewTierInfo.name}`.trim() : 'Catalogue Line');
  document.getElementById('previewPrice').textContent = `₹${(item.price || 0).toLocaleString('en-IN')}`;

  const origEl = document.getElementById('previewOrigPrice');
  const discountEl = document.getElementById('previewDiscountBadge');
  if (item.originalPrice && item.originalPrice > item.price) {
    const disc = Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100);
    origEl.textContent = `₹${item.originalPrice.toLocaleString('en-IN')}`;
    origEl.style.display = 'inline';
    if (discountEl) {
      discountEl.textContent = `${disc}% OFF`;
      discountEl.style.display = 'inline-block';
    }
  } else {
    origEl.style.display = 'none';
    if (discountEl) discountEl.style.display = 'none';
  }

  document.getElementById('previewShortDesc').textContent = item.desc || 'Pure handwoven Sambalpuri craftsmanship.';
  document.getElementById('previewMotif').textContent = item.motif || 'Traditional Bandha Motif';
  document.getElementById('previewFabric').textContent = item.fabric || 'Pure Mulberry Silk & Cotton Handloom';
  document.getElementById('previewOrigin').textContent = item.origin || 'Master Weavers of Bargarh, Odisha';
}

// Drag and Drop & File Upload Handlers (Streams to Vercel Blob CDN)
function handleDragOver(e) {
  e.preventDefault();
  e.stopPropagation();
  e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
  e.preventDefault();
  e.stopPropagation();
  e.currentTarget.classList.remove('dragover');
}

function handleFileDrop(e, targetFieldId, previewImgId, dropzoneId) {
  e.preventDefault();
  e.stopPropagation();
  const dropzone = dropzoneId ? document.getElementById(dropzoneId) : e.currentTarget;
  if (dropzone) dropzone.classList.remove('dragover');
  if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
    processImageFile(e.dataTransfer.files[0], targetFieldId, previewImgId, dropzoneId);
  }
}

function handleFileUpload(input, targetFieldId, previewImgId, dropzoneId) {
  if (!input.files || !input.files[0]) return;
  processImageFile(input.files[0], targetFieldId, previewImgId, dropzoneId);
  input.value = '';
}

async function processImageFile(file, targetFieldId, previewImgId, dropzoneId) {
  if (!file) return;

  const dropzone = dropzoneId ? document.getElementById(dropzoneId) : null;
  if (dropzone) dropzone.classList.add('dropzone-uploading');

  // 1. Instant local image preview
  const reader = new FileReader();
  reader.onload = function(e) {
    const previewEl = document.getElementById(previewImgId);
    if (previewEl) previewEl.src = e.target.result;
  };
  reader.readAsDataURL(file);

  // 2. Stream to Vercel Blob via /api/upload
  showToast(`Uploading ${file.name} to Vercel Blob CDN...`);
  const creds = getAdminCredentials();

  try {
    const resp = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${creds.password}`,
        'x-filename': file.name
      },
      body: file
    });

    if (resp.ok) {
      const result = await resp.json();
      if (result.url) {
        document.getElementById(targetFieldId).value = result.url;
        document.getElementById(previewImgId).src = result.url;
        handleFormChange();
        await saveAllChanges(); // Immediately save new image URL to database!
        showToast(`✓ Image uploaded to Vercel Blob CDN & saved!`);
        if (dropzone) dropzone.classList.remove('dropzone-uploading');
        return;
      }
    }
  } catch (err) {
    console.warn("Cloud storage upload endpoint error, saving local dataUrl", err);
  }

  // Fallback if running offline / error
  reader.onload = async function(e) {
    document.getElementById(targetFieldId).value = e.target.result;
    document.getElementById(previewImgId).src = e.target.result;
    handleFormChange();
    await saveAllChanges();
    showToast(`✓ Image loaded: ${file.name}`);
    if (dropzone) dropzone.classList.remove('dropzone-uploading');
  };
  reader.readAsDataURL(file);
}

// Save All to Neon Postgres Database & LocalStorage
async function saveAllChanges(isSilent = false) {
  // 1. Always save in browser localStorage as immediate local cache
  localStorage.setItem('sambalke_custom_prints', JSON.stringify(printsList));
  localStorage.setItem('sambalke_custom_other_products', JSON.stringify(otherProductsList));
  localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));

  // 2. Push to cloud Neon Postgres Database via /api/products
  const creds = getAdminCredentials();
  if (!isSilent) showToast('Saving changes...');
  updateDbBadge('saving', 'Saving to Cloud...');

  try {
    const resp = await fetch(`/api/products?t=${Date.now()}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${creds.password}`
      },
      body: JSON.stringify({
        prints: printsList,
        other_products: otherProductsList,
        edition_pricing: editionPricing
      })
    });

    if (resp.ok) {
      updateDbBadge('connected', 'Cloud DB: Saved & Synced');
      if (!isSilent) showToast('✓ All customers can see now.');
      return;
    } else {
      const err = await resp.json().catch(() => ({}));
      console.error("Database save failed:", resp.status, err);
      const errMsg = err.error || `HTTP ${resp.status}`;
      updateDbBadge('error', `Cloud Save: ${errMsg}`);
      if (!isSilent) {
        showToast(`⚠️ Cloud Sync: ${errMsg}`);
      }
    }
  } catch (err) {
    console.error("Database network error:", err);
    updateDbBadge('error', 'Cloud DB: Network Offline');
    if (!isSilent) {
      showToast('✓ Saved locally in browser.');
    }
  }
}

// Add New Product
function openAddProductModal() {
  document.getElementById('newProdName').value = '';

  // Render fresh tier options so any newly added tier is always visible!
  renderNewProdTierOptions();

  const tierSelect = document.getElementById('newProdTier');
  const defaultTier = (tierSelect && tierSelect.options.length > 0) ? tierSelect.options[0].value : 'luxe';
  if (tierSelect) tierSelect.value = defaultTier;

  const defaultPrice = editionPricing[defaultTier]?.price || 2990;
  document.getElementById('newProdPrice').value = defaultPrice;

  document.getElementById('newProdModal').classList.add('active');
}

function closeAddProductModal() {
  document.getElementById('newProdModal').classList.remove('active');
}

function confirmAddNewProduct() {
  const name = document.getElementById('newProdName').value.trim();
  if (!name) {
    alert('Please enter a product name');
    return;
  }

  const tier = document.getElementById('newProdTier').value;
  const price = parseFloat(document.getElementById('newProdPrice').value) || (editionPricing[tier]?.price || 2490);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const id = `${tier}-${slug}-${Date.now().toString().slice(-4)}`;
  const tierInfo = editionPricing[tier];
  const badgeText = tierInfo ? `${tierInfo.emoji || ''} ${tierInfo.name}`.trim() : (tier === 'other' ? "Heritage Line" : "Catalogue Line");
  const categoryText = tierInfo ? tierInfo.name : (tier === 'other' ? 'Other Line' : (tier === 'luxe' ? 'Luxe Edition' : 'Premium Edition'));

  const newProduct = {
    id: id,
    name: name,
    tier: tier,
    category: categoryText,
    price: price,
    originalPrice: Math.round(price * 1.2),
    image: "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg",
    swatch: "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg",
    desc: `Handcrafted ${name} in authentic Sambalpuri handloom`,
    badge: badgeText,
    tag: badgeText,
    fabric: "Pure Mulberry Silk & Cotton Handloom",
    origin: "Master Weavers of Bargarh, Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    rating: 5.0,
    reviewsCount: 1,
    motif: `${name} Ikat Motif`,
    description: `A brand-new exclusive SambalKe design celebrating the heritage Bandha Kala of Western Odisha.`
  };

  if (tier === 'other') {
    otherProductsList.unshift(newProduct);
  } else {
    printsList.unshift(newProduct);
  }

  closeAddProductModal();
  saveAllChanges();
  activeCategoryFilter = 'all'; // Reset filter to 'all' so new product is immediately visible in sidebar!
  renderSidebarFilterChips();
  renderSidebarList();
  selectProduct(newProduct);
  updateMetrics();
  showToast(`✓ Created new product: "${name}" in ${badgeText}`);
}

// Delete Active Product
function deleteActiveProduct() {
  if (!activeItem) return;
  if (!confirm(`Are you sure you want to delete "${activeItem.name}"?`)) return;

  const id = activeItem.id;
  printsList = printsList.filter(p => p.id !== id);
  otherProductsList = otherProductsList.filter(p => p.id !== id);

  saveAllChanges();
  const remaining = getFilteredItems();
  activeItem = remaining.length > 0 ? remaining[0] : null;
  renderSidebarList();
  if (activeItem) selectProduct(activeItem);
  updateMetrics();
  showToast('Product deleted.');
}

// Export Updated data.js File
function exportDataJs() {
  const pricingData = {
    "PREMIUM_BASE": editionPricing.premium?.price || 2490,
    "PREMIUM_ORIGINAL": editionPricing.premium?.originalPrice || 2990,
    "LUXE_BASE": editionPricing.luxe?.price || 2990,
    "LUXE_ORIGINAL": editionPricing.luxe?.originalPrice || 3590,
    "LUXE_MULTIPLIER": 1.2,
    "ALL_TIERS": editionPricing
  };

  const fullCode = `// SambalKe Official Data - Updated from Studio Admin Manager
const BRAND_DATA = ${JSON.stringify(typeof BRAND_DATA !== 'undefined' ? BRAND_DATA : {}, null, 2)};

const CURRENCIES = ${JSON.stringify(typeof CURRENCIES !== 'undefined' ? CURRENCIES : {}, null, 2)};

const GIFT_PACKAGING = ${JSON.stringify(typeof GIFT_PACKAGING !== 'undefined' ? GIFT_PACKAGING : {}, null, 2)};

const REELS_DATA = ${JSON.stringify(typeof REELS_DATA !== 'undefined' ? REELS_DATA : [], null, 2)};

const PRICING_TIERS = ${JSON.stringify(pricingData, null, 2)};

const PRINTS_DATA = ${JSON.stringify(printsList, null, 2)};

const PRODUCTS_DATA = PRINTS_DATA;

const OTHER_PRODUCTS_DATA = ${JSON.stringify(otherProductsList, null, 2)};

const ARTISAN_STORIES = ${JSON.stringify(typeof ARTISAN_STORIES !== 'undefined' ? ARTISAN_STORIES : {}, null, 2)};
`;

  const blob = new Blob([fullCode], { type: 'text/javascript;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'data.js';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('✓ Downloaded updated data.js ready to save!');
}

// Dynamic Tier & Pricing Manager Modal Handlers
function openEditionPricingModal() {
  normalizeEditionPricing();
  const container = document.getElementById('tiersListContainer');
  if (!container) return;

  let html = '';
  Object.entries(editionPricing).forEach(([key, tier]) => {
    const canDelete = Object.keys(editionPricing).length > 1;
    const emoji = tier.emoji || '🏷️';
    const name = tier.name || key;
    const tagline = tier.tagline || tier.note || `${name} Handloom Collection`;
    const count = printsList.filter(p => p.tier === key).length;
    const overridden = printsList.filter(p => p.tier === key && p.isPriceOverridden).length;
    const countText = `${count} Products${overridden > 0 ? ` (${overridden} with custom price override)` : ''}`;

    const bg = key === 'luxe' ? '#FDF4E5' : (key === 'premium' ? '#EBF4EC' : '#F8FAFC');
    const border = key === 'luxe' ? '#F5E1B5' : (key === 'premium' ? '#CFE6D2' : '#E2E8F0');
    const titleColor = key === 'luxe' ? '#925C05' : (key === 'premium' ? '#1E6B24' : '#1E293B');

    html += `
      <div style="background: ${bg}; border: 1px solid ${border}; border-radius: 8px; padding: 1.15rem; margin-bottom: 1.15rem;" data-tier-card="${key}">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; flex-wrap: wrap; gap: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <strong style="color: ${titleColor}; font-size: 0.98rem;">${emoji} ${name} Settings &amp; Pricing</strong>
            <span style="font-size: 0.72rem; color: #78716C; font-family: monospace;">(${key})</span>
          </div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="tier-pill ${key}" style="font-size: 0.75rem; font-weight: 700;" title="${overridden > 0 ? `${overridden} bag(s) have an individual price override differing from the global base price` : 'All bags follow global tier base price'}">${countText}</span>
            ${canDelete ? `<button type="button" class="admin-btn admin-btn-danger" style="padding: 0.2rem 0.55rem; font-size: 0.72rem; height: auto;" onclick="deleteTier('${key}')" title="Delete this tier and reassign its bags">Delete Tier</button>` : ''}
          </div>
        </div>

        <!-- Tier Name & Tag Line Row -->
        <div class="form-grid-2" style="margin-bottom: 0.75rem;">
          <div class="form-group">
            <label for="tierName_${key}" style="font-size: 0.78rem; font-weight: 700;">Tier Display Name</label>
            <div style="display: flex; gap: 0.4rem; align-items: center;">
              <input type="text" id="tierEmoji_${key}" class="form-control" value="${emoji}" style="max-width: 58px; text-align: center; font-size: 1.15rem; padding: 0.35rem;" title="Emoji icon for this tier" maxlength="4">
              <input type="text" id="tierName_${key}" class="form-control" value="${name}" placeholder="e.g. Luxe, Premium, Signature" style="flex: 1;">
            </div>
          </div>
          <div class="form-group">
            <label for="tierTagline_${key}" style="font-size: 0.78rem; font-weight: 700;">Tag Line / Collection Subtitle</label>
            <input type="text" id="tierTagline_${key}" class="form-control" value="${tagline}" placeholder="e.g. Luxe • 20% Rich Ikat Weave">
          </div>
        </div>

        <!-- Pricing Row -->
        <div class="form-grid-2">
          <div class="form-group">
            <label for="tierPrice_${key}" style="font-size: 0.78rem; font-weight: 700;">Base Selling Price (₹)</label>
            <input type="number" id="tierPrice_${key}" class="form-control" value="${tier.price || 0}" oninput="updateTierOrigPriceCalculations('${key}')">
          </div>
          <div class="form-group">
            <label for="tierOrigPrice_${key}" style="font-size: 0.78rem; font-weight: 700;">Strikethrough Price (₹)</label>
            <input type="number" id="tierOrigPrice_${key}" class="form-control" value="${tier.originalPrice || Math.round((tier.price || 0) * 1.2)}">
          </div>
        </div>

        <div style="display: flex; gap: 0.5rem; align-items: center; margin-top: 0.65rem; flex-wrap: wrap;">
          <button type="button" class="admin-btn admin-btn-outline" style="font-size: 0.75rem; padding: 0.3rem 0.65rem; background: #FFF;" onclick="applyEditionPriceToAllBags('${key}', false)">
            Update Non-Overridden ${name} Bags
          </button>
          <button type="button" class="admin-btn admin-btn-outline" style="font-size: 0.75rem; padding: 0.3rem 0.65rem; background: #FFF;" onclick="applyEditionPriceToAllBags('${key}', true)">
            Force Update All ${name} Bags
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  document.getElementById('editionPricingModal').classList.add('active');
}

function closeEditionPricingModal() {
  document.getElementById('editionPricingModal').classList.remove('active');
}

function updateTierOrigPriceCalculations(tierKey) {
  const pInput = document.getElementById(`tierPrice_${tierKey}`);
  const oInput = document.getElementById(`tierOrigPrice_${tierKey}`);
  if (pInput && oInput) {
    const p = parseFloat(pInput.value) || 0;
    if (p > 0) {
      oInput.value = Math.round(p * 1.2);
    }
  }
}

function calculateNewTierOrigPrice(val) {
  const p = parseFloat(val) || 0;
  const oInput = document.getElementById('newTierOrigPrice');
  if (oInput && p > 0) {
    oInput.value = Math.round(p * 1.2);
  }
}

function addNewTier() {
  const nameInput = document.getElementById('newTierName');
  const emojiInput = document.getElementById('newTierEmoji');
  const taglineInput = document.getElementById('newTierTagline');
  const priceInput = document.getElementById('newTierBasePrice');
  const origPriceInput = document.getElementById('newTierOrigPrice');

  const name = (nameInput?.value || '').trim();
  if (!name) {
    alert('Please enter a display name for the new tier (e.g. "Heritage", "Classic").');
    if (nameInput) nameInput.focus();
    return;
  }

  let key = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  if (!key) key = 'tier_' + Date.now();

  if (editionPricing[key] || key === 'other') {
    alert(`A tier with identifier "${key}" already exists. Please choose a different name.`);
    return;
  }

  const emoji = (emojiInput?.value || '').trim() || '🏷️';
  const tagline = (taglineInput?.value || '').trim() || `${name} Handloom Collection`;
  const price = parseFloat(priceInput?.value) || 2990;
  const originalPrice = parseFloat(origPriceInput?.value) || Math.round(price * 1.2);

  editionPricing[key] = {
    name: name,
    emoji: emoji,
    tagline: tagline,
    note: tagline,
    price: price,
    originalPrice: originalPrice
  };

  localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));

  if (nameInput) nameInput.value = '';
  if (emojiInput) emojiInput.value = '';
  if (taglineInput) taglineInput.value = '';
  if (priceInput) priceInput.value = '';
  if (origPriceInput) origPriceInput.value = '';

  openEditionPricingModal();
  renderAllTierDropdownsAndButtons();
  updateMetrics();
  saveAllChanges();

  showToast(`✓ New tier "${emoji} ${name}" created successfully!`);
}

function deleteTier(tierKey) {
  const tierKeys = Object.keys(editionPricing);
  if (tierKeys.length <= 1) {
    alert('Cannot delete this tier. You must have at least one active product tier in your store.');
    return;
  }

  const tier = editionPricing[tierKey];
  const name = tier ? `${tier.emoji || ''} ${tier.name}`.trim() : tierKey;
  const remainingKey = tierKeys.find(k => k !== tierKey);
  const remainingTier = editionPricing[remainingKey];
  const remainingName = remainingTier ? `${remainingTier.emoji || ''} ${remainingTier.name}`.trim() : remainingKey;

  const affected = printsList.filter(p => p.tier === tierKey);
  const confirmMsg = affected.length > 0
    ? `Delete tier "${name}"?\n\n${affected.length} bags currently assigned to this tier will be re-assigned to "${remainingName}".`
    : `Delete tier "${name}"?`;

  if (!confirm(confirmMsg)) return;

  affected.forEach(p => {
    p.tier = remainingKey;
    p.badge = remainingName;
    p.tag = remainingName;
    p.price = remainingTier.price || 2990;
    p.originalPrice = remainingTier.originalPrice || Math.round(p.price * 1.2);
    delete p.isPriceOverridden;
  });

  otherProductsList.forEach(p => {
    if (p.tier === tierKey) {
      p.tier = remainingKey;
      p.badge = remainingName;
      p.tag = remainingName;
      p.price = remainingTier.price || 2990;
      p.originalPrice = remainingTier.originalPrice || Math.round(p.price * 1.2);
      delete p.isPriceOverridden;
    }
  });

  delete editionPricing[tierKey];
  localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));
  localStorage.setItem('sambalke_custom_prints', JSON.stringify(printsList));
  localStorage.setItem('sambalke_custom_other_products', JSON.stringify(otherProductsList));

  if (activeItem && activeItem.tier === tierKey) {
    activeItem.tier = remainingKey;
    activeItem.badge = remainingName;
    activeItem.tag = remainingName;
    activeItem.price = remainingTier.price || 2990;
    activeItem.originalPrice = remainingTier.originalPrice || Math.round(activeItem.price * 1.2);
    delete activeItem.isPriceOverridden;
    populateForm(activeItem);
    updateLivePreview(activeItem);
  }

  openEditionPricingModal();
  renderAllTierDropdownsAndButtons();
  renderSidebarList();
  saveAllChanges();

  showToast(`✓ Tier "${name}" deleted. Bags moved to ${remainingName}.`);
}

function saveGlobalEditionPricing() {
  // If user typed into new tier inputs before clicking Save, auto-create the tier!
  const newNameInput = document.getElementById('newTierName');
  const newName = (newNameInput?.value || '').trim();
  if (newName) {
    const newEmoji = (document.getElementById('newTierEmoji')?.value || '').trim() || '🏷️';
    const newTagline = (document.getElementById('newTierTagline')?.value || '').trim() || `${newName} Handloom Collection`;
    const newPrice = parseFloat(document.getElementById('newTierBasePrice')?.value) || 2990;
    const newOrig = parseFloat(document.getElementById('newTierOrigPrice')?.value) || Math.round(newPrice * 1.2);
    let key = newName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (!key) key = 'tier_' + Date.now();
    if (!editionPricing[key] && key !== 'other') {
      editionPricing[key] = {
        name: newName,
        emoji: newEmoji,
        tagline: newTagline,
        note: newTagline,
        price: newPrice,
        originalPrice: newOrig
      };
      if (newNameInput) newNameInput.value = '';
      if (document.getElementById('newTierEmoji')) document.getElementById('newTierEmoji').value = '';
      if (document.getElementById('newTierTagline')) document.getElementById('newTierTagline').value = '';
      if (document.getElementById('newTierBasePrice')) document.getElementById('newTierBasePrice').value = '';
      if (document.getElementById('newTierOrigPrice')) document.getElementById('newTierOrigPrice').value = '';
    }
  }

  Object.keys(editionPricing).forEach(key => {
    const nameEl = document.getElementById(`tierName_${key}`);
    const emojiEl = document.getElementById(`tierEmoji_${key}`);
    const taglineEl = document.getElementById(`tierTagline_${key}`);
    const priceEl = document.getElementById(`tierPrice_${key}`);
    const origEl = document.getElementById(`tierOrigPrice_${key}`);

    if (nameEl && nameEl.value.trim()) {
      editionPricing[key].name = nameEl.value.trim();
    }
    if (emojiEl) {
      editionPricing[key].emoji = emojiEl.value.trim() || '🏷️';
    }
    if (taglineEl) {
      const val = taglineEl.value.trim() || `${editionPricing[key].name} Handloom Collection`;
      editionPricing[key].tagline = val;
      editionPricing[key].note = val;
    }
    if (priceEl && origEl) {
      const p = parseFloat(priceEl.value) || editionPricing[key].price || 0;
      const o = parseFloat(origEl.value) || editionPricing[key].originalPrice || Math.round(p * 1.2);
      editionPricing[key].price = p;
      editionPricing[key].originalPrice = o;
    }

    // Auto-sync badge & tag on all products assigned to this tier
    const updatedBadge = `${editionPricing[key].emoji || ''} ${editionPricing[key].name || key}`.trim();
    printsList.forEach(p => {
      if (p.tier === key) {
        p.badge = updatedBadge;
        p.tag = updatedBadge;
      }
    });
    otherProductsList.forEach(p => {
      if (p.tier === key) {
        p.badge = updatedBadge;
        p.tag = updatedBadge;
      }
    });
  });

  normalizeEditionPricing();
  localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));
  localStorage.setItem('sambalke_custom_prints', JSON.stringify(printsList));
  localStorage.setItem('sambalke_custom_other_products', JSON.stringify(otherProductsList));

  renderAllTierDropdownsAndButtons();
  renderSidebarList();
  updateMetrics();

  if (activeItem) {
    populateForm(activeItem);
    updateLivePreview(activeItem);
  }

  saveAllChanges();
  closeEditionPricingModal();
  showToast('✓ Tier settings, names & pricing updated successfully!');
}

function applyEditionPriceToAllBags(tier, forceOverride) {
  // Sync name, emoji, tagline if user edited them in modal
  const nameEl = document.getElementById(`tierName_${tier}`);
  const emojiEl = document.getElementById(`tierEmoji_${tier}`);
  const taglineEl = document.getElementById(`tierTagline_${tier}`);
  if (nameEl && nameEl.value.trim()) editionPricing[tier].name = nameEl.value.trim();
  if (emojiEl) editionPricing[tier].emoji = emojiEl.value.trim() || '🏷️';
  if (taglineEl) {
    const val = taglineEl.value.trim() || `${editionPricing[tier].name} Handloom Collection`;
    editionPricing[tier].tagline = val;
    editionPricing[tier].note = val;
  }

  const priceEl = document.getElementById(`tierPrice_${tier}`);
  const origEl = document.getElementById(`tierOrigPrice_${tier}`);
  const fallback = editionPricing[tier] || { price: 2990, originalPrice: 3590 };
  const newPrice = priceEl ? (parseFloat(priceEl.value) || fallback.price) : fallback.price;
  const newOrig = origEl ? (parseFloat(origEl.value) || Math.round(newPrice * 1.2)) : fallback.originalPrice;

  editionPricing[tier].price = newPrice;
  editionPricing[tier].originalPrice = newOrig;

  let updatedCount = 0;
  printsList.forEach(p => {
    if (p.tier === tier) {
      if (forceOverride || !p.isPriceOverridden) {
        p.price = newPrice;
        p.originalPrice = newOrig;
        if (forceOverride) delete p.isPriceOverridden;
        updatedCount++;
      }
    }
  });

  if (editionPricing[tier]) {
    editionPricing[tier].price = newPrice;
    editionPricing[tier].originalPrice = newOrig;
    localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));
  }

  renderSidebarList();
  if (activeItem) {
    const refreshed = printsList.find(p => p.id === activeItem.id) || activeItem;
    selectProduct(refreshed);
  }
  renderAllTierDropdownsAndButtons();
  saveAllChanges();

  const tierName = editionPricing[tier]?.name || tier;
  const msg = forceOverride 
    ? `✓ Force updated all ${updatedCount} ${tierName} bags to ₹${newPrice.toLocaleString('en-IN')}!`
    : `✓ Updated ${updatedCount} standard ${tierName} bags to ₹${newPrice.toLocaleString('en-IN')} (custom overrides preserved)!`;
  showToast(msg);
}

// Toast Feedback Notification
function showToast(msg) {
  let toast = document.getElementById('adminToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'adminToast';
    toast.className = 'admin-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// Event Listeners Setup
function setupEventListeners() {
  // Search
  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderSidebarList();
  });

  // Filter Chips
  document.querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategoryFilter = btn.dataset.filter;
      renderSidebarList();
      updateMetrics();
    });
  });

  // Live input changes
  const formInputs = [
    'editTitle', 'editPrice', 'editOriginalPrice', 'editTier',
    'editFabric', 'editOrigin', 'editDimensions', 'editMotif',
    'editShortDesc', 'editDescription', 'editImage', 'editSwatch'
  ];
  formInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', handleFormChange);
      el.addEventListener('change', () => {
        handleFormChange();
        saveAllChanges();
      });
    }
  });
}


