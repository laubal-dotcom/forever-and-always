import { initCrud } from './crud.js';

export function initVideos() {
  return initCrud({
    table: 'memories_videos',
    prefix: 'video',
    titleField: 'title',
    dateField: 'event_date',
    publishedKey: 'is_published',
    orderCol: 'display_order',
    addTitle: 'Tambah Video',
    fields: {
      desc: '#videoDesc', date: '#videoDate', order: '#videoOrder', published: '#videoPublished',
    },
    files: [
      { key: 'file_path', bucket: 'videos', input: '#videoFile', bar: '#videoBar', requiredOnCreate: true },
      {
        key: 'thumbnail_path', bucket: 'thumbnails', input: '#videoThumbFile',
        preview: '#videoThumbPreview', bar: '#videoThumbBar',
        previewPath: r => r.thumbnail_path,
      },
    ],
    buildRow: uploaded => ({
      title: document.querySelector('#videoTitle').value.trim(),
      description: document.querySelector('#videoDesc').value,
      event_date: document.querySelector('#videoDate').value || null,
      display_order: +document.querySelector('#videoOrder').value || 0,
      is_published: document.querySelector('#videoPublished').checked,
      ...(uploaded.file_path ? { file_path: uploaded.file_path } : {}),
      ...(uploaded.thumbnail_path ? { thumbnail_path: uploaded.thumbnail_path } : {}),
    }),
  });
}
