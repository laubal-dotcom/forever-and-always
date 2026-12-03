# Forever & Always 💕

Website kenangan cinta untuk pasangan — galeri foto, video, timeline perjalanan,
surat cinta digital, kuis couples, pemutar musik, dan dashboard admin lengkap.
Frontend statis (HTML/CSS/JS vanilla) + backend Supabase (PostgreSQL, Auth,
Storage) + deploy GitHub Pages.

---

## ✨ Fitur

**Website Pengunjung**
- Hero romantis dengan nama pasangan & counter hubungan live (tahun s/d detik)
- Galeri foto dengan lightbox (prev/next, keyboard)
- Timeline perjalanan hubungan
- Surat cinta dengan animasi buka surat
- Couple mini game (kuis, bisa diatur via JSON di pengaturan)
- Galeri video HTML5 (thumbnail, lazy load)
- Music player (play/pause, next/prev, volume)
- Section kejutan dengan confetti hearts
- Floating hearts, animasi lembut, fully responsive

**Dashboard Admin** (`/admin/`)
- Login via Supabase Auth (role admin)
- Statistik konten
- CRUD lengkap: Foto, Video, Timeline, Surat, Musik
- Pengaturan website (nama, tanggal mulai, pesan, game questions)
- Upload file dengan preview & progress, hapus file storage otomatis
- Pencarian, pagination, filter status Published/Hidden

---

## 🛠 Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | HTML5, CSS3, JavaScript ES Modules |
| Database | Supabase PostgreSQL |
| Auth | Supabase Authentication |
| Storage | Supabase Storage (private bucket + signed URL) |
| Hosting | GitHub Pages |
| Fonts | Poppins, Nunito, Great Vibes (Google Fonts) |

---

## 📁 Struktur Folder

```
├── index.html              # Halaman utama pengunjung
├── admin/
│   ├── login.html          # Halaman login admin
│   ├── index.html          # Dashboard admin
│   ├── css/admin.css
│   └── js/                 # auth, dashboard, crud, per-modul
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── config.js           # ★ ISI URL & ANON KEY SUPABASE DI SINI
│   ├── supabase.js         # client + data layer + fallback
│   ├── fallback.js         # data contoh jika DB kosong/offline
│   ├── main.js, counter.js, gallery.js, timeline.js,
│   ├── letters.js, game.js, videos.js, music.js, surprise.js
├── supabase/
│   └── migrations/schema.sql   # seluruh tabel + RLS + storage policies
├── .env.example
├── .gitignore
└── .nojekyll
```

---

## 🚀 Setup Supabase (wajib untuk mode online)

### 1. Buat project Supabase
1. Buka https://supabase.com → **New project** → isi nama & password DB.
2. Tunggu provisioning selesai.

### 2. Jalankan SQL schema
1. Dashboard → **SQL Editor** → **New query**.
2. Copy seluruh isi `supabase/migrations/schema.sql` → **Run**.
3. Ini membuat 7 tabel, RLS policies, storage buckets (`photos`, `videos`,
   `music`, `thumbnails`), dan data `site_settings` awal.

### 3. Hubungkan frontend
1. Dashboard → **Project Settings → API**.
2. Copy **Project URL** dan **anon public key**.
3. Paste ke `js/config.js`:

```js
export const SUPABASE_URL = 'https://xxxx.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOi...';
```

> ⚠️ Hanya anon key. **Jangan pernah** masukkan `service_role` key.
> Anon key aman karena RLS membatasi pengunjung hanya membaca konten published.

### 4. Buat akun admin
1. Dashboard → **Authentication → Users → Add user → Create new user**.
2. Isi email & password → **Create**.
3. Buka **Table Editor → profiles** → edit baris user tersebut →
   ubah `role` menjadi `admin` → Save.
4. Login di `/admin/login.html` dengan email & password tersebut.

---

## 💻 Menjalankan Lokal

Cukup serve folder dengan static server (ES Modules butuh http://):

```bash
# Python
python -m http.server 8000

# Node
npx serve .

# PHP
php -S localhost:8000
```

Buka `http://localhost:8000` dan `http://localhost:8000/admin/login.html`.

Tanpa konfigurasi Supabase, website tetap berjalan dengan **data contoh**
(fallback) — berguna untuk preview desain.

---

## 🌐 Deploy ke GitHub Pages

1. Buat repo GitHub baru bernama `forever-and-always`.
2. Push kode:

```bash
git init
git add .
git commit -m "Forever & Always"
git branch -M main
git remote add origin https://github.com/USERNAME/forever-and-always.git
git push -u origin main
```

3. Repo → **Settings → Pages → Source: Deploy from a branch → main / (root)** → Save.
4. Website live di `https://USERNAME.github.io/forever-and-always/`
   Admin di `.../forever-and-always/admin/login.html`

> Semua path sudah relatif, jadi aman untuk project pages sub-path.

---

## 📝 Cara Mengelola Konten

Login admin → pilih menu:

- **Kelola Foto**: tambah foto (wajib file gambar), judul, deskripsi, tanggal,
  urutan, status Published/Hidden. Edit untuk mengganti file.
- **Kelola Video**: tambah video + thumbnail opsional.
- **Timeline**: momen perjalanan dengan foto opsional.
- **Surat Cinta**: judul, tanggal, isi surat (teks panjang).
- **Musik**: judul, artis, file audio. Hanya lagu Aktif yang tampil.
- **Pengaturan**: nama pasangan, tanggal mulai hubungan (untuk counter),
  pesan hero/kejutan/footer, dan pertanyaan game (JSON).

**Format JSON untuk pertanyaan game:**

```json
[{"q":"Makanan favoritku?","options":["Pizza","Sushi","Burger","Pasta"],"answer":0}]
```

`answer` = index opsi yang benar (mulai dari 0). Kosongkan untuk default.

---

## 🔒 Keamanan

- Row Level Security aktif di semua tabel:
  - Pengunjung (anon): hanya `SELECT` konten `is_published/is_active = true`
    dan `site_settings`.
  - Admin: CRUD penuh — dicek lewat fungsi `is_admin()` yang membaca
    `profiles.role`.
- Storage buckets **private**: pengunjung mendapat *signed URL* (expired 7 hari)
  yang hanya dibuat untuk file milik konten published.
- Hanya admin (role di tabel `profiles`) yang bisa upload/hapus file.
- Tidak ada password atau secret key di source code.
- File lama tidak dihapus sebelum file pengganti berhasil diupload, dan file
  yang masih direferensikan konten lain tidak ikut terhapus.

---

## 🧪 Testing

- Buka website → cek semua section, lightbox (←/→/Esc), counter berjalan,
  game bisa dimainkan, video/music butuh klik play (kebijakan browser).
- Login admin → CRUD tiap modul → verifikasi konten published tampil di
  website utama dan hidden tidak tampil.
- Uji mobile (375px) dan desktop.

---

## 🛠 Troubleshooting

| Masalah | Solusi |
|---|---|
| Website tampil data contoh | `js/config.js` masih kosong — isi URL & anon key |
| Login "tidak memiliki akses admin" | Role di tabel `profiles` belum `admin` |
| Gambar/video kosong | Cek bucket ada & file ter-upload; signed URL butuh koneksi |
| Error RLS | Jalankan ulang `schema.sql` lengkap |
| GitHub Pages 404 | Pastikan `.nojekyll` ada & Pages source = root |
