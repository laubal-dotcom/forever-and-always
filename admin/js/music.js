import { initCrud } from './crud.js';

export function initMusic() {
  return initCrud({
    table: 'music_tracks',
    prefix: 'music',
    titleField: 'title',
    publishedKey: 'is_active',
    orderCol: 'display_order',
    showDate: false,
    addTitle: 'Tambah Lagu',
    fields: {
      order: '#musicOrder', published: '#musicActive',
    },
    subtitle: r => r.artist || '',
    files: [{
      key: 'file_path', bucket: 'music', input: '#musicFile', bar: '#musicBar', requiredOnCreate: true,
    }],
    buildRow: uploaded => ({
      title: document.querySelector('#musicTitle').value.trim(),
      artist: document.querySelector('#musicArtist').value,
      display_order: +document.querySelector('#musicOrder').value || 0,
      is_active: document.querySelector('#musicActive').checked,
      ...(uploaded.file_path ? { file_path: uploaded.file_path } : {}),
    }),
    mapRowToForm: row => {
      document.querySelector('#musicTitle').value = row.title || '';
      document.querySelector('#musicArtist').value = row.artist || '';
      document.querySelector('#musicOrder').value = row.display_order ?? 0;
      document.querySelector('#musicActive').checked = !!row.is_active;
    },
  });
}
