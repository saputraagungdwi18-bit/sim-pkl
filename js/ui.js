'use strict';
/* ===== Utilitas UI bersama ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, c = '') => `<span class="material-symbols-outlined ${c}">${n}</span>`;
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const fTgl = s => { if (!s) return '-'; const [y, m, d] = String(s).slice(0, 10).split('-'); return `${+d} ${BLN[+m - 1]} ${y}`; };
const fHari = s => `${HARI[new Date(String(s).slice(0, 10) + 'T00:00').getDay()]}, ${fTgl(s)}`;
const fWkt = i => i ? fTgl(i) + ' ' + String(i).slice(11, 16) : '';
const fMB = b => (Number(b) / 1048576).toFixed(1) + ' MB';
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const inisial = n => String(n || '?').replace(/^(Dr\.|Ir\.|Prof\.|Bpk\.|Ibu)\s*/i, '').split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();

const TONE = { green: 'bg-[#dcfce7] text-[#166534]', amber: 'bg-[#fef9c3] text-[#854d0e]', red: 'bg-[#fee2e2] text-[#991b1b]', slate: 'bg-[#f1f5f9] text-[#475569]', blue: 'bg-[#dbeafe] text-[#1d4ed8]' };
const STAT = { 'Divalidasi': 'green', 'Disetujui': 'green', 'Menunggu': 'amber', 'Menunggu Review': 'amber', 'Perlu Revisi': 'red', 'Ditolak': 'red', 'Belum Diserahkan': 'slate', 'Aktif': 'green', 'Nonaktif': 'slate' };
const badge = (t, tone) => `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-caption-sm text-caption-sm whitespace-nowrap ${TONE[tone || STAT[t] || 'slate']}">${esc(t)}</span>`;

const BTN = 'inline-flex items-center justify-center gap-2 rounded-lg min-h-[40px] px-4 font-label-md text-label-md transition active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed ';
const KIND = {
  primary: 'bg-primary-container text-on-primary hover:bg-primary shadow-sm',
  secondary: 'border border-primary-container text-primary-container hover:bg-surface-container',
  danger: 'bg-error text-on-error hover:opacity-90', danger2: 'border border-error text-error hover:bg-error-container',
  ghost: 'text-primary-container hover:bg-surface-container', accent: 'bg-secondary-container text-on-secondary-container hover:brightness-95',
  soft: 'bg-surface-variant text-primary hover:bg-surface-dim'
};
const btn = (label, { a = '', icon = '', kind = 'primary', cls = '', attrs = '', type = 'button' } = {}) =>
  `<button type="${type}" ${a ? `data-a="${a}"` : ''} ${attrs} class="${BTN}${KIND[kind]} ${cls}">${icon ? ic(icon, 'text-lg') : ''}<span>${label}</span></button>`;
const card = (inner, cls = '') => `<section class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md ${cls}">${inner}</section>`;
const field = (label, input, { req = false, hint = '' } = {}) =>
  `<label class="flex flex-col gap-1.5"><span class="font-label-md text-label-md text-on-surface flex justify-between"><span>${label}${req ? ' <span class="text-error">*</span>' : ''}</span>${hint ? `<span class="font-caption-sm text-caption-sm text-on-surface-variant normal-case">${hint}</span>` : ''}</span>${input}</label>`;
const INP = 'w-full min-h-[42px] px-3 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition disabled:opacity-60';
const inp = (name, { type = 'text', val = '', ph = '', req = false, extra = '' } = {}) => `<input class="${INP}" name="${name}" type="${type}" value="${esc(val)}" placeholder="${esc(ph)}" ${req ? 'required' : ''} ${extra}>`;
const sel = (name, opts, val = '', extra = '') => `<select class="${INP} pr-8" name="${name}" ${extra}>${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;

const skelPage = () => `<div class="flex flex-col gap-4 up"><div class="skel h-10 w-2/3 rounded-lg"></div><div class="grid grid-cols-2 lg:grid-cols-4 gap-4">${'<div class="skel h-28 rounded-xl"></div>'.repeat(4)}</div><div class="skel h-64 rounded-xl"></div><div class="skel h-40 rounded-xl"></div></div>`;
const errBox = m => `<div class="bg-error-container text-on-error-container rounded-xl p-space-md flex items-start gap-3">${ic('cloud_off', 'text-2xl')}<div><div class="font-title-md text-title-md">Gagal memuat data</div><div class="font-body-md text-body-md">${esc(m)}</div><div class="mt-3">${btn('Coba lagi', { a: 'app.refresh', kind: 'danger2', icon: 'refresh' })}</div></div></div>`;
const empty = (icon, msg, cta = '') => `<div class="py-10 flex flex-col items-center gap-2 text-center text-on-surface-variant">${ic(icon, 'text-5xl text-outline-variant')}<p class="font-body-md text-body-md max-w-xs">${msg}</p>${cta}</div>`;
const pageHead = ({ eyebrow = '', title, sub = '', right = '' }) =>
  `<div class="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-space-lg up"><div class="min-w-0">${eyebrow ? `<div class="font-caption-sm text-caption-sm uppercase tracking-wider text-secondary mb-1">${eyebrow}</div>` : ''}<h1 class="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-primary">${title}</h1>${sub ? `<p class="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">${sub}</p>` : ''}</div>${right ? `<div class="flex flex-wrap items-center gap-2">${right}</div>` : ''}</div>`;
const statCard = (label, val, icon, sub = '', tone = 'text-primary') =>
  `<div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-2 up"><div class="flex items-start justify-between gap-2"><span class="font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant">${label}</span><span class="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary-container shrink-0">${ic(icon, 'text-xl')}</span></div><div class="font-headline-lg-mobile text-headline-lg-mobile ${tone} leading-none">${val}</div><div class="font-caption text-caption text-on-surface-variant">${sub}</div></div>`;
const avatar = (n, cls = 'w-10 h-10') => `<span class="${cls} rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-md text-label-md flex items-center justify-center shrink-0">${esc(inisial(n))}</span>`;

/* ===== Handler terdelegasi (satu listener global — hemat memori) ===== */
const H = {}, Pages = {}, UIS = {};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.dataset.a === 'modal.backdrop' && e.target !== el) return;
  const fn = H[el.dataset.a]; if (fn) fn(el, e);
});
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); const fn = H[f.dataset.form]; if (fn) fn(f, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && H[el.dataset.in]) H[el.dataset.in](el, e); });
document.addEventListener('change', e => { const el = e.target.closest('[data-ch]'); if (el && H[el.dataset.ch]) H[el.dataset.ch](el, e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal-root').firstChild) UI.close(); });

const UI = {
  toast(msg, type = 'info') {
    const c = { success: ['check_circle', 'bg-[#166534]'], error: ['error', 'bg-error'], info: ['info', 'bg-primary-container'], warning: ['warning', 'bg-[#b45309]'] }[type];
    const el = document.createElement('div');
    el.className = `pointer-events-auto flex items-start gap-2 text-white rounded-lg shadow-lg px-4 py-3 font-body-md text-body-md up ${c[1]}`;
    el.innerHTML = `${ic(c[0], 'text-xl shrink-0')}<span class="min-w-0 break-words">${esc(msg)}</span>`;
    $('#toasts').appendChild(el); setTimeout(() => el.remove(), type === 'error' ? 6000 : 3500);
  },
  modal(html, { wide = false, side = false } = {}) {
    $('#modal-root').innerHTML = `<div data-a="modal.backdrop" class="fixed inset-0 z-[80] flex ${side ? 'justify-end' : 'items-end sm:items-center justify-center'} bg-black/40"><div class="bg-surface-container-lowest shadow-xl ${side ? 'h-full w-full max-w-[520px] overflow-y-auto slide' : 'rounded-t-2xl sm:rounded-xl w-full ' + (wide ? 'max-w-3xl' : 'max-w-lg') + ' max-h-[92vh] overflow-y-auto up'}">${html}</div></div>`;
  },
  close() { $('#modal-root').innerHTML = ''; },
  head: (title, icon = '') => `<div class="sticky top-0 bg-surface-container-lowest z-10 flex items-center justify-between gap-3 px-space-md py-3 border-b border-outline-variant/40"><h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2 min-w-0">${icon ? ic(icon, 'text-2xl') : ''}<span class="truncate">${title}</span></h2><button data-a="modal.close" class="w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Tutup">${ic('close')}</button></div>`,
  confirm(msg, { ok = 'Ya, lanjutkan', danger = false, title = 'Konfirmasi' } = {}) {
    return new Promise(res => {
      UI.modal(`${UI.head(title)}<div class="p-space-md font-body-lg text-body-lg">${msg}</div><div class="px-space-md pb-space-md flex justify-end gap-2">${btn('Batal', { a: 'modal.no', kind: 'secondary' })}${btn(ok, { a: 'modal.yes', kind: danger ? 'danger' : 'primary' })}</div>`);
      H['modal.yes'] = () => { UI.close(); res(true); }; H['modal.no'] = () => { UI.close(); res(false); };
    });
  },
  /** Tandai tombol sibuk selama aksi berjalan; kembalikan hasil / tampilkan galat. */
  async busy(el, fn, label) {
    const old = el ? el.innerHTML : ''; if (el) { el.disabled = true; el.innerHTML = `${ic('progress_activity', 'text-lg spin')}<span>${label || 'Memproses…'}</span>`; }
    try { return await fn(); } catch (e) { UI.toast(e.message || 'Terjadi kesalahan', 'error'); return undefined; } finally { if (el && el.isConnected) { el.disabled = false; el.innerHTML = old; } }
  }
};
H['modal.close'] = () => UI.close();

/* ===== Pemuat halaman: tampil cache seketika, validasi di latar (SWR) ===== */
function multi(el, calls, draw, opts) {
  const tok = el._tok = Symbol(), res = new Array(calls.length), got = new Array(calls.length).fill(false);
  let first = true;
  calls.forEach(([a, d], i) => API.swr(a, d, (x, fromCache, err) => {
    if (el._tok !== tok) return;
    if (err) { if (!got.some(Boolean)) el.innerHTML = errBox(err.message); return; }
    res[i] = x; got[i] = true;
    if (got.every(Boolean)) { const y = window.scrollY; draw(...res); if (!first) window.scrollTo(0, y); first = false; }
  }, opts));
  if (!got.every(Boolean)) el.innerHTML = skelPage();
}

/* ===== Berkas ===== */
const readB64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',').pop()); r.onerror = () => no(new Error('Gagal membaca berkas.')); r.readAsDataURL(f); });
async function kompres(file, max = 1280, q = .78) {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error('Foto tidak dapat dibaca. Gunakan format JPG atau PNG.'); }), s = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', q).split(',')[1];
}
function unduh(nama, mime, b64) {
  const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([u8], { type: mime }));
}
function simpanCSV(nama, rows) {
  const csv = rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function parseCSV(t) {
  const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',' || c === ';') { r.push(f); f = ''; }
    else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; } else if (c !== '\r') f += c;
  }
  if (f !== '' || r.length) { r.push(f); rows.push(r); }
  return rows.filter(x => x.some(v => String(v).trim() !== ''));
}
function simpanPDF(d) {
  const a = document.createElement('a'); a.href = unduh(d.nama, d.mime, d.b64); a.download = d.nama; document.body.appendChild(a); a.click(); a.remove();
}
/** Pratinjau/unduh berkas Drive lewat RBAC backend (cache blob di memori, bukan localStorage). */
const BLOBS = new Map();
async function bukaBerkas(id, { unduhSaja = false } = {}) {
  const w = !unduhSaja ? window.open('', '_blank') : null;
  try {
    let b = BLOBS.get(id);
    if (!b) { const d = await API.call('file.get', { id }); b = { url: unduh(d.nama, d.mime, d.b64), nama: d.nama, mime: d.mime }; BLOBS.set(id, b); }
    if (!unduhSaja && /pdf|image/.test(b.mime) && w) { w.location = b.url; return; }
    if (w) w.close();
    const a = document.createElement('a'); a.href = b.url; a.download = b.nama; a.click();
  } catch (e) { if (w) w.close(); UI.toast(e.message, 'error'); }
}

/* ---------- Komponen dashboard (Admin & Guru Pembimbing) ---------- */
const dashKpi = (label, val, icon, sub = '', tone = '') =>
  `<div class="bg-surface-container-lowest rounded-xl p-5 flex flex-col gap-3 up"><div class="flex items-center justify-between gap-2"><span class="w-11 h-11 rounded-xl bg-primary-fixed text-primary flex items-center justify-center shrink-0">${ic(icon, 'text-2xl')}</span><span class="font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant text-right">${label}</span></div><div class="font-headline-lg text-headline-lg text-primary leading-none">${val}</div><div class="font-caption text-caption ${tone || 'text-on-surface-variant'}">${sub}</div></div>`;
const tglChip = () =>
  `<span class="inline-flex items-center gap-2 bg-surface-container-lowest rounded-lg px-3 min-h-[40px] font-label-md text-label-md shadow-sm">${ic('calendar_today', 'text-lg text-primary')}${new Date().toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>`;


/* ---------- Kartu KPI bergradien warna merek (gaya Purple) ---------- */
const kpiG = (label, val, icon, sub = '') =>
  `<div class="kpi-g rounded-xl p-5 flex flex-col gap-3 up"><div class="flex items-center justify-between gap-2 relative z-10"><span class="font-label-md text-label-md text-white/90">${label}</span><span class="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center shrink-0">${ic(icon, 'text-xl')}</span></div><div class="font-headline-lg text-headline-lg text-white leading-none mt-2 relative z-10">${val}</div><div class="font-caption text-caption text-white/85 relative z-10">${sub}</div></div>`;
