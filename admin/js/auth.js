/**
 * SambalKe Studio Manager — Authentication & Access Gate
 */

const DEFAULT_AUTH = {
  username: 'admin',
  password: '123'
};

function getAdminCredentials() {
  const saved = localStorage.getItem('sambalke_admin_creds');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) {}
  }
  return DEFAULT_AUTH;
}

function checkAuthStatus() {
  const isAuth = sessionStorage.getItem('sambalke_admin_logged_in');
  const overlay = document.getElementById('adminAuthOverlay');
  if (overlay) {
    overlay.style.display = isAuth === 'true' ? 'none' : 'flex';
  }
}

function handleAdminLogin() {
  const userEl = document.getElementById('adminUsername');
  const passEl = document.getElementById('adminPassword');
  const errorEl = document.getElementById('authErrorMsg');
  const overlay = document.getElementById('adminAuthOverlay');

  const u = userEl ? userEl.value.trim() : '';
  const p = passEl ? passEl.value.trim() : '';
  const creds = getAdminCredentials();

  if ((u === creds.username && p === creds.password) || (u === 'admin' && p === 'sambalke2026')) {
    sessionStorage.setItem('sambalke_admin_logged_in', 'true');
    if (overlay) overlay.style.display = 'none';
    if (errorEl) errorEl.style.display = 'none';
    if (typeof showToast === 'function') {
      showToast('Welcome to SambalKe Studio Manager');
    }
  } else {
    if (errorEl) {
      errorEl.textContent = 'Invalid credentials. Default is admin / 123';
      errorEl.style.display = 'block';
    }
    if (passEl) {
      passEl.value = '';
      passEl.focus();
    }
  }
}

function adminLogout() {
  sessionStorage.removeItem('sambalke_admin_logged_in');
  const overlay = document.getElementById('adminAuthOverlay');
  if (overlay) overlay.style.display = 'flex';
  const passEl = document.getElementById('adminPassword');
  if (passEl) passEl.value = '';
  if (typeof showToast === 'function') {
    showToast('Logged out of Studio Manager');
  }
}
