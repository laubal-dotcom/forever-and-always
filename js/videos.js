import { getVideos, fileUrl, bucketFor } from './supabase.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID',
  { day: 'numeric', month: 'long', year: 'numeric' }) : '';

export async function initVideos() {
  const items = (await getVideos())
    .filter(v => v.is_published !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  const grid = $('#videoGrid');
  const empty = $('#videosEmpty');
  if (!items.length) { empty.hidden = false; return; }

  for (const v of items) {
    const [videoUrl, thumbUrl] = await Promise.all([
      fileUrl(bucketFor.video, v.file_path),
      fileUrl(bucketFor.videoThumb, v.thumbnail_path),
    ]);
    if (!videoUrl) continue;

    const card = document.createElement('article');
    card.className = 'video-card reveal';
    card.innerHTML = `
      <div class="thumb-wrap" style="position:relative">
        ${thumbUrl ? `<img src="${thumbUrl}" alt="" loading="lazy">` : ''}
        <div class="play-ov">▶</div>
      </div>
      <video controls preload="none" playsinline ${thumbUrl ? `poster="${thumbUrl}"` : ''}></video>
      <div class="video-info">
        <h3>${esc(v.title)}</h3>
        <p>${esc(v.description || '')}</p>
        <time>${fmtDate(v.event_date)}</time>
      </div>`;

    const wrap = card.querySelector('.thumb-wrap');
    const video = card.querySelector('video');
    video.src = videoUrl;
    wrap.addEventListener('click', () => {
      wrap.style.display = 'none';
      video.style.display = 'block';
      video.play().catch(() => {});
    });
    grid.appendChild(card);
  }

  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
  }), { threshold: 0.1 });
  grid.querySelectorAll('.reveal').forEach(el => io.observe(el));
}
