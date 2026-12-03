// Surprise section + confetti hearts
export function initSurprise() {
  const btn = document.getElementById('surpriseBtn');
  const modal = document.getElementById('surpriseModal');
  const text = document.getElementById('surpriseText');
  if (!btn || !modal) return;

  modal.querySelectorAll('[data-close]').forEach(el =>
    el.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  btn.addEventListener('click', () => {
    const s = window.__settings || {};
    text.textContent = s.surprise_message || 'Aku bersyukur bisa menjalaninya bersamamu, hari ini dan selamanya.';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    burstConfetti();
  });

  function close() { modal.hidden = true; document.body.style.overflow = ''; }
}

function burstConfetti() {
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  canvas.width = innerWidth; canvas.height = innerHeight;

  const colors = ['#F8BBD0', '#D66C9B', '#8F526C', '#FCE4EC', '#ffffff'];
  const parts = Array.from({ length: 90 }, () => ({
    x: innerWidth / 2 + (Math.random() - .5) * 200,
    y: innerHeight * .35,
    vx: (Math.random() - .5) * 9,
    vy: -Math.random() * 9 - 3,
    size: 6 + Math.random() * 8,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI,
    vr: (Math.random() - .5) * .2,
    heart: Math.random() > .5,
  }));

  let frames = 0;
  (function anim() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of parts) {
      p.vy += .18; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      if (p.y < innerHeight + 30) alive = true;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.heart) {
        ctx.font = `${p.size * 1.6}px serif`;
        ctx.fillText('♥', 0, 0);
      } else {
        ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    if (alive && frames++ < 240) requestAnimationFrame(anim);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })();
}
