/**
 * SambalKe Studio Manager — Navigation, Tab Switching & URL Hash Routing
 */

const TAB_CONFIG = {
  orders: {
    title: 'Order Management & Shipping',
    breadcrumb: 'Fulfillment / Customer Orders & Courier Tracking'
  },
  products: {
    title: 'Products & Catalogue',
    breadcrumb: 'Catalogue / Handbags & Weaves'
  },
  categories: {
    title: 'Categories & Tiers',
    breadcrumb: 'Store Setup / Tiers & Global Pricing'
  },
  storefront: {
    title: 'Storefront & Page Builder',
    breadcrumb: 'Customer Experience / Homepage Modular Builder, Lore & FAQs'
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
  if (tabId === 'content') {
    switchAdminTab('storefront');
    setTimeout(() => {
      const el = document.getElementById('card-story');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.borderColor = 'var(--admin-primary)';
        el.style.boxShadow = '0 0 0 3px rgba(139, 30, 43, 0.2)';
        setTimeout(() => {
          el.style.borderColor = '';
          el.style.boxShadow = '';
        }, 2000);
      }
    }, 150);
    return;
  }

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
  if (tabId === 'orders') {
    if (typeof renderOrdersTab === 'function') renderOrdersTab();
  } else if (tabId === 'products') {
    if (typeof updateMetrics === 'function') updateMetrics();
  } else if (tabId === 'categories') {
    if (typeof renderCategoriesTab === 'function') renderCategoriesTab();
  } else if (tabId === 'storefront') {
    if (typeof renderStorefrontTab === 'function') renderStorefrontTab();
    if (typeof renderContentTab === 'function') renderContentTab();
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

/* ==========================================================================
   Desktop Sidebar Collapsible Feature (Screen Real-Estate Maximizer)
   ========================================================================== */
const SIDEBAR_COLLAPSED_KEY = 'sambalke_sidebar_collapsed';

function toggleSidebarCollapse(forceState) {
  const app = document.querySelector('.admin-wp-app');
  if (!app) return;

  const isCurrentlyCollapsed = app.classList.contains('sidebar-collapsed');
  const shouldCollapse = (typeof forceState === 'boolean') ? forceState : !isCurrentlyCollapsed;

  if (shouldCollapse) {
    app.classList.add('sidebar-collapsed');
    try { localStorage.setItem(SIDEBAR_COLLAPSED_KEY, 'true'); } catch (e) {}
  } else {
    app.classList.remove('sidebar-collapsed');
    try { localStorage.setItem(SIDEBAR_COLLAPSED_KEY, 'false'); } catch (e) {}
  }

  updateSidebarCollapseUi(shouldCollapse);
}

function updateSidebarCollapseUi(isCollapsed) {
  const edgeBtn = document.getElementById('sidebarEdgeToggle');
  const brandBtn = document.getElementById('sidebarBrandArrowBtn');
  const stageBtn = document.getElementById('stageSidebarToggle');

  if (edgeBtn) {
    edgeBtn.title = isCollapsed ? 'Expand side panel (Cmd+B)' : 'Hide side panel for more screen space (Cmd+B)';
    edgeBtn.setAttribute('aria-label', edgeBtn.title);
  }

  if (brandBtn) {
    brandBtn.title = isCollapsed ? 'Expand side panel' : 'Hide side panel (Cmd+B)';
    brandBtn.setAttribute('aria-label', brandBtn.title);
  }

  if (stageBtn) {
    stageBtn.title = isCollapsed ? 'Show side panel (Cmd+B)' : 'Hide side panel (Cmd+B)';
    stageBtn.setAttribute('aria-label', stageBtn.title);
    stageBtn.classList.toggle('active', isCollapsed);
  }
}

function initSidebarCollapse() {
  try {
    const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    // If desktop screen and previously collapsed, restore collapsed state
    if (saved === 'true' && window.innerWidth > 900) {
      toggleSidebarCollapse(true);
    } else {
      updateSidebarCollapseUi(false);
    }
  } catch (e) {
    updateSidebarCollapseUi(false);
  }
}

window.toggleSidebarCollapse = toggleSidebarCollapse;
window.updateSidebarCollapseUi = updateSidebarCollapseUi;
window.initSidebarCollapse = initSidebarCollapse;

/* ==========================================================================
   Interactive Live Storefront Preview Controller (Mobile & Desktop)
   ========================================================================== */
let previewDeviceMode = 'mobile';

function openLiveStorefrontPreview() {
  let modal = document.getElementById('liveStorefrontPreviewModal');
  if (!modal) {
    createLivePreviewModalDom();
    modal = document.getElementById('liveStorefrontPreviewModal');
  }

  // Persist current state so iframe gets the freshest local data immediately
  if (typeof saveAllChanges === 'function') {
    saveAllChanges(true);
  }

  refreshLivePreviewIframe();
  modal.classList.add('show');
}

function closeLiveStorefrontPreview() {
  const modal = document.getElementById('liveStorefrontPreviewModal');
  if (modal) modal.classList.remove('show');
}

function setPreviewDeviceMode(mode) {
  previewDeviceMode = mode;
  const frame = document.getElementById('previewPhoneFrame');
  const btnMobile = document.getElementById('btnPreviewMobile');
  const btnDesktop = document.getElementById('btnPreviewDesktop');

  if (frame) {
    if (mode === 'desktop') {
      frame.classList.add('desktop-mode');
    } else {
      frame.classList.remove('desktop-mode');
    }
  }

  if (btnMobile) btnMobile.classList.toggle('active', mode === 'mobile');
  if (btnDesktop) btnDesktop.classList.toggle('active', mode === 'desktop');
}

function refreshLivePreviewIframe() {
  const iframe = document.getElementById('liveStorefrontIframe');
  if (iframe) {
    iframe.src = `index.html?preview=${Date.now()}`;
  }
}

function createLivePreviewModalDom() {
  const div = document.createElement('div');
  div.id = 'liveStorefrontPreviewModal';
  div.className = 'live-preview-backdrop';
  div.innerHTML = `
    <div class="live-preview-window">
      <div class="live-preview-topbar">
        <div class="live-preview-brand">
          <span>SambalKe Storefront</span>
          <span class="live-preview-badge">● Live Sync</span>
        </div>

        <div class="live-preview-devices">
          <button type="button" class="device-toggle-btn active" id="btnPreviewMobile" onclick="setPreviewDeviceMode('mobile')">
            📱 Mobile (375px)
          </button>
          <button type="button" class="device-toggle-btn" id="btnPreviewDesktop" onclick="setPreviewDeviceMode('desktop')">
            💻 Desktop
          </button>
        </div>

        <div class="live-preview-actions">
          <button type="button" class="admin-btn admin-btn-outline" style="font-size: 0.74rem; padding: 0.3rem 0.6rem; color: #E7E5E4; border-color: rgba(255,255,255,0.2);" onclick="refreshLivePreviewIframe()" title="Refresh preview frame">
            ↺ Refresh
          </button>
          <a href="index.html" target="_blank" class="admin-btn admin-btn-outline" style="font-size: 0.74rem; padding: 0.3rem 0.6rem; color: #E7E5E4; border-color: rgba(255,255,255,0.2); text-decoration: none;" title="Open live storefront in new browser tab">
            ↗ New Tab
          </a>
          <button type="button" class="admin-btn admin-btn-outline" style="font-size: 0.74rem; padding: 0.3rem 0.6rem; color: #E7E5E4; border-color: rgba(255,255,255,0.2);" onclick="closeLiveStorefrontPreview()">
            ✕ Close
          </button>
        </div>
      </div>

      <div class="live-preview-stage">
        <div class="phone-mockup-frame" id="previewPhoneFrame">
          <div class="phone-dynamic-island"></div>
          <iframe id="liveStorefrontIframe" class="preview-iframe" src="about:blank"></iframe>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(div);

  div.addEventListener('click', (e) => {
    if (e.target === div) closeLiveStorefrontPreview();
  });
}
