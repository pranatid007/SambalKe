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

          <div class="form-group" style="margin-bottom: 0;">
            <label style="font-size: 0.74rem;">Tagline / Collection Subtitle</label>
            <input type="text" class="tier-tagline-input form-control" data-key="${key}" value="${tier.tagline || ''}" onblur="saveTierFromCard('${key}')" onchange="saveTierFromCard('${key}')" placeholder="e.g. Pure Silk Double Ikat Edition">
          </div>
        </div>

        <div class="tier-card-actions">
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

// Auto-save tier changes when typing and moving out of box (blur / change)
function saveTierFromCard(key) {
  const card = document.querySelector(`.tier-card[data-tier-key="${key}"]`);
  if (!card || !window.AdminState.editionPricing[key]) return;

  const nameIn = card.querySelector('.tier-name-input');
  const emojiIn = card.querySelector('.tier-emoji-input');
  const taglineIn = card.querySelector('.tier-tagline-input');

  const tier = window.AdminState.editionPricing[key];
  if (nameIn) tier.name = nameIn.value.trim() || key;
  if (emojiIn) tier.emoji = emojiIn.value.trim() || '🏷️';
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

  const name = nameEl ? nameEl.value.trim() : '';
  if (!name) {
    alert('Please enter a Tier Display Name (e.g. Classic, Heritage).');
    return;
  }

  const emoji = emojiEl && emojiEl.value.trim() ? emojiEl.value.trim() : '🏷️';
  const tagline = taglineEl ? taglineEl.value.trim() : `${name} Handloom Collection`;

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (window.AdminState.editionPricing[slug]) {
    alert(`A tier with the ID "${slug}" already exists.`);
    return;
  }

  window.AdminState.editionPricing[slug] = {
    name,
    emoji,
    tagline
  };

  // Reset form
  if (nameEl) nameEl.value = '';
  if (emojiEl) emojiEl.value = '';
  if (taglineEl) taglineEl.value = '';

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
    const taglineIn = card.querySelector('.tier-tagline-input');

    if (nameIn) window.AdminState.editionPricing[key].name = nameIn.value.trim() || key;
    if (emojiIn) window.AdminState.editionPricing[key].emoji = emojiIn.value.trim() || '🏷️';
    if (taglineIn) window.AdminState.editionPricing[key].tagline = taglineIn.value.trim();
  });

  renderCategoriesTab();
  renderAllTierDropdownsAndButtons();
  renderSidebarFilterChips();
  renderSidebarList();
  if (window.AdminState.activeItem) {
    populateForm(window.AdminState.activeItem);
  }
  showToast('✓ Saved tier names and taglines');
  saveAllChanges(false);
}
