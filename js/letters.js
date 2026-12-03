import { getLetters } from './supabase.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID',
  { day: 'numeric', month: 'long', year: 'numeric' }) : '';

export async function initLetters() {
  const items = (await getLetters())
    .filter(l => l.is_published !== false)
    .sort((a, b) => (b.letter_date || '').localeCompare(a.letter_date || ''));

  const grid = $('#lettersList');
  const empty = $('#lettersEmpty');
  if (!items.length) { empty.hidden = false; return; }

  items.forEach((l, i) => {
    const card = document.createElement('article');
    card.className = 'letter-card reveal';
    card.style.transitionDelay = (i * 0.08) + 's';
    card.innerHTML = `
      <div class="l-icon">✉</div>
      <h3>${esc(l.title)}</h3>
      <time>${fmtDate(l.letter_date)}</time>
      <p class="l-preview">${esc(l.content)}</p>
      <div class="l-open">Buka Surat →</div>`;
    card.addEventListener('click', () => openLetter(l));
    grid.appendChild(card);
  });

  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
  }), { threshold: 0.1 });
  grid.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Modal
  const modal = $('#letterModal');
  modal.querySelectorAll('[data-close]').forEach(el =>
    el.addEventListener('click', () => { modal.hidden = true; document.body.style.overflow = ''; }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { modal.hidden = true; document.body.style.overflow = ''; }
  });
}

function openLetter(l) {
  $('#letterTitle').textContent = l.title;
  $('#letterDate').textContent = fmtDate(l.letter_date);
  $('#letterBody').textContent = l.content;
  const modal = $('#letterModal');
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}
