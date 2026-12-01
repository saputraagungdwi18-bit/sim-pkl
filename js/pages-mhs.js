'use strict';
/* ===== Halaman Siswa + logbook (juga dipakai Pembimbing Industri/Admin) ===== */
const BAB_LIST = ['Bab I', 'Bab II', 'Bab III', 'Bab IV', 'Bab V', 'Lampiran'];
const SESI = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];
const babTone = s => s === 'Disetujui' ? 'bg-primary-container' : (s === 'Menunggu Review' || s === 'Perlu Revisi') ? 'bg-secondary-container' : 'bg-surface-variant';
const dot = s => s === 'Disetujui' ? 'bg-[#22c55e]' : s === 'Menunggu Review' ? 'bg-secondary-container' : s === 'Perlu Revisi' ? 'bg-error' : 'bg-outline-variant';
const imgCache = new Map();
async function imgUrl(id) { if (!imgCache.has(id)) { const d = await API.call('file.get', { id }); imgCache.set(id, unduh(d.nama, d.mime, d.b64)); } return imgCache.get(id); }

function jadwalForm() {
  return `<form data-form="jd.save" class="flex flex-col gap-3">
    ${field('Pilihan Tanggal', inp('tanggal', { type: 'date', val: today(), req: true, extra: `min="${today()}"` }), { req: true })}
    ${field('Pilihan Jam Sesi', sel('jam', SESI.map(j => [j, j + ' WIB'])))}
    ${field('Topik Bimbingan', inp('topik', { ph: 'Contoh: Pembahasan analisis data Bab IV', req: true }), { req: true })}
    ${field('Catatan Tambahan untuk Guru', `<textarea name="catatan" rows="3" class="${INP}" placeholder="Opsional"></textarea>`)}
    ${btn('Kirim Pengajuan Jadwal', { type: 'submit', icon: 'send', cls: 'w-full min-h-[46px]' })}</form>`;
}
H['jd.form'] = () => UI.modal(`${UI.head('Ajukan Jadwal Bimbingan', 'event_available')}<div class="p-space-md">${jadwalForm()}</div>`);
H['jd.save'] = async f => {
  const d = { tanggal: f.tanggal.value, jam: f.jam.value, topik: f.topik.value.trim(), catatan: f.catatan.value.trim() };
  await UI.busy($('button[type=submit]', f), async () => { await API.write('bimbingan.ajukan', d); UI.close(); UI.toast('Pengajuan jadwal terkirim ke guru pembimbing.', 'success'); App.refresh(); }, 'Mengirim…');
};
H['rev.toggle'] = async el => {
  const id = el.dataset.id, val = el.checked;
  API.mutate('dash.get', d => { d.revisi && d.revisi.forEach(r => { if (r.id === id) r.resolved = val; }); });
  API.mutate('revisi.list', l => { l.forEach(r => { if (r.id === id) r.resolved = val; }); });
  try { await API.write('revisi.resolve', { id, resolved: val }); } catch (e) { UI.toast(e.message, 'error'); el.checked = !val; API.invalidate(); App.refresh(); }
};

/* ---------- Dashboard Siswa ---------- */
Pages.dash_mahasiswa = {
  calls: () => [['dash.get', {}]],
  draw(el, p, d) {
    const L = d.logbook, babs = d.babs, acc = babs.filter(b => b.bab !== 'Lampiran' && b.status === 'Disetujui').length, pct = Math.round(acc / 5 * 100);
    const terkini = [...babs].reverse().find(b => b.versi > 0), ag = d.agenda[0], pv = d.peserta || {};
    const aktif = d.revisi.filter(r => !r.resolved).length;
    el.innerHTML = `${pageHead({ eyebrow: `Semester ${esc(S.cfg.tahun_akademik || '')} • Periode Praktik`, title: 'Dashboard Siswa', sub: `<span class="inline-flex items-center gap-1">${ic('apartment', 'text-base')}Instansi: <b>${esc((d.instansi || {}).nama || 'Belum ditetapkan')}</b></span> <span class="mx-1 text-outline-variant">•</span> <span class="inline-flex items-center gap-1">${ic('person', 'text-base')}Pembimbing: <b>${esc(d.dosen ? d.dosen.nama : 'Belum ditetapkan')}</b></span>`, right: btn('Isi Logbook Hari Ini', { a: 'lb.form', icon: 'add_circle', cls: L.hariIni ? 'hidden' : '' }) })}
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-mobile lg:gap-gutter">
      ${statCard('Logbook PKL', L.total, 'menu_book', `${L.menunggu} menunggu validasi`)}
      ${statCard('Verifikasi Industri', `${L.valid}<span class="text-body-md font-body-md text-on-surface-variant"> / ${L.total}</span>`, 'verified', L.total ? Math.round(L.valid / L.total * 100) + '% divalidasi pembimbing industri' : 'Belum ada logbook')}
      ${statCard('Bimbingan Terkini', terkini ? terkini.bab : '—', 'history_edu', terkini ? badge(terkini.status) : 'Belum mengunggah draf', 'text-primary')}
      ${statCard('Agenda Terdekat', ag ? fTgl(ag.tanggal).replace(/ \d{4}$/, '') : '—', 'event', ag ? `${ag.jam || ''} WIB • ${esc(ag.topik)}` : 'Belum ada jadwal')}
    </div>
    ${card(`<div class="flex items-start justify-between gap-3 mb-4"><div class="flex items-center gap-3"><span class="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary-container">${ic('bar_chart', 'text-2xl')}</span><div><h2 class="font-headline-sm text-headline-sm text-primary">Progres Laporan PKL</h2><p class="font-caption text-caption text-on-surface-variant">Status kelengkapan per bab menuju syarat sidang</p></div></div><div class="text-right"><div class="font-headline-md text-headline-md text-primary">${pct}%</div><div class="font-caption text-caption text-on-surface-variant">${acc}/5 Bab selesai</div></div></div>
      <div class="grid grid-cols-3 lg:grid-cols-6 gap-2">${babs.map(b => `<a href="#/bimbingan" data-a="bab.go" data-bab="${b.bab}" class="flex flex-col gap-1.5 group"><div class="h-2 rounded-full ${babTone(b.status)}"></div><div class="font-label-md text-label-md group-hover:text-primary">${b.bab}</div><div class="font-caption-sm text-caption-sm text-on-surface-variant">${b.status === 'Disetujui' ? '✓ Selesai / ACC' : b.status}</div></a>`).join('')}</div>`, 'mt-gutter up')}
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-gutter mt-gutter">
      ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2">${ic('rate_review', 'text-2xl')}Catatan Revisi Terbaru</h2>${aktif ? badge(aktif + ' Perlu Tindakan', 'amber') : badge('Semua tuntas', 'green')}</div>
        ${d.revisi.length ? d.revisi.slice(0, 3).map(r => `<div class="bg-surface-container-low rounded-lg p-3 mb-3"><div class="flex items-center justify-between gap-2 mb-2"><div class="flex items-center gap-2 min-w-0">${avatar(r.pembimbing, 'w-8 h-8')}<span class="font-label-md text-label-md truncate">${esc(r.pembimbing)}</span></div>${badge(r.bab + ' • v' + r.versi, 'blue')}</div><p class="bg-surface-container-lowest rounded-md p-3 font-body-lg text-body-lg">“${esc(r.catatan)}”${r.halaman ? `<span class="block font-caption text-caption text-on-surface-variant mt-1">Halaman ${esc(r.halaman)}</span>` : ''}</p><label class="mt-2 flex items-center gap-2 cursor-pointer font-body-md text-body-md"><input type="checkbox" class="w-4 h-4 accent-primary" data-ch="rev.toggle" data-a="rev.toggle" data-id="${r.id}" ${r.resolved ? 'checked' : ''}>Tandai Sudah Direvisi</label></div>`).join('') : empty('task_alt', 'Belum ada catatan revisi dari pembimbing.')}
        <div class="flex flex-wrap gap-2 justify-between mt-2"><a href="#/bimbingan" class="${BTN}${KIND.ghost}">Riwayat Seluruh Bimbingan ${ic('arrow_forward', 'text-lg')}</a>${btn('Unggah Revisi', { icon: 'upload_file', a: 'go.bimbingan' })}</div>`, 'lg:col-span-3 up')}
      ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2">${ic('calendar_month', 'text-2xl')}Agenda & Jadwal</h2>${btn('Ajukan Jadwal', { a: 'jd.form', icon: 'add', cls: 'min-h-[36px] px-3' })}</div>
        ${d.agenda.length ? d.agenda.map(a => `<div class="flex gap-3 bg-surface-container-low rounded-lg p-3 mb-2"><div class="w-12 shrink-0 bg-surface-container-lowest rounded-md text-center py-1 shadow-sm"><div class="font-caption-sm text-caption-sm uppercase text-secondary">${HARI[new Date(a.tanggal + 'T00:00').getDay()].slice(0, 3)}</div><div class="font-headline-sm text-headline-sm text-primary leading-none">${+a.tanggal.slice(8)}</div><div class="font-caption-sm text-caption-sm text-on-surface-variant">${BLN[+a.tanggal.slice(5, 7) - 1]}</div></div><div class="min-w-0 flex-1"><div class="flex justify-between gap-2"><span class="font-label-md text-label-md truncate">${esc(a.topik)}</span>${badge(a.status)}</div><div class="font-caption text-caption text-on-surface-variant">${a.jam ? a.jam + ' WIB' : ''}${a.lokasi ? ' • ' + esc(a.lokasi) : ''}</div></div></div>`).join('') : empty('event_busy', 'Belum ada agenda bimbingan.')}
        <div class="mt-3 flex items-start gap-2 bg-surface-container rounded-lg p-3 font-caption text-caption text-on-surface-variant">${ic('info', 'text-lg')}Isi logbook setiap hari kerja agar dapat divalidasi pembimbing industri tepat waktu.</div>`, 'lg:col-span-2 up')}
    </div>`;
  }
};
H['go.bimbingan'] = () => { location.hash = '#/bimbingan'; };
H['bab.go'] = el => { UIS.bab = el.dataset.bab; };

/* ---------- Logbook (Siswa; juga Pembimbing Industri & Admin) ---------- */
Pages.logbook = {
  calls: () => [['logbook.list', {}]],
  draw(el, p, list) {
    const mhs = S.user.role === 'mahasiswa', f = UIS.lbf || (S.user.role === 'lapangan' || S.user.role === 'dosen' ? 'Menunggu' : 'Semua');
    const cnt = s => list.filter(x => x.status === s).length, rows = list.filter(x => f === 'Semua' || x.status === f);
    const pill = (s, n) => `<button data-a="lb.f" data-s="${s}" class="px-3 py-1.5 rounded-full font-label-md text-label-md whitespace-nowrap transition ${f === s ? 'bg-primary-container text-on-primary' : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-variant'}">${s} <span class="opacity-70">${n}</span></button>`;
    el.innerHTML = `${pageHead({ title: mhs ? 'Logbook Kegiatan & Kehadiran Harian' : 'Validasi Logbook & Kehadiran', sub: mhs ? 'Dokumentasi aktivitas kerja harian dan presensi di lokasi PKL.' : 'Periksa uraian, foto, dan tanda tangan peserta, lalu validasi atau tolak dengan alasan.', right: mhs ? btn('Tambah Kegiatan', { a: 'lb.form', icon: 'add_circle' }) : '' })}
    <div class="flex gap-2 overflow-x-auto pb-2 mb-3">${pill('Semua', list.length)}${pill('Menunggu', cnt('Menunggu'))}${pill('Divalidasi', cnt('Divalidasi'))}${pill('Ditolak', cnt('Ditolak'))}</div>
    ${card(rows.length ? `<div class="overflow-x-auto -mx-space-md"><table class="w-full min-w-[720px] text-left"><thead><tr class="bg-surface-container-low font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant"><th class="px-4 py-3">${mhs ? 'Tanggal' : 'Siswa / Tanggal'}</th><th class="px-4 py-3">Jam Kerja</th><th class="px-4 py-3 w-[36%]">Uraian Kegiatan</th><th class="px-4 py-3">Bukti</th><th class="px-4 py-3">Status</th>${mhs ? '' : '<th class="px-4 py-3 text-right">Aksi</th>'}</tr></thead><tbody class="divide-y divide-outline-variant/30">${rows.map(r => `<tr class="hover:bg-[#f8fafc] align-top ${r._tmp ? 'row-new opacity-70' : ''}"><td class="px-4 py-3">${mhs ? '' : `<div class="font-label-md text-label-md">${esc(r.peserta_nama)}</div>`}<div class="${mhs ? 'font-label-md text-label-md' : 'font-caption text-caption text-on-surface-variant'}">${fHari(r.tanggal)}</div></td><td class="px-4 py-3 font-body-md text-body-md whitespace-nowrap">${r.jam_masuk}–${r.jam_keluar}</td><td class="px-4 py-3 font-body-md text-body-md"><div class="line-clamp-3">${esc(r.uraian)}</div>${r.status === 'Ditolak' && r.catatan ? `<div class="mt-1 text-error font-caption text-caption flex gap-1">${ic('error', 'text-base')}${esc(r.catatan)}</div>` : ''}</td><td class="px-4 py-3">${r.foto_ids.length || r.ttd_id ? `<button data-a="lb.foto" data-ids="${r.foto_ids.join(',')}" data-ttd="${r.ttd_id}" class="${BTN}${KIND.soft} min-h-[34px] px-2.5">${ic('photo_library', 'text-lg')}${r.foto_ids.length}${r.ttd_id ? ' + TTD' : ''}</button>` : '<span class="text-outline">—</span>'}</td><td class="px-4 py-3">${r._tmp ? badge('Mengirim…', 'blue') : badge(r.status)}</td>${mhs ? '' : `<td class="px-4 py-3 text-right whitespace-nowrap">${r.status === 'Menunggu' ? `${btn('Validasi', { a: 'lb.ok', icon: 'check', cls: 'min-h-[34px] px-3', attrs: `data-id="${r.id}"` })} ${btn('Tolak', { a: 'lb.no', kind: 'danger2', cls: 'min-h-[34px] px-3', attrs: `data-id="${r.id}"` })}` : ''}${S.user.role === 'admin' ? ' ' + btn('Hapus', { a: 'lb.del', kind: 'danger2', icon: 'delete', cls: 'min-h-[34px] px-3', attrs: `data-id="${r.id}"` }) : ''}</td>`}</tr>`).join('')}</tbody></table></div><div class="pt-3 font-caption text-caption text-on-surface-variant">Menampilkan ${rows.length} dari ${list.length} kegiatan</div>` : empty('edit_calendar', mhs ? 'Belum ada kegiatan pada kategori ini. Catat aktivitas harian Anda.' : 'Tidak ada logbook pada kategori ini.', mhs ? btn('Tambah Kegiatan', { a: 'lb.form', icon: 'add_circle' }) : ''), 'overflow-hidden')}`;
  }
};
H['lb.f'] = el => { UIS.lbf = el.dataset.s; App.redraw(); };
H['lb.form'] = () => {
  UIS.fotos = [];
  UI.modal(`${UI.head('Form Tambah Kegiatan Harian', 'edit_note')}<form data-form="lb.save" class="p-space-md flex flex-col gap-space-md">
    ${field('Tanggal Kegiatan', inp('tanggal', { type: 'date', val: today(), req: true, extra: `max="${today()}"` }), { req: true })}
    <div class="grid grid-cols-2 gap-3">${field('Jam Masuk', inp('jam_masuk', { type: 'time', val: '08:00', req: true }))}${field('Jam Keluar', inp('jam_keluar', { type: 'time', val: '17:00', req: true }))}</div>
    ${field('Uraian Kegiatan', `<textarea name="uraian" rows="5" required data-in="lb.cnt" class="${INP}" placeholder="Uraikan kegiatan yang telah diselesaikan…"></textarea>`, { req: true, hint: `<span id="cnt">0</span> / min. ${S.cfg.min_uraian || 20} karakter` })}
    ${field('Dokumentasi Kerja', `<label class="flex flex-col items-center gap-1 border-2 border-dashed border-outline-variant rounded-xl py-5 bg-surface-container-low hover:border-primary-container cursor-pointer text-center">${ic('add_a_photo', 'text-3xl text-primary-container')}<span class="font-label-md text-label-md">Klik untuk memilih foto</span><span class="font-caption text-caption text-on-surface-variant">JPG/PNG • maks. 3 foto (dikompres otomatis)</span><input type="file" accept="image/*" multiple class="hidden" data-ch="lb.fotos"></label><div id="fprev" class="flex gap-2 mt-2"></div>`, { hint: 'Opsional' })}
    <div class="flex flex-col gap-1.5"><div class="flex items-center justify-between"><span class="font-label-md text-label-md">Tanda Tangan Digital Siswa</span><button type="button" data-a="sig.clear" class="font-caption text-caption text-error font-semibold flex items-center gap-1">${ic('restart_alt', 'text-base')}Bersihkan</button></div><div class="relative"><canvas id="sig" class="sig w-full h-[150px] rounded-xl bg-surface-container-low border border-outline-variant/60"></canvas><span id="sigph" class="pointer-events-none absolute inset-0 flex items-center justify-center font-body-md text-body-md text-outline">${ic('draw', 'text-lg mr-1')}Tanda tangan di sini</span></div></div>
    <div class="flex justify-end gap-2 sticky bottom-0 bg-surface-container-lowest py-3 -mx-space-md px-space-md border-t border-outline-variant/40">${btn('Batal', { a: 'modal.close', kind: 'secondary' })}${btn('Simpan & Kirim', { type: 'submit', icon: 'send' })}</div></form>`, { side: true });
  setTimeout(() => { const cv = $('#sig'); if (cv) sigInit(cv); }, 30);
};
function sigInit(cv) {
  const ctx = cv.getContext('2d'), r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1e3a5f';
  let down = false, last = null; cv._ink = false;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { down = true; last = pt(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!down) return; const p = pt(e); ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last = p; if (!cv._ink) { cv._ink = true; $('#sigph').classList.add('hidden'); } };
  cv.onpointerup = cv.onpointercancel = () => { down = false; };
  cv._clear = () => { ctx.clearRect(0, 0, cv.width, cv.height); cv._ink = false; $('#sigph').classList.remove('hidden'); };
}
H['sig.clear'] = () => { const c = $('#sig'); if (c && c._clear) c._clear(); };
H['lb.cnt'] = el => { $('#cnt').textContent = el.value.trim().length; };
H['lb.fotos'] = el => {
  UIS.fotos = [...el.files].slice(0, 3);
  $('#fprev').innerHTML = UIS.fotos.map(f => `<img src="${URL.createObjectURL(f)}" class="w-16 h-16 object-cover rounded-lg border border-outline-variant/50" alt="">`).join('');
  if (el.files.length > 3) UI.toast('Maksimal 3 foto, sisanya diabaikan.', 'warning');
};
H['lb.save'] = async f => {
  const d = { tanggal: f.tanggal.value, jam_masuk: f.jam_masuk.value, jam_keluar: f.jam_keluar.value, uraian: f.uraian.value.trim() }, min = S.cfg.min_uraian || 20;
  if (d.uraian.length < min) return UI.toast(`Uraian kegiatan minimal ${min} karakter.`, 'error');
  if (d.jam_keluar <= d.jam_masuk) return UI.toast('Jam keluar harus lebih besar dari jam masuk.', 'error');
  await UI.busy($('button[type=submit]', f), async () => {
    d.foto = await Promise.all((UIS.fotos || []).map(x => kompres(x)));
    const cv = $('#sig'); d.ttd = cv && cv._ink ? cv.toDataURL('image/png') : '';
    const tmp = { id: 'tmp' + Date.now(), peserta_id: S.user.id, peserta_nama: S.user.nama, nim: S.user.nim_nip, tanggal: d.tanggal, jam_masuk: d.jam_masuk, jam_keluar: d.jam_keluar, uraian: d.uraian, status: 'Menunggu', catatan: '', foto_ids: [], ttd_id: '', _tmp: 1 };
    API.mutate('logbook.list', l => { l.unshift(tmp); }); UI.close(); App.redraw();   // tampil seketika
    try { await API.write('logbook.save', d); UI.toast('Logbook terkirim ke pembimbing industri.', 'success'); }
    catch (e) { API.mutate('logbook.list', l => l.filter(x => x.id !== tmp.id)); UI.toast(e.message, 'error'); }
    App.refresh();
  }, 'Mengirim…');
};
H['lb.foto'] = async el => {
  const ids = el.dataset.ids ? el.dataset.ids.split(',') : [], ttd = el.dataset.ttd;
  UI.modal(`${UI.head('Bukti Kegiatan', 'photo_library')}<div class="p-space-md grid grid-cols-2 gap-3" id="fgal">${[...ids, ...(ttd ? [ttd] : [])].map(() => '<div class="skel aspect-square rounded-lg"></div>').join('')}</div>`);
  const all = [...ids.map(i => [i, 'Foto']), ...(ttd ? [[ttd, 'Tanda tangan']] : [])];
  try { const urls = await Promise.all(all.map(a => imgUrl(a[0]))); $('#fgal') && ($('#fgal').innerHTML = urls.map((u, i) => `<figure class="flex flex-col gap-1"><img src="${u}" class="w-full rounded-lg border border-outline-variant/50 ${all[i][1] === 'Tanda tangan' ? 'bg-white p-2' : ''}" alt=""><figcaption class="font-caption text-caption text-on-surface-variant">${all[i][1]}</figcaption></figure>`).join('')); }
  catch (e) { $('#fgal') && ($('#fgal').innerHTML = `<p class="col-span-2 text-error">${esc(e.message)}</p>`); }
};
function setLb(id, st, cat) {
  API.mutate('logbook.list', l => { l.forEach(x => { if (x.id === id) { x.status = st; if (cat !== undefined) x.catatan = cat; } }); });
  API.mutate('dash.get', d => { if (d.menunggu) { d.menunggu = d.menunggu.filter(x => x.id !== id); if (d.stat) d.stat.menunggu = Math.max(0, (d.stat.menunggu || 1) - 1); } });
}
H['lb.ok'] = async el => {
  const id = el.dataset.id; setLb(id, 'Divalidasi'); App.redraw();
  try { await API.write('logbook.validate', { id, status: 'Divalidasi' }); UI.toast('Logbook divalidasi.', 'success'); } catch (e) { UI.toast(e.message, 'error'); }
  App.refresh();
};
H['lb.no'] = el => UI.modal(`${UI.head('Tolak Logbook', 'report')}<form data-form="lb.no.save" data-id="${el.dataset.id}" class="p-space-md flex flex-col gap-3">${field('Alasan penolakan', `<textarea name="catatan" rows="4" required class="${INP}" placeholder="Jelaskan agar peserta dapat memperbaiki…"></textarea>`, { req: true })}<div class="flex justify-end gap-2">${btn('Batal', { a: 'modal.close', kind: 'secondary' })}${btn('Tolak Logbook', { type: 'submit', kind: 'danger' })}</div></form>`);
H['lb.no.save'] = async f => {
  const id = f.dataset.id, c = f.catatan.value.trim(); if (!c) return;
  setLb(id, 'Ditolak', c); UI.close(); App.redraw();
  try { await API.write('logbook.validate', { id, status: 'Ditolak', catatan: c }); UI.toast('Logbook ditolak dan peserta diberi tahu.', 'info'); } catch (e) { UI.toast(e.message, 'error'); }
  App.refresh();
};

/* ---------- Bimbingan Laporan (Siswa) ---------- */
Pages.bimbingan = {
  calls: () => [['dash.get', {}], ['dokumen.list', {}], ['revisi.list', {}], ['bimbingan.list', {}]],
  draw(el, p, dash, docs, revs, bims) {
    const maks = S.cfg.maks_revisi || 5, byBab = b => docs.filter(x => x.bab === b).sort((a, c) => c.versi - a.versi);
    const st = b => (byBab(b)[0] || { status: 'Belum Diserahkan' }).status;
    if (!UIS.bab || BAB_LIST.indexOf(UIS.bab) < 0) UIS.bab = BAB_LIST.find(b => st(b) !== 'Disetujui') || 'Bab I';
    const bab = UIS.bab, vs = byBab(bab), cur = vs[0], status = st(bab), acc = BAB_LIST.slice(0, 5).filter(b => st(b) === 'Disetujui').length, pct = Math.round(acc / 5 * 100);
    const sisa = Math.max(0, maks - vs.length), dosen = dash.dosen, cm = cur ? revs.filter(r => r.dokumen_id === cur.id) : [];
    const jadwal = bims.filter(b => b.status !== 'Ditolak' && b.tanggal >= today()).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    const ban = !cur ? ['bg-surface-container', 'hourglass_empty', 'text-on-surface-variant', `${bab} belum diunggah`, 'Unggah draf pertama Anda agar dapat direview guru pembimbing.']
      : status === 'Disetujui' ? ['bg-[#dcfce7]', 'verified', 'text-[#166534]', `${bab} telah disetujui (ACC)`, `Versi ${cur.versi} disetujui. Lanjutkan ke bab berikutnya.`]
      : status === 'Perlu Revisi' ? ['bg-[#fee2e2]', 'edit_note', 'text-[#991b1b]', `Perlu Revisi — Versi ${cur.versi}`, `Perbaiki sesuai catatan pembimbing lalu unggah versi baru.`]
      : ['bg-[#fff4e0]', 'pending', 'text-[#854d0e]', `Menunggu Review Versi ${cur.versi}`, `Diunggah ${fWkt(cur.created_at)} WIB.`];
    el.innerHTML = `${pageHead({ eyebrow: `Progres Bab: ${pct}% selesai`, title: 'Bimbingan Laporan PKL', sub: 'Unggah draf per bab, pantau riwayat revisi, dan status persetujuan (ACC) guru pembimbing secara transparan.', right: `<div class="bg-surface-container-lowest rounded-xl shadow-sm px-4 py-2.5 flex gap-4"><div class="flex items-center gap-2">${ic('task_alt', 'text-3xl text-[#166534]')}<div><div class="font-title-md text-title-md leading-tight">${acc} Bab</div><div class="font-caption text-caption text-on-surface-variant">Disetujui (ACC)</div></div></div><div class="w-px bg-outline-variant/50"></div><div class="flex items-center gap-2">${ic('event_upcoming', 'text-3xl text-secondary')}<div><div class="font-title-md text-title-md leading-tight">${jadwal.length} Sesi</div><div class="font-caption text-caption text-on-surface-variant">Jadwal</div></div></div></div>` })}
    <div class="bg-surface-container-lowest rounded-xl shadow-sm p-2 mb-gutter flex gap-1 overflow-x-auto up">${BAB_LIST.map(b => `<button data-a="bab.pick" data-bab="${b}" class="shrink-0 px-4 py-2 rounded-lg text-left transition ${b === bab ? 'bg-surface-container border-b-2 border-primary-container' : 'hover:bg-surface-container-low'}"><div class="flex items-center gap-2 font-label-md text-label-md ${b === bab ? 'text-primary' : ''}"><span class="w-2 h-2 rounded-full ${dot(st(b))}"></span>${b}${st(b) === 'Disetujui' ? ic('check_circle', 'text-base text-[#166534] fill-1') : ''}</div><div class="font-caption-sm text-caption-sm text-on-surface-variant">${st(b) === 'Belum Diserahkan' ? 'Belum diunggah' : st(b)}</div></button>`).join('')}</div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
      <div class="lg:col-span-2 flex flex-col gap-gutter min-w-0">
        <div class="${ban[0]} rounded-xl p-space-md flex items-start gap-3 up"><span class="w-11 h-11 rounded-full bg-white/70 flex items-center justify-center ${ban[2]} shrink-0">${ic(ban[1], 'text-2xl')}</span><div><div class="font-title-md text-title-md ${ban[2]}">${ban[3]}</div><div class="font-body-md text-body-md ${ban[2]}">${ban[4]}</div></div></div>
        ${status === 'Disetujui' ? '' : card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary">Unggah Draf ${bab}</h2><span class="font-caption text-caption text-on-surface-variant">Siklus revisi maks: ${maks}× • sisa ${sisa}</span></div>
          ${sisa ? `<label id="dz" data-drop class="flex flex-col items-center gap-1 border-2 border-dashed border-outline-variant rounded-xl py-8 px-4 bg-surface-container-low hover:border-primary-container cursor-pointer text-center transition"><span class="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center text-primary-container">${ic('cloud_upload', 'text-3xl')}</span><span class="font-title-md text-title-md mt-1">Unggah draf ${bab}</span><span class="font-body-md text-body-md text-on-surface-variant">Format PDF atau DOCX (maks. 10 MB) • klik atau seret berkas ke sini</span><input type="file" accept=".pdf,.docx" class="hidden" data-ch="doc.pick"></label>` : `<div class="bg-error-container text-on-error-container rounded-lg p-3 font-body-md text-body-md">Batas siklus revisi tercapai. Hubungi pembimbing atau koordinator.</div>`}`, 'up')}
        ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2">${ic('history', 'text-2xl')}Riwayat Versi ${bab}</h2><span class="font-caption text-caption bg-surface-container px-2 py-0.5 rounded-full">${vs.length} arsip</span></div>
          ${vs.length ? `<div class="overflow-x-auto -mx-space-md"><table class="w-full min-w-[560px] text-left"><thead><tr class="bg-surface-container-low font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant"><th class="px-4 py-2.5">Versi & Berkas</th><th class="px-4 py-2.5">Waktu</th><th class="px-4 py-2.5">Status</th><th class="px-4 py-2.5">Catatan</th></tr></thead><tbody class="divide-y divide-outline-variant/30">${vs.map(v => `<tr class="${v.terbaru ? 'bg-[#fff8ec]' : ''}"><td class="px-4 py-3"><button data-a="doc.open" data-id="${v.file_id}" class="flex items-center gap-3 text-left group"><span class="w-10 h-10 rounded-lg ${v.terbaru ? 'bg-[#fee2e2] text-error' : 'bg-surface-container text-primary-container'} flex items-center justify-center shrink-0">${ic(/pdf$/i.test(v.nama_file) ? 'picture_as_pdf' : 'description', 'text-2xl')}</span><span class="min-w-0"><span class="block font-label-md text-label-md truncate max-w-[220px] group-hover:underline">${esc(v.nama_file)} ${v.terbaru ? `<span class="ml-1 px-1.5 py-0.5 rounded bg-primary text-on-primary font-caption-sm text-caption-sm">TERKINI</span>` : ''}</span><span class="block font-caption text-caption text-on-surface-variant">${fMB(v.ukuran)} • Versi ${v.versi}.0</span></span></button><a href="#/review/${v.id}" class="mt-1 inline-flex items-center gap-1 font-caption text-caption text-primary hover:underline">${ic('visibility', 'text-base')}Lihat & coretan pembimbing</a></td><td class="px-4 py-3 font-body-md text-body-md whitespace-nowrap">${fWkt(v.created_at)}</td><td class="px-4 py-3">${badge(v.status)}</td><td class="px-4 py-3">${v.n_catatan ? `<button data-a="doc.cat" data-id="${v.id}" class="flex items-center gap-1 font-body-md text-body-md text-primary hover:underline">${ic('chat', 'text-lg')}${v.n_catatan} Komentar</button>` : '<span class="font-caption text-caption italic text-on-surface-variant">' + (v.status === 'Menunggu Review' ? 'Menunggu penilaian guru' : '—') + '</span>'}</td></tr>`).join('')}</tbody></table></div>` : empty('folder_open', 'Belum ada versi yang diunggah untuk bab ini.')}`, 'up')}
        ${cur && cm.length ? card(`<div class="flex items-center justify-between mb-3 flex-wrap gap-1"><h2 class="font-headline-sm text-headline-sm text-primary">Komentar Pembimbing Terakhir (Versi ${cur.versi})</h2><span class="font-caption text-caption text-on-surface-variant">Reviewer: ${esc(cm[0].pembimbing)}</span></div><div class="flex flex-col gap-2">${cm.map(r => `<div class="bg-surface-container-low rounded-lg p-3 flex gap-3"><span class="mt-0.5 text-error">${ic('priority_high', 'text-xl')}</span><div class="min-w-0 flex-1"><p class="font-body-lg text-body-lg">“${esc(r.catatan)}”</p>${r.halaman ? `<p class="font-caption text-caption text-on-surface-variant">Halaman ${esc(r.halaman)}</p>` : ''}<label class="mt-1 flex items-center gap-2 cursor-pointer font-body-md text-body-md"><input type="checkbox" class="w-4 h-4 accent-primary" data-a="rev.toggle" data-id="${r.id}" ${r.resolved ? 'checked' : ''}>Sudah direvisi</label></div></div>`).join('')}</div>`, 'up') : ''}
      </div>
      <div class="flex flex-col gap-gutter min-w-0">
        ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary">Guru Pembimbing</h2>${badge('Akademik', 'green')}</div>${dosen ? `<div class="flex items-center gap-3 mb-3">${avatar(dosen.nama, 'w-14 h-14')}<div class="min-w-0"><div class="font-title-md text-title-md">${esc(dosen.nama)}</div><div class="font-caption text-caption text-on-surface-variant">NIP. ${esc(dosen.nim_nip || '-')}</div><div class="font-caption text-caption text-on-surface-variant">${esc(dosen.jabatan || '')}</div></div></div>${[['mail', dosen.email], ['call', dosen.kontak]].filter(x => x[1]).map(x => `<div class="flex items-center gap-2 bg-surface-container-low rounded-lg px-3 py-2.5 mb-2 font-body-md text-body-md">${ic(x[0], 'text-lg text-on-surface-variant')}<span class="truncate">${esc(x[1])}</span></div>`).join('')}` : empty('person_off', 'Guru pembimbing belum ditetapkan oleh koordinator.')}`, 'up')}
        ${card(`<h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2 mb-3">${ic('event_available', 'text-2xl')}Ajukan Jadwal Bimbingan</h2>${jadwalForm()}`, 'up')}
        ${card(`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">Jadwal Tatap Muka</h2>${jadwal.length ? jadwal.slice(0, 4).map(j => `<div class="bg-surface-container-low rounded-lg p-3 mb-2"><div class="flex justify-between gap-2 items-center"><span class="font-label-md text-label-md">${fHari(j.tanggal)}</span>${badge(j.status === 'Disetujui' ? 'Disetujui' : 'Menunggu')}</div><div class="font-caption text-caption text-on-surface-variant mt-1">${j.jam ? j.jam + ' WIB • ' : ''}${esc(j.topik)}${j.lokasi ? '<br>' + ic('location_on', 'text-sm align-middle') + ' ' + esc(j.lokasi) : ''}</div></div>`).join('') : '<p class="font-body-md text-body-md text-on-surface-variant">Belum ada jadwal.</p>'}`, 'up')}
      </div>
    </div>`;
  }
};
H['bab.pick'] = el => { UIS.bab = el.dataset.bab; App.redraw(); };
H['doc.open'] = el => bukaBerkas(el.dataset.id);
H['doc.pick'] = el => { const f = el.files[0]; el.value = ''; H['doc.up'](f); };
H['doc.up'] = async f => {
  if (!f) return;
  if (!/\.(pdf|docx)$/i.test(f.name)) return UI.toast('Format berkas harus PDF atau DOCX.', 'error');
  if (f.size > 10 * 1048576) return UI.toast('Ukuran berkas maksimal 10 MB.', 'error');
  const z = $('#dz'); if (z) z.innerHTML = `<span class="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center text-primary-container">${ic('progress_activity', 'text-3xl spin')}</span><span class="font-title-md text-title-md">Mengunggah ${esc(f.name)}…</span><span class="font-caption text-caption text-on-surface-variant">${fMB(f.size)} — jangan tutup halaman</span>`;
  try { const b64 = await readB64(f); await API.write('dokumen.upload', { bab: UIS.bab, name: f.name, b64 }); UI.toast('Draf berhasil diunggah dan dikirim ke guru.', 'success'); }
  catch (e) { UI.toast(e.message, 'error'); }
  App.refresh();
};
document.addEventListener('dragover', e => { if (e.target.closest('[data-drop]')) { e.preventDefault(); } });
document.addEventListener('drop', e => { if (e.target.closest('[data-drop]')) { e.preventDefault(); H['doc.up'](e.dataTransfer.files[0]); } });
H['doc.cat'] = async el => {
  UI.modal(`${UI.head('Catatan Pembimbing', 'chat')}<div id="cbox" class="p-space-md flex flex-col gap-2">${'<div class="skel h-16 rounded-lg"></div>'.repeat(2)}</div>`);
  try { const l = await API.call('revisi.list', { dokumen_id: el.dataset.id }); $('#cbox') && ($('#cbox').innerHTML = l.length ? l.map(r => `<div class="bg-surface-container-low rounded-lg p-3"><div class="font-caption text-caption text-on-surface-variant mb-1">${esc(r.pembimbing)} • ${fWkt(r.created_at)}${r.halaman ? ' • Hal. ' + esc(r.halaman) : ''}</div><p class="font-body-lg text-body-lg">${esc(r.catatan)}</p></div>`).join('') : '<p class="text-on-surface-variant">Tidak ada catatan.</p>'); }
  catch (e) { $('#cbox') && ($('#cbox').innerHTML = `<p class="text-error">${esc(e.message)}</p>`); }
};

/* ---------- Transkrip Nilai ---------- */
Pages.transkrip = {
  calls: () => [['transkrip.get', {}]],
  draw(el, p, d) {
    const n = d.nilai, pv = d.peserta || {}, ins = d.instansi || {};
    const head = `<div class="grid sm:grid-cols-2 gap-x-6 gap-y-2 font-body-md text-body-md">${[['Nama', pv.nama], ['NIS', pv.nim], ['Jurusan', pv.prodi], ['Instansi', ins.nama], ['Guru Pembimbing', d.dosen && d.dosen.nama], ['Pembimbing Industri', d.lapangan && d.lapangan.nama]].map(x => `<div class="flex gap-2"><span class="w-40 text-on-surface-variant shrink-0">${x[0]}</span><span class="font-label-md text-label-md">${esc(x[1] || '-')}</span></div>`).join('')}</div>`;
    el.innerHTML = `${pageHead({ title: 'Transkrip Nilai PKL', sub: 'Rekap nilai akhir PKL berdasarkan bobot penilaian institusi.', right: d.terbit ? `${btn('Cetak Halaman', { a: 'tr.print', icon: 'print', kind: 'secondary' })}${d.resmi ? btn('Unduh PDF Resmi (QR)', { a: 'tr.pdf', icon: 'download' }) : ''}` : '' })}
    <div class="max-w-3xl mx-auto">${card(`<div class="border-b-4 border-primary-container pb-3 mb-4 flex items-center justify-between gap-3"><div><div class="font-headline-sm text-headline-sm text-primary">TRANSKRIP NILAI PKL</div><div class="font-caption text-caption text-on-surface-variant">${esc(S.cfg.nama_institusi || '')} • TA ${esc(S.cfg.tahun_akademik || '')}</div></div>${ic('workspace_premium', 'text-5xl text-secondary-container fill-1')}</div>${head}
      <div class="mt-5">${d.terbit ? `<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="bg-surface-container-low font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant"><th class="px-3 py-2.5">Komponen</th><th class="px-3 py-2.5 text-right">Bobot</th><th class="px-3 py-2.5 text-right">Nilai</th><th class="px-3 py-2.5 text-right">Terbobot</th></tr></thead><tbody class="divide-y divide-outline-variant/30">${n.komponen.map(k => `<tr><td class="px-3 py-3 font-label-md text-label-md">${esc(k.nama)}</td><td class="px-3 py-3 text-right">${k.bobot}%</td><td class="px-3 py-3 text-right">${k.skor.toFixed(2)}</td><td class="px-3 py-3 text-right">${k.kontribusi.toFixed(2)}</td></tr>`).join('')}</tbody><tfoot><tr class="border-t-2 border-primary-container"><td colspan="3" class="px-3 py-4 font-title-md text-title-md text-primary">Nilai Akhir</td><td class="px-3 py-4 text-right"><span class="font-headline-md text-headline-md text-primary">${n.final.toFixed(2)}</span> <span class="ml-2 inline-flex items-center justify-center min-w-[44px] h-9 px-3 rounded-lg bg-secondary-container text-on-secondary-container font-headline-sm text-headline-sm">${esc(n.huruf)}</span></td></tr></tfoot></table></div>
        <div class="mt-4 font-caption text-caption text-on-surface-variant">Mutu: ${esc(n.mutu)} • </div>${d.resmi ? `<div class="mt-3 bg-[#dcfce7] text-[#166534] rounded-lg p-3 font-body-md text-body-md flex gap-2">${ic('verified', 'text-xl')}Transkrip resmi berkode QR telah diterbitkan koordinator. Unduh PDF di atas.</div>` : `<div class="mt-3 bg-surface-container rounded-lg p-3 font-body-md text-body-md flex gap-2">${ic('hourglass_top', 'text-xl')}Menunggu koordinator menerbitkan transkrip resmi (PDF berkode QR).</div>`}`
      : `<div class="bg-[#fff4e0] rounded-lg p-4 flex gap-3 mb-4">${ic('hourglass_top', 'text-3xl text-[#854d0e]')}<div><div class="font-title-md text-title-md text-[#854d0e]">Nilai belum lengkap</div><div class="font-body-md text-body-md text-[#854d0e]">Transkrip terbit otomatis setelah seluruh komponen dinilai dan dikunci oleh penilai.</div></div></div>${n.komponen.map(k => `<div class="flex items-center justify-between bg-surface-container-low rounded-lg px-4 py-3 mb-2"><div><div class="font-label-md text-label-md">${esc(k.nama)}</div><div class="font-caption text-caption text-on-surface-variant">Bobot ${k.bobot}%</div></div>${badge(k.lengkap ? 'Sudah dinilai' : 'Menunggu penilai', k.lengkap ? 'green' : 'amber')}</div>`).join('')}`}</div>`, 'print-card')}</div>`;
  }
};
H['tr.print'] = () => window.print();
H['tr.pdf'] = el => UI.busy(el, async () => { simpanPDF(await API.call('transkrip.pdf', {})); UI.toast('Transkrip resmi diunduh.', 'success'); }, 'Menyiapkan…');
H['lb.del'] = async el => {
  if (!await UI.confirm('Hapus logbook ini? Foto dan tanda tangan dipindah ke Sampah Drive, dan siswa diberi tahu.', { ok: 'Hapus', danger: true, title: 'Hapus logbook' })) return;
  await UI.busy(el, async () => { await API.write('logbook.delete', { id: el.dataset.id }); UI.toast('Logbook dihapus.', 'success'); App.refresh(); });
};
