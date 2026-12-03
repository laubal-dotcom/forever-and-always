import { initCrud } from './crud.js';

export function initPhotos() {
  return initCrud({
    table: 'memories_photos',
    prefix: 'photo',
    titleField: 'title',
    dateField: 'event_date',
    publishedKey: 'is_published',
    orderCol: 'display_order',
    addTitle: 'Tambah Foto',
    fields: {
      desc: '#photoDesc', date: '#photoDate', order: '#photoOrder', published: '#photoPublished',
    },
    files: [{
      key: 'file_path', bucket: 'photos', input: '#photoFile',
      preview: '#photoPreview', bar: '#photoBar', requiredOnCreate: true,
      previewPath: r => r.file_path,
    }],
    thumb: { bucket: 'photos', path: r => r.file_path },
  });
}
