'use strict';
/* ===== Halaman Admin / Koordinator PKL ===== */

/* ---------- Dashboard Admin ---------- */
Pages.dash_admin = {
  calls: () => [['dash.get', {}]],
  draw(el, p, d) {
    const s = d.stat, mx = Math.max(1, ...d.prodi.map(x => x.total));
    const sumT = d.prodi.reduce((a, x) => a + x.total, 0), sumL = d.prodi.reduce((a, x) => a + x.lengkap, 0);
    const pct = sumT ? Math.round(sumL / sumT * 100) : 0, tint = 'color-mix(in srgb, var(--c-primary-container) 18%, #ffffff)';
    const grid = [0, 25, 50, 75, 100].map(g => `<div class="absolute inset-x-0 border-t border-outline-variant/40" style="bottom:${g}%"></div>`).join('');
    const legend = `<div class="flex gap-4 font-caption text-caption text-on-surface-variant shrink-0"><span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>Lengkap</span><span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-primary-fixed"></span>Total peserta</span></div>`;
    el.innerHTML = `${pageHead({ eyebrow: `TA ${esc(S.cfg.tahun_akademik || '')}`, title: 'Dashboard Admin / Koordinator PKL', sub: 'Pantau peserta, pembimbing, dan kelengkapan penilaian PKL.', right: tglChip() })}
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-mobile lg:gap-gutter">
      ${kpiG('Total Peserta', s.peserta, 'groups', 'Terdaftar periode ini')}
      ${kpiG('Guru Pembimbing', s.pembimbing, 'school', 'Aktif')}
      ${kpiG('Instansi Mitra', s.instansi, 'apartment', 'Tempat PKL')}
      ${kpiG('Nilai Belum Lengkap', s.belumNilai, 'pending_actions', 'Perlu dilengkapi penilai')}
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter mt-gutter">
      ${card(`<div class="flex flex-wrap items-start justify-between gap-3"><div><h2 class="font-headline-sm text-headline-sm text-primary">Progres Penilaian per Jurusan</h2><p class="font-caption text-caption text-on-surface-variant">Peserta dengan seluruh komponen nilai terkunci</p></div>${legend}</div>${d.prodi.length ? `<div class="relative h-64 mt-5">${grid}<div class="absolute inset-0 flex items-end gap-4 px-2">${d.prodi.map(x => `<div class="flex-1 h-full min-w-[56px] flex flex-col justify-end items-center gap-2 relative z-10" title="${esc(x.prodi)}: ${x.lengkap}/${x.total}"><div class="w-full h-full flex items-end justify-center gap-1.5"><div class="w-[38%] max-w-[26px] rounded-t-lg bg-primary-fixed" style="height:${Math.max(4, x.total / mx * 100)}%"></div><div class="w-[38%] max-w-[26px] rounded-t-lg bg-primary-container" style="height:${x.lengkap ? Math.max(4, x.lengkap / mx * 100) : 0}%"></div></div><span class="font-caption-sm text-caption-sm text-on-surface-variant">${x.lengkap}/${x.total}</span></div>`).join('')}</div></div><div class="flex gap-4 px-2 mt-2">${d.prodi.map(x => `<div class="flex-1 min-w-[56px] text-center font-caption-sm text-caption-sm text-on-surface-variant truncate">${esc(x.prodi)}</div>`).join('')}</div>` : empty('bar_chart', 'Belum ada data peserta.', `<a href="#/master" class="${BTN}${KIND.primary}">Tambah Peserta</a>`)}`, 'lg:col-span-2 min-w-0 up')}
      ${card(`<h2 class="font-headline-sm text-headline-sm text-primary">Kelengkapan Nilai</h2><p class="font-caption text-caption text-on-surface-variant mb-4">Seluruh peserta dibandingkan dengan nilai yang sudah lengkap</p>${sumT ? `<div class="flex flex-col items-center gap-5"><div class="w-44 h-44 rounded-full flex items-center justify-center" style="background:conic-gradient(var(--c-primary-container) 0 ${pct}%, ${tint} ${pct}% 100%)"><div class="w-32 h-32 rounded-full bg-surface-container-lowest flex flex-col items-center justify-center"><span class="font-headline-md text-headline-md text-primary">${pct}%</span><span class="font-caption-sm text-caption-sm text-on-surface-variant">lengkap</span></div></div><div class="w-full flex flex-col gap-2 font-body-md text-body-md"><div class="flex justify-between"><span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>Lengkap</span><b>${sumL}</b></div><div class="flex justify-between"><span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-primary-fixed"></span>Belum lengkap</span><b>${sumT - sumL}</b></div></div></div>` : empty('pie_chart', 'Belum ada data peserta.')}`, 'min-w-0 up')}
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter mt-gutter">
      ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary">Peserta Belum Diplot</h2><a href="#/plotting" class="font-label-md text-label-md text-primary">Plotting</a></div>${d.belumPlot.length ? d.belumPlot.map(x => `<div class="flex items-center gap-3 py-3 border-b border-outline-variant/30 last:border-0">${avatar(x.nama, 'w-10 h-10')}<div class="min-w-0 flex-1"><div class="font-label-md text-label-md truncate">${esc(x.nama)}</div><div class="font-caption text-caption text-on-surface-variant">${esc(x.nim)} • ${esc(x.prodi || '-')}</div></div><a href="#/plotting" data-a="pl.pre" data-id="${x.id}" class="${BTN}${KIND.soft} min-h-[36px] px-4">Plot</a></div>`).join('') : empty('task_alt', 'Semua peserta sudah memiliki pembimbing.')}`, 'lg:col-span-2 min-w-0 up')}
      <div class="flex flex-col gap-gutter min-w-0">
        ${card(`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">Aksi Cepat</h2><div class="grid grid-cols-2 gap-3">${[['#/plotting', 'assignment_ind', 'Plotting'], ['#/cetak', 'print', 'Cetak Dokumen'], ['#/nilai', 'grade', 'Rekap Nilai'], ['#/bobot', 'tune', 'Bobot Penilaian']].map(([h, ico, l]) => `<a href="${h}" class="flex flex-col items-center justify-center gap-2 rounded-xl bg-surface-container-low hover:bg-surface-variant transition p-3 text-center"><span class="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">${ic(ico, 'text-xl')}</span><span class="font-label-md text-label-md">${l}</span></a>`).join('')}</div>`, 'up')}
        <div class="kpi-g rounded-xl p-space-md flex flex-col gap-2 up"><div class="font-caption-sm text-caption-sm uppercase tracking-wider text-white/85 relative z-10">Periode Aktif</div><div class="font-headline-md text-headline-md text-white relative z-10">${esc(S.cfg.tahun_akademik || '-')}</div><p class="font-body-md text-body-md text-white/85 relative z-10">Pastikan data peserta, pembimbing, dan bobot penilaian sudah sesuai periode ini.</p><a href="#/bobot" class="relative z-10 mt-2 inline-flex items-center justify-between gap-2 rounded-lg bg-white text-primary-container font-label-md text-label-md min-h-[40px] px-4">Periksa Bobot Penilaian ${ic('arrow_forward', 'text-lg')}</a></div>
      </div>
    </div>`;
  }
};

H['pl.pre'] = el => { UIS.psel = new Set([el.dataset.id]); UIS.pf = 'semua'; };

/* ---------- Data Master ---------- */
const MCFG = {
  peserta: { judul: 'Peserta', cols: [['Nama', r => `<div class="flex items-center gap-2">${avatar(r.nama, 'w-8 h-8')}<div class="min-w-0"><div class="font-label-md text-label-md truncate">${esc(r.nama)}</div><div class="font-caption text-caption text-on-surface-variant truncate">${esc(r.email || '')}</div></div></div>`], ['NIS', r => esc(r.nim)], ['Jurusan', r => esc(r.prodi || '-')], ['Instansi', r => esc(r.instansi || '-')], ['Status', r => badge(r.status || 'Aktif')]], csv: ['nama', 'nim', 'email', 'prodi', 'angkatan', 'instansi', 'periode'] },
  pembimbing: { judul: 'Pembimbing', cols: [['Nama', r => `<div class="flex items-center gap-2">${avatar(r.nama, 'w-8 h-8')}<div class="min-w-0"><div class="font-label-md text-label-md truncate">${esc(r.nama)}</div><div class="font-caption text-caption text-on-surface-variant truncate">${esc(r.email || '')}</div></div></div>`], ['Tipe', r => badge(r.tipe === 'akademik' ? 'Akademik' : 'Lapangan', r.tipe === 'akademik' ? 'blue' : 'amber')], ['Instansi', r => esc(r.instansi || '-')], ['Kapasitas', r => esc(r.kapasitas)], ['Status', r => badge(r.status || 'Aktif')]], csv: ['nama', 'tipe', 'email', 'nim_nip', 'instansi', 'kapasitas', 'kontak', 'jabatan'] },
  instansi: { judul: 'Instansi', cols: [['Nama', r => `<span class="font-label-md text-label-md">${esc(r.nama)}</span>`], ['Alamat', r => esc(r.alamat || '-')], ['Kontak', r => esc(r.kontak || '-')]], csv: ['nama', 'alamat', 'kontak'] }
};
Pages.master = {
  calls: () => [['master.list', { entitas: UIS.me || 'peserta' }], ['master.list', { entitas: 'instansi' }]],
  draw(el, p, rows, ins) {
    const e = UIS.me || 'peserta', C = MCFG[e], q = (UIS.mq || '').toLowerCase();
    UIS.mrows = {}; rows.forEach(r => { UIS.mrows[r.id] = r; }); UIS.ins = ins;
    const vis = rows.filter(r => !q || JSON.stringify(Object.values(r)).toLowerCase().includes(q));
    el.innerHTML = `${pageHead({ title: 'Data Master', sub: 'Kelola data peserta, pembimbing, dan instansi mitra PKL.', right: `${btn('Unduh Templat', { a: 'ms.tpl', icon: 'description', kind: 'ghost' })}<label class="${BTN}${KIND.secondary} cursor-pointer">${ic('upload_file', 'text-lg')}<span>Impor CSV</span><input type="file" accept=".csv,text/csv" class="hidden" data-ch="ms.imp"></label>${btn('Ekspor', { a: 'ms.exp', icon: 'download', kind: 'secondary' })}${btn('Tambah ' + C.judul, { a: 'ms.form', icon: 'add' })}` })}
    <div class="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-3"><div class="flex gap-1 bg-surface-container-lowest rounded-xl p-1 shadow-sm self-start">${['peserta', 'pembimbing', 'instansi'].map(k => `<button data-a="ms.tab" data-k="${k}" class="px-4 py-2 rounded-lg font-label-md text-label-md transition ${k === e ? 'bg-primary-container text-on-primary' : 'text-on-surface-variant hover:bg-surface-container'}">${MCFG[k].judul}</button>`).join('')}</div><div class="relative sm:w-72">${ic('search', 'absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none')}<input id="mq" class="${INP} pl-10" placeholder="Cari…" value="${esc(UIS.mq || '')}" data-in="ms.q"></div></div>
    ${card(vis.length ? `<div class="overflow-x-auto -mx-space-md"><table class="w-full min-w-[640px] text-left"><thead><tr class="bg-surface-container-low font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant">${C.cols.map(c => `<th class="px-4 py-3">${c[0]}</th>`).join('')}<th class="px-4 py-3 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-outline-variant/30">${vis.map(r => `<tr class="hover:bg-[#f8fafc]">${C.cols.map(c => `<td class="px-4 py-3 font-body-md text-body-md">${c[1](r)}</td>`).join('')}<td class="px-4 py-3 text-right whitespace-nowrap"><button data-a="ms.form" data-id="${r.id}" class="w-9 h-9 rounded-full hover:bg-surface-container text-primary-container" title="Ubah">${ic('edit', 'text-xl')}</button>${e !== 'instansi' ? `<button data-a="ms.reset" data-id="${r.id}" class="w-9 h-9 rounded-full hover:bg-surface-container text-secondary" title="Reset kata sandi">${ic('lock_reset', 'text-xl')}</button>` : ''}<button data-a="ms.del" data-id="${r.id}" class="w-9 h-9 rounded-full hover:bg-error-container text-error" title="Hapus">${ic('delete', 'text-xl')}</button></td></tr>`).join('')}</tbody></table></div><div class="pt-3 font-caption text-caption text-on-surface-variant">Menampilkan ${vis.length} dari ${rows.length} data</div>` : empty('database', `Belum ada data ${C.judul.toLowerCase()}.`, btn('Tambah ' + C.judul, { a: 'ms.form', icon: 'add' })), 'overflow-hidden')}`;
  }
};
H['ms.tab'] = el => { UIS.me = el.dataset.k; UIS.mq = ''; App.redraw(); };
let _mqT; H['ms.q'] = el => { UIS.mq = el.value; clearTimeout(_mqT); _mqT = setTimeout(() => { App.redraw(); const i = $('#mq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); };
H['ms.form'] = el => {
  const e = UIS.me || 'peserta', r = (el.dataset.id && UIS.mrows[el.dataset.id]) || {}, ins = [['', '— Pilih instansi —'], ...(UIS.ins || []).map(i => [i.id, i.nama])];
  const F = {
    peserta: `${field('Nama Lengkap', inp('nama', { val: r.nama, req: true }), { req: true })}<div class="grid grid-cols-2 gap-3">${field('NIS', inp('nim', { val: r.nim, req: true }), { req: true })}${field('Angkatan', inp('angkatan', { val: r.angkatan, ph: '2023' }))}</div>${field('Email', inp('email', { val: r.email, type: 'email' }), { hint: 'Opsional' })}${field('Jurusan', inp('prodi', { val: r.prodi }))}${field('Instansi PKL', sel('instansi_id', ins, r.instansi_id))}${field('Periode', inp('periode', { val: r.periode, ph: 'Ganjil 2026/2027' }))}`,
    pembimbing: `${field('Nama Lengkap', inp('nama', { val: r.nama, req: true }), { req: true })}<div class="grid grid-cols-2 gap-3">${field('Tipe', sel('tipe', [['akademik', 'Guru (Akademik)'], ['lapangan', 'Pembimbing Industri']], r.tipe || 'akademik'), { req: true })}${field('Kapasitas', inp('kapasitas', { val: r.kapasitas || 10, type: 'number', extra: 'min="1"' }))}</div>${field('Email (untuk login)', inp('email', { val: r.email, type: 'email', req: true }), { req: true })}${field('NIP / ID', inp('nim_nip', { val: r.nim_nip }))}${field('Instansi', sel('instansi_id', ins, r.instansi_id), { hint: 'Wajib untuk pembimbing industri' })}${field('Jabatan / Unit', inp('jabatan', { val: r.jabatan }))}${field('Kontak', inp('kontak', { val: r.kontak }))}`,
    instansi: `${field('Nama Instansi', inp('nama', { val: r.nama, req: true }), { req: true })}${field('Alamat', inp('alamat', { val: r.alamat }))}${field('Kontak', inp('kontak', { val: r.kontak }))}`
  }[e];
  UI.modal(`${UI.head((r.id ? 'Ubah ' : 'Tambah ') + MCFG[e].judul, 'edit_note')}<form data-form="ms.save" data-id="${r.id || ''}" class="p-space-md flex flex-col gap-3">${F}${!r.id && e !== 'instansi' ? `<p class="font-caption text-caption text-on-surface-variant flex gap-1">${ic('info', 'text-base')}Kata sandi sementara dibuat otomatis dan ditampilkan sekali setelah disimpan.</p>` : ''}<div class="flex justify-end gap-2 pt-2">${btn('Batal', { a: 'modal.close', kind: 'secondary' })}${btn('Simpan', { type: 'submit', icon: 'save' })}</div></form>`);
};
function kredModal(judul, rows) {
  UIS.kred = rows;
  UI.modal(`${UI.head(judul, 'key')}<div class="p-space-md flex flex-col gap-3"><div class="bg-[#fff4e0] text-[#854d0e] rounded-lg p-3 font-body-md text-body-md flex gap-2">${ic('warning', 'text-xl')}Catat atau unduh sekarang — kata sandi ini <b>tidak akan ditampilkan lagi</b>. Pengguna dapat menggantinya setelah masuk.</div><div class="overflow-x-auto"><table class="w-full text-left font-body-md text-body-md"><thead><tr class="bg-surface-container-low font-caption-sm text-caption-sm uppercase"><th class="px-3 py-2">Nama</th><th class="px-3 py-2">ID Login</th><th class="px-3 py-2">Sandi sementara</th></tr></thead><tbody>${rows.map(r => `<tr class="border-t border-outline-variant/30"><td class="px-3 py-2">${esc(r.nama)}</td><td class="px-3 py-2">${esc(r.id)}</td><td class="px-3 py-2 font-mono font-semibold select-all">${esc(r.sandi)}</td></tr>`).join('')}</tbody></table></div><div class="flex justify-end gap-2">${btn('Unduh CSV', { a: 'kred.csv', icon: 'download', kind: 'secondary' })}${btn('Selesai', { a: 'modal.close' })}</div></div>`);
}
H['kred.csv'] = () => simpanCSV('kredensial-sementara.csv', [['Nama', 'ID Login', 'Sandi Sementara'], ...UIS.kred.map(r => [r.nama, r.id, r.sandi])]);
H['ms.save'] = async f => {
  const e = UIS.me || 'peserta', data = Object.fromEntries(new FormData(f).entries()); if (f.dataset.id) data.id = f.dataset.id;
  await UI.busy($('button[type=submit]', f), async () => {
    const r = await API.write('master.save', { entitas: e, data });
    UI.close(); UI.toast('Data tersimpan.', 'success');
    if (r.tempPass) kredModal('Akun baru dibuat', [{ nama: data.nama, id: data.nim || data.email, sandi: r.tempPass }]);
    API.invalidate(); App.refresh();
  });
};
H['ms.reset'] = async el => {
  const r = UIS.mrows[el.dataset.id]; if (!await UI.confirm(`Reset kata sandi <b>${esc(r.nama)}</b>? Sandi lama tidak berlaku lagi dan sesi aktifnya berakhir.`, { ok: 'Reset', title: 'Reset sandi' })) return;
  try { const d = await API.write('user.reset', { id: r.id }); kredModal('Kata sandi direset', [{ nama: r.nama, id: r.nim || r.email, sandi: d.tempPass }]); } catch (e) { UI.toast(e.message, 'error'); }
};
H['ms.del'] = async el => {
  const e = UIS.me || 'peserta', r = UIS.mrows[el.dataset.id], li = t => `<li>${t}</li>`;
  let n = null;
  try { n = await API.call('master.riwayat', { entitas: e, id: r.id }); } catch (x) { return UI.toast(x.message, 'error'); }
  let rincian = '', judul = 'Hapus data', ok = 'Hapus Permanen', pesan = '';
  if (e === 'peserta') {
    judul = 'Hapus siswa';
    const ada = n.logbook + n.dokumen + n.bimbingan + n.penilaian > 0;
    rincian = ada ? `<ul class="list-disc pl-5 mt-2 mb-2">${li(n.logbook + ' logbook')}${li(n.dokumen + ' versi dokumen laporan')}${li(n.bimbingan + ' jadwal bimbingan')}${li(n.penilaian + ' nilai')}${n.berkas ? li(n.berkas + ' berkas dipindah ke Sampah Drive') : ''}</ul>` : '<p class="mt-2">Siswa ini belum memiliki riwayat.</p>';
    pesan = `<p>Hapus <b>${esc(r.nama)}</b> (${esc(r.nim)}) secara permanen?</p>${rincian}<p class="font-semibold text-error">Riwayat di atas ikut terhapus dan tidak dapat dibatalkan dari aplikasi. Akun siswa langsung tidak bisa masuk.</p>`;
  } else if (e === 'pembimbing') {
    judul = 'Hapus pembimbing';
    rincian = `<ul class="list-disc pl-5 mt-2 mb-2">${li(n.peserta + ' siswa kehilangan pembimbing (perlu diplot ulang)')}${li(n.bimbinganAkanDatang + ' jadwal bimbingan akan datang dibatalkan')}${li(n.revisi + ' catatan revisi & ' + n.penilaian + ' nilai tetap tersimpan sebagai riwayat')}</ul>`;
    pesan = `<p>Hapus <b>${esc(r.nama)}</b> beserta akunnya?</p>${rincian}<p class="font-semibold text-error">Akun pembimbing ini langsung tidak bisa masuk. Tindakan ini tidak dapat dibatalkan dari aplikasi.</p>`;
  } else if (e === 'instansi') {
    judul = 'Hapus instansi';
    rincian = `<ul class="list-disc pl-5 mt-2 mb-2">${li(n.peserta + ' siswa dan ' + n.pembimbing + ' pembimbing akan dilepas dari instansi ini')}</ul>`;
    pesan = `<p>Hapus instansi <b>${esc(r.nama)}</b>?</p>${rincian}<p class="font-semibold text-error">Siswa dan pembimbing yang terhubung perlu ditetapkan ulang instansinya. Tindakan ini tidak dapat dibatalkan.</p>`;
  }
  if (!await UI.confirm(pesan, { ok: ok, danger: true, title: judul })) return;
  try {
    const d = await API.write('master.delete', { entitas: e, id: r.id });
    const msg = e === 'peserta' ? 'Siswa dan seluruh riwayatnya dihapus permanen.' : e === 'pembimbing' ? `Pembimbing dihapus. ${d.dilepas.peserta} siswa perlu diplot ulang.` : `Instansi dihapus. ${d.dilepas.peserta} siswa dan ${d.dilepas.pembimbing} pembimbing dilepas.`;
    UI.toast(msg, 'success');
  } catch (x) { UI.toast(x.message, 'error'); }
  API.invalidate(); App.refresh();
};
H['ms.exp'] = () => {
  const e = UIS.me || 'peserta', C = MCFG[e], rows = Object.values(UIS.mrows || {});
  simpanCSV(`master-${e}.csv`, [C.csv, ...rows.map(r => C.csv.map(k => k === 'instansi' ? r.instansi : r[k]))]);
};
H['ms.tpl'] = () => { const e = UIS.me || 'peserta'; simpanCSV(`templat-${e}.csv`, [MCFG[e].csv]); };
H['ms.imp'] = async el => {
  const f = el.files[0]; el.value = ''; if (!f) return;
  const e = UIS.me || 'peserta', t = parseCSV(await f.text());
  if (t.length < 2) return UI.toast('CSV kosong atau tanpa baris data.', 'error');
  const head = t[0].map(h => String(h).trim().toLowerCase()), rows = t.slice(1).map(r => { const o = {}; head.forEach((h, i) => { o[h] = String(r[i] == null ? '' : r[i]).trim(); }); return o; });
  const run = async dry => { const tot = { inserted: 0, updated: 0, skipped: 0, errors: [], kredensial: [] }; for (let i = 0; i < rows.length; i += 25) { const r = await API.write('master.import', { entitas: e, dry, rows: rows.slice(i, i + 25) }); ['inserted', 'updated', 'skipped'].forEach(k => { tot[k] += r[k]; }); tot.errors.push(...r.errors); tot.kredensial.push(...r.kredensial); } return tot; };
  UI.toast('Memeriksa berkas (dry-run)…', 'info');
  try {
    const d = await run(true);
    if (!await UI.confirm(`<b>${rows.length}</b> baris dibaca.<br>Data baru: <b>${d.inserted}</b> • Diperbarui: <b>${d.updated}</b> • Dilewati: <b>${d.skipped}</b>${d.errors.length ? `<br><span class="text-error">${d.errors.length} baris bermasalah akan dilewati.</span>` : ''}<br><br>Lanjutkan impor?`, { ok: 'Impor Sekarang', title: 'Konfirmasi impor' })) return;
    const r = await run(false); UI.toast(`Impor selesai: ${r.inserted} baru, ${r.updated} diperbarui.`, 'success');
    if (r.errors.length) UI.toast(r.errors.slice(0, 2).join(' | '), 'warning');
    API.invalidate(); App.refresh(); if (r.kredensial.length) kredModal('Akun baru dari impor', r.kredensial);
  } catch (x) { UI.toast(x.message, 'error'); }
};

/* ---------- Plotting Pembimbing ---------- */
Pages.plotting = {
  calls: () => [['plot.list', {}]],
  draw(el, p, d) {
    UIS.psel = UIS.psel || new Set(); const f = UIS.pf || 'belum', q = (UIS.pq || '').toLowerCase();
    const A = Object.fromEntries(d.akademik.map(x => [x.id, x])), L = Object.fromEntries(d.lapangan.map(x => [x.id, x]));
    const belum = x => !x.akademik_id || !x.lapangan_id, list = d.peserta.filter(x => (f === 'semua' || belum(x)) && (!q || (x.nama + x.nim).toLowerCase().includes(q)));
    const kap = x => `${x.terisi}/${x.kapasitas || '∞'}`, opt = x => [x.id, `${x.nama}${x.instansi ? ' — ' + x.instansi : ''} (${kap(x)})`];
    el.innerHTML = `${pageHead({ title: 'Plotting Pembimbing', sub: 'Tetapkan guru pembimbing dan pembimbing industri untuk peserta PKL.' })}
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
      ${card(`<div class="flex items-center justify-between mb-3 gap-2 flex-wrap"><h2 class="font-headline-sm text-headline-sm text-primary">Peserta</h2><div class="flex gap-2">${statTab('belum', f, undefined, 'pl.f').replace('>belum<', '>Belum lengkap<')}${statTab('semua', f, undefined, 'pl.f').replace('>semua<', '>Semua<')}</div></div><div class="relative mb-3">${ic('search', 'absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none')}<input id="pq" class="${INP} pl-10" placeholder="Cari nama / NIS" value="${esc(UIS.pq || '')}" data-in="pl.q"></div>
        <div class="flex items-center justify-between mb-2 font-caption text-caption text-on-surface-variant"><label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" class="w-4 h-4 accent-primary" data-ch="pl.all">Pilih semua yang tampil</label><span><b id="pcount">${UIS.psel.size}</b> dipilih</span></div>
        <div class="max-h-[55vh] overflow-y-auto divide-y divide-outline-variant/30 rounded-lg border border-outline-variant/40">${list.length ? list.map(x => `<label class="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-surface-container-low"><input type="checkbox" class="w-4 h-4 accent-primary shrink-0" data-ch="pl.chk" value="${x.id}" ${UIS.psel.has(x.id) ? 'checked' : ''}><span class="min-w-0 flex-1"><span class="block font-label-md text-label-md truncate">${esc(x.nama)}</span><span class="block font-caption text-caption text-on-surface-variant truncate">${esc(x.nim)} • ${esc(x.instansi || 'tanpa instansi')}</span></span>${x.akademik_id && x.lapangan_id ? badge('Lengkap', 'green') : badge(x.akademik_id || x.lapangan_id ? 'Sebagian' : 'Belum', 'amber')}</label>`).join('') : '<div class="p-4">' + empty('task_alt', 'Tidak ada peserta pada filter ini.') + '</div>'}</div>`, 'up')}
      ${card(`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">Tetapkan Pembimbing</h2><form data-form="pl.save" class="flex flex-col gap-3">${field('Guru Pembimbing (Guru)', sel('akademik_id', [['', '— tidak diubah —'], ...d.akademik.map(opt)]), { hint: 'terisi/kapasitas' })}${field('Pembimbing Industri', sel('lapangan_id', [['', '— tidak diubah —'], ...d.lapangan.map(opt)]), { hint: 'terisi/kapasitas' })}<div class="bg-surface-container rounded-lg p-3 font-caption text-caption text-on-surface-variant flex gap-2">${ic('info', 'text-lg')}Kosongkan salah satu untuk mempertahankan nilai lama. Sistem memperingatkan jika kapasitas terlampaui.</div>${btn('Plot Peserta Terpilih', { type: 'submit', icon: 'arrow_forward', cls: 'w-full min-h-[46px]' })}</form>`, 'up')}
    </div>
    ${card(`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">Hasil Plotting</h2><div class="overflow-x-auto -mx-space-md"><table class="w-full min-w-[640px] text-left"><thead><tr class="bg-surface-container-low font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant"><th class="px-4 py-3">Peserta</th><th class="px-4 py-3">Guru Pembimbing</th><th class="px-4 py-3">Pembimbing Industri</th><th class="px-4 py-3 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-outline-variant/30">${d.peserta.map(x => `<tr class="hover:bg-[#f8fafc]"><td class="px-4 py-2.5"><div class="font-label-md text-label-md">${esc(x.nama)}</div><div class="font-caption text-caption text-on-surface-variant">${esc(x.nim)}</div></td><td class="px-4 py-2.5 font-body-md text-body-md">${A[x.akademik_id] ? esc(A[x.akademik_id].nama) : '<span class="text-outline">—</span>'}</td><td class="px-4 py-2.5 font-body-md text-body-md">${L[x.lapangan_id] ? esc(L[x.lapangan_id].nama) : '<span class="text-outline">—</span>'}</td><td class="px-4 py-2.5 text-right"><button data-a="pl.ubah" data-id="${x.id}" class="${BTN}${KIND.ghost} min-h-[32px] px-3">Ubah</button></td></tr>`).join('')}</tbody></table></div>`, 'mt-gutter up')}`;
  }
};
H['pl.f'] = el => { UIS.pf = el.dataset.s; App.redraw(); };
let _pqT; H['pl.q'] = el => { UIS.pq = el.value; clearTimeout(_pqT); _pqT = setTimeout(() => { App.redraw(); const i = $('#pq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); };
const plCount = () => { const c = $('#pcount'); if (c) c.textContent = UIS.psel.size; };
H['pl.chk'] = el => { el.checked ? UIS.psel.add(el.value) : UIS.psel.delete(el.value); plCount(); };
H['pl.all'] = el => { $$('input[data-ch="pl.chk"]').forEach(i => { i.checked = el.checked; el.checked ? UIS.psel.add(i.value) : UIS.psel.delete(i.value); }); plCount(); };
H['pl.ubah'] = el => { UIS.psel = new Set([el.dataset.id]); window.scrollTo({ top: 0, behavior: 'smooth' }); UIS.pf = 'semua'; App.redraw(); };
H['pl.save'] = async f => {
  const ids = [...UIS.psel]; if (!ids.length) return UI.toast('Pilih minimal satu peserta di daftar kiri.', 'error');
  await UI.busy($('button[type=submit]', f), async () => {
    const r = await API.write('plot.save', { peserta_ids: ids, akademik_id: f.akademik_id.value, lapangan_id: f.lapangan_id.value });
    UI.toast(`${r.n} peserta berhasil diplot.`, 'success'); (r.peringatan || []).forEach(w => UI.toast(w, 'warning'));
    UIS.psel = new Set(); App.refresh();
  });
};

/* ---------- Bobot Penilaian ---------- */
Pages.bobot = {
  calls: () => [['bobot.get', {}]],
  draw(el, p, B) {
    const C = B.config || {}; const warna = C.warna_utama || '#1e3a5f', logo = C.logo_data || ''; UIS.tmLogo = undefined; UIS.tmCur = logo;
    el.innerHTML = `${pageHead({ title: 'Bobot Penilaian & Konversi Nilai', sub: 'Atur bobot tiap komponen dan kriteria, tabel konversi nilai huruf, serta aturan umum.' })}
    ${card(`<h2 class="font-headline-sm text-headline-sm text-primary mb-1">Tampilan & Logo Institusi</h2><p class="font-caption text-caption text-on-surface-variant mb-4">Warna dan logo berlaku di seluruh halaman, termasuk halaman login dan splash screen.</p>
      <div class="grid md:grid-cols-2 gap-gutter items-start">
        <div class="flex flex-col gap-4">
          ${field('Warna utama (sidebar & tombol)', `<div class="flex items-center gap-3"><input type="color" id="tm-color" value="${esc(warna)}" data-in="tm.color" class="w-14 h-11 rounded-lg border border-outline-variant cursor-pointer bg-white p-1"><span id="tm-hex" class="font-label-md text-label-md">${esc(warna)}</span></div>`, { hint: 'Pilih yang gelap agar teks putih terbaca' })}
          <div class="flex flex-col gap-2">${btn('Kembalikan Warna Default', { a: 'tm.reset', kind: 'secondary', icon: 'restart_alt', cls: 'self-start' })}</div>
          <div class="flex flex-col gap-2"><span class="font-label-md text-label-md">Logo institusi</span><div class="flex flex-wrap gap-2"><label class="${BTN}${KIND.secondary} cursor-pointer">${ic('upload', 'text-lg')}<span>Unggah logo</span><input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" data-ch="tm.logo"></label>${btn('Hapus logo', { a: 'tm.logohapus', kind: 'danger2', icon: 'delete' })}</div><p id="tm-info" class="font-caption text-caption text-on-surface-variant">Logo diperkecil otomatis. Gunakan gambar sederhana dengan latar transparan (PNG).</p></div>
        </div>
        <div class="flex flex-col gap-4">
          <span class="font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant">Pratinjau sidebar</span>
          <div id="tm-box" class="rounded-xl p-4 flex items-center gap-3 shadow-md" style="background:${esc(warna)}"><img id="tm-prev" src="${esc(logo || './icon-192.png')}" alt="" class="w-12 h-12 rounded-lg bg-white p-1 object-contain"><span class="text-white font-title-md">SIM-PKL</span></div>
          <div class="flex flex-wrap gap-2">${btn('Simpan Tampilan', { a: 'tm.save', icon: 'save' })}${btn('Unduh manifest.json', { a: 'tm.manifest', kind: 'secondary', icon: 'download' })}</div>
        </div>
      </div>`, 'mb-gutter up')}
    <form data-form="bb.save" class="flex flex-col gap-gutter">
      ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary">Komponen Penilaian</h2><span id="tot-k" class="font-label-md text-label-md"></span></div><div class="flex flex-col gap-2">${B.komponen.map(k => `<div class="flex items-center gap-3 bg-surface-container-low rounded-lg px-3 py-2"><span class="flex-1 font-label-md text-label-md">${esc(k.nama)}</span><input type="number" min="0" max="100" step="0.01" data-in="bb.calc" data-kk="${esc(k.kunci)}" value="${k.bobot}" class="${INP} w-24 text-center"><span class="text-on-surface-variant">%</span></div>`).join('')}</div>`, 'up')}
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter">${B.komponen.map(k => `${card(`<div class="flex items-center justify-between mb-3"><h3 class="font-title-md text-title-md text-primary">Kriteria — ${esc(k.nama)}</h3><span data-tot-c="${esc(k.kunci)}" class="font-label-md text-label-md"></span></div><div class="flex flex-col gap-2">${B.kriteria.filter(c => c.komp === k.kunci).map(c => `<div class="flex items-center gap-2"><span class="flex-1 font-body-md text-body-md min-w-0">${esc(c.nama)}</span><input type="number" min="0" max="100" step="0.01" data-in="bb.calc" data-ck="${esc(k.kunci)}" data-cn="${esc(c.nama)}" value="${c.bobot}" class="${INP} w-20 text-center"><span class="text-on-surface-variant">%</span></div>`).join('')}</div>`, 'up')}`).join('')}</div>
      ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary">Konversi Nilai Angka → Huruf</h2>${btn('Tambah Baris', { a: 'bb.addrow', icon: 'add', kind: 'soft', cls: 'min-h-[34px] px-3' })}</div><div id="kv" class="flex flex-col gap-2">${B.konversi.map(k => kvRow(k)).join('')}</div><p class="font-caption text-caption text-on-surface-variant mt-2">Batas bawah nilai (≥) → huruf mutu → bobot mutu. Harus ada batas bawah 0.</p>`, 'up')}
      ${card(`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">Pengaturan Umum</h2><div class="grid sm:grid-cols-2 gap-3">${field('Nama Institusi', inp('nama_institusi', { val: C.nama_institusi }))}${field('Tahun Ajaran', inp('tahun_akademik', { val: C.tahun_akademik }))}${field('Maks. Siklus Revisi per Bab', inp('maks_revisi', { val: C.maks_revisi, type: 'number', extra: 'min="1" max="20"' }))}${field('Min. Karakter Uraian Logbook', inp('min_uraian', { val: C.min_uraian, type: 'number', extra: 'min="5" max="200"' }))}</div>`, 'up')}
      ${card(`<h2 class="font-headline-sm text-headline-sm text-primary mb-1">Dokumen Resmi & Email</h2><p class="font-caption text-caption text-on-surface-variant mb-3">Dipakai pada kop, tanda tangan, kode QR, dan email notifikasi.</p><div class="grid sm:grid-cols-2 gap-3">${field('URL Frontend (alamat aplikasi)', inp('url_frontend', { val: C.url_frontend, ph: 'https://USERNAME.github.io/sim-pkl/' }), { hint: 'Wajib untuk QR' })}${field('Kota (untuk tanggal tanda tangan)', inp('kota_ttd', { val: C.kota_ttd, ph: 'Bandung' }))}${field('Nama Koordinator PKL', inp('nama_koordinator', { val: C.nama_koordinator }))}${field('NIP Koordinator', inp('nip_koordinator', { val: C.nip_koordinator }))}${field('Email Notifikasi Otomatis', sel('email_aktif', [['0', 'Nonaktif'], ['1', 'Aktif — kirim ringkasan tiap 10 menit']], C.email_aktif === '1' ? '1' : '0'), { hint: 'Kuota MailApp berlaku' })}</div>`, 'up')}
      <div class="sticky bottom-16 lg:bottom-3 z-10 flex justify-end"><div class="bg-surface-container-lowest/95 backdrop-blur rounded-xl shadow-lg border border-outline-variant/40 p-2">${btn('Simpan Pengaturan', { type: 'submit', icon: 'save' })}</div></div>
    </form>`;
    H['bb.calc']();
  }
};
const kvRow = k => `<div class="kv flex items-center gap-2"><span class="text-on-surface-variant">≥</span><input type="number" step="0.01" class="${INP} w-24 text-center" data-f="min" value="${k.min}"><input class="${INP} w-24 text-center" data-f="huruf" value="${esc(k.huruf)}" placeholder="A"><input class="${INP} w-24 text-center" data-f="mutu" value="${esc(k.mutu)}" placeholder="4.00"><button type="button" data-a="bb.delrow" class="w-9 h-9 rounded-full hover:bg-error-container text-error" aria-label="Hapus">${ic('delete', 'text-xl')}</button></div>`;
H['bb.addrow'] = () => $('#kv').insertAdjacentHTML('beforeend', kvRow({ min: '', huruf: '', mutu: '' }));
H['bb.delrow'] = el => el.closest('.kv').remove();
H['bb.calc'] = () => {
  const tk = $$('input[data-kk]').reduce((s, i) => s + (parseFloat(i.value) || 0), 0), set = (e, t, ok) => { if (!e) return; e.textContent = t; e.className = 'font-label-md text-label-md ' + (ok ? 'text-[#166534]' : 'text-error'); };
  set($('#tot-k'), `Total: ${+tk.toFixed(2)}% ${Math.abs(tk - 100) < .005 ? '✓' : '(harus 100%)'}`, Math.abs(tk - 100) < .005);
  $$('[data-tot-c]').forEach(e => { const k = e.dataset.totC, t = $$('input[data-ck]').filter(i => i.dataset.ck === k).reduce((s, i) => s + (parseFloat(i.value) || 0), 0); set(e, `${+t.toFixed(2)}% ${Math.abs(t - 100) < .005 ? '✓' : ''}`, Math.abs(t - 100) < .005); });
};
H['bb.save'] = async f => {
  await UI.busy($('button[type=submit]', f), async () => {
    const cur = await API.call('bobot.get', {});
    const komponen = cur.komponen.map(k => ({ kunci: k.kunci, nama: k.nama, bobot: parseFloat($(`input[data-kk="${k.kunci}"]`, f).value) || 0 }));
    const kriteria = cur.kriteria.map(c => ({ komp: c.komp, nama: c.nama, bobot: parseFloat($$('input[data-ck]', f).find(i => i.dataset.ck === c.komp && i.dataset.cn === c.nama).value) || 0 }));
    const konversi = $$('.kv', f).map(r => ({ min: parseFloat($('[data-f=min]', r).value), huruf: $('[data-f=huruf]', r).value.trim(), mutu: $('[data-f=mutu]', r).value.trim() })).filter(x => !isNaN(x.min) && x.huruf);
    const config = { nama_institusi: f.nama_institusi.value, tahun_akademik: f.tahun_akademik.value, maks_revisi: f.maks_revisi.value, min_uraian: f.min_uraian.value, url_frontend: f.url_frontend.value.trim(), kota_ttd: f.kota_ttd.value.trim(), nama_koordinator: f.nama_koordinator.value.trim(), nip_koordinator: f.nip_koordinator.value.trim(), email_aktif: f.email_aktif.value };
    await API.write('bobot.save', { komponen, kriteria, konversi, config });
    Object.assign(S.cfg, { nama_institusi: config.nama_institusi, tahun_akademik: config.tahun_akademik, maks_revisi: +config.maks_revisi, min_uraian: +config.min_uraian, url_ok: !!config.url_frontend }); UI.toast('Pengaturan bobot disimpan.', 'success'); API.invalidate(); App.refresh();
  });
};

/* ---------- Cetak Dokumen Resmi (Fase 2) ---------- */
Pages.cetak = {
  calls: () => [['nilai.peserta', {}]],
  draw(el, p, list) {
    const pid = UIS.cp || '', x = list.find(a => a.id === pid), prodi = [...new Set(list.map(a => a.prodi).filter(Boolean))].sort();
    const sidang = x && (x.status.find(s => s.kunci === 'sidang') || {}).terkunci;
    const DOC = [
      { j: 'transkrip', t: 'Transkrip Nilai', i: 'workspace_premium', d: 'Nilai akhir berbobot + huruf mutu. Siswa dapat mengunduhnya setelah diterbitkan.', ok: x && x.lengkap, why: 'Seluruh komponen nilai harus lengkap & terkunci.' },
      { j: 'pengesahan', t: 'Lembar Pengesahan', i: 'verified', d: 'Pengesahan laporan: seluruh Bab I–V berstatus ACC, tiga blok tanda tangan.', ok: x && x.acc >= 5, why: x ? `Baru ${x.acc}/5 bab yang ACC.` : '' },
      { j: 'berita_acara', t: 'Berita Acara Sidang', i: 'gavel', d: 'Rubrik penilaian sidang/presentasi beserta catatan penguji.', ok: !!sidang, why: 'Nilai sidang belum dikunci.' }
    ];
    el.innerHTML = `${pageHead({ title: 'Cetak Dokumen Resmi', sub: 'Dokumen PDF berkode QR yang dapat diverifikasi publik lewat halaman verifikasi.' })}
    ${S.cfg.url_ok ? '' : `<div class="bg-[#fff4e0] text-[#854d0e] rounded-xl p-space-md flex items-start gap-3 mb-gutter up">${ic('warning', 'text-2xl')}<div class="flex-1"><div class="font-title-md text-title-md">URL Frontend belum diisi</div><div class="font-body-md text-body-md">Kode QR membutuhkan alamat aplikasi. Isi di <a href="#/bobot" class="underline font-semibold">Bobot Penilaian → Dokumen Resmi & Email</a>.</div></div></div>`}
    ${card(`<div class="grid md:grid-cols-3 gap-3 items-end">${field('Peserta', `<select class="${INP} pr-8" data-ch="ck.pick"><option value="">— Pilih peserta —</option>${list.map(a => `<option value="${a.id}" ${a.id === pid ? 'selected' : ''}>${esc(a.nama)} — ${esc(a.nim)}</option>`).join('')}</select>`)}${x ? `<div class="md:col-span-2 flex flex-wrap gap-2 items-center">${badge('Nilai ' + (x.lengkap ? 'lengkap' : 'belum lengkap'), x.lengkap ? 'green' : 'amber')}${badge(x.acc + '/5 bab ACC', x.acc >= 5 ? 'green' : 'amber')}${badge(sidang ? 'Sidang dikunci' : 'Sidang belum', sidang ? 'green' : 'slate')}${badge(x.resmi ? 'Transkrip diterbitkan' : 'Belum diterbitkan', x.resmi ? 'blue' : 'slate')}</div>` : ''}</div>`, 'mb-gutter up')}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
      ${DOC.map(c => `<div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-3 up"><span class="w-11 h-11 rounded-lg bg-surface-container text-primary-container flex items-center justify-center">${ic(c.i, 'text-2xl')}</span><div class="flex-1"><h2 class="font-title-md text-title-md text-primary">${c.t}</h2><p class="font-body-md text-body-md text-on-surface-variant mt-1">${c.d}</p>${x && !c.ok ? `<p class="font-caption text-caption text-error mt-2 flex gap-1">${ic('info', 'text-base')}${esc(c.why)}</p>` : ''}</div>${btn('Cetak PDF', { a: 'ck.print', icon: 'picture_as_pdf', attrs: `data-j="${c.j}" ${x && c.ok ? '' : 'disabled'}` })}</div>`).join('')}
      <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-3 up"><span class="w-11 h-11 rounded-lg bg-surface-container text-primary-container flex items-center justify-center">${ic('table_chart', 'text-2xl')}</span><div class="flex-1"><h2 class="font-title-md text-title-md text-primary">Rekap Nilai</h2><p class="font-body-md text-body-md text-on-surface-variant mt-1">Seluruh peserta atau per jurusan.</p><div class="mt-2"><select id="ck-prodi" class="${INP} pr-8"><option value="">Semua jurusan</option>${prodi.map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join('')}</select></div></div>${btn('Cetak PDF', { a: 'ck.print', icon: 'picture_as_pdf', attrs: 'data-j="rekap"' })}</div>
    </div>
    <p class="mt-gutter font-caption text-caption text-on-surface-variant flex gap-1">${ic('info', 'text-base')}Membuat PDF membutuhkan beberapa detik. Mencetak Transkrip akan menerbitkannya sehingga siswa dapat mengunduh sendiri.</p>`;
  }
};
H['ck.pick'] = el => { UIS.cp = el.value; App.redraw(); };
H['ck.print'] = el => UI.busy(el, async () => {
  const d = await API.write('dokumen.cetak', { jenis: el.dataset.j, peserta_id: UIS.cp || '', prodi: ($('#ck-prodi') || {}).value || '' });
  simpanPDF(d); UI.toast('PDF dibuat: ' + d.nama, 'success'); API.invalidate(); App.refresh();
}, 'Membuat PDF…');

H['tm.color'] = el => { $('#tm-hex').textContent = el.value; $('#tm-box').style.background = el.value; };
H['tm.logo'] = async el => {
  const f = el.files[0]; el.value = ''; if (!f) return;
  if (!/^image\//.test(f.type)) return UI.toast('Pilih berkas gambar (PNG, JPG, atau WebP).', 'error');
  let url = null;
  for (const [mx, t, q] of [[256, 'image/png', 1], [192, 'image/png', 1], [128, 'image/png', 1], [256, 'image/jpeg', .9], [160, 'image/jpeg', .85]]) {
    const c = await resizeImg(f, mx, t, q); if (c.length <= 45000) { url = c; break; }
  }
  if (!url) return UI.toast('Logo terlalu rumit untuk disimpan. Gunakan gambar yang lebih sederhana.', 'error');
  UIS.tmLogo = url; $('#tm-prev').src = url;
  $('#tm-info').textContent = `Logo siap disimpan (±${Math.round(url.length * .75 / 1024)} KB). Klik Simpan Tampilan.`;
};
H['tm.logohapus'] = () => { UIS.tmLogo = ''; $('#tm-prev').src = './icon-192.png'; $('#tm-info').textContent = 'Logo akan dihapus saat disimpan.'; };
H['tm.reset'] = async el => {
  if (!await UI.confirm('Kembalikan warna utama ke default (biru navy)? Warna ini berlaku untuk semua pengguna.', { ok: 'Ya, kembalikan' })) return;
  UI.busy(el, async () => {
    const logo = UIS.tmLogo !== undefined ? UIS.tmLogo : (UIS.tmCur || '');
    await API.write('tampilan.save', { warna: '', logo });
    applyBrand({ warna_utama: '', logo_data: logo });
    const d = '#1e3a5f';
    $('#tm-color').value = d; $('#tm-hex').textContent = d; $('#tm-box').style.background = d;
    UIS.tmLogo = undefined; UIS.tmCur = logo;
    UI.toast('Warna dikembalikan ke default.', 'success'); App.refresh();
  }, 'Mengembalikan…');
};
H['tm.manifest'] = async () => {
  try {
    const c = brand().warna || '#1e3a5f';
    if (!/^#[0-9a-fA-F]{6}$/.test(c)) throw new Error('Warna belum valid.');
    const m = await (await fetch('./manifest.json', { cache: 'no-cache' })).json();
    m.theme_color = c; m.background_color = c;
    const url = URL.createObjectURL(new Blob([JSON.stringify(m, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'manifest.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    UI.toast('manifest.json diunduh. Ganti berkas ini di GitHub, lalu pasang ulang aplikasi di Android.', 'success');
  } catch (e) { UI.toast(e.message || 'Gagal membuat manifest.', 'error'); }
};
H['tm.save'] = el => UI.busy(el, async () => {
  const warna = $('#tm-color').value, logo = UIS.tmLogo !== undefined ? UIS.tmLogo : (UIS.tmCur || '');
  await API.write('tampilan.save', { warna, logo });
  applyBrand({ warna_utama: warna, logo_data: logo });
  UIS.tmLogo = undefined; UIS.tmCur = logo;
  UI.toast('Tampilan disimpan. Berlaku di semua halaman.', 'success'); App.refresh();
}, 'Menyimpan…');
