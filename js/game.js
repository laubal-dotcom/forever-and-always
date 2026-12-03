// Couple Mini Game — kuis "seberapa mengenal pasangan"
// Pertanyaan diatur lewat site_settings.game_questions (JSON array)
// Format: [{"q":"...","options":["a","b","c","d"],"answer":0}]

const DEFAULT_QUESTIONS = [
  { q: 'Apa makanan favorit pasanganmu?', options: ['Pizza', 'Sushi', 'Nasi Goreng', 'Pasta'], answer: 0 },
  { q: 'Apa film favorit pasanganmu?', options: ['Romansa', 'Action', 'Animasi', 'Horor'], answer: 1 },
  { q: 'Apa warna kesukaan pasanganmu?', options: ['Biru', 'Merah', 'Pink', 'Hijau'], answer: 2 },
  { q: 'Di mana tempat pertama kali bertemu?', options: ['Sekolah', 'Kafe', 'Online', 'Tempat kerja'], answer: 0 },
];

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initGame() {
  const play = $('#gamePlay');
  const result = $('#gameResult');
  let questions = DEFAULT_QUESTIONS;
  try {
    const custom = JSON.parse(window.__settings?.game_questions || '[]');
    if (Array.isArray(custom) && custom.length) questions = custom;
  } catch { /* pakai default */ }

  let idx = 0, score = 0;

  function renderQuestion() {
    const q = questions[idx];
    play.hidden = false; result.hidden = true;
    play.innerHTML = `
      <div class="game-progress">Soal ${idx + 1} dari ${questions.length}</div>
      <div class="game-q">
        <h3>${esc(q.q)}</h3>
        <div class="game-options">
          ${q.options.map((o, i) =>
            `<button class="game-opt" data-i="${i}">${esc(o)}</button>`).join('')}
        </div>
      </div>`;
    play.querySelectorAll('.game-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = +btn.dataset.i;
        play.querySelectorAll('.game-opt').forEach(b => b.disabled = true);
        play.querySelectorAll('.game-opt')[q.answer].classList.add('correct');
        if (chosen !== q.answer) {
          btn.classList.add('wrong');
        } else {
          score++;
        }
        setTimeout(() => {
          idx++;
          idx < questions.length ? renderQuestion() : showResult();
        }, 900);
      });
    });
  }

  function showResult() {
    play.hidden = true; result.hidden = false;
    const pct = Math.round((score / questions.length) * 100);
    const msg = pct >= 80 ? 'Luar biasa! Kamu benar-benar mengenal pasanganmu. ♥'
      : pct >= 50 ? 'Lumayan! Terus kenali dia lebih dalam ya. ♥'
      : 'Ayo belajar mengenal pasanganmu lebih baik lagi! ♥';
    result.innerHTML = `
      <div class="game-score">${score}/${questions.length}</div>
      <p>${msg}</p>
      <button class="btn btn-primary" id="gameRetry">Main Lagi</button>`;
    $('#gameRetry').addEventListener('click', () => {
      idx = 0; score = 0;
      $('#gameStart').hidden = true;
      renderQuestion();
    });
  }

  $('#gameStartBtn').addEventListener('click', () => {
    $('#gameStart').hidden = true;
    renderQuestion();
  });
}
