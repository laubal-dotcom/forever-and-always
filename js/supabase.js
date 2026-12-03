import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured, BUCKETS } from './config.js';
import { FALLBACK } from './fallback.js';

const { createClient } = window.supabase || {};

export const sb = isSupabaseConfigured() && createClient
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const remoteEnabled = () => sb !== null;

// ---------- Signed URL helper (bucket private -> URL bertanda tangan) ----------
const urlCache = new Map();

export async function fileUrl(bucket, path, ttl = 604800) {
  if (!path) return null;
  if (path.startsWith('data:') || path.startsWith('http')) return path;
  if (!sb) return null;
  const key = `${bucket}/${path}`;
  if (urlCache.has(key)) return urlCache.get(key);
  try {
    const { data, error } = await sb.storage.from(bucket).createSignedUrl(path, ttl);
    if (error) throw error;
    urlCache.set(key, data.signedUrl);
    return data.signedUrl;
  } catch (e) {
    console.warn('[storage] gagal membuat signed URL', key, e.message);
    return null;
  }
}

// Bucket untuk tiap jenis file
export const bucketFor = {
  photo: BUCKETS.photos,
  video: BUCKETS.videos,
  videoThumb: BUCKETS.thumbnails,
  music: BUCKETS.music,
  timelineImage: BUCKETS.photos,
};

// ---------- Data fetchers ----------
// Mengembalikan array/object; [] atau {} saat error / fallback.

export async function getSettings() {
  if (!sb) return { ...FALLBACK.settings };
  try {
    const { data, error } = await sb.from('site_settings').select('setting_key, setting_value');
    if (error) throw error;
    const map = { ...FALLBACK.settings };
    (data || []).forEach(r => { map[r.setting_key] = r.setting_value; });
    return map;
  } catch (e) {
    console.warn('[db] settings fallback:', e.message);
    return { ...FALLBACK.settings };
  }
}

async function fetchPublished(table, orderCol, fallbackKey) {
  if (!sb) return FALLBACK[fallbackKey] || [];
  try {
    const { data, error } = await sb.from(table)
      .select('*')
      .order(orderCol, { ascending: true })
      .order('display_order', { ascending: true });
    if (error) throw error;
    return data || [];
  } catch (e) {
    console.warn(`[db] ${table} fallback:`, e.message);
    return FALLBACK[fallbackKey] || [];
  }
}

export const getPhotos = () => fetchPublished('memories_photos', 'event_date', 'photos');
export const getVideos = () => fetchPublished('memories_videos', 'event_date', 'videos');
export const getTimeline = () => fetchPublished('journey_timeline', 'event_date', 'timeline');
export const getLetters = () => fetchPublished('love_letters', 'letter_date', 'letters');
export const getMusic = () => fetchPublished('music_tracks', 'display_order', 'music');
