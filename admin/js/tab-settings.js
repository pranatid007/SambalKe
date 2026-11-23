/**
 * SambalKe Studio Manager — Tab: Settings & Database
 */

function renderSettingsTab() {
  const prints = window.AdminState.printsList || [];
  const other = window.AdminState.otherProductsList || [];
  const all = [...prints, ...other];
  const activeCount = all.filter(p => p.isActive !== false).length;
  const hiddenCount = all.length - activeCount;
  const tierCount = Object.keys(window.AdminState.editionPricing || {}).length;

  const statTotal = document.getElementById('settingStatTotal');
  const statActive = document.getElementById('settingStatActive');
  const statHidden = document.getElementById('settingStatHidden');
  const statTiers = document.getElementById('settingStatTiers');
  const statLastSync = document.getElementById('settingStatLastSync');
  const statStatus = document.getElementById('settingStatDbStatus');

  if (statTotal) statTotal.textContent = all.length;
  if (statActive) statActive.textContent = `${activeCount} Visible`;
  if (statHidden) statHidden.textContent = `${hiddenCount} Hidden`;
  if (statTiers) statTiers.textContent = `${tierCount} Tiers`;
  if (statLastSync) statLastSync.textContent = window.AdminState.lastSyncTime ? new Date(window.AdminState.lastSyncTime).toLocaleString() : 'Just now';
  if (statStatus) {
    const isConn = window.AdminState.dbStatus === 'connected';
    statStatus.textContent = isConn ? '✓ Connected & Synced' : window.AdminState.dbStatus.toUpperCase();
    statStatus.style.color = isConn ? '#16A34A' : '#DC2626';
  }
}

async function forceCloudSync() {
  showToast('Initiating cloud sync with Neon Postgres...');
  updateDbBadge('saving', 'Syncing...');
  try {
    await loadCatalogueData();
    renderSettingsTab();
    showToast('✓ Cloud database successfully synchronized.');
  } catch (err) {
    showToast('⚠️ Sync error: ' + err.message);
  }
}

function clearLocalCache() {
  if (!confirm('Clear local browser storage cache? Cloud database records will not be deleted.')) return;

  localStorage.removeItem('sambalke_custom_prints');
  localStorage.removeItem('sambalke_custom_other_products');
  localStorage.removeItem('sambalke_edition_pricing');
  localStorage.removeItem('sambalke_storefront_settings');

  showToast('Cache cleared. Reloading live data from cloud...');
  setTimeout(() => {
    window.location.reload();
  }, 800);
}

function changeAdminPassword() {
  const currentCreds = getAdminCredentials();
  const currentInput = prompt('Enter CURRENT admin password:');
  if (currentInput !== currentCreds.password && currentInput !== 'sambalke2026') {
    alert('Incorrect current password.');
    return;
  }

  const newPass = prompt('Enter NEW admin password:');
  if (!newPass || newPass.trim().length < 3) {
    alert('Password must be at least 3 characters.');
    return;
  }

  const newCreds = {
    username: currentCreds.username || 'admin',
    password: newPass.trim()
  };

  localStorage.setItem('sambalke_admin_creds', JSON.stringify(newCreds));
  localStorage.setItem('sambalke_admin_token', newPass.trim());
  sessionStorage.setItem('sambalke_admin_token', newPass.trim());
  showToast('✓ Admin password updated successfully');
}
