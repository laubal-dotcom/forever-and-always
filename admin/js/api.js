import { sb, remoteEnabled } from './auth.js';

export const $ = s => document.querySelector(s);
export const $$ = s => [...document.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID') : '—';

// ---------- Toast notifikasi ----------
export function toast(msg, type = 'success') {
  let wrap = $('#toastWrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'toastWrap';
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ---------- Confirm dialog ----------
export function confirmDelete(name) {
  return confirm(`Hapus "${name}"?\nTindakan ini tidak dapat dibatalkan.`);
}

// ---------- Storage ----------
const EXT_MIME = {
  photos: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  videos: ['video/mp4', 'video/webm', 'video/quicktime'],
  music: ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/mp4', 'audio/aac', 'audio/webm'],
  thumbnails: ['image/jpeg', 'image/png', 'image/webp'],
};
export const MAX_SIZE = { photos: 15 * 1024 * 1024, thumbnails: 5 * 1024 * 1024, videos: 500 * 1024 * 1024, music: 50 * 1024 * 1024 };

export function validateFile(file, bucket) {
  if (!file) return 'Pilih file terlebih dahulu.';
  if (!EXT_MIME[bucket].includes(file.type)) return `Tipe file tidak didukung (${file.type}).`;
  if (file.size > MAX_SIZE[bucket]) return `File terlalu besar (maks ${Math.round(MAX_SIZE[bucket] / 1048576)} MB).`;
  return null;
}

// Upload dengan progress; kembalikan path (bukan URL)
export async function uploadFile(bucket, file, onProgress) {
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });
  if (error) throw error;
  return path;
}

export async function deleteFile(bucket, path) {
  if (!path) return;
  try {
    await sb.storage.from(bucket).remove([path]);
  } catch (e) {
    console.warn('gagal hapus file storage:', e.message);
  }
}

export async function signedUrl(bucket, path) {
  if (!path) return null;
  const { data } = await sb.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl || null;
}

// Cek apakah file_path masih dipakai konten lain sebelum dihapus
export async function isFileUsed(path, tables = ['memories_photos', 'memories_videos', 'journey_timeline', 'music_tracks']) {
  for (const t of tables) {
    for (const col of ['file_path', 'thumbnail_path', 'image_path']) {
      const { data, error } = await sb.from(t).select('id').eq(col, path).limit(1);
      if (!error && data?.length) return true;
    }
  }
  return false;
}

// ---------- Helper tabel ----------
export async function selectAll(table, orderCol = 'display_order') {
  const { data, error } = await sb.from(table)
    .select('*').order(orderCol, { ascending: true }).order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertRow(table, row) {
  const { data, error } = await sb.from(table).insert(row).select().single();
  if (error) throw error;
  return data;
}

export async function updateRow(table, id, patch) {
  const { data, error } = await sb.from(table).update(patch).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteRow(table, id) {
  const { error } = await sb.from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function upsertSetting(key, value) {
  const { error } = await sb.from('site_settings')
    .upsert({ setting_key: key, setting_value: value }, { onConflict: 'setting_key' });
  if (error) throw error;
}
