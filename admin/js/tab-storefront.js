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
