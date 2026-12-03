import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from '../../js/config.js';

const { createClient } = window.supabase || {};

export const sb = isSupabaseConfigured() && createClient
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const remoteEnabled = () => sb !== null;

// Dipakai oleh login.html dan index.html
export async function getSession() {
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session;
}

export async function isAdminUser(userId) {
  if (!sb || !userId) return false;
  const { data, error } = await sb
    .from('profiles').select('role').eq('id', userId).maybeSingle();
  return !error && data?.role === 'admin';
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) { location.href = 'login.html'; return null; }
  if (!(await isAdminUser(session.user.id))) {
    await sb.auth.signOut();
    location.href = 'login.html?denied=1';
    return null;
  }
  return session;
}

export async function getAdminName(userId) {
  const { data } = await sb.from('profiles').select('display_name').eq('id', userId).maybeSingle();
  return data?.display_name || 'Admin';
}

// Login form handler — dipanggil dari login.html
export function initLoginForm() {
  const form = document.getElementById('loginForm');
  const btn = document.getElementById('loginBtn');
  const err = document.getElementById('loginError');
  const params = new URLSearchParams(location.search);
  if (params.get('denied')) err.textContent = 'Akun ini tidak memiliki akses admin.';
  if (!sb) { err.textContent = 'Supabase belum dikonfigurasi (js/config.js).'; btn.disabled = true; return; }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    btn.disabled = true; err.textContent = '';
    const { data, error } = await sb.auth.signInWithPassword({
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value,
    });
    if (error) {
      err.textContent = error.message === 'Invalid login credentials'
        ? 'Email atau password salah.' : error.message;
      btn.disabled = false;
      return;
    }
    if (!(await isAdminUser(data.user.id))) {
      await sb.auth.signOut();
      err.textContent = 'Akun ini tidak memiliki akses admin.';
      btn.disabled = false;
      return;
    }
    location.href = 'index.html';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('loginForm')) initLoginForm();
});
