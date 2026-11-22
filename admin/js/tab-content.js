/**
 * SambalKe Studio Manager — Tab: Brand Story & Content
 */

function renderContentTab() {
  const c = window.AdminState.brandContent || {};

  // Story Card
  const storyHeading = document.getElementById('editStoryHeading');
  const storyLead = document.getElementById('editStoryLead');
  const originLocation = document.getElementById('editOriginLocation');
  const originNote = document.getElementById('editOriginNote');

  if (storyHeading) storyHeading.value = c.storyHeading || '';
  if (storyLead) storyLead.value = c.storyLead || '';
  if (originLocation) originLocation.value = c.originLocation || '';
  if (originNote) originNote.value = c.originNote || '';

  // 3 Pillars
  const p1Title = document.getElementById('editPillar1Title');
  const p1Desc = document.getElementById('editPillar1Desc');
  const p2Title = document.getElementById('editPillar2Title');
  const p2Desc = document.getElementById('editPillar2Desc');
  const p3Title = document.getElementById('editPillar3Title');
  const p3Desc = document.getElementById('editPillar3Desc');

  if (p1Title) p1Title.value = c.point1Title || '';
  if (p1Desc) p1Desc.value = c.point1Desc || '';
  if (p2Title) p2Title.value = c.point2Title || '';
  if (p2Desc) p2Desc.value = c.point2Desc || '';
  if (p3Title) p3Title.value = c.point3Title || '';
  if (p3Desc) p3Desc.value = c.point3Desc || '';

  // Contact Channels
  const waNum = document.getElementById('editContentWhatsApp');
  const waGreet = document.getElementById('editContentWaGreeting');
  const email = document.getElementById('editContentEmail');
  const instaHandle = document.getElementById('editContentInstaHandle');
  const instaUrl = document.getElementById('editContentInstaUrl');
  const hours = document.getElementById('editContentHours');
  const atelier = document.getElementById('editContentAtelier');

  if (waNum) waNum.value = c.whatsappNumber || '';
  if (waGreet) waGreet.value = c.whatsappGreeting || '';
  if (email) email.value = c.supportEmail || '';
  if (instaHandle) instaHandle.value = c.instagramHandle || '';
  if (instaUrl) instaUrl.value = c.instagramUrl || '';
  if (hours) hours.value = c.studioHours || '';
  if (atelier) atelier.value = c.atelierCity || '';

  // Trust Badges
  const t1 = document.getElementById('editTrustBadge1');
  const t2 = document.getElementById('editTrustBadge2');
  const t3 = document.getElementById('editTrustBadge3');

  if (t1) t1.value = c.trustBadge1 || '';
  if (t2) t2.value = c.trustBadge2 || '';
  if (t3) t3.value = c.trustBadge3 || '';

  renderArtisansList();
  renderCraftSteps();
  renderFaqList();
}

function saveContentSettings(silent = false) {
  // Collect craft steps from inputs
  const craftSteps = [];
  document.querySelectorAll('.craft-step-item').forEach((item, idx) => {
    const title = item.querySelector('.craft-step-title-input')?.value.trim();
    const desc = item.querySelector('.craft-step-desc-input')?.value.trim();
    if (title) {
      craftSteps.push({
        step: idx + 1,
        title,
        desc: desc || ''
      });
    }
  });

  // Collect FAQs from inputs
  const faqs = [];
  document.querySelectorAll('.faq-admin-item').forEach((item, idx) => {
    const q = item.querySelector('.faq-q-input')?.value.trim();
    const a = item.querySelector('.faq-a-input')?.value.trim();
    if (q) {
      faqs.push({
        id: `faq-${idx + 1}`,
        q,
        a: a || ''
      });
    }
  });

  window.AdminState.brandContent = {
    ...window.AdminState.brandContent,
    storyHeading: document.getElementById('editStoryHeading')?.value.trim() || '',
    storyLead: document.getElementById('editStoryLead')?.value.trim() || '',
    originLocation: document.getElementById('editOriginLocation')?.value.trim() || '',
    originNote: document.getElementById('editOriginNote')?.value.trim() || '',

    point1Title: document.getElementById('editPillar1Title')?.value.trim() || '',
    point1Desc: document.getElementById('editPillar1Desc')?.value.trim() || '',
    point2Title: document.getElementById('editPillar2Title')?.value.trim() || '',
    point2Desc: document.getElementById('editPillar2Desc')?.value.trim() || '',
    point3Title: document.getElementById('editPillar3Title')?.value.trim() || '',
    point3Desc: document.getElementById('editPillar3Desc')?.value.trim() || '',

    whatsappNumber: document.getElementById('editContentWhatsApp')?.value.trim() || '',
    whatsappGreeting: document.getElementById('editContentWaGreeting')?.value.trim() || '',
    supportEmail: document.getElementById('editContentEmail')?.value.trim() || '',
    instagramHandle: document.getElementById('editContentInstaHandle')?.value.trim() || '',
    instagramUrl: document.getElementById('editContentInstaUrl')?.value.trim() || '',
    studioHours: document.getElementById('editContentHours')?.value.trim() || '',
    atelierCity: document.getElementById('editContentAtelier')?.value.trim() || '',

    trustBadge1: document.getElementById('editTrustBadge1')?.value.trim() || '',
    trustBadge2: document.getElementById('editTrustBadge2')?.value.trim() || '',
    trustBadge3: document.getElementById('editTrustBadge3')?.value.trim() || '',

    artisans: window.AdminState.brandContent.artisans || [],
    craftSteps: craftSteps.length > 0 ? craftSteps : (window.AdminState.brandContent.craftSteps || []),
    faqs: faqs.length > 0 ? faqs : (window.AdminState.brandContent.faqs || [])
  };

  if (!silent) {
    showToast('✓ Brand story, artisan profiles & care FAQs saved');
    saveAllChanges(false);
  }
}

/* ==========================================================================
   Master Artisans & Weavers Management Logic
   ========================================================================== */
function renderArtisansList() {
  const container = document.getElementById('artisansAdminGrid');
  if (!container) return;

  const artisans = window.AdminState.brandContent.artisans || [];
  if (artisans.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; color: var(--admin-text-muted); padding: 1.5rem; background: #FAF8F5; border-radius: 8px;">
        No artisan profiles added yet. Click "+ Add Master Weaver" to highlight the makers behind the weaves.
      </div>
    `;
    return;
  }

  container.innerHTML = artisans.map((artisan, idx) => {
    const photo = artisan.photo || `${VERCEL_BLOB_BASE}/images/categories/cat_tote_bag.jpg`;
    return `
      <div class="artisan-admin-card">
        <div class="artisan-card-top">
          <img src="${photo}" class="artisan-avatar-thumb" alt="${artisan.name}" onerror="this.src='${VERCEL_BLOB_BASE}/images/brand_logo.jpg'">
          <div class="artisan-meta-wrap">
            <div class="artisan-name">${artisan.name}</div>
            <div class="artisan-location">📍 ${artisan.village || 'Bargarh, Odisha'}</div>
            <div class="artisan-craft-tag">🧵 ${artisan.craft || 'Double Ikat Weave'} • ${artisan.experience || '20+ Yrs'}</div>
          </div>
        </div>

        <div class="artisan-quote-body">
          "${artisan.quote || 'Carrying our generational weaving heritage forward with love.'}"
        </div>

        <div class="artisan-card-footer">
          <span style="font-size: 0.72rem; color: #78716C; font-weight: 600;">Weaver #${idx + 1}</span>
          <button type="button" class="admin-btn admin-btn-danger" style="font-size: 0.74rem; padding: 0.25rem 0.55rem;" onclick="deleteArtisan('${artisan.id || idx}')">
            Delete Profile
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function addNewArtisan() {
  const nameEl = document.getElementById('newArtisanName');
  const villageEl = document.getElementById('newArtisanVillage');
  const craftEl = document.getElementById('newArtisanCraft');
  const expEl = document.getElementById('newArtisanExp');
  const photoEl = document.getElementById('newArtisanPhoto');
  const quoteEl = document.getElementById('newArtisanQuote');

  const name = nameEl ? nameEl.value.trim() : '';
  if (!name) {
    alert('Please enter the artisan / master weaver name.');
    return;
  }

  const newArtisan = {
    id: `artisan-${Date.now()}`,
    name,
    village: villageEl ? villageEl.value.trim() || 'Bargarh, Odisha' : 'Bargarh, Odisha',
    craft: craftEl ? craftEl.value.trim() || 'Traditional Sambalpuri Ikat' : 'Traditional Sambalpuri Ikat',
    experience: expEl ? expEl.value.trim() || 'Generational Artisan' : 'Generational Artisan',
    photo: photoEl ? photoEl.value.trim() || `${VERCEL_BLOB_BASE}/images/categories/cat_tote_bag.jpg` : `${VERCEL_BLOB_BASE}/images/categories/cat_tote_bag.jpg`,
    quote: quoteEl ? quoteEl.value.trim() || 'Weaving heritage with pride and endurance.' : 'Weaving heritage with pride and endurance.'
  };

  if (!Array.isArray(window.AdminState.brandContent.artisans)) {
    window.AdminState.brandContent.artisans = [];
  }
  window.AdminState.brandContent.artisans.push(newArtisan);

  // Clear inputs
  if (nameEl) nameEl.value = '';
  if (villageEl) villageEl.value = '';
  if (craftEl) craftEl.value = '';
  if (expEl) expEl.value = '';
  if (photoEl) photoEl.value = '';
  if (quoteEl) quoteEl.value = '';

  renderArtisansList();
  showToast(`✓ Added artisan profile for "${name}"`);
  saveAllChanges(false);
}

function deleteArtisan(id) {
  if (!confirm('Remove this artisan profile from the storefront heritage section?')) return;
  const list = window.AdminState.brandContent.artisans || [];
  window.AdminState.brandContent.artisans = list.filter(a => (a.id || '') !== id && String(a.id) !== String(id));
  renderArtisansList();
  showToast('✓ Artisan profile removed');
  saveAllChanges(false);
}

/* ==========================================================================
   Craft Steps & FAQ Editors
   ========================================================================== */
function renderCraftSteps() {
  const container = document.getElementById('craftStepsList');
  if (!container) return;

  const steps = window.AdminState.brandContent.craftSteps || [];
  container.innerHTML = steps.map((s, idx) => `
    <div class="craft-step-item">
      <div class="craft-step-header">
        <span class="craft-step-num">${s.step || idx + 1}</span>
        <span>Stage ${s.step || idx + 1}</span>
      </div>
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.74rem;">Stage Headline / Craft Phase</label>
        <input type="text" class="craft-step-title-input form-control" value="${s.title || ''}" placeholder="e.g. Mathematical Bandha Tie-Dye">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label style="font-size: 0.74rem;">Craft Explanation / Technique</label>
        <textarea class="craft-step-desc-input form-control" rows="2" placeholder="Describe the handloom process...">${s.desc || ''}</textarea>
      </div>
    </div>
  `).join('');
}

function renderFaqList() {
  const container = document.getElementById('faqAdminList');
  if (!container) return;

  const faqs = window.AdminState.brandContent.faqs || [];
  container.innerHTML = faqs.map((f, idx) => `
    <div class="faq-admin-item">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
        <strong style="font-size: 0.8rem; color: var(--admin-primary);">FAQ #${idx + 1}</strong>
        <button type="button" class="admin-btn admin-btn-danger" style="font-size: 0.72rem; padding: 0.15rem 0.45rem;" onclick="deleteFaq(${idx})">Delete</button>
      </div>
      <div class="form-group" style="margin-bottom: 0.45rem;">
        <input type="text" class="faq-q-input form-control" value="${f.q || ''}" placeholder="Customer Question (e.g. How do I wash Ikat?)">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <textarea class="faq-a-input form-control" rows="2" placeholder="Clear, helpful response...">${f.a || ''}</textarea>
      </div>
    </div>
  `).join('');
}

function addNewFaq() {
  if (!Array.isArray(window.AdminState.brandContent.faqs)) {
    window.AdminState.brandContent.faqs = [];
  }
  window.AdminState.brandContent.faqs.push({
    id: `faq-${Date.now()}`,
    q: "New Frequently Asked Question",
    a: "Detailed answer explaining your policy or craft details."
  });
  renderFaqList();
  showToast('✓ Added new FAQ item');
}

function deleteFaq(idx) {
  const list = window.AdminState.brandContent.faqs || [];
  list.splice(idx, 1);
  renderFaqList();
  showToast('✓ FAQ removed');
}

function insertFormatting(textareaId, tag) {
  const textarea = document.getElementById(textareaId);
  if (!textarea) return;

  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = textarea.value.substring(start, end);

  let replacement = '';
  if (tag === 'b') replacement = `<strong>${selectedText || 'bold text'}</strong>`;
  else if (tag === 'i') replacement = `<em>${selectedText || 'italic text'}</em>`;
  else if (tag === 'quote') replacement = `<blockquote>"${selectedText || 'Memorable artisan quote'}"</blockquote>`;
  else if (tag === 'ul') replacement = `\n• ${selectedText || 'Point 1'}\n• Point 2\n`;
  else if (tag === 'mark') replacement = `<mark>${selectedText || 'highlight'}</mark>`;

  textarea.setRangeText(replacement, start, end, 'end');
  textarea.focus();
}
