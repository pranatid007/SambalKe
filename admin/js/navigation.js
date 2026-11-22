/**
 * SambalKe Studio Manager — Navigation, Tab Switching & URL Hash Routing
 */

const TAB_CONFIG = {
  products: {
    title: 'Products & Catalogue',
    breadcrumb: 'Catalogue / Handbags & Weaves'
  },
  categories: {
    title: 'Categories & Tiers',
    breadcrumb: 'Store Setup / Tiers & Global Pricing'
  },
  storefront: {
    title: 'Storefront & Banners',
    breadcrumb: 'Customer Experience / Announcement Bar & Hero Banners'
  },
  reels: {
    title: 'Instagram Reels Manager',
    breadcrumb: 'Customer Experience / Social Video Showcases'
  },
  content: {
    title: 'Brand Story & Content',
    breadcrumb: 'Pages / Heritage Lore, Artisan Pillars & Contact Info'
  },
  media: {
    title: 'Media Library',
    breadcrumb: 'Cloud Assets / Vercel Blob Storage CDN'
  },
  settings: {
    title: 'Settings & Database',
    breadcrumb: 'System / Neon Postgres Cloud Sync & Security'
  }
};

function switchAdminTab(tabId) {
  if (!TAB_CONFIG[tabId]) tabId = 'products';
  window.AdminState.activeTab = tabId;

  // 1. Update Sidebar Nav Items
  document.querySelectorAll('.wp-nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });

  // 2. Update Tab Panels
  document.querySelectorAll('.admin-tab-panel').forEach(panel => {
    const isTarget = panel.id === `tab-${tabId}`;
    panel.classList.toggle('active', isTarget);
  });

  // 3. Update Stage Header
  const titleEl = document.getElementById('stageTitle');
  const breadcrumbEl = document.getElementById('stageBreadcrumb');
  if (titleEl) titleEl.textContent = TAB_CONFIG[tabId].title;
  if (breadcrumbEl) breadcrumbEl.textContent = TAB_CONFIG[tabId].breadcrumb;

  // 4. Update URL Hash without scroll jump
  if (window.location.hash !== `#${tabId}`) {
    history.replaceState(null, null, `#${tabId}`);
  }

  // 5. Close mobile drawer if open
  closeMobileSidebar();

  // 6. Tab-specific initializations
  if (tabId === 'products') {
    if (typeof updateMetrics === 'function') updateMetrics();
  } else if (tabId === 'categories') {
    if (typeof renderCategoriesTab === 'function') renderCategoriesTab();
  } else if (tabId === 'storefront') {
    if (typeof renderStorefrontTab === 'function') renderStorefrontTab();
  } else if (tabId === 'reels') {
    if (typeof renderReelsTab === 'function') renderReelsTab();
  } else if (tabId === 'content') {
    if (typeof renderContentTab === 'function') renderContentTab();
  } else if (tabId === 'media') {
    if (typeof loadMediaLibrary === 'function') loadMediaLibrary();
  } else if (tabId === 'settings') {
    if (typeof renderSettingsTab === 'function') renderSettingsTab();
  }
}

function handleHashChange() {
  const hash = window.location.hash.replace('#', '').trim();
  if (hash && TAB_CONFIG[hash]) {
    switchAdminTab(hash);
  }
}

function toggleMobileSidebar() {
  const sidebar = document.getElementById('wpSidebar');
  const backdrop = document.getElementById('wpSidebarBackdrop');
  if (sidebar) {
    const isOpen = sidebar.classList.toggle('open');
    if (backdrop) backdrop.classList.toggle('active', isOpen);
  }
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('wpSidebar');
  const backdrop = document.getElementById('wpSidebarBackdrop');
  if (sidebar) sidebar.classList.remove('open');
  if (backdrop) backdrop.classList.remove('active');
}
