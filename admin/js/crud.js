// Mesin CRUD generik untuk modul admin.
// cfg: {
//   table, prefix ('photo'), titleField ('title'),
//   fields: { date: '#photoDate', order: '#photoOrder', published: '#photoPublished' },
//   publishedKey: 'is_published' | 'is_active',
//   files: [{ key:'file_path', bucket:'photos', input:'#photoFile', preview?, bar?, requiredOnCreate:true }],
//   extraFields: (form)->obj  // field tambahan non-standar
//   buildRow: (formData, uploaded) -> row  // opsional override
// }
import {
  $, esc, fmtDate, toast, confirmDelete,
  selectAll, insertRow, updateRow, deleteRow,
  uploadFile, deleteFile, validateFile, isFileUsed, signedUrl,
} from './api.js';

const PAGE_SIZE = 10;

// ---------- HEIC/HEIF -> JPEG (iPhone) ----------
let heic2anyPromise = null;
function loadHeic2Any() {
  if (window.heic2any) return Promise.resolve();
  if (!heic2anyPromise) {
    heic2anyPromise = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
      s.onload = res; s.onerror = () => rej(new Error('Gagal memuat konverter HEIC'));
      document.head.appendChild(s);
    });
  }
  return heic2anyPromise;
}

async function maybeConvertHeic(file) {
  const isHeic = /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
  if (!isHeic) return file;
  try {
    toast('Mengonversi HEIC ke JPG...', 'info');
    await loadHeic2Any();
    const blob = await window.heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
    const out = Array.isArray(blob) ? blob[0] : blob;
    return new File([out], file.name.replace(/\.(heic|heif)$/i, '.jpg'), { type: 'image/jpeg' });
  } catch (e) {
    throw new Error('File HEIC gagal dikonversi: ' + e.message);
  }
}

export function initCrud(cfg) {
  const state = { rows: [], filtered: [], page: 1 };
  const form = $(`#${cfg.prefix}Form`);
  const listEl = $(`#${cfg.listId || cfg.prefix + 'List'}`);
  const pagerEl = $(`#${cfg.pagerId || cfg.prefix + 'Pager'}`);
  const searchEl = $(`#${cfg.prefix}Search`);
  const formTitle = $(`#${cfg.prefix}FormTitle`);
  const submitBtn = $(`#${cfg.prefix}Submit`);

  // ---------- load & render ----------
  async function load() {
    try {
      state.rows = await selectAll(cfg.table, cfg.orderCol || 'display_order');
    } catch (e) {
      toast('Gagal memuat data: ' + e.message, 'error');
      return;
    }
    applyFilter();
  }

  function applyFilter() {
    const q = (searchEl?.value || '').toLowerCase();
    state.filtered = state.rows.filter(r =>
      !q || (r[cfg.titleField] || '').toLowerCase().includes(q));
    state.page = 1;
    render();
  }

  function statusPill(r) {
    const on = cfg.publishedKey === 'is_active' ? r.is_active : r.is_published;
    return `<span class="pill ${on ? 'pub' : 'hid'}">${on ? 'Aktif' : 'Hidden'}</span>`;
  }

  async function thumbHtml(r) {
    // cfg.thumb: {bucket, path} -> <img class="thumb">
    if (!cfg.thumb) return '';
    const path = cfg.thumb.path(r);
    if (!path) return '<span class="thumb" style="display:inline-block"></span>';
    const url = await signedUrl(cfg.thumb.bucket, path);
    return url ? `<img class="thumb" src="${url}" loading="lazy">` : '';
  }

  async function render() {
    const pages = Math.max(1, Math.ceil(state.filtered.length / PAGE_SIZE));
    state.page = Math.min(state.page, pages);
    const slice = state.filtered.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);

    let html = '';
    for (const r of slice) {
      const thumb = await thumbHtml(r);
      const date = r[cfg.dateField || 'event_date'] ? fmtDate(r[cfg.dateField || 'event_date']) : '—';
      html += `<tr>
        ${thumb ? `<td>${thumb}</td>` : ''}
        <td><b>${esc(r[cfg.titleField])}</b>${cfg.subtitle ? `<br><small style="color:#a07e90">${esc(cfg.subtitle(r) || '')}</small>` : ''}</td>
        ${cfg.showDate !== false ? `<td>${date}</td>` : ''}
        <td>${statusPill(r)}</td>
        <td><div class="row-actions">
          <button class="btn btn-secondary btn-sm" data-edit="${r.id}">Edit</button>
          <button class="btn btn-danger btn-sm" data-del="${r.id}">Hapus</button>
        </div></td>
      </tr>`;
    }
    listEl.innerHTML = html || '<tr><td colspan="5" class="empty-note">Belum ada data.</td></tr>';

    // Pager
    let ph = '';
    if (pages > 1) {
      ph = `<button data-pg="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>‹</button>`;
      for (let i = 1; i <= pages; i++) {
        if (pages > 7 && Math.abs(i - state.page) > 2 && i !== 1 && i !== pages) {
          if (!ph.endsWith('…')) ph += '<span>…</span>';
          continue;
        }
        ph += `<button data-pg="${i}" class="${i === state.page ? 'active' : ''}">${i}</button>`;
      }
      ph += `<button data-pg="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>›</button>`;
    }
    pagerEl.innerHTML = ph;
    pagerEl.querySelectorAll('button').forEach(b =>
      b.addEventListener('click', () => { state.page = +b.dataset.pg; render(); }));

    // Row actions
    listEl.querySelectorAll('[data-edit]').forEach(b =>
      b.addEventListener('click', () => startEdit(b.dataset.edit)));
    listEl.querySelectorAll('[data-del]').forEach(b =>
      b.addEventListener('click', () => removeRow(b.dataset.del)));
  }

  // ---------- form ----------
  function resetForm() {
    form.reset();
    $(`#${cfg.prefix}Id`).value = '';
    formTitle.textContent = cfg.addTitle || `Tambah ${cfg.titleField}`;
    submitBtn.textContent = 'Simpan';
    cfg.files?.forEach(f => {
      if (f.preview) $(f.preview).classList.remove('show');
      if (f.input) $(f.input).value = '';
      if (f.bar) $(f.bar).classList.remove('show');
    });
  }

  async function startEdit(id) {
    const row = state.rows.find(r => r.id === id);
    if (!row) return;
    $(`#${cfg.prefix}Id`).value = row.id;
    formTitle.textContent = `Edit ${row[cfg.titleField]}`;
    submitBtn.textContent = 'Perbarui';

    if (cfg.mapRowToForm) cfg.mapRowToForm(row);
    else {
      $(`#${cfg.prefix}Title`).value = row[cfg.titleField] || '';
      if (cfg.fields?.desc) $(cfg.fields.desc).value = row.description || '';
      if (cfg.fields?.date) $(cfg.fields.date).value = row[cfg.dateField || 'event_date'] || '';
      if (cfg.fields?.order) $(cfg.fields.order).value = row.display_order ?? 0;
      if (cfg.fields?.published) $(cfg.fields.published).checked =
        cfg.publishedKey === 'is_active' ? !!row.is_active : !!row.is_published;
    }
    // preview file lama
    cfg.files?.forEach(f => {
      if (f.preview && f.previewPath) {
        const p = f.previewPath(row);
        if (p) signedUrl(f.bucket, p).then(u => {
          if (u) { const img = $(f.preview); img.src = u; img.classList.add('show'); }
        });
      }
    });
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function onSubmit(e) {
    e.preventDefault();
    submitBtn.disabled = true;
    const id = $(`#${cfg.prefix}Id`).value;
    const oldFiles = {};

    try {
      // File wajib saat create
      for (const f of cfg.files || []) {
        if (f.requiredOnCreate && !id && !$(f.input)?.files?.[0]) {
          throw new Error('File wajib diisi.');
        }
      }

      // Upload file baru (jangan hapus file lama sebelum upload sukses)
      const uploaded = {};
      for (const f of cfg.files || []) {
        const input = $(f.input);
        let file = input?.files?.[0];
        if (file) file = await maybeConvertHeic(file);
        if (file) {
          const errV = validateFile(file, f.bucket);
          if (errV) throw new Error(errV);
          if (f.bar) {
            $(f.bar).classList.add('show');
            $(f.bar).querySelector('i').style.width = '30%';
          }
          const path = await uploadFile(f.bucket, file);
          uploaded[f.key] = path;
          if (f.bar) {
            $(f.bar).querySelector('i').style.width = '100%';
            setTimeout(() => $(f.bar).classList.remove('show'), 400);
          }
        } else if (id) {
          // simpan path lama untuk cleanup nanti
          const row = state.rows.find(r => r.id === id);
          if (row) oldFiles[f.key] = row[f.key];
        }
      }

      const row = cfg.buildRow
        ? cfg.buildRow(uploaded)
        : buildDefaultRow(uploaded);

      if (id) {
        await updateRow(cfg.table, id, row);
        // hapus file lama yang sudah diganti & tidak dipakai konten lain
        for (const f of cfg.files || []) {
          if (uploaded[f.key] && oldFiles[f.key] && oldFiles[f.key] !== uploaded[f.key]) {
            const used = await isFileUsed(oldFiles[f.key]);
            if (!used) await deleteFile(f.bucket, oldFiles[f.key]);
          }
        }
        toast('Data berhasil diperbarui.');
      } else {
        await insertRow(cfg.table, row);
        toast('Data berhasil ditambahkan.');
      }
      resetForm();
      await load();
      // refresh dashboard stats jika ada
      window.dispatchEvent(new Event('contentChanged'));
    } catch (err) {
      toast(err.message || 'Terjadi kesalahan.', 'error');
    } finally {
      submitBtn.disabled = false;
    }
  }

  function buildDefaultRow(uploaded) {
    const row = {
      [cfg.titleField]: $(`#${cfg.prefix}Title`).value.trim(),
    };
    if (cfg.fields?.desc) row.description = $(cfg.fields.desc).value;
    if (cfg.fields?.date) row[cfg.dateField || 'event_date'] = $(cfg.fields.date).value || null;
    if (cfg.fields?.order) row.display_order = +$(cfg.fields.order).value || 0;
    if (cfg.fields?.published) row[cfg.publishedKey] = $(cfg.fields.published).checked;
    for (const f of cfg.files || []) {
      if (uploaded[f.key]) row[f.key] = uploaded[f.key];
    }
    return row;
  }

  async function removeRow(id) {
    const row = state.rows.find(r => r.id === id);
    if (!row) return;
    if (!confirmDelete(row[cfg.titleField])) return;
    try {
      await deleteRow(cfg.table, id);
      // hapus file terkait jika tidak dipakai konten lain
      for (const f of cfg.files || []) {
        const p = row[f.key];
        if (p && !(await isFileUsed(p))) await deleteFile(f.bucket, p);
      }
      toast('Data berhasil dihapus.');
      await load();
      window.dispatchEvent(new Event('contentChanged'));
    } catch (e) {
      toast('Gagal menghapus: ' + e.message, 'error');
    }
  }

  // ---------- wire up ----------
  form.addEventListener('submit', onSubmit);
  $(`#${cfg.prefix}Reset`).addEventListener('click', resetForm);
  searchEl?.addEventListener('input', () => { clearTimeout(searchEl._t); searchEl._t = setTimeout(applyFilter, 250); });

  // preview file input
  cfg.files?.forEach(f => {
    if (f.preview) {
      $(f.input)?.addEventListener('change', async e => {
        let file = e.target.files?.[0];
        if (file) {
          try { file = await maybeConvertHeic(file); } catch { /* biarkan preview kosong */ }
        }
        if (file && file.type.startsWith('image/')) {
          const img = $(f.preview);
          img.src = URL.createObjectURL(file);
          img.classList.add('show');
        }
      });
    }
  });

  load();
  return { load, resetForm };
}
