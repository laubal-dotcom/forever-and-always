import { getPhotos, fileUrl, bucketFor } from './supabase.js';

const $ = s => document.querySelector(s);

export async function initGallery() {
  const items = (await getPhotos())
    .filter(p => p.is_published !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  const grid = $('#photoGrid');
  const empty = $('#photosEmpty');
  if (!items.length) { empty.hidden = false; return; }

  const resolved = [];
  for (const p of items) {
    const url = await fileUrl(bucketFor.photo, p.file_path);
    resolved.push({ ...p, url });
  }
  const valid = resolved.filter(p => p.url);
  if (!valid.length) { empty.hidden = false; return; }

  valid.forEach((p, i) => {
    const card = document.createElement('article');
    card.className = 'photo-card reveal';
    card.innerHTML = `
      <img src="${p.url}" alt="${esc(p.title)}" loading="lazy">
      <div class="photo-info">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description || '')}</p>
        <time>${fmtDate(p.event_date)}</time>
      </div>`;
    card.addEventListener('click', () => openLightbox(valid, i));
    grid.appendChild(card);
  });
  observeReveals(grid);
  initLightbox(valid);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00:00').toLocaleDateString('id-ID',
    { day: 'numeric', month: 'long', year: 'numeric' });
}

let current = [];
let idx = 0;

function initLightbox(items) {
  current = items;
  const lb = $('#lightbox');
  $('#lbClose').addEventListener('click', () => lb.hidden = true);
  $('#lbPrev').addEventListener('click', () => step(-1));
  $('#lbNext').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') lb.hidden = true;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
}

function openLightbox(items, i) {
  current = items; idx = i;
  renderLightbox();
  $('#lightbox').hidden = false;
  document.body.style.overflow = 'hidden';
}
function renderLightbox() {
  const p = current[idx];
  $('#lbImg').src = p.url;
  $('#lbImg').alt = p.title;
  $('#lbTitle').textContent = p.title;
  $('#lbDesc').textContent = p.description || '';
  $('#lbDate').textContent = fmtDate(p.event_date);
}
function step(d) {
  idx = (idx + d + current.length) % current.length;
  renderLightbox();
}

function observeReveals(container) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
  }), { threshold: 0.1 });
  container.querySelectorAll('.reveal:not(.visible)').forEach(el => io.observe(el));
}
