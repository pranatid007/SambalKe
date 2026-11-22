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

  // 3. Load Catalogue Data from LocalStorage + Neon Postgres API
  await loadCatalogueData();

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
    'editTitle', 'editPrice', 'editOriginalPrice', 'editShortDesc',
    'editDescription', 'editMotif', 'editFabric', 'editOrigin', 'editDimensions'
  ];

  formFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', handleFormChange);
      el.addEventListener('change', handleFormChange);
    }
  });

  // 6. Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    // Cmd+S or Ctrl+S: Force push to Cloud
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveAllChanges(false);
    }

    // Escape: Close any open modal
    if (e.key === 'Escape') {
      closeAddProductModal();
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
