// ==========================================================================
// SambalKe Studio Manager & Admin Panel Logic
// ==========================================================================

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

// Global Edition Base Pricing
let editionPricing = {
  luxe: { price: 2990, originalPrice: 3590 },
  premium: { price: 2490, originalPrice: 2990 }
};

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
  checkAuthStatus();
  loadCatalogueData();
  setupEventListeners();
  renderSidebarList();
  if (printsList.length > 0) {
    selectProduct(printsList[0]);
  }
  updateMetrics();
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
  }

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
  otherProductsList.forEach(p => { if (!p.tier) p.tier = 'other'; });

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
        editionPricing = cloudData.edition_pricing;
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
        updateMetrics();
        renderProductSelectDropdowns();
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
  const luxe = printsList.filter(p => p.tier === 'luxe').length;
  const premium = printsList.filter(p => p.tier === 'premium').length;
  const other = otherProductsList.length;

  document.getElementById('metricTotal').textContent = total;
  document.getElementById('metricLuxe').textContent = luxe;
  document.getElementById('metricPremium').textContent = premium;
  document.getElementById('metricOther').textContent = other;

  const luxeLabel = document.getElementById('metricLuxeLabel');
  if (luxeLabel) luxeLabel.textContent = `✨ Luxe (₹${(editionPricing.luxe.price || 2990).toLocaleString('en-IN')}):`;
  const premLabel = document.getElementById('metricPremiumLabel');
  if (premLabel) premLabel.textContent = `🌿 Premium (₹${(editionPricing.premium.price || 2490).toLocaleString('en-IN')}):`;

  const quickLuxe = document.getElementById('quickLuxeBtn');
  if (quickLuxe) quickLuxe.textContent = `✨ Make Luxe (₹${(editionPricing.luxe.price || 2990).toLocaleString('en-IN')})`;
  const quickPrem = document.getElementById('quickPremiumBtn');
  if (quickPrem) quickPrem.textContent = `🌿 Make Premium (₹${(editionPricing.premium.price || 2490).toLocaleString('en-IN')})`;

  const optL = document.getElementById('optLuxe');
  if (optL) optL.textContent = `✨ Luxe (₹${(editionPricing.luxe.price || 2990).toLocaleString('en-IN')})`;
  const optP = document.getElementById('optPremium');
  if (optP) optP.textContent = `🌿 Premium (₹${(editionPricing.premium.price || 2490).toLocaleString('en-IN')})`;

  const hiddenNote = inactiveCount > 0 ? ` (${inactiveCount} hidden)` : '';
  const filteredCount = getFilteredItems().length;
  document.getElementById('sidebarCount').textContent = `Showing ${filteredCount} of ${total} products${hiddenNote}`;
}

// Filter Items
function getFilteredItems() {
  let combined = [];
  
  if (activeCategoryFilter === 'all') {
    combined = [...printsList, ...otherProductsList];
  } else if (activeCategoryFilter === 'active') {
    combined = [...printsList, ...otherProductsList].filter(p => p.isActive !== false);
  } else if (activeCategoryFilter === 'inactive') {
    combined = [...printsList, ...otherProductsList].filter(p => p.isActive === false);
  } else if (activeCategoryFilter === 'luxe') {
    combined = printsList.filter(p => p.tier === 'luxe');
  } else if (activeCategoryFilter === 'premium') {
    combined = printsList.filter(p => p.tier === 'premium');
  } else if (activeCategoryFilter === 'other') {
    combined = [...otherProductsList];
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

    const tierClass = item.tier === 'luxe' ? 'luxe' : (item.tier === 'premium' ? 'premium' : 'other');
    const editionName = item.tier === 'luxe' ? 'Luxe' : (item.tier === 'premium' ? 'Premium' : 'Line');
    const thumbSrc = item.image || 'images/brand_logo.jpg';
    const overrideIndicator = item.isPriceOverridden ? '<span title="Custom price override" style="color: #D97706; font-size: 0.72rem; margin-left: 0.2rem;">⚡</span>' : '';
    const highlightBadge = isHighlighted ? '<span class="highlight-badge">⭐ HIGHLIGHTED</span>' : '';

    li.innerHTML = `
      <img src="${thumbSrc}" alt="${item.name}" class="item-thumb" onerror="this.src='images/brand_logo.jpg'">
      <div class="item-info">
        <div class="item-title">${item.name}${highlightBadge}</div>
        <div class="item-meta">
          <span class="item-price">₹${(item.price || 0).toLocaleString('en-IN')}${overrideIndicator}</span>
          <span class="tier-pill ${tierClass}">${editionName}</span>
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

// Render Top Right Product Select Dropdowns (Syncs Top Nav and Editor Header selectors)
function renderProductSelectDropdowns() {
  const topSelect = document.getElementById('topProductSelect');
  const navSelect = document.getElementById('navProductSelect');
  if (!topSelect && !navSelect) return;

  const luxeItems = printsList.filter(p => p.tier === 'luxe');
  const premiumItems = printsList.filter(p => p.tier === 'premium');
  const otherItems = otherProductsList;

  function buildOptionsHtml() {
    let html = '';
    if (luxeItems.length > 0) {
      html += `<optgroup label="✨ Luxe (${luxeItems.length})">`;
      luxeItems.forEach(p => {
        const highlightMark = p.isHighlighted ? ' ⭐ [HIGHLIGHTED]' : '';
        html += `<option value="${p.id}">${p.name} (₹${(p.price || 0).toLocaleString('en-IN')})${highlightMark}</option>`;
      });
      html += `</optgroup>`;
    }
    if (premiumItems.length > 0) {
      html += `<optgroup label="🌿 Premium (${premiumItems.length})">`;
      premiumItems.forEach(p => {
        const highlightMark = p.isHighlighted ? ' ⭐ [HIGHLIGHTED]' : '';
        html += `<option value="${p.id}">${p.name} (₹${(p.price || 0).toLocaleString('en-IN')})${highlightMark}</option>`;
      });
      html += `</optgroup>`;
    }
    if (otherItems.length > 0) {
      html += `<optgroup label="👜 Other Lines (${otherItems.length})">`;
      otherItems.forEach(p => {
        const highlightMark = p.isHighlighted ? ' ⭐ [HIGHLIGHTED]' : '';
        html += `<option value="${p.id}">${p.name} (₹${(p.price || 0).toLocaleString('en-IN')})${highlightMark}</option>`;
      });
      html += `</optgroup>`;
    }
    return html;
  }

  const optionsHtml = buildOptionsHtml();
  if (topSelect) {
    topSelect.innerHTML = optionsHtml;
    if (activeItem) topSelect.value = activeItem.id;
  }
  if (navSelect) {
    navSelect.innerHTML = `<option value="" disabled>⇄ Change Product...</option>` + optionsHtml;
    if (activeItem) navSelect.value = activeItem.id;
  }
}

// Handle switching product from top dropdown
function handleProductSelectFromDropdown(productId) {
  if (!productId) return;
  const allItems = [...printsList, ...otherProductsList];
  const item = allItems.find(p => p.id === productId);
  if (item) {
    selectProduct(item);
    showToast(`✓ Switched to "${item.name}"`);
  }
}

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
  if (document.getElementById('productPickerModal')?.classList.contains('active')) {
    renderModalProductList();
  }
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
  if (document.getElementById('productPickerModal')?.classList.contains('active')) {
    renderModalProductList();
  }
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
  if (document.getElementById('productPickerModal')?.classList.contains('active')) {
    renderModalProductList();
  }
  updateMetrics();
  saveAllChanges();
  showToast(isActive ? `✓ "${activeItem.name}" is now Active (Visible)!` : `✓ "${activeItem.name}" is now Inactive (Hidden)!`);
}

// 1-Click Change Bag Category (Luxe vs Premium vs Other)
function changeProductEdition(newEdition) {
  if (!activeItem) return;

  activeItem.tier = newEdition;
  const selectEl = document.getElementById('editTier');
  if (selectEl) selectEl.value = newEdition;

  if (newEdition === 'luxe') {
    activeItem.price = editionPricing.luxe.price || 2990;
    activeItem.originalPrice = editionPricing.luxe.originalPrice || 3590;
    activeItem.badge = '✨ Luxe';
    delete activeItem.isPriceOverridden;
  } else if (newEdition === 'premium') {
    activeItem.price = editionPricing.premium.price || 2490;
    activeItem.originalPrice = editionPricing.premium.originalPrice || 2990;
    activeItem.badge = '🌿 Premium';
    delete activeItem.isPriceOverridden;
  } else if (newEdition === 'other') {
    activeItem.badge = 'Heritage Line';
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
  document.getElementById('editBadge').value = activeItem.badge;

  handleFormChange();
  saveAllChanges();
  const label = newEdition === 'luxe' ? `✨ Luxe (₹${(editionPricing.luxe.price || 2990).toLocaleString('en-IN')})` : (newEdition === 'premium' ? `🌿 Premium (₹${(editionPricing.premium.price || 2490).toLocaleString('en-IN')})` : '👜 Other Line');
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
  document.getElementById('editTier').value = isOther ? 'other' : (item.tier || 'luxe');
  document.getElementById('editBadge').value = item.badge || '';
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
  document.getElementById('mainImgPreview').src = item.image || 'images/brand_logo.jpg';
  document.getElementById('editSwatch').value = item.swatch || '';
  document.getElementById('swatchImgPreview').src = item.swatch || item.image || 'images/brand_logo.jpg';

  // Active Title Display
  document.getElementById('activeProductNameDisplay').textContent = item.name || 'Untitled Product';
  const editionLabel = item.tier === 'luxe' ? 'Luxe' : (item.tier === 'premium' ? 'Premium' : 'Catalogue Line');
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
  activeItem.tier = document.getElementById('editTier').value;
  activeItem.badge = document.getElementById('editBadge').value;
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
  document.getElementById('mainImgPreview').src = activeItem.image || 'images/brand_logo.jpg';
  document.getElementById('swatchImgPreview').src = activeItem.swatch || activeItem.image || 'images/brand_logo.jpg';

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

  document.getElementById('previewBagImg').src = item.image || 'images/brand_logo.jpg';
  document.getElementById('previewSwatchImg').src = item.swatch || item.image || 'images/brand_logo.jpg';
  document.getElementById('previewTitle').textContent = item.name || 'Product Title';
  document.getElementById('previewBadge').textContent = item.badge || (item.tier === 'luxe' ? '✨ Luxe' : (item.tier === 'premium' ? '🌿 Premium' : 'Catalogue Line'));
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

// File Upload Handler (Streams to Storage and saves URL in Database)
async function handleFileUpload(input, targetFieldId, previewImgId) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];

  // 1. Instant local image preview
  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById(previewImgId).src = e.target.result;
  };
  reader.readAsDataURL(file);

  // 2. Stream to cloud storage via /api/upload
  showToast(`Uploading ${file.name}...`);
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
        showToast(`✓ Image saved! All customers can see now.`);
        return;
      }
    }
  } catch (err) {
    console.warn("Cloud storage upload endpoint not reachable, saving local dataUrl", err);
  }

  // Fallback if running offline / without storage token
  reader.onload = async function(e) {
    document.getElementById(targetFieldId).value = e.target.result;
    document.getElementById(previewImgId).src = e.target.result;
    handleFormChange();
    await saveAllChanges(); // Save to database and local cache
    showToast(`✓ Image saved! All customers can see now.`);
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
  document.getElementById('newProdPrice').value = '2990';
  document.getElementById('newProdTier').value = 'luxe';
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

  const price = parseFloat(document.getElementById('newProdPrice').value) || 2490;
  const tier = document.getElementById('newProdTier').value;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const id = `${tier}-${slug}-${Date.now().toString().slice(-4)}`;

  const newProduct = {
    id: id,
    name: name,
    tier: tier,
    price: price,
    originalPrice: Math.round(price * 1.2),
    image: "images/brand_logo.jpg",
    swatch: "images/brand_logo.jpg",
    desc: `Handcrafted ${name} in authentic Sambalpuri handloom`,
    badge: tier === 'luxe' ? "✨ Luxe" : (tier === 'premium' ? "🌿 Premium" : "Catalogue Line"),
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
  renderSidebarList();
  selectProduct(newProduct);
  updateMetrics();
  showToast(`Created new product: ${name}`);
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
    "PREMIUM_BASE": editionPricing.premium.price || 2490,
    "PREMIUM_ORIGINAL": editionPricing.premium.originalPrice || 2990,
    "LUXE_BASE": editionPricing.luxe.price || 2990,
    "LUXE_ORIGINAL": editionPricing.luxe.originalPrice || 3590,
    "LUXE_MULTIPLIER": 1.2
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

// Edition Pricing Settings Modal Handlers
function openEditionPricingModal() {
  document.getElementById('globalLuxePrice').value = editionPricing.luxe.price || 2990;
  document.getElementById('globalLuxeOrigPrice').value = editionPricing.luxe.originalPrice || 3590;
  document.getElementById('globalPremiumPrice').value = editionPricing.premium.price || 2490;
  document.getElementById('globalPremiumOrigPrice').value = editionPricing.premium.originalPrice || 2990;

  const luxeCount = printsList.filter(p => p.tier === 'luxe').length;
  const premCount = printsList.filter(p => p.tier === 'premium').length;
  const luxeOverridden = printsList.filter(p => p.tier === 'luxe' && p.isPriceOverridden).length;
  const premOverridden = printsList.filter(p => p.tier === 'premium' && p.isPriceOverridden).length;

  document.getElementById('globalLuxeCount').textContent = `${luxeCount} Products${luxeOverridden > 0 ? ` (${luxeOverridden} custom)` : ''}`;
  document.getElementById('globalPremiumCount').textContent = `${premCount} Products${premOverridden > 0 ? ` (${premOverridden} custom)` : ''}`;

  document.getElementById('editionPricingModal').classList.add('active');
}

function closeEditionPricingModal() {
  document.getElementById('editionPricingModal').classList.remove('active');
}

function updatePricingModalCalculations() {
  const lPrice = parseFloat(document.getElementById('globalLuxePrice').value) || 0;
  const pPrice = parseFloat(document.getElementById('globalPremiumPrice').value) || 0;
  if (lPrice > 0) {
    document.getElementById('globalLuxeOrigPrice').value = Math.round(lPrice * 1.2);
  }
  if (pPrice > 0) {
    document.getElementById('globalPremiumOrigPrice').value = Math.round(pPrice * 1.2);
  }
}

function saveGlobalEditionPricing() {
  const lPrice = parseFloat(document.getElementById('globalLuxePrice').value) || 2990;
  const lOrig = parseFloat(document.getElementById('globalLuxeOrigPrice').value) || Math.round(lPrice * 1.2);
  const pPrice = parseFloat(document.getElementById('globalPremiumPrice').value) || 2490;
  const pOrig = parseFloat(document.getElementById('globalPremiumOrigPrice').value) || Math.round(pPrice * 1.2);

  editionPricing.luxe.price = lPrice;
  editionPricing.luxe.originalPrice = lOrig;
  editionPricing.premium.price = pPrice;
  editionPricing.premium.originalPrice = pOrig;

  localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));
  updateMetrics();
  if (activeItem) {
    populateForm(activeItem);
    updateLivePreview(activeItem);
  }
  saveAllChanges();
  closeEditionPricingModal();
  showToast(`✓ Pricing updated! Luxe: ₹${lPrice.toLocaleString('en-IN')}, Premium: ₹${pPrice.toLocaleString('en-IN')}`);
}

function applyEditionPriceToAllBags(tier, forceOverride) {
  const newPrice = tier === 'luxe' 
    ? (parseFloat(document.getElementById('globalLuxePrice').value) || 2990)
    : (parseFloat(document.getElementById('globalPremiumPrice').value) || 2490);
  const newOrig = tier === 'luxe'
    ? (parseFloat(document.getElementById('globalLuxeOrigPrice').value) || Math.round(newPrice * 1.2))
    : (parseFloat(document.getElementById('globalPremiumOrigPrice').value) || Math.round(newPrice * 1.2));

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

  // Update editionPricing base
  editionPricing[tier].price = newPrice;
  editionPricing[tier].originalPrice = newOrig;
  localStorage.setItem('sambalke_edition_pricing', JSON.stringify(editionPricing));

  renderSidebarList();
  if (activeItem) {
    const refreshed = printsList.find(p => p.id === activeItem.id) || activeItem;
    selectProduct(refreshed);
  }
  updateMetrics();
  saveAllChanges();

  const msg = forceOverride 
    ? `✓ Force updated all ${updatedCount} ${tier === 'luxe' ? 'Luxe' : 'Premium'} bags to ₹${newPrice.toLocaleString('en-IN')}!`
    : `✓ Updated ${updatedCount} standard ${tier === 'luxe' ? 'Luxe' : 'Premium'} bags to ₹${newPrice.toLocaleString('en-IN')} (custom overrides preserved)!`;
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
    'editTitle', 'editPrice', 'editOriginalPrice', 'editTier', 'editBadge',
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

// Product Picker Modal Handlers
let modalActiveFilter = 'all';

function openProductPickerModal() {
  modalActiveFilter = 'all';
  const searchInput = document.getElementById('modalProductSearch');
  if (searchInput) searchInput.value = '';

  const allCount = printsList.length + otherProductsList.length;
  const countEl = document.getElementById('modalCountAll');
  if (countEl) countEl.textContent = allCount;

  document.querySelectorAll('[data-modal-filter]').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-modal-filter') === 'all');
  });

  renderModalProductList();
  const modal = document.getElementById('productPickerModal');
  if (modal) modal.classList.add('active');
}

function closeProductPickerModal() {
  const modal = document.getElementById('productPickerModal');
  if (modal) modal.classList.remove('active');
}

function setModalFilter(filter) {
  modalActiveFilter = filter;
  document.querySelectorAll('[data-modal-filter]').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-modal-filter') === filter);
  });
  renderModalProductList();
}

function selectProductFromModal(productId) {
  const allItems = [...printsList, ...otherProductsList];
  const item = allItems.find(p => p.id === productId);
  if (item) {
    selectProduct(item);
    closeProductPickerModal();
    showToast(`✓ Switched to "${item.name}"`);
  }
}

function renderModalProductList() {
  const tbody = document.getElementById('modalProductTableBody');
  if (!tbody) return;

  const searchVal = (document.getElementById('modalProductSearch')?.value || '').toLowerCase().trim();
  let items = [...printsList, ...otherProductsList];

  // Category filter
  if (modalActiveFilter === 'active') {
    items = items.filter(p => p.isActive !== false);
  } else if (modalActiveFilter === 'inactive') {
    items = items.filter(p => p.isActive === false);
  } else if (modalActiveFilter === 'luxe') {
    items = items.filter(p => p.tier === 'luxe');
  } else if (modalActiveFilter === 'premium') {
    items = items.filter(p => p.tier === 'premium');
  } else if (modalActiveFilter === 'other') {
    items = otherProductsList;
  }

  // Search filter
  if (searchVal) {
    items = items.filter(p => 
      (p.name && p.name.toLowerCase().includes(searchVal)) ||
      (p.id && p.id.toLowerCase().includes(searchVal)) ||
      (p.motif && p.motif.toLowerCase().includes(searchVal)) ||
      (p.desc && p.desc.toLowerCase().includes(searchVal))
    );
  }

  const countLabel = document.getElementById('modalProductCountLabel');
  if (countLabel) {
    countLabel.textContent = `Showing ${items.length} of ${printsList.length + otherProductsList.length} products`;
  }

  if (items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2.5rem 1rem; color: var(--admin-text-muted);">No products match your search or filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = items.map(item => {
    const isSelected = activeItem && activeItem.id === item.id;
    const isInactive = item.isActive === false;
    const isHighlighted = item.isHighlighted === true;
    const thumbSrc = item.image || 'images/brand_logo.jpg';
    const tierClass = item.tier === 'luxe' ? 'luxe' : (item.tier === 'premium' ? 'premium' : 'other');
    const tierLabel = item.tier === 'luxe' ? '✨ Luxe' : (item.tier === 'premium' ? '🌿 Premium' : '👜 Other');

    return `
      <tr class="modal-product-row ${isSelected ? 'row-selected' : ''}" style="border-bottom: 1px solid #EAE4D8; ${isSelected ? 'background: #FAF2E3;' : ''}">
        <td style="padding: 0.65rem 0.85rem; cursor: pointer;" onclick="selectProductFromModal('${item.id}')">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <img src="${thumbSrc}" alt="${item.name}" style="width: 38px; height: 38px; border-radius: 6px; object-fit: cover; border: 1px solid #D6C7B2; flex-shrink: 0;" onerror="this.src='images/brand_logo.jpg'">
            <div>
              <div style="font-weight: 700; color: #2C2825; display: flex; align-items: center; gap: 0.4rem; font-size: 0.88rem;">
                ${item.name}
                ${isSelected ? '<span style="font-size: 0.65rem; background: #DCFCE7; color: #166534; padding: 0.15rem 0.45rem; border-radius: 4px; font-weight: 700; border: 1px solid #86EFAC;">CURRENT</span>' : ''}
                ${isHighlighted ? '<span style="font-size: 0.65rem; background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; padding: 0.15rem 0.45rem; border-radius: 4px; font-weight: 700;">⭐ HIGHLIGHTED</span>' : ''}
              </div>
              <div style="font-size: 0.75rem; color: #78716C;">${item.motif || item.id}</div>
            </div>
          </div>
        </td>
        <td style="padding: 0.65rem 0.85rem;">
          <span class="tier-pill ${tierClass}">${tierLabel}</span>
        </td>
        <td style="padding: 0.65rem 0.85rem; font-weight: 700; color: var(--admin-primary); white-space: nowrap;">
          ₹${(item.price || 0).toLocaleString('en-IN')}
          ${item.isPriceOverridden ? '<span title="Custom price override" style="color: #D97706; font-size: 0.75rem; margin-left: 0.15rem;">⚡</span>' : ''}
        </td>
        <td style="padding: 0.65rem 0.85rem; text-align: center; white-space: nowrap;">
          ${isHighlighted
            ? '<span style="font-size: 0.75rem; background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; padding: 0.25rem 0.6rem; border-radius: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.25rem;">⭐ Highlighted</span>'
            : `<button type="button" class="admin-btn admin-btn-outline" style="padding: 0.2rem 0.55rem; font-size: 0.75rem; background: #FFF;" onclick="event.stopPropagation(); setProductAsHighlight('${item.id}')">⭐ Set Highlight</button>`}
        </td>
        <td style="padding: 0.65rem 0.85rem; text-align: right; white-space: nowrap;">
          ${isSelected 
            ? '<span style="color: #166534; font-weight: 700; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 0.25rem;">✓ Editing</span>' 
            : `<button type="button" class="admin-btn admin-btn-outline" style="padding: 0.25rem 0.65rem; font-size: 0.78rem; background: #FFF;" onclick="selectProductFromModal('${item.id}')">Select →</button>`}
        </td>
      </tr>
    `;
  }).join('');
}

// Window click to close modals when clicking backdrop
window.addEventListener('click', (e) => {
  const pickerModal = document.getElementById('productPickerModal');
  if (pickerModal && e.target === pickerModal) {
    closeProductPickerModal();
  }
});
