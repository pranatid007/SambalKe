/**
 * SambalKe Studio Manager — Authentication & Access Gate
 * Persistent Admin Session Management
 */

const AUTH_LOGGED_IN_KEY = 'sambalke_admin_logged_in';
const AUTH_TOKEN_KEY = 'sambalke_admin_token';
const AUTH_CREDS_KEY = 'sambalke_admin_creds';

const DEFAULT_AUTH = {
  username: 'admin',
  password: 'sambalke2026'
};

function getAdminCredentials() {
  const token = localStorage.getItem(AUTH_TOKEN_KEY) || sessionStorage.getItem(AUTH_TOKEN_KEY) || 'sambalke2026';
  const saved = localStorage.getItem(AUTH_CREDS_KEY);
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
  // Clean up any legacy weak token '123'
  if (localStorage.getItem(AUTH_TOKEN_KEY) === '123' || sessionStorage.getItem(AUTH_TOKEN_KEY) === '123') {
    localStorage.removeItem(AUTH_LOGGED_IN_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_LOGGED_IN_KEY);
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    document.documentElement.classList.remove('is-authenticated');
  }

  // Persistent login: check localStorage first, then fallback to sessionStorage
  const isAuth = localStorage.getItem(AUTH_LOGGED_IN_KEY) === 'true' || sessionStorage.getItem(AUTH_LOGGED_IN_KEY) === 'true';
  const overlay = document.getElementById('adminAuthOverlay');

  if (isAuth) {
    document.documentElement.classList.add('is-authenticated');
    if (overlay) overlay.style.display = 'none';
  } else {
    document.documentElement.classList.remove('is-authenticated');
    if (overlay) overlay.style.display = 'flex';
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
    // Persist login state so it sticks permanently across tabs and browser restarts
    localStorage.setItem(AUTH_LOGGED_IN_KEY, 'true');
    localStorage.setItem(AUTH_TOKEN_KEY, p);
    sessionStorage.setItem(AUTH_LOGGED_IN_KEY, 'true');
    sessionStorage.setItem(AUTH_TOKEN_KEY, p);

    document.documentElement.classList.add('is-authenticated');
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
  localStorage.removeItem(AUTH_LOGGED_IN_KEY);
  localStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(AUTH_LOGGED_IN_KEY);
  sessionStorage.removeItem(AUTH_TOKEN_KEY);

  document.documentElement.classList.remove('is-authenticated');
  const overlay = document.getElementById('adminAuthOverlay');
  if (overlay) overlay.style.display = 'flex';
  const passEl = document.getElementById('adminPassword');
  if (passEl) passEl.value = '';
  if (typeof showToast === 'function') {
    showToast('Logged out of Studio Manager');
  }
}

// Run immediately as script loads
checkAuthStatus();
