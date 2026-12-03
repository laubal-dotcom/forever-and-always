import { requireAdmin, getAdminName, sb } from './auth.js';
import { $, $$, toast, selectAll } from './api.js';
import { initPhotos } from './photos.js';
import { initVideos } from './videos.js';
import { initTimeline } from './timeline.js';
import { initLetters } from './letters.js';
import { initMusic } from './music.js';
import { initSettings } from './settings.js';

const TITLES = {
  dashboard: ['Dashboard', 'Ringkasan konten'],
  photos: ['Kelola Foto', 'Galeri kenangan'],
  videos: ['Kelola Video', 'Rekaman momen'],
  timeline: ['Timeline', 'Perjalanan hubungan'],
  letters: ['Surat Cinta', 'Surat digital'],
  music: ['Musik', 'Lagu latar'],
  settings: ['Pengaturan Website', 'Identitas & tampilan'],
};

async function loadStats() {
  try {
    const [photos, videos, timeline, letters, music] = await Promise.all([
      selectAll('memories_photos'), selectAll('memories_videos'),
      selectAll('journey_timeline'), selectAll('love_letters'), selectAll('music_tracks'),
    ]);
    const pubKey = r => r.is_active !== undefined ? r.is_active : r.is_published;
    const all = [...photos, ...videos, ...timeline, ...letters, ...music];
    $('#stPhotos').textContent = photos.length;
    $('#stVideos').textContent = videos.length;
    $('#stTimeline').textContent = timeline.length;
    $('#stLetters').textContent = letters.length;
    $('#stMusic').textContent = music.length;
    $('#stPublished').textContent = all.filter(pubKey).length;
    $('#stHidden').textContent = all.filter(r => !pubKey(r)).length;
  } catch (e) {
    toast('Gagal memuat statistik: ' + e.message, 'error');
  }
}

function switchSection(name) {
  $$('.admin-section').forEach(s => s.classList.remove('active'));
  $('#sec-' + name).classList.add('active');
  $$('#sideNav a').forEach(a => a.classList.toggle('active', a.dataset.section === name));
  const [t, c] = TITLES[name] || ['', ''];
  $('#pageTitle').textContent = t;
  $('#pageCrumb').textContent = c;
  $('#sidebar').classList.remove('open');
  if (name === 'dashboard') loadStats();
  location.hash = name;
}

async function init() {
  const session = await requireAdmin();
  if (!session) return;

  $('#adminName').textContent = await getAdminName(session.user.id);
  $('#adminEmail').textContent = session.user.email || '';

  // Nav
  $$('#sideNav a').forEach(a =>
    a.addEventListener('click', e => { e.preventDefault(); switchSection(a.dataset.section); }));
  $('#burger').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

  // Logout
  $('#logoutBtn').addEventListener('click', async () => {
    await sb.auth.signOut();
    location.href = 'login.html';
  });

  // Init semua modul CRUD
  initPhotos();
  initVideos();
  initTimeline();
  initLetters();
  initMusic();
  initSettings();

  // Muat stats awal + refresh saat konten berubah
  loadStats();
  window.addEventListener('contentChanged', loadStats);

  // Deep link via hash
  const hash = location.hash.replace('#', '');
  if (hash && TITLES[hash]) switchSection(hash);
}

document.addEventListener('DOMContentLoaded', init);
