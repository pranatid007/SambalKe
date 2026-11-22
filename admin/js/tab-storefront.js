/**
 * SambalKe Studio Manager — Tab: Storefront & Banners
 */

function renderStorefrontTab() {
  const s = window.AdminState.storefrontSettings || {};

  const annText = document.getElementById('settingAnnText');
  const annLink = document.getElementById('settingAnnLink');
  const annEnabled = document.getElementById('settingAnnEnabled');
  const heroHead = document.getElementById('settingHeroHead');
  const heroSub = document.getElementById('settingHeroSub');
  const phone = document.getElementById('settingPhone');
  const email = document.getElementById('settingEmail');
  const insta = document.getElementById('settingInsta');

  if (annText) annText.value = s.announcementText || '';
  if (annLink) annLink.value = s.announcementLink || '#catalogue';
  if (annEnabled) annEnabled.checked = s.announcementEnabled !== false;
  if (heroHead) heroHead.value = s.heroHeadline || '';
  if (heroSub) heroSub.value = s.heroSubhead || '';
  if (phone) phone.value = s.contactPhone || '';
  if (email) email.value = s.contactEmail || '';
  if (insta) insta.value = s.instagramHandle || '';

  updateBannerLivePreview();
}

function updateBannerLivePreview() {
  const preview = document.getElementById('bannerLivePreviewText');
  const input = document.getElementById('settingAnnText');
  const chk = document.getElementById('settingAnnEnabled');
  const container = document.getElementById('bannerPreviewBox');

  if (preview && input) {
    preview.textContent = input.value || 'Announcement text preview';
  }
  if (container && chk) {
    container.style.opacity = chk.checked ? '1' : '0.4';
  }
}

function saveStorefrontSettings() {
  const annText = document.getElementById('settingAnnText')?.value || '';
  const annLink = document.getElementById('settingAnnLink')?.value || '#catalogue';
  const annEnabled = document.getElementById('settingAnnEnabled')?.checked ?? true;
  const heroHead = document.getElementById('settingHeroHead')?.value || '';
  const heroSub = document.getElementById('settingHeroSub')?.value || '';
  const phone = document.getElementById('settingPhone')?.value || '';
  const email = document.getElementById('settingEmail')?.value || '';
  const insta = document.getElementById('settingInsta')?.value || '';

  window.AdminState.storefrontSettings = {
    announcementEnabled: annEnabled,
    announcementText: annText,
    announcementLink: annLink,
    heroHeadline: heroHead,
    heroSubhead: heroSub,
    contactPhone: phone,
    contactEmail: email,
    instagramHandle: insta
  };

  showToast('✓ Storefront messaging saved');
  saveAllChanges(false);
}
