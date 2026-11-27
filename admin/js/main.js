/**
 * SambalKe Studio Manager — Main Coordinator & App Bootstrap
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Check Authentication Gate
  checkAuthStatus();

  // 2. Initialize Navigation and Hash Routing
  window.addEventListener('hashchange', handleHashChange);
  const initialHash = window.location.hash.replace('#', '').trim();
  if (initialHash && TAB_CONFIG[initialHash]) {
    switchAdminTab(initialHash);
  } else {
    switchAdminTab('products');
  }

  // Initialize Desktop Sidebar Collapse (Restores user preference)
  if (typeof initSidebarCollapse === 'function') {
    initSidebarCollapse();
  }

  // 3. Load Catalogue Data from LocalStorage + Neon Postgres API
  await loadCatalogueData();
  if (typeof loadOrdersData === 'function') await loadOrdersData();

  // 4. Bind Search Input in Products Directory
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      window.AdminState.searchQuery = e.target.value.trim();
      renderSidebarList();
    });
  }

  // 5. Setup Form Change Auto-Save Listeners
  const formFields = [
    'editTitle', 'editOriginalPrice', 'editPrice', 'editDiscountPct', 'editTier', 'editShortDesc',
    'editDescription', 'editMotif', 'editFabric', 'editOrigin', 'editDimensions',
    'editImage', 'editSwatch'
  ];

  formFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', handleFormChange);
      el.addEventListener('change', () => {
        handleFormChange();
        saveAllChanges(false);
      });
      el.addEventListener('blur', () => {
        handleFormChange();
        saveAllChanges(false);
      });
    }
  });

  // Global Auto-Save on "Move out of box" (focusout event bubbles across all tabs)
  document.addEventListener('focusout', (e) => {
    const target = e.target;
    if (!target || !target.matches('input, textarea, select')) return;

    // A. Product Form Field
    if (target.closest('#tab-products') && formFields.includes(target.id)) {
      handleFormChange();
      saveAllChanges(false);
    }
    // B. Category / Tier Card Field
    else if (target.closest('.tier-card')) {
      const card = target.closest('.tier-card');
      const key = card?.getAttribute('data-tier-key');
      if (key && typeof saveTierFromCard === 'function') {
        saveTierFromCard(key);
      }
    }
    // C. Storefront Banners / Settings
    else if (target.closest('#tab-storefront')) {
      if (typeof saveStorefrontSettings === 'function') {
        saveStorefrontSettings();
      }
    }
    // D. Story & Content Pages
    else if (target.closest('#tab-content')) {
      if (typeof saveContentSettings === 'function') {
        saveContentSettings();
      }
    }
  });

  // 6. Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    // Cmd+S or Ctrl+S: Force push to Cloud
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveAllChanges(false);
    }

    // Cmd+B or Ctrl+B: Toggle Side Panel
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      if (typeof toggleSidebarCollapse === 'function') {
        toggleSidebarCollapse();
      }
    }

    // Escape: Close any open modal
    if (e.key === 'Escape') {
      closeAddProductModal();
      if (typeof closeShippingModal === 'function') closeShippingModal();
      if (typeof closeOrderEditModal === 'function') closeOrderEditModal();
      closeMobileSidebar();
    }
  });

  // 7. Initial Renders
  renderSidebarList();
  renderAllTierDropdownsAndButtons();
  renderSidebarFilterChips();
  updateMetrics();

  if (window.AdminState.printsList.length > 0 && !window.AdminState.activeItem) {
    selectProduct(window.AdminState.printsList[0]);
  }
});
