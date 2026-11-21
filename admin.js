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
});

// Load Data from LocalStorage, Neon Postgres, or Fallback to data.js
async function loadCatalogueData() {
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

  // Asynchronously fetch live catalogue from Neon Postgres API
  try {
    const resp = await fetch('/api/products');
    if (resp.ok) {
      const cloudData = await resp.json();
      let updated = false;

      if (cloudData.prints && Array.isArray(cloudData.prints) && cloudData.prints.length > 0) {
        printsList = cloudData.prints;
        localStorage.setItem('sambalke_custom_prints', JSON.stringify(printsList));
        updated = true;
      }
      if (cloudData.other_products && Array.isArray(cloudData.other_products) && cloudData.other_products.length > 0) {
        otherProductsList = cloudData.other_products;
        localStorage.setItem('sambalke_custom_other_products', JSON.stringify(otherProductsList));
        updated = true;
      }

      if (updated) {
        renderSidebarList();
        if (printsList.length > 0 && (!activeItem || !printsList.find(p => p.id === activeItem.id))) {
          selectProduct(printsList[0]);
        }
        updateMetrics();
        console.log("Connected and synced with Neon Database.");
      }
    }
  } catch (err) {
    console.log("Using local/cached catalogue data (offline or local preview)", err);
  }
}

// Update Top Metrics
function updateMetrics() {
  const total = printsList.length + otherProductsList.length;
  const luxe = printsList.filter(p => p.tier === 'luxe').length;
  const premium = printsList.filter(p => p.tier === 'premium').length;
  const other = otherProductsList.length;

  document.getElementById('metricTotal').textContent = total;
  document.getElementById('metricLuxe').textContent = luxe;
  document.getElementById('metricPremium').textContent = premium;
  document.getElementById('metricOther').textContent = other;
  document.getElementById('sidebarCount').textContent = `Showing ${getFilteredItems().length} of ${total} products`;
}

// Filter Items
function getFilteredItems() {
  let combined = [];
  
  if (activeCategoryFilter === 'all') {
    combined = [...printsList, ...otherProductsList];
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
    li.className = `product-list-item ${activeItem && activeItem.id === item.id ? 'active' : ''}`;
    li.onclick = () => selectProduct(item);

    const tierClass = item.tier === 'luxe' ? 'luxe' : (item.tier === 'premium' ? 'premium' : 'other');
    const editionName = item.tier === 'luxe' ? 'Luxe Edition' : (item.tier === 'premium' ? 'Premium Edition' : 'Line');
    const thumbSrc = item.image || 'images/brand_logo.jpg';

    li.innerHTML = `
      <img src="${thumbSrc}" alt="${item.name}" class="item-thumb" onerror="this.src='images/brand_logo.jpg'">
      <div class="item-info">
        <div class="item-title">${item.name}</div>
        <div class="item-meta">
          <span class="item-price">₹${(item.price || 0).toLocaleString('en-IN')}</span>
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
}

// 1-Click Change Bag Edition (Luxe vs Premium vs Other)
function changeProductEdition(newEdition) {
  if (!activeItem) return;

  activeItem.tier = newEdition;
  const selectEl = document.getElementById('editTier');
  if (selectEl) selectEl.value = newEdition;

  if (newEdition === 'luxe') {
    activeItem.price = 2990;
    activeItem.originalPrice = 3590;
    activeItem.badge = '✨ Luxe Edition';
  } else if (newEdition === 'premium') {
    activeItem.price = 2490;
    activeItem.originalPrice = 2990;
    activeItem.badge = '🌿 Premium Edition';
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
  const label = newEdition === 'luxe' ? '✨ Luxe Edition (₹2,990)' : (newEdition === 'premium' ? '🌿 Premium Edition (₹2,490)' : '👜 Other Line');
  showToast(`✓ Switched to ${label}`);
}

function onTierSelectChange(newEdition) {
  if (!activeItem) return;
  changeProductEdition(newEdition);
}

// Populate Editor Form
function populateForm(item) {
  document.getElementById('editTitle').value = item.name || '';
  document.getElementById('editId').value = item.id || '';
  document.getElementById('editPrice').value = item.price || '';
  document.getElementById('editOriginalPrice').value = item.originalPrice || '';
  document.getElementById('editTier').value = item.tier || 'luxe';
  document.getElementById('editBadge').value = item.badge || '';
  document.getElementById('editFabric').value = item.fabric || '';
  document.getElementById('editOrigin').value = item.origin || '';
  document.getElementById('editDimensions').value = item.dimensions || '';
  document.getElementById('editMotif').value = item.motif || '';
  document.getElementById('editShortDesc').value = item.desc || '';
  document.getElementById('editDescription').value = item.description || '';

  // Images
  document.getElementById('editImage').value = item.image || '';
  document.getElementById('mainImgPreview').src = item.image || 'images/brand_logo.jpg';
  document.getElementById('editSwatch').value = item.swatch || '';
  document.getElementById('swatchImgPreview').src = item.swatch || item.image || 'images/brand_logo.jpg';

  // Active Title Display
  document.getElementById('activeProductNameDisplay').textContent = item.name || 'Untitled Product';
  const editionLabel = item.tier === 'luxe' ? 'Luxe Edition' : (item.tier === 'premium' ? 'Premium Edition' : 'Catalogue Line');
  document.getElementById('activeProductIdDisplay').textContent = `ID: ${item.id} • ${item.badge || editionLabel}`;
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

  // Update Image Previews
  document.getElementById('mainImgPreview').src = activeItem.image || 'images/brand_logo.jpg';
  document.getElementById('swatchImgPreview').src = activeItem.swatch || activeItem.image || 'images/brand_logo.jpg';

  // Update Displays
  document.getElementById('activeProductNameDisplay').textContent = activeItem.name;
  updateLivePreview(activeItem);
  renderSidebarList();
  updateMetrics();
}

// Update Live Preview Card
function updateLivePreview(item) {
  if (!item) return;

  document.getElementById('previewBagImg').src = item.image || 'images/brand_logo.jpg';
  document.getElementById('previewSwatchImg').src = item.swatch || item.image || 'images/brand_logo.jpg';
  document.getElementById('previewTitle').textContent = item.name || 'Product Title';
  document.getElementById('previewBadge').textContent = item.badge || (item.tier === 'luxe' ? 'Luxe Edition' : 'Premium Edition');
  document.getElementById('previewPrice').textContent = `₹${(item.price || 0).toLocaleString('en-IN')}`;

  const origEl = document.getElementById('previewOrigPrice');
  if (item.originalPrice && item.originalPrice > item.price) {
    origEl.textContent = `₹${item.originalPrice.toLocaleString('en-IN')}`;
    origEl.style.display = 'inline';
  } else {
    origEl.style.display = 'none';
  }

  document.getElementById('previewShortDesc').textContent = item.desc || 'Pure handwoven Sambalpuri craftsmanship.';
  document.getElementById('previewMotif').textContent = item.motif || 'Traditional Bandha Motif';
  document.getElementById('previewFabric').textContent = item.fabric || 'Pure Mulberry Silk & Cotton Handloom';
  document.getElementById('previewOrigin').textContent = item.origin || 'Master Weavers of Bargarh, Odisha';
}

// File Upload Handler (Streams to Vercel Blob with local fallback)
async function handleFileUpload(input, targetFieldId, previewImgId) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];

  // 1. Instant local image preview
  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById(previewImgId).src = e.target.result;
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
        showToast(`✓ Image uploaded to Vercel Blob CDN!`);
        return;
      }
    }
  } catch (err) {
    console.warn("Vercel Blob upload endpoint not reachable, saving local dataUrl", err);
  }

  // Fallback if running offline / without Blob token
  reader.onload = function(e) {
    document.getElementById(targetFieldId).value = e.target.result;
    document.getElementById(previewImgId).src = e.target.result;
    handleFormChange();
    showToast(`✓ Image loaded locally: ${file.name}`);
  };
  reader.readAsDataURL(file);
}

// Save All to Neon Postgres Database & LocalStorage
async function saveAllChanges() {
  // 1. Always save in browser localStorage as immediate local cache
  localStorage.setItem('sambalke_custom_prints', JSON.stringify(printsList));
  localStorage.setItem('sambalke_custom_other_products', JSON.stringify(otherProductsList));

  // 2. Push to cloud Neon Postgres Database via /api/products
  const creds = getAdminCredentials();
  showToast('Saving to Neon Database...');

  try {
    const resp = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${creds.password}`
      },
      body: JSON.stringify({
        prints: printsList,
        other_products: otherProductsList
      })
    });

    if (resp.ok) {
      showToast('✓ Saved to Neon Database! All customers worldwide now see this.');
      return;
    } else {
      const err = await resp.json().catch(() => ({}));
      showToast(`Saved locally (Neon Sync: ${err.error || 'Check DB credentials'})`);
    }
  } catch (err) {
    showToast('✓ Saved locally in browser (Offline mode).');
  }
}

// Reset to Factory Default Data
function resetToDefaults() {
  if (!confirm("Are you sure you want to reset all products back to original catalogue defaults? This will erase any local custom edits.")) {
    return;
  }
  localStorage.removeItem('sambalke_custom_prints');
  localStorage.removeItem('sambalke_custom_other_products');
  loadCatalogueData();
  renderSidebarList();
  if (printsList.length > 0) selectProduct(printsList[0]);
  updateMetrics();
  showToast('✓ Restored original catalogue data from data.js');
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
    badge: tier === 'luxe' ? "Luxe Edition" : (tier === 'premium' ? "Premium Edition" : "Catalogue Line"),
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
  const fullCode = `// SambalKe Official Data - Updated from Studio Admin Manager
const BRAND_DATA = ${JSON.stringify(typeof BRAND_DATA !== 'undefined' ? BRAND_DATA : {}, null, 2)};

const CURRENCIES = ${JSON.stringify(typeof CURRENCIES !== 'undefined' ? CURRENCIES : {}, null, 2)};

const GIFT_PACKAGING = ${JSON.stringify(typeof GIFT_PACKAGING !== 'undefined' ? GIFT_PACKAGING : {}, null, 2)};

const REELS_DATA = ${JSON.stringify(typeof REELS_DATA !== 'undefined' ? REELS_DATA : [], null, 2)};

const PRICING_TIERS = ${JSON.stringify(typeof PRICING_TIERS !== 'undefined' ? PRICING_TIERS : {}, null, 2)};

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
    }
  });
}
