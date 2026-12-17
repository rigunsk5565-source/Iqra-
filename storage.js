/* Local storage layer: IndexedDB (papers, question bank) + LocalStorage (preferences). */
(function () {
  window.U = {
    uid: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    esc: s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    dl(name, text) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    },
    /* read an image file, shrink it so storage stays small, keep aspect ratio */
    img(f, max) {
      return new Promise((ok, no) => {
        if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) return no('Unsupported image. Use PNG, JPG or WebP.');
        if (f.size > 8e6) return no('Image is larger than 8 MB.');
        const r = new FileReader();
        r.onload = () => {
          const i = new Image();
          i.onload = () => {
            const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas');
            c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
            const x = c.getContext('2d'), png = f.type == 'image/png';
            if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
            x.drawImage(i, 0, 0, c.width, c.height);
            ok(c.toDataURL(png ? 'image/png' : 'image/jpeg', .9));
          };
          i.onerror = () => no('This image could not be read.');
          i.src = r.result;
        };
        r.onerror = () => no('This file could not be read.');
        r.readAsDataURL(f);
      });
    }
  };
  let dbp;
  function open() {
    if (!window.indexedDB) return Promise.reject(new Error('IndexedDB is not available in this browser or mode (private mode?)'));
    if (!dbp) dbp = new Promise((ok, no) => {
      const r = indexedDB.open('iqra-qpd', 1);
      r.onupgradeneeded = () => { ['papers', 'bank'].forEach(s => r.result.createObjectStore(s, { keyPath: 'id' })); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => { dbp = null; no(r.error); };
    });
    return dbp;
  }
  function tx(s, mode, fn) {
    return open().then(d => new Promise((ok, no) => {
      const t = d.transaction(s, mode), req = fn(t.objectStore(s));
      t.oncomplete = () => ok(req.result);
      t.onerror = t.onabort = () => no(t.error || new Error('Database transaction failed'));
    }));
  }
  window.DB = {
    all: s => tx(s, 'readonly', st => st.getAll()),
    get: (s, id) => tx(s, 'readonly', st => st.get(id)),
    put: (s, o) => tx(s, 'readwrite', st => st.put(o)),
    del: (s, id) => tx(s, 'readwrite', st => st.delete(id))
  };
  window.Pref = {
    get(k, d) { try { const v = localStorage.getItem('iqra.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('iqra.' + k, JSON.stringify(v)); } catch (e) { } }
  };
  window.Backup = {
    async exportAll() {
      const d = { app: 'iqra-qpd', v: 1, date: new Date().toISOString(), school: Pref.get('school', null), papers: await DB.all('papers'), bank: await DB.all('bank') };
      U.dl('iqra-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(d));
    },
    /* accepts a full backup or a single exported paper; returns number of papers imported */
    async importFile(f) {
      let o; try { o = JSON.parse(await f.text()); } catch (e) { throw new Error('This file is not valid JSON.'); }
      if (Array.isArray(o.papers)) {
        for (const p of o.papers) await DB.put('papers', p);
        for (const b of o.bank || []) await DB.put('bank', b);
        if (o.school) Pref.set('school', o.school);
        return o.papers.length;
      }
      if (o.qs && o.d) { o.id = U.uid(); o.name = (o.name || 'Paper') + ' (imported)'; await DB.put('papers', o); return 1; }
      throw new Error('This file is not an Iqra backup or paper file.');
    }
  };
})();
