'use strict';
/* ===== Halaman Guru Pembimbing & Pembimbing Industri (+ input nilai untuk Admin) ===== */
const statTab = (s, f, n, a) => `<button data-a="${a}" data-s="${s}" class="px-3 py-1.5 rounded-full font-label-md text-label-md whitespace-nowrap transition ${f === s ? 'bg-primary-container text-on-primary' : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-variant'}">${s}${n !== undefined ? ` <span class="opacity-70">${n}</span>` : ''}</button>`;
const antreanRow = r => `<tr class="hover:bg-[#f8fafc]"><td class="px-4 py-3"><div class="flex items-center gap-3">${avatar(r.nama, 'w-9 h-9')}<div class="min-w-0"><div class="font-label-md text-label-md truncate">${esc(r.nama)}</div><div class="font-caption text-caption text-on-surface-variant">NIS ${esc(r.nim)} • ${esc(r.prodi || '')}</div></div></div></td><td class="px-4 py-3 font-body-md text-body-md"><b>${r.bab}</b><div class="font-caption text-caption text-on-surface-variant">Versi ${r.versi} • ${fMB(r.ukuran)}</div></td><td class="px-4 py-3 font-body-md text-body-md whitespace-nowrap">${fWkt(r.created_at)}</td><td class="px-4 py-3">${badge(r.status)}</td><td class="px-4 py-3 text-right"><a href="#/review/${r.id}" class="${BTN}${r.status === 'Menunggu Review' && S.user.role === 'dosen' ? KIND.primary : KIND.soft} min-h-[36px] px-3">${ic(r.status === 'Menunggu Review' && S.user.role === 'dosen' ? 'rate_review' : 'visibility', 'text-lg')}${r.status === 'Menunggu Review' && S.user.role === 'dosen' ? 'Review & ACC' : 'Lihat'}</a>${S.user.role === 'admin' ? ' ' + btn('Hapus', { a: 'dok.del', kind: 'danger2', icon: 'delete', cls: 'min-h-[36px] px-3', attrs: `data-id="${r.id}"` }) : ''}</td></tr>`;
const antreanHead = `<thead><tr class="bg-surface-container-low font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant"><th class="px-4 py-3">Siswa & NIS</th><th class="px-4 py-3">Bab & Versi</th><th class="px-4 py-3">Waktu Unggah</th><th class="px-4 py-3">Status</th><th class="px-4 py-3 text-right">Aksi</th></tr></thead>`;

/* ---------- Dashboard Guru ---------- */
Pages.dash_dosen = {
  calls: () => [['dash.get', {}]],
  draw(el, p, d) {
    const s = d.stat, pct = s.mahasiswa ? Math.round(s.layak / s.mahasiswa * 100) : 0, minta = d.jadwal.filter(j => j.status === 'Menunggu');
    el.innerHTML = `${pageHead({ eyebrow: `Semester ${esc(S.cfg.tahun_akademik || '')}`, title: 'Dashboard Guru Pembimbing', sub: 'Pantau bimbingan aktif, review draf laporan per bab, dan kelola jadwal tatap muka siswa.' })}
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-mobile lg:gap-gutter">
      ${statCard('Siswa Bimbingan', s.mahasiswa, 'supervisor_account', `Kapasitas <b>${s.mahasiswa}/${s.kapasitas || '-'}</b> terisi`)}
      ${statCard('Menunggu Review', s.menunggu, 'pending_actions', s.menunggu ? 'Perlu tindakan Anda' : 'Tidak ada antrean', 'text-[#854d0e]')}
      ${statCard('Perlu Revisi', s.revisi, 'edit_note', 'Menunggu revisi siswa', 'text-error')}
      ${statCard('Sudah ACC', s.acc, 'task_alt', 'Bab disetujui', 'text-[#166534]')}
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter mt-gutter">
      <div class="lg:col-span-2 flex flex-col gap-gutter min-w-0">
        ${card(`<div class="flex items-center justify-between mb-3 gap-2 flex-wrap"><div><h2 class="font-headline-sm text-headline-sm text-primary">Antrean Draf & Pengajuan Terbaru</h2><p class="font-caption text-caption text-on-surface-variant">Validasi berkas kemajuan penyusunan laporan per bab siswa</p></div></div>${d.antrean.length ? `<div class="overflow-x-auto -mx-space-md"><table class="w-full min-w-[640px] text-left">${antreanHead}<tbody class="divide-y divide-outline-variant/30">${d.antrean.map(antreanRow).join('')}</tbody></table></div><div class="pt-3 flex justify-between items-center font-caption text-caption text-on-surface-variant"><span>Menampilkan ${d.antrean.length} pengajuan terbaru</span><a href="#/antrean" class="font-label-md text-label-md text-primary flex items-center gap-1">Lihat seluruh antrean ${ic('arrow_forward', 'text-base')}</a></div>` : empty('inbox', 'Belum ada draf masuk dari siswa bimbingan Anda.')}`, 'up')}
        ${card(`<div class="flex items-center gap-4"><div class="w-20 h-20 rounded-full shrink-0 flex items-center justify-center" style="background:conic-gradient(#feae2c ${pct * 3.6}deg,#e8e5ff 0)"><div class="w-[62px] h-[62px] rounded-full bg-surface-container-lowest flex items-center justify-center font-title-md text-title-md text-primary">${pct}%</div></div><div class="flex-1 min-w-0"><h2 class="font-headline-sm text-headline-sm text-primary">Progres Kelayakan Sidang PKL</h2><p class="font-body-md text-body-md text-on-surface-variant">${s.layak} dari ${s.mahasiswa} siswa telah menyelesaikan minimal Bab I–III (ACC).</p></div></div>`, 'up')}
      </div>
      <div class="flex flex-col gap-gutter min-w-0">
        ${card(`<h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2 mb-1">${ic('calendar_month', 'text-2xl')}Jadwal Bimbingan Tatap Muka</h2><p class="font-caption text-caption text-on-surface-variant mb-3">Permintaan dan jadwal yang telah dikonfirmasi</p>${d.jadwal.length ? d.jadwal.map(j => `<div class="rounded-lg p-3 mb-2 ${j.status === 'Menunggu' ? 'bg-[#fff4e0]' : 'bg-surface-container-low'}"><div class="flex items-center justify-between gap-2"><span class="font-caption-sm text-caption-sm uppercase px-2 py-0.5 rounded bg-white/70">${fHari(j.tanggal)}</span>${badge(j.status === 'Disetujui' ? 'Terkonfirmasi' : 'Menunggu', j.status === 'Disetujui' ? 'green' : 'amber')}</div><div class="font-title-md text-title-md mt-1">${j.jam || ''} WIB</div><div class="font-label-md text-label-md">${esc(j.peserta_nama)}</div><div class="font-caption text-caption text-on-surface-variant">${esc(j.topik)}${j.lokasi ? ' • ' + esc(j.lokasi) : ''}</div>${j.status === 'Menunggu' ? `<div class="flex gap-2 mt-2">${btn('Terima Jadwal', { a: 'bim.acc', attrs: `data-id="${j.id}"`, cls: 'min-h-[34px] px-3' })}${btn('Tolak', { a: 'bim.no', kind: 'danger2', attrs: `data-id="${j.id}"`, cls: 'min-h-[34px] px-3' })}</div>` : ''}</div>`).join('') : empty('event_busy', 'Belum ada jadwal bimbingan.')}`, 'up')}
        <div class="bg-primary rounded-xl p-space-md text-on-primary shadow-sm up"><div class="font-caption-sm text-caption-sm uppercase tracking-wider text-primary-fixed-dim flex items-center gap-1">${ic('gavel', 'text-base')}Rubrik & Penilaian Akhir</div><h2 class="font-headline-sm text-headline-sm mt-1">Panduan Penilaian & Rubrik Bimbingan</h2><p class="font-body-md text-body-md text-primary-fixed-dim mt-1">Isi nilai bimbingan laporan dan sidang setelah siswa menyelesaikan draf.</p><a href="#/nilai" class="${BTN}${KIND.accent} mt-4 w-full justify-between">Input Nilai Bimbingan & Sidang ${ic('arrow_forward', 'text-lg')}</a></div>
      </div>
    </div>`;
  }
};
H['bim.acc'] = el => UI.modal(`${UI.head('Terima Jadwal Bimbingan', 'event_available')}<form data-form="bim.acc.save" data-id="${el.dataset.id}" class="p-space-md flex flex-col gap-3">${field('Lokasi / tautan pertemuan', inp('lokasi', { ph: 'Ruang Guru 302 / Google Meet' }), { hint: 'Opsional' })}<div class="flex justify-end gap-2">${btn('Batal', { a: 'modal.close', kind: 'secondary' })}${btn('Terima Jadwal', { type: 'submit' })}</div></form>`);
H['bim.acc.save'] = async f => { await UI.busy($('button[type=submit]', f), async () => { await API.write('bimbingan.respond', { id: f.dataset.id, status: 'Disetujui', lokasi: f.lokasi.value.trim() }); UI.close(); UI.toast('Jadwal disetujui.', 'success'); App.refresh(); }); };
H['bim.no'] = async el => { if (await UI.confirm('Tolak permintaan jadwal ini?', { ok: 'Tolak', danger: true })) { try { await API.write('bimbingan.respond', { id: el.dataset.id, status: 'Ditolak' }); UI.toast('Permintaan ditolak.', 'info'); } catch (e) { UI.toast(e.message, 'error'); } App.refresh(); } };

/* ---------- Antrean Review ---------- */
Pages.antrean = {
  calls: () => [['dokumen.list', { terbaru: true }]],
  draw(el, p, docs) {
    const f = UIS.af || 'Semua', q = (UIS.aq || '').toLowerCase(), last = docs.filter(d => d.terbaru);
    const rows = last.filter(d => (f === 'Semua' || d.status === f) && (!q || (d.peserta_nama + d.nim).toLowerCase().includes(q))).sort((a, b) => (a.status === 'Menunggu Review' ? 0 : 1) - (b.status === 'Menunggu Review' ? 0 : 1) || b.created_at.localeCompare(a.created_at));
    const n = s => last.filter(d => d.status === s).length;
    el.innerHTML = `${pageHead({ title: S.user.role === 'admin' ? 'Monitoring Laporan' : 'Antrean Review Laporan', sub: S.user.role === 'admin' ? 'Pantau status versi terbaru setiap bab seluruh peserta (hanya lihat).' : 'Versi terbaru setiap bab dari siswa bimbingan Anda.' })}
    <div class="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-3"><div class="flex gap-2 overflow-x-auto pb-1">${statTab('Semua', f, last.length, 'an.f')}${statTab('Menunggu Review', f, n('Menunggu Review'), 'an.f')}${statTab('Perlu Revisi', f, n('Perlu Revisi'), 'an.f')}${statTab('Disetujui', f, n('Disetujui'), 'an.f')}</div><div class="relative sm:w-64">${ic('search', 'absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none')}<input id="aq" class="${INP} pl-10" placeholder="Cari nama / NIS" value="${esc(UIS.aq || '')}" data-in="an.q"></div></div>
    ${card(rows.length ? `<div class="overflow-x-auto -mx-space-md"><table class="w-full min-w-[640px] text-left">${antreanHead}<tbody class="divide-y divide-outline-variant/30">${rows.map(antreanRow).join('')}</tbody></table></div>` : empty('inbox', 'Tidak ada pengajuan pada kategori ini.'), 'overflow-hidden')}`;
  }
};
H['an.f'] = el => { UIS.af = el.dataset.s; App.redraw(); };
let _aqT; H['an.q'] = el => { UIS.aq = el.value; clearTimeout(_aqT); _aqT = setTimeout(() => { App.redraw(); const i = $('#aq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); };

/* ---------- Review & ACC ---------- */
Pages.review = {
  calls: p => [['dokumen.get', { id: p[0] }], ['revisi.list', { dokumen_id: p[0] }]],
  draw(el, p, dg, revs) {
    const doc = dg && dg.doc, aksi = S.user.role === 'dosen';
    if (!doc) { el.innerHTML = `${pageHead({ title: 'Review Laporan' })}${card(empty('search_off', 'Dokumen tidak ditemukan atau di luar akses Anda.', `<a href="#/antrean" class="${BTN}${KIND.primary}">Kembali ke Antrean</a>`))}`; return; }
    const sama = dg.versi, final = doc.status === 'Disetujui';
    el.innerHTML = `<div class="flex flex-wrap items-center gap-2 mb-space-md up"><a href="#/antrean" class="${BTN}${KIND.soft} min-h-[36px] px-3">${ic('arrow_back', 'text-lg')}Antrean</a>${badge(doc.peserta_nama + ' (' + doc.nim + ')', 'slate')}${badge(doc.bab + ' — Versi ' + doc.versi + '.0', 'blue')}${badge(doc.status)}<span class="flex-1"></span><span class="font-caption text-caption text-on-surface-variant flex items-center gap-1">${ic('schedule', 'text-base')}Diunggah ${fWkt(doc.created_at)} WIB</span>${btn('Unduh', { a: 'doc.dl', icon: 'download', kind: 'soft', cls: 'min-h-[36px] px-3', attrs: `data-id="${doc.file_id}"` })}</div>
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-gutter">
      <section class="lg:col-span-3 min-w-0 bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[70vh] up"><div class="px-4 py-2.5 border-b border-outline-variant/40 flex items-center justify-between"><span class="font-label-md text-label-md truncate">${ic('description', 'text-lg align-middle')} ${esc(doc.nama_file)}</span>${btn('Buka di tab baru', { a: 'doc.open', icon: 'open_in_new', kind: 'ghost', cls: 'min-h-[32px] px-2', attrs: `data-id="${doc.file_id}"` })}</div><div id="cor-bar" class="flex flex-wrap gap-2 items-center px-4 py-2 border-b border-outline-variant/40 empty:hidden"></div><div id="pv" class="flex-1 min-w-0 overflow-auto flex items-start justify-center bg-surface-container-low min-h-[60vh]"><div class="flex flex-col items-center gap-2 text-on-surface-variant">${ic('progress_activity', 'text-4xl spin')}<span>Memuat pratinjau…</span></div></div></section>
      <section class="lg:col-span-2 flex flex-col gap-gutter min-w-0">
        ${card(`<div class="flex items-center gap-3">${avatar(doc.peserta_nama, 'w-12 h-12')}<div class="min-w-0"><div class="font-title-md text-title-md truncate">${esc(doc.peserta_nama)}</div><div class="font-caption text-caption text-on-surface-variant">NIS ${esc(doc.nim)} • ${esc(doc.prodi)}</div></div></div>${doc.catatan_mhs ? `<div class="mt-3 bg-surface-container-low rounded-lg p-3 font-body-md text-body-md"><div class="font-label-md text-label-md mb-1">Catatan Pengajuan Siswa:</div>“${esc(doc.catatan_mhs)}”</div>` : ''}<div class="mt-3 flex flex-wrap gap-1.5">${sama.map(v => `<a href="#/review/${v.id}" class="px-2.5 py-1 rounded-full font-caption text-caption ${v.id === doc.id ? 'bg-primary-container text-on-primary' : 'bg-surface-container hover:bg-surface-variant'}">v${v.versi} • ${v.status}</a>`).join('')}</div>`, 'up')}
        ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary">Catatan Revisi <span class="font-body-md text-on-surface-variant">(${revs.filter(r => r.resolved).length}/${revs.length} selesai)</span></h2></div>${revs.length ? `<div class="flex flex-col gap-2 mb-3 max-h-[32vh] overflow-y-auto">${revs.map(r => `<div class="bg-surface-container-low rounded-lg p-3"><div class="flex justify-between gap-2 font-caption text-caption text-on-surface-variant"><span>${r.halaman ? 'Halaman ' + esc(r.halaman) : 'Umum'} • ${fWkt(r.created_at)}</span>${r.resolved ? badge('Selesai direvisi', 'green') : badge('Aktif', 'amber')}</div><p class="font-body-lg text-body-lg mt-1">${esc(r.catatan)}</p></div>`).join('')}</div>` : '<p class="font-body-md text-body-md text-on-surface-variant mb-3">Belum ada catatan pada versi ini.</p>'}
          ${final || !aksi ? '' : `<form data-form="rv.add" data-id="${doc.id}" class="flex flex-col gap-2 border-t border-outline-variant/40 pt-3"><div class="grid grid-cols-3 gap-2"><div class="col-span-1">${field('Halaman', inp('halaman', { ph: 'Hal.', type: 'number', extra: 'min="1"' }))}</div></div>${field('Tambah komentar / revisi', `<textarea name="catatan" rows="3" required minlength="5" class="${INP}" placeholder="Tulis instruksi revisi spesifik untuk siswa…"></textarea>`)}${btn('Tambah Catatan', { type: 'submit', icon: 'add_comment', kind: 'soft', cls: 'self-end' })}</form>`}`, 'up')}
        ${!aksi ? `<div class="bg-surface-container rounded-xl p-space-md flex items-center gap-3 font-body-md text-body-md">${ic('visibility', 'text-2xl')}Mode pemantauan — hanya guru pembimbing yang dapat memberi catatan dan menyetujui.</div>` : final ? `<div class="bg-[#dcfce7] text-[#166534] rounded-xl p-space-md flex items-center gap-3">${ic('verified', 'text-3xl fill-1')}<div class="font-title-md text-title-md">Versi ini telah disetujui (ACC).</div></div>` : `<div class="flex flex-col gap-2 up"><button data-a="rv.acc" data-id="${doc.id}" class="${BTN}${KIND.primary} min-h-[52px] w-full justify-between px-4 shadow-md"><span class="flex items-center gap-3"><span class="w-8 h-8 rounded-full bg-[#86efac] text-[#14532d] flex items-center justify-center">${ic('check', 'text-xl')}</span><span class="text-left"><span class="block font-title-md text-title-md">Setujui & ACC ${doc.bab}</span><span class="block font-caption text-caption opacity-80">Tandai bab ini selesai</span></span></span>${ic('arrow_forward')}</button><button data-a="rv.rev" data-id="${doc.id}" class="${BTN}${KIND.danger2} min-h-[46px] w-full">${ic('close', 'text-lg')}Minta Revisi Lanjutan</button></div>`}
      </section></div>`;
    pvOpen(doc);
  }
};
H['doc.dl'] = el => bukaBerkas(el.dataset.id, { unduhSaja: true });
H['rv.add'] = async f => {
  const d = { dokumen_id: f.dataset.id, catatan: f.catatan.value.trim(), halaman: f.halaman.value };
  await UI.busy($('button[type=submit]', f), async () => { await API.write('revisi.add', d); UI.toast('Catatan revisi ditambahkan.', 'success'); App.refresh(); });
};
H['rv.acc'] = async el => {
  if (!await UI.confirm('Setujui (ACC) bab ini? Siswa akan diberi tahu dan tidak dapat mengunggah ulang bab ini.', { ok: 'Ya, ACC', title: 'Setujui bab' })) return;
  await UI.busy(el, async () => { await API.write('dokumen.review', { dokumen_id: el.dataset.id, keputusan: 'ACC' }); UI.toast('Bab disetujui (ACC).', 'success'); App.refresh(); });
};
H['rv.rev'] = async el => {
  if (!await UI.confirm('Minta revisi lanjutan? Pastikan sudah ada catatan revisi yang jelas.', { ok: 'Minta Revisi', danger: true, title: 'Minta revisi' })) return;
  await UI.busy(el, async () => { await API.write('dokumen.review', { dokumen_id: el.dataset.id, keputusan: 'REVISI' }); UI.toast('Permintaan revisi dikirim ke siswa.', 'info'); App.refresh(); });
};

/* ---------- Input Nilai (Guru, Pembimbing Industri, Admin) ---------- */
const KOMP_ICON = { industri: 'business_center', bimbingan: 'menu_book', sidang: 'co_present' };
Pages.nilai = {
  calls: p => [['nilai.peserta', {}], ...(p[0] ? [['nilai.get', { peserta_id: p[0] }]] : [])],
  draw(el, p, list, det) {
    const role = S.user.role, ttl = role === 'lapangan' ? 'Input Nilai Performa Industri' : role === 'admin' ? 'Rekap & Input Nilai PKL' : 'Input Nilai Bimbingan & Sidang PKL';
    const opts = [['', '— Pilih siswa —'], ...list.map(x => [x.id, `${x.nama} — ${x.nim}`])];
    const picker = `<div class="max-w-md">${field('Pilih Siswa', `<select class="${INP} pr-8" data-ch="nl.pick">${opts.map(o => `<option value="${esc(o[0])}" ${o[0] === (p[0] || '') ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`)}</div>`;
    if (!p[0] || !det) {
      el.innerHTML = `${pageHead({ title: ttl, sub: 'Pilih siswa untuk mengisi penilaian berdasarkan rubrik.' })}${card(picker, 'mb-gutter')}${list.length ? `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-mobile">${list.map(x => `<a href="#/nilai/${x.id}" class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md hover:shadow-md transition flex items-center gap-3 up">${avatar(x.nama, 'w-11 h-11')}<div class="min-w-0 flex-1"><div class="font-label-md text-label-md truncate">${esc(x.nama)}</div><div class="font-caption text-caption text-on-surface-variant truncate">${esc(x.nim)} • ${esc(x.instansi || '-')}</div><div class="flex gap-1 mt-1.5">${x.status.map(s => `<span title="${s.kunci}" class="px-1.5 py-0.5 rounded font-caption-sm text-caption-sm ${s.terkunci ? 'bg-[#dcfce7] text-[#166534]' : 'bg-surface-container text-on-surface-variant'}">${s.kunci.slice(0, 3).toUpperCase()}</span>`).join('')}</div></div>${x.lengkap ? badge(x.huruf, 'green') : ic('chevron_right', 'text-outline')}</a>`).join('')}</div>` : card(empty('groups', 'Belum ada siswa dalam cakupan Anda.'))}`;
      return;
    }
    const nl = det.nilai, izin = det.izin, ks = nl.komponen.filter(k => role === 'lapangan' ? k.kunci === 'industri' : true);
    if (!UIS.nk || !izin.includes(UIS.nk) && !ks.some(k => k.kunci === UIS.nk)) UIS.nk = izin[0];
    const cur = ks.find(k => k.kunci === UIS.nk) || ks[0], bisa = izin.includes(cur.kunci), kunci = cur.terkunci, ro = !bisa || (kunci && role !== 'admin');
    UIS.nl = { komp: cur.kunci, bobotK: cur.bobot, others: ks.filter(k => k.kunci !== cur.kunci).reduce((s, k) => s + k.kontribusi, 0), konv: det.konversi, penuh: ks.length === 3 };
    el.innerHTML = `${pageHead({ title: ttl, sub: `Penilaian berdasarkan rubrik institusi. Skor 0–100 per kriteria.`, right: `<a href="#/nilai" class="${BTN}${KIND.soft}">${ic('groups', 'text-lg')}Semua Siswa</a>` })}
    <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md grid grid-cols-1 md:grid-cols-4 gap-4 mb-gutter up"><div class="md:col-span-1">${picker.replace('max-w-md', '')}</div><div><div class="font-caption-sm text-caption-sm uppercase text-on-surface-variant tracking-wider">Instansi Mitra</div><div class="font-label-md text-label-md mt-1 flex items-center gap-1">${ic('business', 'text-lg')}${esc(det.instansi || '-')}</div></div><div><div class="font-caption-sm text-caption-sm uppercase text-on-surface-variant tracking-wider">Jurusan</div><div class="font-label-md text-label-md mt-1">${esc((det.peserta || {}).prodi || '-')}</div></div><div><div class="font-caption-sm text-caption-sm uppercase text-on-surface-variant tracking-wider">Status Laporan</div><div class="flex flex-wrap gap-1 mt-1">${det.bab.map(b => `<span title="${b.bab}: ${b.status}" class="w-2.5 h-2.5 rounded-full ${dot(b.status)}"></span>`).join('')}<span class="font-caption text-caption text-on-surface-variant ml-1">${det.bab.filter(b => b.status === 'Disetujui').length}/6 ACC</span></div></div></div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
      <form data-form="nl.save" data-pid="${p[0]}" class="lg:col-span-2 flex flex-col gap-gutter min-w-0">
        <div class="flex gap-2 overflow-x-auto">${ks.map(k => `<button type="button" data-a="nl.tab" data-k="${k.kunci}" class="shrink-0 px-4 py-2 rounded-lg font-label-md text-label-md flex items-center gap-2 transition ${k.kunci === cur.kunci ? 'bg-primary-container text-on-primary' : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-variant'}">${ic(KOMP_ICON[k.kunci] || 'grade', 'text-lg')}${esc(k.nama)} <span class="opacity-70">${k.bobot}%</span>${k.terkunci ? ic('lock', 'text-base') : ''}</button>`).join('')}</div>
        ${kunci ? `<div class="bg-[#fff4e0] text-[#854d0e] rounded-xl px-4 py-3 flex items-center gap-3 flex-wrap">${ic('lock', 'text-2xl')}<span class="font-body-md text-body-md flex-1">${role === 'admin' ? 'Nilai ini sudah dikunci oleh penilai.' : 'Nilai sudah dikunci. Hubungi Admin untuk membukanya.'}</span>${role === 'admin' ? btn('Buka Kunci', { a: 'nl.buka', kind: 'accent', cls: 'min-h-[34px] px-3', attrs: `data-pid="${p[0]}" data-k="${cur.kunci}"` }) : ''}</div>` : ''}
        ${!bisa ? `<div class="bg-surface-container rounded-xl px-4 py-3 font-body-md text-body-md flex gap-2">${ic('visibility', 'text-xl')}Komponen ini dinilai oleh pihak lain. Anda hanya dapat melihat.</div>` : ''}
        ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary">${esc(cur.nama)}</h2><span class="font-caption text-caption bg-surface-container px-2.5 py-1 rounded-full">Subtotal: <b id="nl-sub">${cur.skor.toFixed(2)}</b></span></div>
          <div class="flex flex-col gap-3">${cur.items.map((it, i) => `<div class="bg-surface-container-low rounded-xl p-3 flex flex-col sm:flex-row sm:items-center gap-3"><div class="flex-1 min-w-0"><span class="inline-block px-2 py-0.5 rounded bg-surface-variant font-caption-sm text-caption-sm mb-1">Bobot ${it.bobot}%</span><div class="font-label-md text-label-md">${i + 1}. ${esc(it.kriteria)}</div></div><div class="flex items-center gap-2"><input type="number" min="0" max="100" step="0.01" inputmode="decimal" name="n${i}" data-k="${esc(it.kriteria)}" data-w="${it.bobot}" data-in="nl.calc" value="${it.nilai === null ? '' : it.nilai}" ${ro ? 'disabled' : ''} class="${INP} w-24 text-center font-title-md text-title-md" placeholder="0–100"><span class="font-caption text-caption text-on-surface-variant">/ 100</span></div></div>`).join('')}</div>
          ${field('Catatan Evaluasi', `<textarea name="catatan" rows="3" ${ro ? 'disabled' : ''} class="${INP} mt-1" placeholder="Umpan balik singkat (opsional)">${esc(cur.catatan)}</textarea>`)}`, 'up')}
        ${ro ? '' : `<div class="sticky bottom-16 lg:bottom-3 z-10 bg-surface-container-lowest/95 backdrop-blur rounded-xl shadow-lg border border-outline-variant/40 px-4 py-3 flex items-center justify-between gap-2 flex-wrap"><span class="font-caption text-caption text-on-surface-variant flex items-center gap-1">${ic('info', 'text-base')}Kunci & Submit tidak dapat diubah lagi kecuali oleh Admin.</span><div class="flex gap-2">${btn('Simpan Draft', { type: 'submit', kind: 'secondary', icon: 'save' })}${btn('Kunci & Submit Nilai', { type: 'submit', icon: 'lock', attrs: 'data-submit="1"' })}</div></div>`}
      </form>
      <aside class="flex flex-col gap-gutter min-w-0">
        ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2">${ic('calculate', 'text-2xl')}Ringkasan Nilai</h2>${badge('Realtime', 'amber')}</div>${ks.map(k => `<div class="flex items-center justify-between py-2 border-b border-outline-variant/30 last:border-0"><div class="min-w-0"><div class="font-label-md text-label-md truncate">${esc(k.nama)}</div><div class="font-caption text-caption text-on-surface-variant">Bobot ${k.bobot}% • Skor ${k.kunci === cur.kunci ? '<b id="nl-skor">' + k.skor.toFixed(2) + '</b>' : k.skor.toFixed(2)}</div></div><div class="font-title-md text-title-md text-primary shrink-0">+<span ${k.kunci === cur.kunci ? 'id="nl-kon"' : ''}>${k.kontribusi.toFixed(2)}</span></div></div>`).join('')}
          ${UIS.nl.penuh ? `<div class="mt-4 bg-primary rounded-xl p-4 text-on-primary"><div class="font-caption-sm text-caption-sm uppercase tracking-wider text-primary-fixed-dim">Proyeksi Nilai Akhir PKL</div><div class="flex items-end justify-between mt-1"><div><span id="nl-fin" class="font-headline-lg text-headline-lg">${nl.final.toFixed(2)}</span><span class="text-primary-fixed-dim"> / 100</span></div><span id="nl-huruf" class="inline-flex min-w-[44px] h-10 px-3 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container font-headline-sm text-headline-sm">${esc(nl.huruf)}</span></div><div class="font-caption text-caption text-primary-fixed-dim mt-1">${nl.lengkap ? 'Seluruh komponen telah dikunci.' : 'Draft sementara (belum semua dikunci).'}</div></div>` : ''}`, 'up')}
        ${card(`<div class="font-caption-sm text-caption-sm uppercase tracking-wider text-on-surface-variant mb-2">Rentang Nilai → Huruf Mutu</div>${det.konversi.map((k, i) => `<div class="flex justify-between font-body-md text-body-md py-1 px-2 rounded ${i === 0 ? '' : ''}"><span>≥ ${k.min}</span><span class="font-label-md text-label-md">${esc(k.huruf)} (${esc(k.mutu)})</span></div>`).join('')}`, 'up')}
      </aside></div>`;
  }
};
H['nl.pick'] = el => { location.hash = el.value ? '#/nilai/' + el.value : '#/nilai'; };
H['nl.tab'] = el => { UIS.nk = el.dataset.k; App.redraw(); };
H['nl.calc'] = () => {
  const m = UIS.nl; if (!m) return; let skor = 0;
  $$('input[data-w]').forEach(i => { const v = parseFloat(i.value); if (!isNaN(v)) skor += Math.min(100, Math.max(0, v)) * i.dataset.w / 100; });
  const kon = skor * m.bobotK / 100, fin = m.others + kon, g = (m.konv.find(x => fin >= x.min) || { huruf: '-' }).huruf, set = (id, t) => { const e = $('#' + id); if (e) e.textContent = t; };
  set('nl-sub', skor.toFixed(2)); set('nl-skor', skor.toFixed(2)); set('nl-kon', kon.toFixed(2)); set('nl-fin', fin.toFixed(2)); set('nl-huruf', g);
};
H['nl.save'] = async (f, e) => {
  const submit = !!(e.submitter && e.submitter.dataset.submit), items = $$('input[data-k]', f).map(i => ({ kriteria: i.dataset.k, nilai: i.value === '' ? null : Number(i.value) }));
  if (submit && items.some(i => i.nilai === null)) return UI.toast('Isi semua kriteria sebelum mengunci nilai.', 'error');
  if (items.some(i => i.nilai !== null && (i.nilai < 0 || i.nilai > 100))) return UI.toast('Nilai harus antara 0 dan 100.', 'error');
  if (submit && !await UI.confirm('Kunci & submit nilai ini? Setelah dikunci, hanya Admin yang dapat mengubahnya.', { ok: 'Kunci Nilai', title: 'Kunci nilai' })) return;
  await UI.busy(e.submitter, async () => { await API.write('nilai.save', { peserta_id: f.dataset.pid, komponen: UIS.nl.komp, items, catatan: f.catatan.value, submit }); UI.toast(submit ? 'Nilai dikunci dan tersimpan.' : 'Draft nilai tersimpan.', 'success'); App.refresh(); });
};
H['nl.buka'] = async el => { if (await UI.confirm('Buka kunci nilai komponen ini agar penilai dapat mengubahnya?', { ok: 'Buka Kunci' })) { try { await API.write('nilai.buka', { peserta_id: el.dataset.pid, komponen: el.dataset.k }); UI.toast('Kunci nilai dibuka.', 'success'); } catch (e) { UI.toast(e.message, 'error'); } App.refresh(); } };

/* ---------- Dashboard Pembimbing Industri (mobile-first) ---------- */
Pages.dash_lapangan = {
  calls: () => [['dash.get', {}]],
  draw(el, p, d) {
    el.innerHTML = `${pageHead({ eyebrow: 'Pembimbing Industri', title: 'Dashboard Pembimbing Industri', sub: 'Validasi kehadiran dan logbook peserta PKL di lokasi Anda.' })}
    <div class="grid grid-cols-2 lg:grid-cols-3 gap-gutter-mobile lg:gap-gutter">${statCard('Peserta Hari Ini', `${d.stat.hadir}<span class="text-body-md font-body-md text-on-surface-variant"> / ${d.stat.peserta}</span>`, 'groups', 'Sudah mengisi logbook')}${statCard('Menunggu Validasi', d.stat.menunggu, 'pending_actions', d.stat.menunggu ? 'Perlu tindakan Anda' : 'Semua beres', 'text-[#854d0e]')}<div class="col-span-2 lg:col-span-1">${statCard('Total Peserta', d.stat.peserta, 'badge', 'Dalam bimbingan Anda')}</div></div>
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-gutter mt-gutter">
      ${card(`<div class="flex items-center justify-between mb-3"><h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2">${ic('event_available', 'text-2xl')}Antrean Validasi Logbook</h2><a href="#/logbook" class="font-label-md text-label-md text-primary">Lihat semua</a></div>${d.menunggu.length ? d.menunggu.map(l => `<div class="bg-surface-container-low rounded-xl p-3 mb-2"><div class="flex items-center justify-between gap-2"><span class="font-label-md text-label-md">${esc(l.peserta_nama)}</span><span class="font-caption text-caption text-on-surface-variant">${fTgl(l.tanggal)} • ${l.jam_masuk}–${l.jam_keluar}</span></div><p class="font-body-md text-body-md text-on-surface-variant line-clamp-2 mt-1">${esc(l.uraian)}</p><div class="flex gap-2 mt-2">${btn('Validasi', { a: 'lb.ok', icon: 'check', cls: 'min-h-[36px] flex-1', attrs: `data-id="${l.id}"` })}${btn('Tolak', { a: 'lb.no', kind: 'danger2', cls: 'min-h-[36px] flex-1', attrs: `data-id="${l.id}"` })}</div></div>`).join('') : empty('task_alt', 'Tidak ada logbook yang menunggu validasi.')}`, 'lg:col-span-3 up')}
      ${card(`<h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-2 mb-3">${ic('groups', 'text-2xl')}Peserta PKL</h2>${d.peserta.length ? d.peserta.map(x => `<div class="flex items-center gap-3 py-2.5 border-b border-outline-variant/30 last:border-0">${avatar(x.nama, 'w-10 h-10')}<div class="min-w-0 flex-1"><div class="font-label-md text-label-md truncate">${esc(x.nama)}</div><div class="font-caption text-caption text-on-surface-variant">${esc(x.nim)}</div></div>${badge(x.hadir ? 'Hadir' : 'Belum isi', x.hadir ? 'green' : 'slate')}<a href="#/nilai/${x.id}" class="w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center text-primary-container" title="Beri nilai">${ic('fact_check')}</a></div>`).join('') : empty('group_off', 'Belum ada peserta yang ditetapkan ke Anda.')}`, 'lg:col-span-2 up')}
    </div>`;
  }
};
H['dok.del'] = async el => {
  if (!await UI.confirm('Hapus versi laporan ini? Catatan revisinya ikut terhapus dan berkas dipindah ke Sampah Drive. Mahasiswa perlu mengunggah ulang.', { ok: 'Hapus', danger: true, title: 'Hapus versi laporan' })) return;
  await UI.busy(el, async () => { await API.write('dokumen.delete', { id: el.dataset.id }); UI.toast('Versi laporan dihapus.', 'success'); App.refresh(); });
};

/* ===== Pratinjau laporan + coretan (anotasi) ===== */
const COR = { strokes: [], color: '#c0392b', editable: false, blocks: [], doc: null, bytes: {}, dirty: false };
const PDFJS_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const PALET = [['#c0392b', 'Merah'], ['#1e3a5f', 'Navy'], ['#15803d', 'Hijau'], ['#111827', 'Hitam']];
function loadScript(src) {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[data-src="${src}"]`)) return res();
    const sc = document.createElement('script'); sc.src = src; sc.dataset.src = src; sc.onload = res; sc.onerror = () => rej(new Error('gagal memuat ' + src)); document.head.appendChild(sc);
  });
}
async function ensurePdf() {
  if (window.pdfjsLib) return true;
  try { await loadScript(PDFJS_SRC); window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; return !!window.pdfjsLib; } catch (_) { return false; }
}
const b64ToU8 = b64 => { const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; };
function kanvas(w, h, cls) { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); c.className = cls; return c; }
function overlayFor(wrap, idx, w, h) {
  const ov = kanvas(w, h, 'absolute inset-0 w-full h-full'); ov.dataset.idx = idx; wrap.appendChild(ov);
  COR.blocks.push(ov); attachPen(ov);
  return ov;
}
function attachPen(ov) {
  if (!COR.editable) { ov.style.pointerEvents = 'none'; return; }
  ov.style.touchAction = 'none'; ov.style.cursor = 'crosshair';
  let cur = null, last = null;
  const pt = e => { const r = ov.getBoundingClientRect(); return [+Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)).toFixed(3), +Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)).toFixed(3)]; };
  ov.onpointerdown = e => { ov.setPointerCapture(e.pointerId); cur = { p: +ov.dataset.idx, c: COR.color, w: 3, pts: [pt(e)] }; last = cur.pts[0]; COR.strokes.push(cur); drawAll(); };
  ov.onpointermove = e => {
    if (!cur) return; const p = pt(e);
    if (Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) < .005) return;   // jarang tapi cukup halus
    cur.pts.push(p); last = p; drawAll();
  };
  const selesai = () => { if (cur) { COR.dirty = true; updateSimpan(); } cur = null; };
  ov.onpointerup = selesai; ov.onpointercancel = selesai;
}
function drawAll() {
  COR.blocks.forEach((ov, i) => {
    const c = ov.getContext('2d'); c.clearRect(0, 0, ov.width, ov.height);
    COR.strokes.filter(s => s.p === i).forEach(s => {
      c.strokeStyle = s.c; c.fillStyle = s.c; c.lineWidth = s.w; c.lineCap = 'round'; c.lineJoin = 'round';
      if (s.pts.length === 1) { c.beginPath(); c.arc(s.pts[0][0] * ov.width, s.pts[0][1] * ov.height, s.w, 0, Math.PI * 2); c.fill(); return; }
      c.beginPath(); s.pts.forEach((q, k) => { const X = q[0] * ov.width, Y = q[1] * ov.height; k ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke();
    });
  });
}
function updateSimpan() { const b = $('#cor-save'); if (b) { b.disabled = !COR.dirty; b.lastChild.textContent = COR.dirty ? ' Simpan Coretan' : ' Tersimpan'; } }
function renderCorBar(oleh, tgl) {
  const bar = $('#cor-bar'); if (!bar) return;
  if (!COR.editable) {
    bar.innerHTML = COR.strokes.length
      ? `<span class="flex items-center gap-2 font-body-md text-body-md text-on-surface-variant">${ic('draw', 'text-xl text-primary-container')}Coretan dari ${esc(oleh || 'pembimbing')}${tgl ? ' • ' + fWkt(tgl) : ''}</span>`
      : `<span class="font-body-md text-body-md text-on-surface-variant">Belum ada coretan pada versi ini.</span>`;
    return;
  }
  bar.innerHTML = `<span class="flex items-center gap-1 font-label-md text-label-md mr-1">${ic('draw', 'text-xl')}Coret:</span>
    ${PALET.map(([c, n]) => `<button type="button" data-a="cor.color" data-c="${c}" title="${n}" class="w-7 h-7 rounded-full border-2 ${COR.color === c ? 'border-on-surface scale-110' : 'border-white'} shadow transition" style="background:${c}"></button>`).join('')}
    <span class="mx-2 w-px h-6 bg-outline-variant/60"></span>
    ${btn('Batalkan goresan', { a: 'cor.undo', kind: 'soft', icon: 'undo', cls: 'min-h-[34px] px-3' })}
    ${btn('Hapus semua', { a: 'cor.clear', kind: 'danger2', icon: 'delete_sweep', cls: 'min-h-[34px] px-3' })}
    <button id="cor-save" type="button" data-a="cor.save" class="${BTN}${KIND.primary} min-h-[34px] px-3" disabled>${ic('save', 'text-lg')}<span> Tersimpan</span></button>
    <span class="font-caption text-caption text-on-surface-variant ml-auto hidden lg:inline">Mahasiswa diberi tahu setiap kali Anda menyimpan.</span>`;
  updateSimpan();
}
async function pvOpen(doc) {
  const pv = $('#pv'); if (!pv) return;
  COR.doc = doc; COR.editable = S.user.role === 'dosen'; COR.blocks = []; COR.dirty = false;
  pv.innerHTML = `<div class="flex flex-col items-center gap-2 text-on-surface-variant py-16">${ic('progress_activity', 'text-4xl spin')}<span>Memuat pratinjau…</span></div>`;
  try {
    if (!COR.bytes[doc.file_id]) { const d = await API.call('file.get', { id: doc.file_id }); COR.bytes[doc.file_id] = { nama: d.nama, u8: b64ToU8(d.b64) }; }
    const f = COR.bytes[doc.file_id], isPdf = /\.pdf$/i.test(f.nama);
    const cor = await API.call('coretan.list', { dokumen_id: doc.id }).catch(() => ({ data: '' }));
    COR.strokes = cor.data ? (JSON.parse(cor.data).s || []) : [];
    COR.color = COR.color || PALET[0][0];
    renderCorBar(cor.oleh, cor.tanggal);
    pv.innerHTML = `<div id="pvin" class="w-full max-w-[820px] min-w-0 mx-auto py-6 flex flex-col gap-6 items-center"></div>`;
    const host = $('#pvin'), lebar = Math.max(260, Math.min(780, host.clientWidth - 16));
    if (isPdf) {
      if (!await ensurePdf()) {
        const url = URL.createObjectURL(new Blob([f.u8], { type: 'application/pdf' }));
        pv.innerHTML = `<div class="p-6 text-center text-on-surface-variant flex flex-col items-center gap-3">${ic('picture_as_pdf', 'text-6xl')}<p>Pustaka pratinjau PDF belum termuat, jadi coretan tidak tersedia. Buka berkas di tab baru.</p><a href="${url}" target="_blank" class="${BTN}${KIND.primary}">Buka PDF</a></div>`;
        return;
      }
      const pdf = await pdfjsLib.getDocument({ data: f.u8 }).promise;
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i), v1 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: lebar / v1.width });
        const wrap = document.createElement('div'); wrap.className = 'relative shadow-md bg-white rounded-sm';
        wrap.style.width = vp.width + 'px'; wrap.style.height = vp.height + 'px';
        const cv = kanvas(vp.width, vp.height, 'block'); wrap.appendChild(cv); host.appendChild(wrap);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
        overlayFor(wrap, i - 1, vp.width, vp.height);
      }
    } else {
      if (!window.mammoth) { pv.innerHTML = `<div class="p-6 text-center text-error">Pustaka pratinjau DOCX belum termuat. Periksa koneksi internet, atau unduh berkasnya.</div>`; return; }
      const res = await window.mammoth.convertToHtml({ arrayBuffer: f.u8.buffer });
      const wrap = document.createElement('div'); wrap.className = 'docx-prev relative w-full';
      wrap.innerHTML = res.value; host.appendChild(wrap);
      overlayFor(wrap, 0, wrap.offsetWidth, wrap.offsetHeight);
    }
    drawAll();
  } catch (e) { if ($('#pv')) $('#pv').innerHTML = `<p class="text-error p-6">${esc(e.message)}</p>`; }
}
H['cor.color'] = el => { COR.color = el.dataset.c; $$('[data-a="cor.color"]').forEach(b => { const on = b.dataset.c === COR.color; b.classList.toggle('border-on-surface', on); b.classList.toggle('border-white', !on); b.classList.toggle('scale-110', on); }); };
H['cor.undo'] = () => { if (!COR.strokes.length) return; COR.strokes.pop(); COR.dirty = true; drawAll(); updateSimpan(); };
H['cor.clear'] = async () => { if (!COR.strokes.length) return; if (!await UI.confirm('Hapus semua coretan pada versi ini? Perubahan baru terlihat setelah disimpan.', { ok: 'Hapus semua', danger: true, title: 'Hapus coretan' })) return; COR.strokes = []; COR.dirty = true; drawAll(); updateSimpan(); };
H['cor.save'] = el => UI.busy(el, async () => {
  const data = JSON.stringify({ v: 1, s: COR.strokes });
  await API.write('coretan.save', { dokumen_id: COR.doc.id, data });
  COR.dirty = false; updateSimpan(); UI.toast('Coretan disimpan. Mahasiswa diberi tahu.', 'success');
}, 'Menyimpan…');
let _corResize; window.addEventListener('resize', () => { clearTimeout(_corResize); _corResize = setTimeout(() => { if (App.route && App.route.name === 'review' && COR.doc && COR.bytes[COR.doc.file_id]) pvOpen(COR.doc); }, 350); });
