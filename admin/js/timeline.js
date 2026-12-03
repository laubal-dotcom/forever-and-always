import { initCrud } from './crud.js';

export function initTimeline() {
  return initCrud({
    table: 'journey_timeline',
    prefix: 'tl',
    titleField: 'title',
    dateField: 'event_date',
    publishedKey: 'is_published',
    orderCol: 'display_order',
    addTitle: 'Tambah Timeline',
    fields: {
      desc: '#tlDesc', date: '#tlDate', order: '#tlOrder', published: '#tlPublished',
    },
    files: [{
      key: 'image_path', bucket: 'photos', input: '#tlFile',
      preview: '#tlPreview', bar: '#tlBar',
      previewPath: r => r.image_path,
    }],
    thumb: { bucket: 'photos', path: r => r.image_path },
    mapRowToForm: row => {
      document.querySelector('#tlTitle').value = row.title || '';
      document.querySelector('#tlDesc').value = row.description || '';
      document.querySelector('#tlDate').value = row.event_date || '';
      document.querySelector('#tlOrder').value = row.display_order ?? 0;
      document.querySelector('#tlPublished').checked = !!row.is_published;
    },
    buildRow: uploaded => ({
      title: document.querySelector('#tlTitle').value.trim(),
      description: document.querySelector('#tlDesc').value,
      event_date: document.querySelector('#tlDate').value || null,
      display_order: +document.querySelector('#tlOrder').value || 0,
      is_published: document.querySelector('#tlPublished').checked,
      ...(uploaded.image_path ? { image_path: uploaded.image_path } : {}),
    }),
  });
}
