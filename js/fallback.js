// Data contoh yang ditampilkan ketika Supabase belum dikonfigurasi
// atau koneksi gagal. Ganti dengan data asli lewat dashboard admin.

const svg = (label, c1, c2) =>
  'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
      </linearGradient></defs>
      <rect width="800" height="600" fill="url(#g)"/>
      <text x="400" y="280" font-family="sans-serif" font-size="42" fill="#fff" text-anchor="middle" opacity=".9">&#10084;</text>
      <text x="400" y="340" font-family="sans-serif" font-size="24" fill="#fff" text-anchor="middle" opacity=".75">${label}</text>
    </svg>`);

export const FALLBACK = {
  settings: {
    couple_name_1: 'Dia &',
    couple_name_2: 'Kamu',
    relationship_start: '2020-02-14',
    hero_tagline: 'Dua hati, satu cerita yang tak berujung.',
    hero_message: 'Setiap momen bersamamu adalah hadiah terindah dalam hidupku.',
    surprise_message: 'Aku bersyukur bisa menjalaninya bersamamu, hari ini dan selamanya.',
    footer_text: 'Dibuat dengan cinta untuk kita berdua.',
    game_questions: '[]',
    couple_questions: '[]',
  },
  photos: [
    { id: 'f1', title: 'Pertemuan Pertama', description: 'Saat semuanya dimulai.', file_path: svg('Pertemuan Pertama', '#F8BBD0', '#D66C9B'), event_date: '2020-02-14', display_order: 1 },
    { id: 'f2', title: 'Liburan Bersama', description: 'Momen yang tak terlupakan.', file_path: svg('Liburan Bersama', '#FCE4EC', '#8F526C'), event_date: '2021-07-20', display_order: 2 },
    { id: 'f3', title: 'Anniversary', description: 'Satu tahun penuh cinta.', file_path: svg('Anniversary', '#F8BBD0', '#8F526C'), event_date: '2021-02-14', display_order: 3 },
  ],
  videos: [],
  timeline: [
    { id: 't1', title: 'Pertama Bertemu', description: 'Hari itu langit cerah dan hatiku berdebar.', event_date: '2020-02-14', display_order: 1 },
    { id: 't2', title: 'Pertama Jadian', description: 'Momen kecil yang berarti besar.', event_date: '2020-03-01', display_order: 2 },
  ],
  letters: [
    { id: 'l1', title: 'Untukmu, Selalu', content: 'Sayangku, terima kasih sudah menjadi bagian terindah dalam hidupku. Aku tidak bisa membayangkan hidup tanpa kamu. Selalu cintaku untukmu.', letter_date: '2024-02-14' },
  ],
  music: [],
};
