'use strict';
/* ===== Lapisan API: SWR + dedupe in-flight + batcher + update optimistis (gas-scale-turbo) ===== */
const S = { token: localStorage.getItem('pkl_t') || '', user: JSON.parse(localStorage.getItem('pkl_u') || 'null'), cfg: {}, notif: { unread: 0, items: [] } };
const API = (() => {
  const mem = new Map(), inflight = new Map();
  let queue = [], timer = null, lastWrite = 0;
  const TTL = 45000, NS = () => 'pkl:' + (S.user ? S.user.id : 'anon') + ':';
  const kunci = (a, d) => a + '|' + JSON.stringify(d || {});
  const simpan = (k, e) => { try { localStorage.setItem(NS() + k, JSON.stringify(e)); } catch (_) { /* kuota penuh: abaikan */ } };

  async function raw(action, data, calls, ms) {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms || 45000);
    let res;
    try {
      res = await fetch(CONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, data, calls, token: S.token }), signal: ctl.signal });
    } catch (e) { throw new Error(e.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi.' : (navigator.onLine ? 'Tidak dapat terhubung ke server.' : 'Anda sedang offline.')); }
    finally { clearTimeout(tm); }
    let j; try { j = await res.json(); } catch (_) { throw new Error('Respons server tidak valid. Periksa GAS_URL dan deployment.'); }
    if (j.code === 401 && S.token) { App.logout(true); throw new Error(j.message); }
    if (!j.success) throw new Error(j.message || 'Permintaan gagal.');
    return j.data;
  }
  async function flush() {
    const q = queue; queue = []; timer = null;
    if (q.length === 1) { try { q[0].ok(await raw(q[0].a, q[0].d)); } catch (e) { q[0].no(e); } return; }
    try {
      const out = await raw('batch', null, q.map(x => ({ action: x.a, data: x.d })));
      if (out.some(o => o.code === 401)) { App.logout(true); }
      out.forEach((o, i) => o.success ? q[i].ok(o.data) : q[i].no(new Error(o.message || 'Gagal')));
    } catch (e) { q.forEach(x => x.no(e)); }
  }
  /** Baca: permintaan kembar menumpang promise yang sama; yang terjadi di tick sama digabung jadi 1 panggilan batch. */
  function fetchRead(k, a, d) {
    if (inflight.has(k)) return inflight.get(k);
    const p = new Promise((ok, no) => { queue.push({ a, d, ok, no }); if (!timer) timer = setTimeout(flush, 0); });
    inflight.set(k, p); const done = () => inflight.delete(k); p.then(done, done);
    return p;
  }
  function swr(a, d, cb, { ttl = TTL, cacheOnly = false } = {}) {
    const k = kunci(a, d); let ent = mem.get(k);
    if (!ent) { try { const s = localStorage.getItem(NS() + k); if (s) { ent = JSON.parse(s); mem.set(k, ent); } } catch (_) { /* abaikan */ } }
    if (ent) cb(ent.d, true);
    if (ent && (cacheOnly || (Date.now() - ent.t < ttl && ent.t > lastWrite))) return;
    fetchRead(k, a, d).then(x => {
      const berubah = !ent || JSON.stringify(ent.d) !== JSON.stringify(x), n = { d: x, t: Date.now() };
      mem.set(k, n); simpan(k, n); if (berubah) cb(x, false);
    }).catch(err => { if (!ent) cb(null, false, err); });
  }
  return {
    swr, raw,
    call: (a, d) => raw(a, d, null, 60000),
    write(a, d) { lastWrite = Date.now(); return raw(a, d, null, 120000).finally(() => { lastWrite = Date.now(); }); },
    seed(a, d, x) { const k = kunci(a, d), n = { d: x, t: Date.now() }; mem.set(k, n); simpan(k, n); },
    /** Ubah cache untuk update optimistis; fn(data) mengembalikan data baru atau mengubah in-place. */
    mutate(a, fn) { mem.forEach((e, k) => { if (k.startsWith(a + '|')) { const r = fn(e.d); if (r !== undefined) e.d = r; simpan(k, e); } }); },
    invalidate() { lastWrite = Date.now() + 1; },
    prefetch(calls) { calls.forEach(([a, d]) => swr(a, d, () => { })); },
    bersihkan() { mem.clear(); inflight.clear(); Object.keys(localStorage).filter(k => k.startsWith('pkl:')).forEach(k => localStorage.removeItem(k)); }
  };
})();
