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
}

function saveContentSettings() {
  window.AdminState.brandContent = {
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
    trustBadge3: document.getElementById('editTrustBadge3')?.value.trim() || ''
  };

  showToast('✓ Brand story and contact details saved');
  saveAllChanges(false);
}
