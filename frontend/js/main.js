// js/main.js
// Talks to the REAL backend (Express + SQLite) running at API_BASE.
// No mock/dummy data here — every call hits an actual endpoint.

const API_BASE = 'http://localhost:5000/api';

/* ---------- API helper ---------- */
async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = localStorage.getItem('ss_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || (data.errors && data.errors[0]?.msg) || 'Request failed');
  return data;
}

/* ---------- i18n ---------- */
let translations = {};
async function loadLanguage(lang) {
  try {
    const res = await fetch(`locales/${lang}.json`);
    translations = await res.json();
  } catch (e) {
    console.error('Could not load language file', e);
    return;
  }
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[key]) el.textContent = translations[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (translations[key]) el.placeholder = translations[key];
  });
  localStorage.setItem('ss_lang', lang);
  document.documentElement.lang = lang;
}

function initLanguageSwitcher() {
  const btn = document.getElementById('langBtn');
  const dropdown = document.getElementById('langDropdown');
  if (!btn || !dropdown) return;
  btn.addEventListener('click', () => dropdown.classList.toggle('open'));
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && e.target !== btn) dropdown.classList.remove('open');
  });
  dropdown.querySelectorAll('[data-lang]').forEach(opt => {
    opt.addEventListener('click', () => {
      loadLanguage(opt.getAttribute('data-lang'));
      dropdown.classList.remove('open');
    });
  });
  const saved = localStorage.getItem('ss_lang') || 'en';
  loadLanguage(saved);
}

/* ---------- Auth state ---------- */
function isLoggedIn() { return !!localStorage.getItem('ss_token'); }
function currentUser() {
  const raw = localStorage.getItem('ss_user');
  return raw ? JSON.parse(raw) : null;
}
function logout() {
  localStorage.removeItem('ss_token');
  localStorage.removeItem('ss_user');
  window.location.reload();
}
function updateAuthUI() {
  const avatarBtn = document.getElementById('avatarBtn');
  if (!avatarBtn) return;
  const user = currentUser();
  if (user) {
    avatarBtn.textContent = user.full_name.charAt(0).toUpperCase();
    avatarBtn.title = `${user.full_name} (logout)`;
    avatarBtn.onclick = () => { if (confirm('Log out?')) logout(); };
  }
}

/* ---------- Auth modal wiring (login + signup share one overlay) ---------- */
function initAuthModal() {
  const overlay = document.getElementById('authOverlay');
  const openBtn = document.getElementById('avatarBtn');
  const closeBtn = document.getElementById('authClose');
  if (!overlay) return;

  const loginView = document.getElementById('loginView');
  const signupView = document.getElementById('signupView');

  const open = (view = 'login') => {
    overlay.classList.add('open');
    loginView.style.display = view === 'login' ? 'block' : 'none';
    signupView.style.display = view === 'signup' ? 'block' : 'none';
  };
  const close = () => overlay.classList.remove('open');

  if (openBtn) openBtn.addEventListener('click', () => { if (!isLoggedIn()) open('login'); });
  if (closeBtn) closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  document.querySelectorAll('[data-open-signup]').forEach(el => el.addEventListener('click', (e) => { e.preventDefault(); open('signup'); }));
  document.querySelectorAll('[data-open-login]').forEach(el => el.addEventListener('click', (e) => { e.preventDefault(); open('login'); }));

  // LOGIN submit -> real POST /api/auth/login
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('loginError');
    errBox.style.display = 'none';
    try {
      const user_id = document.getElementById('loginUserId').value.trim();
      const password = document.getElementById('loginPassword').value;
      const data = await api('/auth/login', { method: 'POST', body: { user_id, password } });
      localStorage.setItem('ss_token', data.token);
      localStorage.setItem('ss_user', JSON.stringify(data.user));
      window.location.reload();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.style.display = 'block';
    }
  });

  // SIGNUP submit -> real POST /api/auth/signup, creates a row in SQLite
  const signupForm = document.getElementById('signupForm');
  if (signupForm) signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('signupError');
    errBox.style.display = 'none';
    try {
      const body = {
        full_name: document.getElementById('signupName').value.trim(),
        user_id: document.getElementById('signupUserId').value.trim(),
        email: document.getElementById('signupEmail').value.trim(),
        phone: document.getElementById('signupPhone').value.trim(),
        password: document.getElementById('signupPassword').value,
        preferred_language: localStorage.getItem('ss_lang') || 'en'
      };
      const data = await api('/auth/signup', { method: 'POST', body });
      localStorage.setItem('ss_token', data.token);
      localStorage.setItem('ss_user', JSON.stringify(data.user));
      window.location.reload();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.style.display = 'block';
    }
  });
}

/* ---------- Geolocation + reverse-friendly location pill ---------- */
function initLocationPill() {
  const pill = document.getElementById('locationPill');
  if (!pill) return;
  pill.addEventListener('click', () => {
    if (!navigator.geolocation) return alert('Geolocation not supported by this browser.');
    pill.textContent = '📍 Locating…';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        localStorage.setItem('ss_lat', latitude);
        localStorage.setItem('ss_lng', longitude);
        pill.textContent = `📍 ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`;
      },
      () => { pill.textContent = '📍 Location unavailable'; }
    );
  });
}

/* ---------- SOS modal ---------- */
function initSOS() {
  const overlay = document.getElementById('sosOverlay');
  const openBtn = document.getElementById('sosBtn');
  const closeBtn = document.getElementById('sosClose');
  if (!overlay) return;
  openBtn?.addEventListener('click', () => overlay.classList.add('open'));
  closeBtn?.addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('open'); });

  document.querySelectorAll('.sos-row').forEach(row => {
    row.addEventListener('click', async () => {
      const type = row.getAttribute('data-sos-type');
      const lat = localStorage.getItem('ss_lat');
      const lng = localStorage.getItem('ss_lng');
      const user = currentUser();
      try {
        const result = await api('/sos', {
          method: 'POST',
          body: { sos_type: type, latitude: lat ? +lat : null, longitude: lng ? +lng : null, user_id: user?.id }
        });
        if (result.dial_number) {
          alert(`Connecting you now. Please also dial ${result.dial_number} directly if this is life-threatening.`);
        } else {
          alert(result.message || 'Help request sent.');
        }
      } catch (err) {
        alert('Could not reach the server. If this is a real emergency, dial 112 (India emergency number) directly.');
      }
      overlay.classList.remove('open');
    });
  });
}

/* ---------- Shared partials (nav + footer/modals) for inner pages ---------- */
async function loadPartials() {
  const navSlot = document.getElementById('navSlot');
  const footerSlot = document.getElementById('footerSlot');
  if (navSlot) navSlot.innerHTML = await (await fetch('partials/nav.html')).text();
  if (footerSlot) footerSlot.innerHTML = await (await fetch('partials/footer.html')).text();
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  await loadPartials();
  initLanguageSwitcher();
  initAuthModal();
  initLocationPill();
  initSOS();
  updateAuthUI();
  if (typeof initPage === 'function') initPage();
});
