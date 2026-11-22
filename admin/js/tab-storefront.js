/**
 * SambalKe Studio Manager — Tab: Storefront & Banners
 */

let activeTheme = 'maroon';

function renderStorefrontTab() {
  const s = window.AdminState.storefrontSettings || {};
  activeTheme = s.announcementTheme || 'maroon';

  const annText = document.getElementById('settingAnnText');
  const annLink = document.getElementById('settingAnnLink');
  const annEnabled = document.getElementById('settingAnnEnabled');
  const marquee = document.getElementById('settingMarquee');

  const heroBadge = document.getElementById('settingHeroBadge');
  const heroHead = document.getElementById('settingHeroHead');
  const heroSub = document.getElementById('settingHeroSub');
  const ctaPrimaryText = document.getElementById('settingCtaPrimaryText');
  const ctaPrimaryLink = document.getElementById('settingCtaPrimaryLink');
  const ctaSecondaryText = document.getElementById('settingCtaSecondaryText');
  const ctaSecondaryLink = document.getElementById('settingCtaSecondaryLink');

  if (annText) annText.value = s.announcementText || '';
  if (annLink) annLink.value = s.announcementLink || '#collection';
  if (annEnabled) annEnabled.checked = s.announcementEnabled !== false;
  if (marquee) marquee.value = s.marqueeText || '';

  if (heroBadge) heroBadge.value = s.heroBadge || 'Odisha Handloom Heritage';
  if (heroHead) heroHead.value = s.heroHeadline || '';
  if (heroSub) heroSub.value = s.heroSubhead || '';
  if (ctaPrimaryText) ctaPrimaryText.value = s.heroCtaPrimaryText || 'Explore Weaves →';
  if (ctaPrimaryLink) ctaPrimaryLink.value = s.heroCtaPrimaryLink || '#collection';
  if (ctaSecondaryText) ctaSecondaryText.value = s.heroCtaSecondaryText || 'Watch Reels 🎬';
  if (ctaSecondaryLink) ctaSecondaryLink.value = s.heroCtaSecondaryLink || '#reels';

  highlightActiveThemeBtn();
  updateBannerLivePreview();
  renderSectionOrganizer();
}

function setAnnouncementTheme(theme) {
  activeTheme = theme;
  highlightActiveThemeBtn();
  updateBannerLivePreview();
}

function highlightActiveThemeBtn() {
  document.querySelectorAll('.theme-pill-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === activeTheme);
  });
}

function updateBannerLivePreview() {
  const textIn = document.getElementById('settingAnnText');
  const chk = document.getElementById('settingAnnEnabled');
  const previewBox = document.getElementById('bannerPreviewBox');
  const previewText = document.getElementById('bannerLivePreviewText');

  // Mockup elements
  const mockBanner = document.getElementById('mockupBanner');
  const mockBadge = document.getElementById('mockupBadge');
  const mockTitle = document.getElementById('mockupTitle');
  const mockSub = document.getElementById('mockupSub');
  const mockCta1 = document.getElementById('mockupCta1');
  const mockCta2 = document.getElementById('mockupCta2');

  const themeColors = {
    maroon: { bg: '#8B1E2B', text: '#FFFFFF' },
    dark: { bg: '#1C1917', text: '#FFFFFF' },
    gold: { bg: '#C59B27', text: '#1C1917' }
  };
  const currentTheme = themeColors[activeTheme] || themeColors.maroon;

  const textVal = textIn ? textIn.value : 'Announcement text preview';
  const isEnabled = chk ? chk.checked : true;

  if (previewText) previewText.textContent = textVal;
  if (previewBox) {
    previewBox.style.background = currentTheme.bg;
    previewBox.style.color = currentTheme.text;
    previewBox.style.opacity = isEnabled ? '1' : '0.35';
  }

  // Update composite browser mockup
  if (mockBanner) {
    mockBanner.style.background = currentTheme.bg;
    mockBanner.style.color = currentTheme.text;
    mockBanner.style.display = isEnabled ? 'block' : 'none';
    mockBanner.textContent = textVal;
  }

  if (mockBadge) mockBadge.textContent = document.getElementById('settingHeroBadge')?.value || 'Odisha Handloom Heritage';
  if (mockTitle) mockTitle.textContent = document.getElementById('settingHeroHead')?.value || 'Artisan Heritage, Woven for Tomorrow';
  if (mockSub) mockSub.textContent = document.getElementById('settingHeroSub')?.value || 'Limited edition Ikat & Bandha handbags handcrafted by master weavers of Western Odisha.';
  if (mockCta1) mockCta1.textContent = document.getElementById('settingCtaPrimaryText')?.value || 'Explore Weaves →';
  if (mockCta2) mockCta2.textContent = document.getElementById('settingCtaSecondaryText')?.value || 'Watch Reels 🎬';
}

function saveStorefrontSettings() {
  window.AdminState.storefrontSettings = {
    ...window.AdminState.storefrontSettings,
    announcementEnabled: document.getElementById('settingAnnEnabled')?.checked ?? true,
    announcementText: document.getElementById('settingAnnText')?.value.trim() || '',
    announcementLink: document.getElementById('settingAnnLink')?.value.trim() || '#collection',
    announcementTheme: activeTheme,
    marqueeText: document.getElementById('settingMarquee')?.value.trim() || '',
    heroBadge: document.getElementById('settingHeroBadge')?.value.trim() || '',
    heroHeadline: document.getElementById('settingHeroHead')?.value.trim() || '',
    heroSubhead: document.getElementById('settingHeroSub')?.value.trim() || '',
    heroCtaPrimaryText: document.getElementById('settingCtaPrimaryText')?.value.trim() || 'Explore Weaves →',
    heroCtaPrimaryLink: document.getElementById('settingCtaPrimaryLink')?.value.trim() || '#collection',
    heroCtaSecondaryText: document.getElementById('settingCtaSecondaryText')?.value.trim() || 'Watch Reels 🎬',
    heroCtaSecondaryLink: document.getElementById('settingCtaSecondaryLink')?.value.trim() || '#reels'
  };

  showToast('✓ Storefront banners and headlines saved');
  saveAllChanges(false);
}

/* ==========================================================================
   Homepage Section Organizer (Shopify-Style Customizer Logic)
   ========================================================================== */
function renderSectionOrganizer() {
  const container = document.getElementById('homepageSectionList');
  if (!container) return;

  const sections = window.AdminState.storefrontSettings.sections || [];
  if (sections.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: var(--admin-text-muted); padding: 1rem;">No sections configured.</div>`;
    return;
  }

  container.innerHTML = sections.map((sec, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === sections.length - 1;
    const isVisible = sec.visible !== false;

    return `
      <div class="section-builder-item ${isVisible ? '' : 'hidden-section'}">
        <div class="section-info-left">
          <span class="section-order-num">${idx + 1}</span>
          <span class="section-icon-badge">${sec.icon || '📄'}</span>
          <div class="section-name-wrap">
            <span class="section-title">${sec.name}</span>
            <span class="section-tag-badge">${sec.tag || 'Section'}</span>
          </div>
        </div>

        <div class="section-builder-actions">
          <button type="button" class="section-vis-toggle ${isVisible ? 'active' : 'inactive'}" onclick="toggleSectionVisibility(${idx})" title="Toggle whether customers see this section">
            ${isVisible ? '👁️ Visible' : '🚫 Hidden'}
          </button>

          <button type="button" class="btn-move-section" ${isFirst ? 'disabled' : ''} onclick="moveSection(${idx}, -1)" title="Move section up">
            ↑
          </button>
          <button type="button" class="btn-move-section" ${isLast ? 'disabled' : ''} onclick="moveSection(${idx}, 1)" title="Move section down">
            ↓
          </button>

          <button type="button" class="admin-btn admin-btn-outline" style="font-size: 0.74rem; padding: 0.35rem 0.65rem;" onclick="jumpToSectionConfig('${sec.id}')" title="Configure section content">
            Configure ⚙️
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function moveSection(idx, direction) {
  const sections = window.AdminState.storefrontSettings.sections;
  if (!sections) return;

  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= sections.length) return;

  // Swap
  const temp = sections[idx];
  sections[idx] = sections[targetIdx];
  sections[targetIdx] = temp;

  renderSectionOrganizer();
  showToast(`✓ Moved "${temp.name}" ${direction < 0 ? 'up' : 'down'}`);
  saveAllChanges(false);
}

function toggleSectionVisibility(idx) {
  const sections = window.AdminState.storefrontSettings.sections;
  if (!sections || !sections[idx]) return;

  sections[idx].visible = sections[idx].visible === false ? true : false;
  renderSectionOrganizer();
  showToast(`✓ "${sections[idx].name}" is now ${sections[idx].visible ? 'visible' : 'hidden'}`);
  saveAllChanges(false);
}

function jumpToSectionConfig(sectionId) {
  if (sectionId === 'reels') {
    switchAdminTab('reels');
  } else if (sectionId === 'heritage' || sectionId === 'gratitude') {
    switchAdminTab('content');
    const el = document.getElementById(sectionId === 'heritage' ? 'editStoryHeading' : 'editGratitudeText');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (sectionId === 'artisans') {
    switchAdminTab('content');
    const el = document.getElementById('artisansAdminGrid');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (sectionId === 'craft-process') {
    switchAdminTab('content');
    const el = document.getElementById('craftStepsContainer');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (sectionId === 'faq') {
    switchAdminTab('content');
    const el = document.getElementById('faqAccordionContainer');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (sectionId === 'reviews') {
    switchAdminTab('content');
  } else if (sectionId === 'collection' || sectionId === 'crescent-studio') {
    switchAdminTab('products');
  } else if (sectionId === 'other-products' || sectionId === 'bespoke-banner') {
    switchAdminTab('products');
  } else if (sectionId === 'hero' || sectionId === 'announcement') {
    const el = document.getElementById(sectionId === 'hero' ? 'settingHeroHead' : 'settingAnnText');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (el) el.focus();
  }
}
