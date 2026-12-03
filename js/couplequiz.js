// Kuis Saling Mengenal — Pemain 1 jawab tentang Pemain 2,
// Pemain 2 jawab tentang Pemain 1, lalu bandingkan jawaban.
// Pertanyaan diatur via site_settings.couple_questions (JSON)
// Format: [{"q":"...","options":["a","b","c","d"]}] — tanpa kunci jawaban.

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const DEFAULT_QUESTIONS = [
  { q: 'Makanan favorit pasanganmu?', options: ['Pizza', 'Sushi', 'Nasi Goreng', 'Pasta'] },
  { q: 'Minuman favorit pasanganmu?', options: ['Es Teh', 'Kopi', 'Jus Buah', 'Air Putih'] },
  { q: 'Film favorit pasanganmu?', options: ['Romansa', 'Action', 'Animasi', 'Horor'] },
  { q: 'Warna kesukaan pasanganmu?', options: ['Pink', 'Biru', 'Merah', 'Ungu'] },
  { q: 'Hobi favorit pasanganmu?', options: ['Gaming', 'Fotografi', 'Masak', 'Olahraga'] },
  { q: 'Lagu favorit pasanganmu?', options: ['Lagu Galau', 'Lagu Barat', 'Lagu Dangdut', 'Lagu K-Pop'] },
  { q: 'Teman paling disukai pasanganmu?', options: ['Teman Sekolah', 'Teman Kerja', 'Keluarga', 'Tetangga'] },
  { q: 'Makanan yang paling tidak disukai pasanganmu?', options: ['Pedas', 'Renten', 'Manis', 'Pahit'] },
  { q: 'Superpower yang pasanganmu inginkan?', options: ['Terbang', 'Baca Pikiran', 'Menghilang', 'Lihat Masa Depan'] },
  { q: 'Hal yang paling dihargai pasanganmu darimu?', options: ['Perhatian', 'Humor', 'Kesabaran', 'Kejujuran'] },
];

export function initCoupleQuiz() {
  // Tab switching
  $$('.game-tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.game-tab').forEach(t => t.classList.toggle('active', t === tab));
    $('#gameBasic').hidden = tab.dataset.game !== 'basic';
    $('#gameCouple').hidden = tab.dataset.game !== 'couple';
  }));

  const play = $('#cqPlay');
  const result = $('#cqResult');

  let questions = DEFAULT_QUESTIONS;
  try {
    const custom = JSON.parse(window.__settings?.couple_questions || '[]');
    if (Array.isArray(custom) && custom.length) questions = custom;
  } catch { /* pakai default */ }

  const names = {
    p1: (window.__settings?.couple_name_1 || '').trim() || 'Kamu',
    p2: (window.__settings?.couple_name_2 || '').trim() || 'Pasanganmu',
  };

  // answers[round][questionIndex] = optionIndex
  let round = 0; // 0 = p1 menjawab tentang p2, 1 = p2 menjawab tentang p1
  let qi = 0;
  const answers = [[], []];

  const currentPlayer = () => (round === 0 ? names.p1 : names.p2);
  const subject = () => (round === 0 ? names.p2 : names.p1);

  function renderQuestion() {
    const q = questions[qi];
    play.hidden = false; result.hidden = true;
    play.innerHTML = `
      <div class="cq-turn">
        <div class="who">${esc(currentPlayer())}</div>
        <div class="about">menjawab tentang ${esc(subject())}</div>
      </div>
      <div class="game-progress">Pertanyaan ${qi + 1} dari ${questions.length}</div>
      <div class="game-q">
        <h3>${esc(q.q)}</h3>
        <div class="game-options">
          ${q.options.map((o, i) =>
            `<button class="game-opt" data-i="${i}">${esc(o)}</button>`).join('')}
        </div>
      </div>`;
    play.querySelectorAll('.game-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        answers[round][qi] = +btn.dataset.i;
        qi++;
        if (qi >= questions.length) {
          qi = 0;
          round++;
          if (round >= 2) { showResult(); return; }
        }
        renderQuestion();
      });
    });
  }

  function showResult() {
    play.hidden = true; result.hidden = false;
    let match = 0;
    questions.forEach((_, i) => {
      if (answers[0][i] === answers[1][i]) match++;
    });
    const pct = Math.round((match / questions.length) * 100);
    const msg = pct >= 80 ? 'Kalian benar-benar saling mengenal! Soulmate confirmed ♥'
      : pct >= 50 ? 'Lumayan kenal! Masih banyak yang bisa dipelajari tentang pasanganmu ♥'
      : 'Waktunya lebih banyak ngobrol dan kenal satu sama lain! ♥';
    result.innerHTML = `
      <div class="cq-turn">
        <div class="who">${pct}%</div>
        <div class="about">Kecocokan jawaban (${match}/${questions.length})</div>
      </div>
      <p>${msg}</p>
      <button class="btn btn-primary" id="cqRetry">Main Lagi</button>`;
    $('#cqRetry').addEventListener('click', () => {
      round = 0; qi = 0;
      answers[0] = []; answers[1] = [];
      $('#cqIntro').hidden = true;
      renderQuestion();
    });
  }

  $('#cqStartBtn').addEventListener('click', () => {
    $('#cqIntro').hidden = true;
    renderQuestion();
  });
}

const $$ = s => [...document.querySelectorAll(s)];
