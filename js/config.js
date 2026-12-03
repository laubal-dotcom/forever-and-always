// ============================================================
// KONFIGURASI SUPABASE
// ------------------------------------------------------------
// Project: forever-always (org "Forever & Always")
// Region: Asia Timur Laut (Tokyo) — ap-northeast-1
// Yang dipakai di sini HANYA publishable key — aman untuk
// frontend karena Row Level Security (RLS) sudah melindungi data.
// JANGAN PERNAH memasukkan service_role/secret key di file ini.
// ============================================================

export const SUPABASE_URL = 'https://rtdymfjgzirxmzeksarv.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_FvCnxTsj2RLT7SnzGNLsCQ_ahAbXXJX';

export const BUCKETS = {
  photos: 'photos',
  videos: 'videos',
  music: 'music',
  thumbnails: 'thumbnails',
};

export const isSupabaseConfigured = () =>
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
