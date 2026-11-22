/**
 * SambalKe Studio Manager — Tab: Categories & Tiers
 */

function renderCategoriesTab() {
  const container = document.getElementById('tiersGridContainer');
  if (!container) return;

  normalizeEditionPricing();
  const tiers = window.AdminState.editionPricing;
  const allBags = [...window.AdminState.printsList, ...window.AdminState.otherProductsList];

  let html = '';

  Object.entries(tiers).forEach(([key, tier]) => {
    const bagCount = allBags.filter(b => b.tier === key).length;
    const isDefault = (key === 'luxe' || key === 'premium');
    const price = parseFloat(tier.price) || 0;
    const origPrice = parseFloat(tier.originalPrice) || 0;
    const discountPct = (origPrice > price && price > 0) ? Math.round(((origPrice - price) / origPrice) * 100) : 0;

    html += `
      <div class="tier-card" data-tier-key="${key}">
        <div class="tier-card-header">
          <div class="tier-badge-title">
            <span class="tier-emoji-icon">${tier.emoji || '🏷️'}</span>
            <span class="tier-name">${tier.name}</span>
          </div>
          <span class="tier-count-pill">${bagCount} ${bagCount === 1 ? 'Bag' : 'Bags'}</span>
        </div>

        <div class="tier-card-body">
          <div class="form-grid-2">
            <div class="form-group" style="margin-bottom: 0;">
              <label style="font-size: 0.74rem;">Display Name</label>
              <input type="text" class="tier-name-input form-control" data-key="${key}" value="${tier.name}" onblur="saveTierFromCard('${key}')" onchange="saveTierFromCard('${key}')">
            </div>
            <div class="form-group" style="margin-bottom: 0;">
              <label style="font-size: 0.74rem;">Emoji Icon</label>
              <input type="text" class="tier-emoji-input form-control" data-key="${key}" value="${tier.emoji || '🏷️'}" maxlength="4" onblur="saveTierFromCard('${key}')" onchange="saveTierFromCard('${key}')">
            </div>
          </div>

          <div class="tier-prices-row">
            <div class="tier-price-header-left">
              <label>Base Price</label>
            </div>
            <div class="tier-price-header-right">
              <label>Original Price</label>
              <span class="tier-discount-badge" id="tierDiscount_${key}" style="${discountPct > 0 ? '' : 'display: none;'}">${discountPct}% OFF</span>
            </div>
            <div class="tier-price-input-col-left">
              <div class="price-input-addon-wrap">
                <span class="price-addon-symbol">₹</span>
                <input type="number" class="tier-price-input" data-key="${key}" value="${tier.price || 0}" oninput="updateTierCalculations('${key}', 'price')" onblur="saveTierFromCard('${key}')" onchange="saveTierFromCard('${key}')" placeholder="2490">
              </div>
            </div>
            <div class="tier-price-input-col-right">
              <div class="price-input-addon-wrap">
                <span class="price-addon-symbol">₹</span>
                <input type="number" class="tier-orig-price-input" data-key="${key}" value="${tier.originalPrice || 0}" oninput="updateTierCalculations('${key}', 'orig')" onblur="saveTierFromCard('${key}')" onchange="saveTierFromCard('${key}')" placeholder="2990">
              </div>
            </div>
          </div>

          <div class="form-group" style="margin-bottom: 0;">
            <label style="font-size: 0.74rem;">Tagline / Collection Subtitle</label>
            <input type="text" class="tier-tagline-input form-control" data-key="${key}" value="${tier.tagline || ''}" onblur="saveTierFromCard('${key}')" onchange="saveTierFromCard('${key}')" placeholder="e.g. Pure Silk Double Ikat Edition">
          </div>
        </div>

        <div class="tier-card-actions">
          <button type="button" class="admin-btn admin-btn-outline" style="font-size: 0.76rem; padding: 0.35rem 0.65rem;" onclick="applyTierPriceToAllBags('${key}')" title="Update all bags in this tier to match base price">
            Apply Price to ${bagCount} Bags
          </button>
          ${!isDefault ? `
            <button type="button" class="admin-btn admin-btn-danger" style="font-size: 0.76rem; padding: 0.35rem 0.65rem;" onclick="deleteTier('${key}')">
              Delete Tier
            </button>
          ` : `
            <span style="font-size: 0.72rem; color: #78716C; font-weight: 600;">Core Collection</span>
          `}
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function updateTierCalculations(tierKey, source) {
  const card = document.querySelector(`.tier-card[data-tier-key="${tierKey}"]`);
  if (!card) return;
  const priceInput = card.querySelector('.tier-price-input');
  const origPriceInput = card.querySelector('.tier-orig-price-input');
  const badge = card.querySelector('.tier-discount-badge');
  if (!priceInput || !origPriceInput) return;

  const p = parseFloat(priceInput.value) || 0;

  // Auto-suggest 20% mark-up if editing base price and strikethrough was empty or 0
  if (source === 'price' && (!origPriceInput.value || parseFloat(origPriceInput.value) === 0)) {
    origPriceInput.value = Math.round(p * 1.2);
  }

  const orig = parseFloat(origPriceInput.value) || 0;
  if (badge) {
    if (orig > p && p > 0) {
      const pct = Math.round(((orig - p) / orig) * 100);
      badge.textContent = `${pct}% OFF`;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  }
}

function calculateNewTierOrigPrice(val) {
  const p = parseFloat(val) || 0;
  const origInput = document.getElementById('newTierOrigPrice');
  if (origInput) {
    origInput.value = Math.round(p * 1.2);
    updateNewTierDiscountBadge();
  }
}

function updateNewTierDiscountBadge() {
  const priceEl = document.getElementById('newTierBasePrice');
  const origPriceEl = document.getElementById('newTierOrigPrice');
  const badge = document.getElementById('newTierDiscountBadge');
  if (!priceEl || !origPriceEl || !badge) return;

  const p = parseFloat(priceEl.value) || 0;
  const orig = parseFloat(origPriceEl.value) || 0;

  if (orig > p && p > 0) {
    const pct = Math.round(((orig - p) / orig) * 100);
    badge.textContent = `${pct}% OFF`;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

// Auto-save tier changes when typing and moving out of box (blur / change)
function saveTierFromCard(key) {
  const card = document.querySelector(`.tier-card[data-tier-key="${key}"]`);
  if (!card || !window.AdminState.editionPricing[key]) return;

  const nameIn = card.querySelector('.tier-name-input');
  const emojiIn = card.querySelector('.tier-emoji-input');
  const priceIn = card.querySelector('.tier-price-input');
  const origPriceIn = card.querySelector('.tier-orig-price-input');
  const taglineIn = card.querySelector('.tier-tagline-input');

  const tier = window.AdminState.editionPricing[key];
  if (nameIn) tier.name = nameIn.value.trim() || key;
  if (emojiIn) tier.emoji = emojiIn.value.trim() || '🏷️';
  if (priceIn) tier.price = parseFloat(priceIn.value) || tier.price;
  if (origPriceIn) tier.originalPrice = parseFloat(origPriceIn.value) || Math.round(tier.price * 1.2);
  if (taglineIn) tier.tagline = taglineIn.value.trim();

  renderAllTierDropdownsAndButtons();
  renderSidebarList();
  showToast(`✓ Saved "${tier.name}" tier changes`);
  saveAllChanges(false);
}

function addNewTier() {
  const nameEl = document.getElementById('newTierName');
  const emojiEl = document.getElementById('newTierEmoji');
  const taglineEl = document.getElementById('newTierTagline');
  const priceEl = document.getElementById('newTierBasePrice');
  const origPriceEl = document.getElementById('newTierOrigPrice');

  const name = nameEl ? nameEl.value.trim() : '';
  if (!name) {
    alert('Please enter a Tier Display Name (e.g. Classic, Heritage).');
    return;
  }

  const emoji = emojiEl && emojiEl.value.trim() ? emojiEl.value.trim() : '🏷️';
  const tagline = taglineEl ? taglineEl.value.trim() : `${name} Handloom Collection`;
  const price = priceEl ? parseFloat(priceEl.value) || 2490 : 2490;
  const originalPrice = origPriceEl ? parseFloat(origPriceEl.value) || Math.round(price * 1.2) : Math.round(price * 1.2);

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (window.AdminState.editionPricing[slug]) {
    alert(`A tier with the ID "${slug}" already exists.`);
    return;
  }

  window.AdminState.editionPricing[slug] = {
    name,
    emoji,
    tagline,
    price,
    originalPrice
  };

  // Reset form
  if (nameEl) nameEl.value = '';
  if (emojiEl) emojiEl.value = '';
  if (taglineEl) taglineEl.value = '';
  if (priceEl) priceEl.value = '';
  if (origPriceEl) origPriceEl.value = '';

  renderCategoriesTab();
  renderAllTierDropdownsAndButtons();
  renderSidebarFilterChips();
  updateMetrics();
  showToast(`✓ Created new tier "${name}"`);
  debouncedSaveAllChanges();
}

function deleteTier(tierKey) {
  if (tierKey === 'luxe' || tierKey === 'premium') {
    alert('Core tiers (Luxe & Premium) cannot be deleted.');
    return;
  }

  const tier = window.AdminState.editionPricing[tierKey];
  if (!confirm(`Are you sure you want to delete the "${tier?.name || tierKey}" tier? Any bags currently in this tier will be moved to "other".`)) {
    return;
  }

  // Move bags in this tier to 'other'
  [...window.AdminState.printsList, ...window.AdminState.otherProductsList].forEach(b => {
    if (b.tier === tierKey) {
      b.tier = 'other';
      b.badge = '👜 Other Line';
    }
  });

  delete window.AdminState.editionPricing[tierKey];

  renderCategoriesTab();
  renderAllTierDropdownsAndButtons();
  renderSidebarFilterChips();
  renderSidebarList();
  updateMetrics();
  showToast(`Deleted tier "${tier?.name || tierKey}"`);
  debouncedSaveAllChanges();
}

function saveGlobalEditionPricing() {
  document.querySelectorAll('.tier-card').forEach(card => {
    const key = card.getAttribute('data-tier-key');
    if (!key || !window.AdminState.editionPricing[key]) return;

    const nameIn = card.querySelector('.tier-name-input');
    const emojiIn = card.querySelector('.tier-emoji-input');
    const priceIn = card.querySelector('.tier-price-input');
    const origPriceIn = card.querySelector('.tier-orig-price-input');
    const taglineIn = card.querySelector('.tier-tagline-input');

    if (nameIn) window.AdminState.editionPricing[key].name = nameIn.value.trim() || key;
    if (emojiIn) window.AdminState.editionPricing[key].emoji = emojiIn.value.trim() || '🏷️';
    if (priceIn) window.AdminState.editionPricing[key].price = parseFloat(priceIn.value) || 2990;
    if (origPriceIn) window.AdminState.editionPricing[key].originalPrice = parseFloat(origPriceIn.value) || Math.round(window.AdminState.editionPricing[key].price * 1.2);
    if (taglineIn) window.AdminState.editionPricing[key].tagline = taglineIn.value.trim();
  });

  renderCategoriesTab();
  renderAllTierDropdownsAndButtons();
  renderSidebarFilterChips();
  renderSidebarList();
  if (window.AdminState.activeItem) {
    populateForm(window.AdminState.activeItem);
  }
  showToast('✓ Saved tier pricing and taglines');
  saveAllChanges(false);
}

function applyTierPriceToAllBags(tierKey) {
  const tier = window.AdminState.editionPricing[tierKey];
  if (!tier) return;

  const affected = [...window.AdminState.printsList, ...window.AdminState.otherProductsList].filter(b => b.tier === tierKey);
  if (affected.length === 0) {
    showToast(`No bags currently in the ${tier.name} tier.`);
    return;
  }

  const force = confirm(`Apply ₹${tier.price.toLocaleString('en-IN')} to all ${affected.length} bags in ${tier.name}? Overrides any custom prices.`);
  if (!force) return;

  affected.forEach(b => {
    b.price = tier.price;
    b.originalPrice = tier.originalPrice;
    delete b.isPriceOverridden;
  });

  renderCategoriesTab();
  renderSidebarList();
  if (window.AdminState.activeItem && window.AdminState.activeItem.tier === tierKey) {
    populateForm(window.AdminState.activeItem);
  }
  showToast(`✓ Updated ${affected.length} bags to ₹${tier.price.toLocaleString('en-IN')}`);
  debouncedSaveAllChanges();
}
