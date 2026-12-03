import { getTimeline, fileUrl, bucketFor } from './supabase.js';

const $ = s => document.querySelector(s);

export async function initTimeline() {
  const items = (await getTimeline())
    .filter(t => t.is_published !== false)
    .sort((a, b) => new Date(a.event_date) - new Date(b.event_date));

  const list = $('#timelineList');
  const empty = $('#timelineEmpty');
  if (!items.length) { empty.hidden = false; return; }

  for (const t of items) {
    const imgUrl = await fileUrl(bucketFor.timelineImage, t.image_path);
    const el = document.createElement('div');
    el.className = 'tl-item reveal';
    el.innerHTML = `
      <article class="tl-card">
        <time>${fmtDate(t.event_date)}</time>
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.description || '')}</p>
        ${imgUrl ? `<img src="${imgUrl}" alt="${esc(t.title)}" loading="lazy">` : ''}
      </article>`;
    list.appendChild(el);
  }

  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
  }), { threshold: 0.1 });
  list.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

const esc = s => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID',
  { day: 'numeric', month: 'long', year: 'numeric' }) : '';
