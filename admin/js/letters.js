import { initCrud } from './crud.js';

export function initLetters() {
  return initCrud({
    table: 'love_letters',
    prefix: 'letter',
    titleField: 'title',
    dateField: 'letter_date',
    publishedKey: 'is_published',
    orderCol: 'display_order',
    addTitle: 'Tambah Surat',
    fields: {
      date: '#letterDate', order: '#letterOrder', published: '#letterPublished',
    },
    buildRow: () => ({
      title: document.querySelector('#letterTitle').value.trim(),
      content: document.querySelector('#letterContent').value,
      letter_date: document.querySelector('#letterDate').value || null,
      display_order: +document.querySelector('#letterOrder').value || 0,
      is_published: document.querySelector('#letterPublished').checked,
    }),
    mapRowToForm: row => {
      document.querySelector('#letterTitle').value = row.title || '';
      document.querySelector('#letterContent').value = row.content || '';
      document.querySelector('#letterDate').value = row.letter_date || '';
      document.querySelector('#letterOrder').value = row.display_order ?? 0;
      document.querySelector('#letterPublished').checked = !!row.is_published;
    },
  });
}
