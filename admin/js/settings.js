import { $, toast, upsertSetting, selectAll } from './api.js';

const KEYS = [
  ['setName1', 'couple_name_1'],
  ['setName2', 'couple_name_2'],
  ['setStartDate', 'relationship_start'],
  ['setTagline', 'hero_tagline'],
  ['setHeroMsg', 'hero_message'],
  ['setSurprise', 'surprise_message'],
  ['setFooter', 'footer_text'],
  ['setGameQ', 'game_questions'],
  ['setCoupleQ', 'couple_questions'],
];

export async function initSettings() {
  const form = $('#settingsForm');
  if (!form) return;

  // Muat nilai saat ini
  try {
    const rows = await selectAll('site_settings', 'setting_key');
    const map = Object.fromEntries(rows.map(r => [r.setting_key, r.setting_value]));
    for (const [elId, key] of KEYS) {
      const el = $('#' + elId);
      if (el && map[key] !== undefined) el.value = map[key];
    }
  } catch (e) {
    toast('Gagal memuat pengaturan: ' + e.message, 'error');
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      // validasi JSON game_questions jika diisi
      for (const id of ['setGameQ', 'setCoupleQ']) {
        const v = $('#' + id).value.trim();
        if (v) JSON.parse(v);
      }

      for (const [elId, key] of KEYS) {
        await upsertSetting(key, $('#' + elId).value);
      }
      toast('Pengaturan berhasil disimpan.');
      window.dispatchEvent(new Event('contentChanged'));
    } catch (err) {
      toast('Gagal menyimpan: ' + (err instanceof SyntaxError ? 'Format JSON game_questions tidak valid.' : err.message), 'error');
    } finally {
      btn.disabled = false;
    }
  });
}
