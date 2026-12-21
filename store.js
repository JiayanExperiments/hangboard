// All saved data goes through this file. The rest of the app only calls Store.*,
// so a cloud version with accounts can replace the inside later.
//
// Every record: { id, kind, userId, createdAt, updatedAt, deletedAt, schema, data }
// kind: 'session' (one training), 'event' (hurt / better), 'setting'.
// userId stays null until accounts exist. Deleted records stay as markers for a future sync.
window.Store = (() => {
  const SCHEMA = 1, DB = 'hangboard', KINDS = ['session', 'event', 'setting'];
  let db = null;
  const cache = new Map();
  const num = (v, lo, hi, d) => { const n = Number(v); return v !== null && v !== '' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
  const str = (v, max) => String(v ?? '').slice(0, max);
  const one = (v, list, d) => list.includes(v) ? v : d;
  function clean(kind, d) {
    d = d && typeof d === 'object' ? d : {};
    if (kind === 'session') return { at: num(d.at, 0, 8e15, Date.now()), program: str(d.program, 40), board: str(d.board, 40), grip: str(d.grip, 40),
      hold: num(d.hold, 1, 600, 3), rest: num(d.rest, 0, 600, 7), done: Math.round(num(d.done, 0, 999, 0)), total: Math.round(num(d.total, 1, 999, 25)),
      feel: one(d.feel, ['easy', 'right', 'hard', 'hurt'], 'right'), note: str(d.note, 1000) };
    if (kind === 'event') return { at: num(d.at, 0, 8e15, Date.now()), type: one(d.type, ['hurt', 'better'], 'better') };
    return { title: str(d.title ?? '宝宝', 24), pet: str(d.pet ?? 'baby 😙🤓', 24), sound: d.sound !== false };
  }
  const open = () => new Promise((ok, no) => {
    const q = indexedDB.open(DB, 1);
    q.onupgradeneeded = () => q.result.createObjectStore('records', { keyPath: 'id' });
    q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
  });
  const write = list => new Promise((ok, no) => {
    if (!db) return no(new Error('Storage unavailable'));
    const t = db.transaction('records', 'readwrite');
    list.forEach(r => t.objectStore('records').put(r));
    t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error);
  });
  return {
    async init() {
      db = await open();
      const rows = await new Promise((ok, no) => {
        const q = db.transaction('records').objectStore('records').getAll();
        q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
      });
      rows.forEach(r => cache.set(r.id, r));
      try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {}
    },
    all: kind => [...cache.values()].filter(r => r.kind === kind && !r.deletedAt).map(r => ({ ...r.data, id: r.id })).sort((a, b) => a.at - b.at),
    settings: () => cache.get('settings')?.data || clean('setting', {}),
    async put(kind, id, data) {
      const old = cache.get(id), now = Date.now();
      const r = { id, kind, userId: old?.userId ?? null, createdAt: old?.createdAt ?? now, updatedAt: now, deletedAt: null, schema: SCHEMA, data: clean(kind, data) };
      cache.set(id, r); await write([r]);
    },
    async remove(id) {
      const old = cache.get(id); if (!old) return;
      const now = Date.now(), r = { ...old, updatedAt: now, deletedAt: now };
      cache.set(id, r); await write([r]);
    },
    newId: () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2),
    exportAll: () => JSON.stringify({ app: 'hangboard', schema: SCHEMA, exportedAt: new Date().toISOString(), records: [...cache.values()] }, null, 1),
    // Merges a backup into what is here. The newer copy of a record wins.
    async importAll(text) {
      const f = JSON.parse(text);
      if (f?.app !== 'hangboard' || !Array.isArray(f.records) || f.schema > SCHEMA) throw new Error('Not a usable backup');
      const add = [];
      for (const r of f.records) {
        if (!r || typeof r.id !== 'string' || !r.id || !KINDS.includes(r.kind)) continue;
        const up = num(r.updatedAt, 0, 8e15, 0), old = cache.get(r.id);
        if (old && old.updatedAt >= up) continue;
        add.push({ id: r.id.slice(0, 60), kind: r.kind, userId: null, createdAt: num(r.createdAt, 0, 8e15, up), updatedAt: up, deletedAt: r.deletedAt ? num(r.deletedAt, 0, 8e15, up) : null, schema: SCHEMA, data: clean(r.kind, r.data) });
      }
      await write(add); add.forEach(r => cache.set(r.id, r));
      return add.filter(r => r.kind === 'session' && !r.deletedAt).length;
    }
  };
})();
