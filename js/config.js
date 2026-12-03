// ============================================================
// KONFIGURASI SUPABASE
// ------------------------------------------------------------
// Salin nilai dari Supabase Dashboard -> Project Settings -> API.
// Yang dipakai di sini HANYA "anon public" key — aman untuk
// frontend karena Row Level Security (RLS) sudah melindungi data.
// JANGAN PERNAH memasukkan "service_role" key di file ini.
// ============================================================

export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';

export const BUCKETS = {
  photos: 'photos',
  videos: 'videos',
  music: 'music',
  thumbnails: 'thumbnails',
};

export const isSupabaseConfigured = () =>
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
