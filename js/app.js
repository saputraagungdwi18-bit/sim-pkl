'use strict';
/* ===== Shell aplikasi, router, login, notifikasi, PWA ===== */
const ROLE_LABEL = { mahasiswa: 'Siswa PKL', dosen: 'Guru Pembimbing', lapangan: 'Pembimbing Industri', admin: 'Admin / Koordinator' };
const NAV = {
  mahasiswa: { grup: 'Aktivitas Siswa', items: [['dashboard', 'Dashboard Siswa', 'dashboard'], ['logbook', 'Logbook Harian', 'edit_calendar'], ['bimbingan', 'Bimbingan Laporan', 'history_edu'], ['transkrip', 'Transkrip Nilai', 'workspace_premium']] },
  dosen: { grup: 'Guru Pembimbing', items: [['dashboard', 'Dashboard Guru', 'dashboard'], ['antrean', 'Antrean Review', 'rate_review'], ['logbook', 'Validasi Logbook', 'event_available'], ['nilai', 'Input Nilai', 'fact_check']] },
  lapangan: { grup: 'Pembimbing Industri', items: [['dashboard', 'Dashboard', 'dashboard'], ['logbook', 'Validasi Logbook', 'event_available'], ['nilai', 'Nilai Industri', 'fact_check']] },
  admin: { grup: 'Administrasi', items: [['dashboard', 'Dashboard Admin', 'dashboard'], ['master', 'Data Master', 'database'], ['plotting', 'Plotting Pembimbing', 'assignment_ind'], ['bobot', 'Bobot Penilaian', 'tune'], ['cetak', 'Cetak Dokumen', 'print'], ['logbook', 'Monitoring Logbook', 'event_available'], ['antrean', 'Monitoring Laporan', 'rate_review'], ['nilai', 'Rekap & Input Nilai', 'fact_check']] }
};

/* ===== Merek (logo & warna) — disimpan di perangkat agar tampil seketika ===== */
const brand = () => { try { return JSON.parse(localStorage.getItem('pkl_brand') || '{}'); } catch (_) { return {}; } };
function shadeHex(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(v * (1 - f)));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
function applyBrand(b) {
  if (!b) return;
  const cur = brand();
  const nb = {
    nama: b.nama_institusi != null ? b.nama_institusi : (b.nama != null ? b.nama : (cur.nama || '')),
    warna: b.warna_utama != null ? b.warna_utama : (b.warna != null ? b.warna : (cur.warna || '')),
    logo: b.logo_data != null ? b.logo_data : (b.logo != null ? b.logo : (cur.logo || ''))
  };
  localStorage.setItem('pkl_brand', JSON.stringify(nb));
  const c = /^#[0-9a-fA-F]{6}$/.test(nb.warna) ? nb.warna : '#1e3a5f', st = document.documentElement.style;
  st.setProperty('--c-primary-container', c); st.setProperty('--c-primary', shadeHex(c, .27));
  document.title = nb.nama ? 'SIM-PKL — ' + nb.nama : 'SIM-PKL';
  $$('[data-brand-logo]').forEach(i => { i.src = nb.logo || './icon-192.png'; });
  $$('[data-brand-name]').forEach(i => { i.textContent = nb.nama || 'SIM-PKL'; });
  const fav = document.querySelector('link[rel=icon]'); if (fav && nb.logo) fav.href = nb.logo;
}
const logoHtml = cls => { const b = brand(); return `<img data-brand-logo src="${esc(b.logo || './icon-192.png')}" alt="Logo" class="${cls} object-contain">`; };
/** Foto profil sendiri bila ada; selainnya tampil inisial. */
const avatarU = (u, cls = 'w-10 h-10') => (S.foto && u && S.user && u.id === S.user.id) ? `<img src="${S.foto}" alt="" class="${cls} rounded-full object-cover shrink-0">` : avatar(u ? u.nama : '', cls);
/** Ubah gambar menjadi data URL berukuran terbatas (untuk foto profil & logo). */
async function resizeImg(file, max, type, q) {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error('Gambar tidak dapat dibaca. Gunakan JPG atau PNG.'); });
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s));
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL(type, q);
}
const App = {
  route: { name: '', params: [] }, poll: null,
  logout(expired) {
    S.token = ''; S.user = null; Object.keys(UIS).forEach(k => delete UIS[k]); localStorage.removeItem('pkl_t'); localStorage.removeItem('pkl_u'); localStorage.removeItem('pkl_foto'); API.bersihkan(); clearTimeout(App.poll);
    if (expired) UI.toast('Sesi berakhir, silakan masuk kembali.', 'warning');
    location.hash = '#/login'; App.go();
  },
  allowed(name) { const r = S.user && S.user.role; if (!r) return false; return NAV[r].items.some(i => i[0] === name) || ((r === 'dosen' || r === 'admin' || r === 'mahasiswa') && name === 'review'); },
  parse() { const h = location.hash.replace(/^#\/?/, '') || 'dashboard', [n, ...p] = h.split('/'); return { name: n, params: p.map(decodeURIComponent) }; },
  go(opts = {}) {
    const r = App.parse();
    if (r.name === 'verifikasi') return App.verifikasi(r.params[0]);   // halaman publik (tanpa login)
    if (!S.token || !S.user) { if (r.name !== 'login') { history.replaceState(null, '', '#/login'); } return App.login(); }
    if (r.name === 'login' || !App.allowed(r.name)) { history.replaceState(null, '', '#/dashboard'); r.name = 'dashboard'; r.params = []; }
    if (!$('#view')) App.shell();
    App.route = r; App.nav();
    const page = Pages[r.name === 'dashboard' ? 'dash_' + S.user.role : r.name]; const el = $('#view');
    if (!page) { el.innerHTML = errBox('Halaman tidak ditemukan.'); return; }
    if (!opts.keepScroll) window.scrollTo(0, 0);
    multi(el, page.calls(r.params), (...res) => page.draw(el, r.params, ...res), { cacheOnly: !!opts.cacheOnly });
  },
  refresh() { App.go({ keepScroll: true }); },
  redraw() { App.go({ keepScroll: true, cacheOnly: true }); },
  nav() {
    $$('[data-nav]').forEach(a => { const on = a.dataset.nav === App.route.name || (App.route.name === 'review' && a.dataset.nav === 'antrean'); a.classList.toggle('active-nav', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
    const tt = (NAV[S.user.role].items.find(i => i[0] === App.route.name) || [0, 'Review Laporan'])[1]; $('#ttl') && ($('#ttl').textContent = tt); $('#ttl2') && ($('#ttl2').textContent = tt);
    $('#side').classList.remove('translate-x-0'); $('#ov').classList.add('hidden');
  },
  shell() {
    const u = S.user, N = NAV[u.role], bn = N.items.slice(0, 4);
    const link = ([n, l, i]) => `<a href="#/${n}" data-nav="${n}" class="nav-i flex items-center gap-space-sm px-space-md py-space-sm text-on-surface-variant hover:text-primary hover:bg-surface-variant/50 transition-colors border-l-[3px] border-transparent font-body-md text-body-md">${ic(i, 'text-xl')}<span class="flex-1">${l}</span><span data-badge="${n}" class="hidden min-w-[20px] h-5 px-1.5 rounded-full bg-secondary-container text-on-secondary-container font-caption-sm text-caption-sm items-center justify-center"></span></a>`;
    $('#app').innerHTML = `
    <style>.active-nav{background:color-mix(in srgb,var(--c-primary-container) 12%,#fff)!important;color:var(--c-primary-container)!important;border-left-color:var(--c-primary-container)!important;font-weight:600}</style>
    <aside id="side" class="sim-dash fixed left-0 top-0 h-full w-[220px] bg-white border-r border-outline-variant/30 z-50 flex flex-col justify-between -translate-x-full lg:translate-x-0 transition-transform duration-200 shadow-xl lg:shadow-none">
      <div class="flex flex-col overflow-y-auto">
        <div class="h-16 px-space-md flex items-center gap-space-sm bg-white shrink-0">${logoHtml('h-9 w-9 rounded-lg bg-white p-0.5')}<div class="flex flex-col"><span class="font-title-md text-title-md text-primary leading-tight">SIM-PKL</span><span data-brand-name class="font-caption-sm text-caption-sm text-on-surface-variant tracking-wider uppercase truncate max-w-[130px]">${esc(S.cfg.nama_institusi || 'SMK')}</span></div></div>
        <nav class="flex flex-col py-space-sm space-y-space-xs"><div class="px-space-md pt-space-xs pb-space-xs font-caption-sm text-caption-sm uppercase text-outline tracking-wider">${N.grup}</div>${N.items.map(link).join('')}</nav>
      </div>
      <div class="border-t border-outline-variant/40"><div class="px-space-md pb-3 flex items-center gap-2 font-caption-sm text-caption-sm text-outline">${ic('school', 'text-base')}SIM-PKL v1.2</div></div>
    </aside>
    <div id="ov" data-a="app.menu" class="hidden fixed inset-0 bg-black/40 z-40 lg:hidden"></div>
    <div id="shell" class="sim-dash lg:pl-[220px] min-h-screen flex flex-col">
      <header class="sticky top-0 z-30 h-16 bg-surface-container-lowest/95 backdrop-blur border-b border-outline-variant/40 px-gutter-mobile lg:px-margin flex items-center justify-between pt-safe">
        <div class="flex items-center gap-2 min-w-0"><button data-a="app.menu" class="lg:hidden w-10 h-10 -ml-2 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Menu">${ic('menu')}</button>
          <div class="hidden sm:flex items-center gap-1.5 font-body-md text-body-md text-on-surface-variant"><span>Sistem PKL</span><span class="text-outline-variant">/</span><span class="text-on-surface font-semibold" id="ttl"></span></div><span class="sm:hidden font-title-md text-title-md text-primary truncate" id="ttl2">SIM-PKL</span></div>
        <div class="flex items-center gap-2 sm:gap-3">
          <span class="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-variant font-caption-sm text-caption-sm text-on-surface-variant"><span class="w-2 h-2 rounded-full bg-[#22c55e]"></span>TA ${esc(S.cfg.tahun_akademik || '')}</span>
          <div class="relative"><button data-a="notif.toggle" class="relative w-10 h-10 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Notifikasi">${ic('notifications')}<span id="nb" class="hidden absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-secondary-container text-on-secondary-container font-caption-sm text-[10px] items-center justify-center"></span></button><div id="np" class="hidden absolute right-0 top-12 w-[min(92vw,360px)] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 overflow-hidden up"></div></div>
          <div class="h-8 w-px bg-outline-variant/50 hidden sm:block"></div>
          <button data-a="akun.open" class="flex items-center gap-2 rounded-full pr-2 hover:bg-surface-container transition" aria-label="Akun saya"><span id="topav">${avatarU(u, 'w-10 h-10')}</span><div class="hidden sm:flex flex-col leading-tight max-w-[160px] text-left"><span class="font-label-md text-label-md truncate">${esc(u.nama)}</span><span class="font-caption text-caption text-on-surface-variant">${ROLE_LABEL[u.role]}</span></div></button>
        </div>
      </header>
      <main id="view" class="flex-1 px-gutter-mobile lg:px-margin py-space-lg pb-28 lg:pb-space-xl max-w-[1440px] w-full mx-auto"></main>
    </div>
    <nav id="bnav" class="sim-dash lg:hidden fixed bottom-0 inset-x-0 z-40 bg-primary-container border-t border-white/10 flex pb-safe shadow-[0_-2px_8px_rgba(0,0,0,.05)]">${bn.map(([n, l, i]) => `<a href="#/${n}" data-nav="${n}" class="bn flex-1 flex flex-col items-center gap-0.5 py-2 text-white/75 font-caption-sm text-caption-sm">${ic(i, 'text-2xl')}<span class="truncate max-w-[72px]">${l.replace(/^Dashboard.*/, 'Beranda').replace('Validasi Logbook', 'Logbook').replace('Bimbingan Laporan', 'Bimbingan').replace('Transkrip Nilai', 'Nilai').replace('Plotting Pembimbing', 'Plotting')}</span></a>`).join('')}</nav>`;
    $('#app').insertAdjacentHTML('beforeend', '<style>.bn.active-nav{background:rgba(255,255,255,.16)!important;color:#fff!important;border-left-color:transparent!important;border-radius:14px}.bn.active-nav span.material-symbols-outlined{font-variation-settings:"FILL" 1}</style>');
    $$('[data-nav]').forEach(a => { a.addEventListener('pointerenter', () => App.prefetch(a.dataset.nav)); a.addEventListener('touchstart', () => App.prefetch(a.dataset.nav), { passive: true }); });
    App.badges();
  },
  refreshAvatar() { const t = $('#topav'); if (t && S.user) t.innerHTML = avatarU(S.user, 'w-10 h-10'); },
  async fetchFoto() {
    if (!S.user || !S.user.punya_foto) { S.foto = ''; App.refreshAvatar(); return; }
    try { const d = await API.call('user.foto.get', {}); S.foto = d.foto || ''; localStorage.setItem('pkl_foto', JSON.stringify({ id: S.user.id, foto: S.foto })); App.refreshAvatar(); } catch (_) { /* biarkan inisial */ }
  },
  prefetch(name) { const p = Pages[name === 'dashboard' ? 'dash_' + S.user.role : name]; if (p) try { API.prefetch(p.calls([])); } catch (_) { /* halaman butuh parameter */ } },
  badges() {
    const r = S.user.role, d = (API.__d || {}); const b = {};
    if (r === 'dosen') b.antrean = d.menunggu; if (r === 'lapangan') b.logbook = d.menunggu;
    $$('[data-badge]').forEach(el => { const v = b[el.dataset.badge]; el.classList.toggle('hidden', !v); el.classList.toggle('inline-flex', !!v); el.textContent = v || ''; });
  },
  notifUI() {
    const n = S.notif, b = $('#nb'); if (!b) return;
    b.classList.toggle('hidden', !n.unread); b.classList.toggle('inline-flex', !!n.unread); b.textContent = n.unread > 9 ? '9+' : n.unread;
    const adm = !!S.user;
    $('#np').innerHTML = `<div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-outline-variant/40"><span class="font-title-md text-title-md text-primary">Notifikasi</span><span class="flex items-center gap-3">${n.unread ? `<button data-a="notif.all" class="font-caption text-caption text-secondary font-semibold hover:underline">Tandai semua dibaca</button>` : ''}${adm && n.items.length ? `<button data-a="notif.hapus-semua" class="font-caption text-caption text-error font-semibold hover:underline">Hapus semua</button>` : ''}</span></div><div class="max-h-[60vh] overflow-y-auto">${n.items.length ? n.items.map(i => `<a href="${esc(i.link || '#/dashboard')}" data-a="notif.open" data-id="${i.id}" class="flex gap-3 px-4 py-3 hover:bg-surface-container ${i.dibaca ? '' : 'bg-primary-fixed/30'}"><span class="mt-1.5 w-2 h-2 rounded-full shrink-0 ${i.dibaca ? 'bg-transparent' : 'bg-secondary-container'}"></span><span class="min-w-0"><span class="block font-body-md text-body-md">${esc(i.pesan)}</span><span class="block font-caption text-caption text-on-surface-variant">${fWkt(i.created_at)}</span></span></a>`).join('') : empty('notifications_off', 'Belum ada notifikasi.')}</div>`;
    if (adm) $$('#np a[data-id]').forEach(a => { const w = document.createElement('div'); w.className = 'flex items-stretch border-b border-outline-variant/20 last:border-0'; a.parentNode.insertBefore(w, a); a.classList.add('flex-1', 'min-w-0'); w.appendChild(a); w.insertAdjacentHTML('beforeend', `<button data-a="notif.hapus" data-id="${a.dataset.id}" class="px-3 shrink-0 text-outline hover:text-error transition" aria-label="Hapus notifikasi" title="Hapus">${ic('delete', 'text-xl')}</button>`); });
  },
  /** Polling adaptif: berhenti saat tab tersembunyi, melambat saat pengguna diam. */
  tick() {
    clearTimeout(App.poll);
    const idle = Date.now() - (App.lastAct || 0) > 120000, ms = document.visibilityState !== 'visible' ? 0 : idle ? 180000 : 60000;
    if (!S.token) return;
    if (ms) API.raw('batch', null, [{ action: 'notif.poll' }, ...(S.user.role === 'dosen' || S.user.role === 'lapangan' ? [{ action: 'dash.get' }] : [])]).then(o => {
      if (o[0].success) { S.notif = o[0].data; App.notifUI(); }
      if (o[1] && o[1].success) { API.__d = { menunggu: (o[1].data.stat || {}).menunggu }; App.badges(); API.seed('dash.get', {}, o[1].data); }
    }).catch(() => { }).finally(() => { App.poll = setTimeout(App.tick, ms); });
    else App.poll = setTimeout(App.tick, 15000);
  },
  async masuk(d) {
    S.token = d.token; S.user = d.user; localStorage.setItem('pkl_t', d.token); localStorage.setItem('pkl_u', JSON.stringify(d.user));
    $('#updbar') && $('#updbar').remove();
    history.replaceState(null, '', '#/dashboard'); App.boot();
  },
  google(cid) {
    const init = () => {
      window.google.accounts.id.initialize({ client_id: cid, callback: r => H.loginGoogle(r.credential) });
      window.google.accounts.id.renderButton($('#gbtn'), { theme: 'outline', size: 'large', width: 340, text: 'signin_with', locale: 'id' });
      $('#gwrap').classList.remove('hidden');
    };
    if (window.google && window.google.accounts) return init();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init; document.head.appendChild(s);
  },
  verifikasi(token) {
    const wrap = inner => `<main class="min-h-screen flex flex-col items-center justify-center px-gutter-mobile py-space-xl bg-surface-container-low"><div class="w-full max-w-[460px] flex flex-col gap-space-md up"><div class="flex flex-col items-center text-center gap-1"><img src="./icon-192.png" alt="" class="w-14 h-14 rounded-xl shadow-md"><h1 class="font-headline-md text-headline-md text-primary">Verifikasi Dokumen SIM-PKL</h1></div>${inner}<a href="#/dashboard" class="text-center font-label-md text-label-md text-primary hover:underline">Buka aplikasi SIM-PKL</a></div></main>`;
    $('#app').innerHTML = wrap('<div class="skel h-56 rounded-xl"></div>');
    API.raw('verify', { token: token || '' }).then(d => {
      if (!d.valid) { $('#app').innerHTML = wrap(card(`<div class="flex flex-col items-center text-center gap-2 py-4"><span class="w-16 h-16 rounded-full bg-[#fee2e2] text-error flex items-center justify-center">${ic('gpp_bad', 'text-4xl')}</span><div class="font-headline-sm text-headline-sm text-error">Dokumen tidak ditemukan</div><p class="font-body-md text-body-md text-on-surface-variant">Kode QR tidak terdaftar. Dokumen ini mungkin palsu atau kode salah ketik.</p></div>`)); return; }
      const row = (k, v) => `<div class="flex gap-3 py-2 border-b border-outline-variant/30 last:border-0"><span class="w-32 shrink-0 text-on-surface-variant font-body-md text-body-md">${k}</span><span class="font-label-md text-label-md min-w-0 break-words">${esc(v || '-')}</span></div>`;
      $('#app').innerHTML = wrap(card(`<div class="flex flex-col items-center text-center gap-2 pb-4 border-b border-outline-variant/40"><span class="w-16 h-16 rounded-full bg-[#dcfce7] text-[#166534] flex items-center justify-center">${ic('verified_user', 'text-4xl fill-1')}</span><div class="font-headline-sm text-headline-sm text-[#166534]">Dokumen Sah & Terdaftar</div><p class="font-caption text-caption text-on-surface-variant">${esc(d.institusi)}</p></div>
        <div class="mt-3">${row('Nama', d.nama)}${row('NIS', d.nim)}${row('Jurusan', d.prodi)}${row('Instansi PKL', d.instansi)}${row('Periode', d.periode)}${row('Laporan disetujui', d.bab_acc + ' dari 5 bab')}${d.nilai ? row('Nilai akhir', d.nilai.final.toFixed(2) + ' (' + d.nilai.huruf + ')') : row('Nilai akhir', 'Belum diterbitkan')}${row('Tanggal terbit', fTgl(d.tanggal))}</div>
        ${d.sesuai ? '' : `<div class="mt-3 bg-[#fff4e0] text-[#854d0e] rounded-lg p-3 font-body-md text-body-md flex gap-2">${ic('warning', 'text-xl')}Nilai pada sistem telah berubah setelah dokumen ini dicetak. Mintalah dokumen terbaru kepada koordinator.</div>`}`));
    }).catch(e => { $('#app').innerHTML = wrap(errBox(e.message)); });
  },
  async boot() {
    try { const f = JSON.parse(localStorage.getItem('pkl_foto') || 'null'); S.foto = (f && S.user && f.id === S.user.id) ? f.foto : ''; } catch (_) { S.foto = ''; }
    // Sekali panggil: boot + halaman aktif digabung otomatis oleh batcher (satu round-trip).
    const p = API.swr('boot', {}, (d, cache, err) => {
      if (err || !d) return;
      S.user = Object.assign(S.user || {}, d.user); S.cfg = d.cfg; S.notif = d.notif; localStorage.setItem('pkl_u', JSON.stringify(S.user));
      API.seed('dash.get', {}, d.dash); App.notifUI(); App.badges(); App.fetchFoto();
      const dd = d.dash && d.dash.stat; if (dd) { API.__d = { menunggu: dd.menunggu }; App.badges(); }
    }, { ttl: 0 });
    App.go();
    // prefetch halaman lain saat browser idle
    (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => NAV[S.user.role].items.slice(1).forEach(([n], i) => setTimeout(() => App.prefetch(n), i * 400)));
    App.lastAct = Date.now(); App.tick();
  },
  updBanner() {
    if (!_updWaiting || $('#updbar')) return;
    document.body.insertAdjacentHTML('beforeend', `<div id="updbar" class="fixed top-0 inset-x-0 z-[150] bg-primary text-on-primary px-4 pt-safe pb-3 flex items-center gap-3 shadow-lg up"><span class="flex items-center gap-2 pt-3 flex-1 min-w-0 font-body-md text-body-md">${ic('system_update', 'text-2xl shrink-0')}<span class="truncate">Pembaruan SIM-PKL tersedia.</span></span><button data-a="pwa.perbarui" class="mt-3 px-3 py-1.5 rounded-md bg-secondary-container text-on-secondary-container font-label-md text-label-md shrink-0">Perbarui</button></div>`);
  },
  login() {
    $('#app').innerHTML = `<main class="min-h-[100dvh] relative flex items-center justify-center px-4 py-10 pt-safe pb-safe" style="background:linear-gradient(160deg,var(--c-primary-container) 0%,var(--c-primary) 100%)">
      <div class="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true"><span class="absolute -top-28 -left-28 w-96 h-96 rounded-full bg-white/10"></span><span class="absolute -bottom-36 -right-24 w-[28rem] h-[28rem] rounded-full bg-white/10"></span></div>
      <div class="relative w-full max-w-[400px] up">
        <div class="bg-white rounded-3xl shadow-2xl p-8 flex flex-col gap-6">
          <div class="flex flex-col items-center text-center gap-3">
            ${logoHtml('w-20 h-20 rounded-2xl shadow-md p-1')}
            <div><h1 class="font-headline-md text-headline-md text-primary tracking-tight">SIM-PKL</h1><p data-brand-name class="font-caption text-caption text-on-surface-variant mt-1">${esc(brand().nama || 'Sistem Informasi Praktik Kerja Lapangan')}</p></div>
          </div>
          <div id="gwrap" class="hidden flex flex-col gap-3"><div id="gbtn" class="flex justify-center min-h-[44px]"></div><div class="relative flex items-center justify-center"><div class="w-full h-px bg-outline-variant/50"></div><span class="absolute bg-white px-3 font-caption text-caption text-on-surface-variant">atau</span></div></div>
          <form data-form="login" class="flex flex-col gap-4" autocomplete="on">
            ${field('NIS / NIP atau Email', `<div class="relative">${ic('badge', 'absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none')}<input class="${INP} pl-10" name="id" required autocomplete="username" placeholder="Contoh: 20240001 atau nama@sekolah.sch.id"></div>`, { req: true })}
            ${field('Kata Sandi', `<div class="relative">${ic('lock', 'absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none')}<input class="${INP} pl-10 pr-11" id="pw" name="password" type="password" required autocomplete="current-password" placeholder="Masukkan kata sandi"><button type="button" data-a="pw.toggle" class="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-md text-on-surface-variant hover:text-on-surface flex items-center justify-center" aria-label="Tampilkan sandi"><span class="material-symbols-outlined text-xl">visibility</span></button></div>`, { req: true })}
            <div id="lerr" class="hidden bg-error-container text-on-error-container rounded-lg px-3 py-2 font-body-md text-body-md flex items-start gap-2">${ic('error', 'text-lg')}<span></span></div>
            <button type="submit" class="${BTN}${KIND.primary} min-h-[48px] font-title-md text-title-md w-full rounded-xl">Masuk <span class="material-symbols-outlined text-lg">arrow_forward</span></button>
          </form>
          <p class="text-center font-caption-sm text-caption-sm text-on-surface-variant">Lupa kata sandi? Hubungi Koordinator PKL.</p>
          <div id="pasangbox" class="flex flex-col items-center"></div>
        </div>
        <p class="text-center font-caption-sm text-caption-sm text-white/70 mt-6">SIM-PKL v1.6</p>
      </div></main>`;
    API.raw('auth.config', {}).then(c => { applyBrand(c); if (c && c.googleClientId && $('#gwrap')) App.google(c.googleClientId); }).catch(() => { });
    App.updBanner();
    App.pasangUI();
  }
};
H['pw.toggle'] = el => { const i = $('#pw'), s = el.firstElementChild; i.type = i.type === 'password' ? 'text' : 'password'; s.textContent = i.type === 'password' ? 'visibility' : 'visibility_off'; };
H.login = async f => {
  const b = $('button[type=submit]', f), er = $('#lerr'); er.classList.add('hidden');
  const old = b.innerHTML; b.disabled = true; b.innerHTML = `${ic('progress_activity', 'spin')} Memeriksa…`;
  try {
    const d = await API.raw('auth.login', { id: f.id.value, password: f.password.value });
    App.masuk(d);
  } catch (e) { er.classList.remove('hidden'); er.querySelector('span:last-child').textContent = e.message; b.disabled = false; b.innerHTML = old; f.password.select(); }
};
H.loginGoogle = async credential => {
  const er = $('#lerr'); if (er) er.classList.add('hidden');
  try { App.masuk(await API.raw('auth.google', { credential })); }
  catch (e) { if (er) { er.classList.remove('hidden'); er.querySelector('span:last-child').textContent = e.message; } }
};
H['akun.open'] = () => {
  const u = S.user;
  UI.modal(`${UI.head('Akun Saya', 'account_circle')}<div class="p-space-md flex flex-col gap-space-md">
    <div class="flex items-center gap-3">${avatar(u.nama, 'w-14 h-14')}<div class="min-w-0"><div class="font-title-md text-title-md truncate">${esc(u.nama)}</div><div class="font-caption text-caption text-on-surface-variant">${ROLE_LABEL[u.role]}${u.nim_nip ? ' • ' + esc(u.nim_nip) : ''}</div>${u.email ? `<div class="font-caption text-caption text-on-surface-variant truncate">${esc(u.email)}</div>` : ''}</div></div>
    <div class="flex items-center gap-4 border-t border-outline-variant/40 pt-space-md">${avatarU(u, 'w-16 h-16')}<div class="flex-1 min-w-0"><div class="font-title-md text-title-md text-primary">Foto Profil</div><p class="font-caption text-caption text-on-surface-variant">JPG atau PNG, otomatis diperkecil.</p><div class="flex flex-wrap gap-2 mt-2"><label class="${BTN}${KIND.secondary} min-h-[36px] px-3 cursor-pointer">${ic('photo_camera', 'text-lg')}<span>${S.user.punya_foto ? 'Ganti foto' : 'Unggah foto'}</span><input type="file" accept="image/*" class="hidden" data-ch="akun.foto"></label>${S.user.punya_foto ? btn('Hapus foto', { a: 'akun.fotohapus', kind: 'danger2', cls: 'min-h-[36px] px-3', icon: 'delete' }) : ''}</div></div></div>
      <form data-form="akun.save" class="flex flex-col gap-3 border-t border-outline-variant/40 pt-space-md"><h3 class="font-title-md text-title-md text-primary flex items-center gap-2">${ic('lock_reset', 'text-xl')}Ganti Kata Sandi</h3>
      ${field('Kata sandi saat ini', inp('lama', { type: 'password', req: true, extra: 'autocomplete="current-password"' }), { req: true })}
      ${field('Kata sandi baru', inp('baru', { type: 'password', req: true, extra: 'autocomplete="new-password" minlength="8"' }), { req: true, hint: 'min. 8 karakter, huruf + angka' })}
      ${field('Ulangi kata sandi baru', inp('ulang', { type: 'password', req: true, extra: 'autocomplete="new-password"' }), { req: true })}
      <div id="akun-err" class="hidden text-error font-body-md text-body-md"></div>
      ${btn('Simpan Kata Sandi', { type: 'submit', icon: 'save' })}<p class="font-caption text-caption text-on-surface-variant flex gap-1">${ic('info', 'text-base')}Setelah diganti, perangkat lain yang sedang masuk akan keluar otomatis.</p></form>
    <div id="pasangbox" class="flex flex-col gap-2"></div>
    <button data-a="app.logout" class="${BTN}${KIND.secondary} w-full">${ic('logout', 'text-lg')}Keluar</button></div>`);
  App.pasangUI();
};
H['akun.foto'] = async el => {
  const f = el.files[0]; el.value = ''; if (!f) return;
  if (!/^image\//.test(f.type)) return UI.toast('Pilih berkas gambar (JPG atau PNG).', 'error');
  try {
    const url = await resizeImg(f, 256, 'image/jpeg', .86);
    await API.write('user.foto.set', { foto: url });
    S.foto = url; S.user.punya_foto = true; localStorage.setItem('pkl_u', JSON.stringify(S.user)); localStorage.setItem('pkl_foto', JSON.stringify({ id: S.user.id, foto: url }));
    App.refreshAvatar(); UI.close(); UI.toast('Foto profil diperbarui.', 'success');
  } catch (e) { UI.toast(e.message, 'error'); }
};
H['akun.fotohapus'] = async () => {
  try {
    await API.write('user.foto.set', { foto: '' });
    S.foto = ''; S.user.punya_foto = false; localStorage.setItem('pkl_u', JSON.stringify(S.user)); localStorage.removeItem('pkl_foto');
    App.refreshAvatar(); UI.close(); UI.toast('Foto profil dihapus.', 'success');
  } catch (e) { UI.toast(e.message, 'error'); }
};
H['akun.save'] = async f => {
  const er = $('#akun-err'), tampil = m => { er.textContent = m; er.classList.remove('hidden'); };
  er.classList.add('hidden');
  if (f.baru.value.length < 8) return tampil('Kata sandi baru minimal 8 karakter.');
  if (!/[A-Za-z]/.test(f.baru.value) || !/\d/.test(f.baru.value)) return tampil('Kata sandi baru harus memuat huruf dan angka.');
  if (f.baru.value !== f.ulang.value) return tampil('Konfirmasi kata sandi tidak sama.');
  await UI.busy($('button[type=submit]', f), async () => {
    try { const d = await API.write('user.sandi', { lama: f.lama.value, baru: f.baru.value }); S.token = d.token; localStorage.setItem('pkl_t', d.token); UI.close(); UI.toast('Kata sandi berhasil diganti.', 'success'); }
    catch (e) { tampil(e.message); }
  }, 'Menyimpan…');
};
H['app.logout'] = async () => { if (await UI.confirm('Keluar dari SIM-PKL di perangkat ini?', { ok: 'Keluar', title: 'Keluar' })) App.logout(); };
H['app.menu'] = () => { $('#side').classList.toggle('translate-x-0'); $('#ov').classList.toggle('hidden'); };
H['app.refresh'] = () => { API.invalidate(); App.refresh(); };
H['notif.toggle'] = () => { App.notifUI(); $('#np').classList.toggle('hidden'); };
H['notif.open'] = el => { $('#np').classList.add('hidden'); const it = S.notif.items.find(i => i.id === el.dataset.id); if (it && !it.dibaca) { it.dibaca = true; S.notif.unread = Math.max(0, S.notif.unread - 1); App.notifUI(); API.write('notif.baca', { ids: [it.id] }).catch(() => { }); } };
H['notif.hapus'] = el => { const id = el.dataset.id, it = S.notif.items.find(i => i.id === id); S.notif.items = S.notif.items.filter(i => i.id !== id); if (it && !it.dibaca) S.notif.unread = Math.max(0, S.notif.unread - 1); App.notifUI(); API.write('notif.hapus', { ids: [id] }).catch(e => { UI.toast('Gagal menghapus notifikasi: ' + (e.message || 'coba lagi'), 'error'); App.tick(); }); };
H['notif.hapus-semua'] = async () => { if (!await UI.confirm('Hapus semua notifikasi Anda? Tindakan ini tidak dapat dibatalkan.', { ok: 'Ya, hapus', danger: true })) return; S.notif.items = []; S.notif.unread = 0; App.notifUI(); API.write('notif.hapus', { semua: true }).catch(e => { UI.toast('Gagal menghapus notifikasi: ' + (e.message || 'coba lagi'), 'error'); App.tick(); }); };
H['notif.all'] = () => { S.notif.items.forEach(i => { i.dibaca = true; }); S.notif.unread = 0; App.notifUI(); API.write('notif.baca', { semua: true }).catch(() => { }); };
document.addEventListener('click', e => { if (!e.target.closest('#np') && !e.target.closest('[data-a="notif.toggle"]')) { const p = $('#np'); if (p) p.classList.add('hidden'); } });
['pointerdown', 'keydown', 'scroll'].forEach(ev => window.addEventListener(ev, () => { App.lastAct = Date.now(); }, { passive: true }));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.token) { clearTimeout(App.poll); App.tick(); } });
window.addEventListener('hashchange', () => App.go());
/* Tampilan tetap sesuai ukuran perangkat: nonaktifkan zoom (cubit, Ctrl+scroll, Ctrl+/−/0) */
['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
document.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0', 'Add', 'Subtract'].includes(e.key)) e.preventDefault(); });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
window.addEventListener('offline', () => UI.toast('Anda offline — menampilkan data tersimpan.', 'warning'));
window.addEventListener('online', () => { UI.toast('Kembali online.', 'success'); if (S.token) App.refresh(); });

/* PWA: service worker + notifikasi pembaruan (hanya ditampilkan di halaman login) */
let _updWaiting = null;
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then(reg => {
      const tandai = w => { if (w && navigator.serviceWorker.controller) { _updWaiting = w; if (!S.token || !S.user) App.updBanner(); } };
      if (reg.waiting) tandai(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing; if (!w) return;
        w.addEventListener('statechange', () => { if (w.state === 'installed') tandai(reg.waiting || w); });
      });
      setInterval(() => reg.update().catch(() => { }), 60 * 60 * 1000);
    }).catch(() => { });
  });
  let _reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!_reloaded) { _reloaded = true; location.reload(); } });
}
H['pwa.perbarui'] = () => { if (_updWaiting) _updWaiting.postMessage({ type: 'SKIP_WAITING' }); else location.reload(); };
let _inst;
const sudahTerpasang = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
/** Tombol / petunjuk pasang: tampil di halaman login dan di menu Akun Saya (desktop & ponsel). */
App.pasangUI = () => {
  const el = $('#pasangbox'); if (!el) return;
  if (sudahTerpasang()) { el.innerHTML = ''; return; }
  if (_inst) { el.innerHTML = btn('Pasang SIM-PKL ke perangkat', { a: 'pwa.pasang', icon: 'install_mobile', kind: 'primary', cls: 'w-full' }); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const teks = ios
    ? 'Di iPhone/iPad: buka halaman ini di Safari, ketuk ikon Bagikan, lalu pilih "Tambah ke Layar Utama".'
    : 'Di Chrome atau Edge: klik ikon pasang (⊕) di kolom alamat, atau menu ⋮ lalu "Instal SIM-PKL". Jika ikon tidak ada, pastikan aplikasi dibuka lewat https (bukan file dari komputer).';
  el.innerHTML = `<p class="font-caption text-caption text-on-surface-variant flex gap-1 text-left">${ic('install_mobile', 'text-base shrink-0')}<span>${teks}</span></p>`;
};
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); _inst = e; App.pasangUI(); });
window.addEventListener('appinstalled', () => { _inst = null; App.pasangUI(); });
H['pwa.pasang'] = async () => { if (!_inst) return; _inst.prompt(); await _inst.userChoice; _inst = null; App.pasangUI(); };

/** Splash screen: tampil 5 detik setiap aplikasi dibuka; logo & nama mengikuti pengaturan admin. */
function splash() {
  const b = brand(), el = document.createElement('div');
  el.id = 'splash';
  el.style.background = 'linear-gradient(160deg,var(--c-primary-container) 0%,var(--c-primary) 100%)';
  el.innerHTML = `<span class="sp-ring"></span><span class="sp-ring r2"></span>
    <div class="sp-logo"><img data-brand-logo src="${esc(b.logo || './icon-192.png')}" alt="Logo"></div>
    <div class="sp-title" data-brand-name>${esc(b.nama || 'SIM-PKL')}</div>
    <div class="sp-sub">SIM-PKL • Sistem Informasi Praktik Kerja Lapangan</div>
    <div class="sp-bar"><span></span></div>`;
  document.body.appendChild(el);
  setTimeout(() => { el.classList.add('sp-out'); setTimeout(() => el.remove(), 480); }, 5000);
}
document.addEventListener('DOMContentLoaded', () => {
  applyBrand(brand());
  API.raw('auth.config', {}).then(c => applyBrand(c)).catch(() => { });
  if (S.token && S.user) { App.boot(); return; }   // refresh di dalam aplikasi: langsung tanpa splash
  if (App.parse().name !== 'verifikasi') splash(); // splash hanya sebelum halaman login
  App.go();
});
