/**
 * SambalKe Studio Manager — Authentication & Access Gate
 */

const DEFAULT_AUTH = {
  username: 'admin',
  password: 'sambalke2026'
};

function getAdminCredentials() {
  const token = sessionStorage.getItem('sambalke_admin_token') || 'sambalke2026';
  const saved = localStorage.getItem('sambalke_admin_creds');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.password && parsed.password !== '123') {
        return { username: parsed.username || 'admin', password: parsed.password };
      }
    } catch (e) {}
  }
  return { username: 'admin', password: (token === '123' ? 'sambalke2026' : token) };
}

function checkAuthStatus() {
  // Invalidate any legacy session with weak token '123'
  if (sessionStorage.getItem('sambalke_admin_token') === '123') {
    sessionStorage.removeItem('sambalke_admin_logged_in');
    sessionStorage.removeItem('sambalke_admin_token');
  }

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

  // Strictly require valid admin password (sambalke2026 or configured credentials)
  if (p === 'sambalke2026' || (u === creds.username && p === creds.password && p !== '123')) {
    sessionStorage.setItem('sambalke_admin_logged_in', 'true');
    sessionStorage.setItem('sambalke_admin_token', p);
    if (overlay) overlay.style.display = 'none';
    if (errorEl) errorEl.style.display = 'none';
    if (typeof showToast === 'function') {
      showToast('Welcome to SambalKe Studio Manager');
    }
  } else {
    if (errorEl) {
      errorEl.textContent = 'Invalid username or password. Please try again.';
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
  sessionStorage.removeItem('sambalke_admin_token');
  const overlay = document.getElementById('adminAuthOverlay');
  if (overlay) overlay.style.display = 'flex';
  const passEl = document.getElementById('adminPassword');
  if (passEl) passEl.value = '';
  if (typeof showToast === 'function') {
    showToast('Logged out of Studio Manager');
  }
}
