/* Question editor + live preview. Question data is plain JSON, separate from layout (see pagination.js). */
(function () {
  const $ = s => document.querySelector(s), esc = U.esc;
  const E = window.Ed = { p: null, Z: 0, pi: 0, last: null, r: null, tm: 0 };
  const get = k => k.split('.').reduce((o, x) => o[x], E.p);
  const set = (k, v) => { const a = k.split('.'), l = a.pop(); a.reduce((o, x) => o[x], E.p)[l] = v; };

  E.nq = type => ({ id: U.uid(), type, text: '', instr: '', num: '', marks: '', lines: 0, opts: '', align: '', size: 100, subs: [], tbl: null, tb: 1, tal: 'left', tw: '', th: '', img: null });
  E.blank = tpl => {
    const s = Pref.get('school', { name: 'IQRA MODEL SCHOOL', addr: '', contact: '', logo: '', lp: 'left' });
    return { id: U.uid(), name: 'Untitled paper', status: 'draft', tpl, font: 'serif', ns: 'n', ss: 'a', lp: s.lp || 'left', logo: s.logo || '', foot: 1, created: Date.now(), mod: Date.now(),
      fmt: { m: '', fs: 100, gap: 2.6, cut: 1 },
      d: { school: s.name || 'IQRA MODEL SCHOOL', addr: s.addr || '', contact: s.contact || '', exam: 'Final Term Model Question', session: String(new Date().getFullYear()), cls: '', sec: '', subject: '', full: '', time: '', date: '', sN: 1, sR: 1, sS: 1 },
      qs: [E.nq('short')] };
  };
  E.open = p => { /* fill any missing fields (older or imported papers) */
    p.fmt = Object.assign({ m: '', fs: 100, gap: 2.6, cut: 1 }, p.fmt);
    p.d = Object.assign(E.blank('a4p').d, p.d);
    const base = E.nq('short'); p.qs.forEach(q => Object.keys(base).forEach(k => { if (q[k] === undefined) q[k] = base[k]; }));
    E.p = p; E.Z = 0; E.pi = 0; App.show('ed'); rf(); tab('edit'); rp();
  };
  E.save = () => DB.put('papers', E.p).then(() => { $('#sv').textContent = 'Saved ' + new Date().toLocaleTimeString(); }).catch(e => { $('#sv').textContent = 'NOT saved: ' + e.message; });
  E.add = q => { q.id = U.uid(); E.p.qs.push(q); ch(1); };
  function ch(re) {
    E.p.mod = Date.now(); if (re) rf();
    $('#sv').textContent = 'Saving…'; clearTimeout(E.tm);
    E.tm = setTimeout(() => { rp(); E.save(); }, 350); /* autosave */
  }

  /* ---------- form ---------- */
  const f = (l, k, t = 'text', x = '') => `<label>${l}<input type="${t}" data-k="${k}" value="${esc(get(k))}" ${x}></label>`;
  const sel = (l, k, o) => `<label>${l}<select data-k="${k}">${o.map(v => `<option value="${v[0]}"${String(get(k)) == v[0] ? ' selected' : ''}>${v[1]}</option>`).join('')}</select></label>`;
  const ck = (l, k) => `<label class="ck"><input type="checkbox" data-k="${k}" data-c="1"${get(k) ? ' checked' : ''}>${l}</label>`;
  const qi = (l, k, v, t = 'text', x = '') => `<label>${l}<input type="${t}" data-q="${k}" value="${esc(v)}" ${x}></label>`;
  const qs = (l, k, v, o) => `<label>${l}<select data-q="${k}">${o.map(x => `<option value="${x[0]}"${String(v) == x[0] ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></label>`;
  const ALIGN = [['', 'Default'], ['left', 'Left'], ['center', 'Centre'], ['right', 'Right']];

  function qcard(q, i) {
    const hs = q.type == 'head';
    let h = `<div class="qc" data-id="${q.id}"><div class="qh"><b>${i + 1}</b><select data-q="type">${TYPES.map(t => `<option value="${t[0]}"${q.type == t[0] ? ' selected' : ''}>${t[1]}</option>`).join('')}</select>`
      + `<button class="sm" data-a="up" aria-label="Move up">↑</button><button class="sm" data-a="dn" aria-label="Move down">↓</button><button class="sm" data-a="dup" aria-label="Duplicate">⧉</button><button class="sm" data-a="bank" aria-label="Save to question bank">💾</button><button class="sm" data-a="del" aria-label="Delete">✕</button></div>`
      + `<textarea rows="${hs ? 1 : 2}" data-q="text" placeholder="${hs ? 'Section heading, e.g. ক-বিভাগ' : 'Type the question…'}">${esc(q.text)}</textarea>`;
    if (hs) return h + `<div class="g2" style="margin-top:6px">${qs('Alignment', 'align', q.align, ALIGN)}</div></div>`;
    h += qi('Instructions (optional)', 'instr', q.instr) + `<div class="g3">${qi('Marks', 'marks', q.marks, 'number', 'min="0" step="0.5"')}${qi('Answer lines', 'lines', q.lines, 'number', 'min="0" max="15"')}${qi('Manual number', 'num', q.num, 'text', 'placeholder="auto"')}</div>`
      + `<div class="g2">${qs('Alignment', 'align', q.align, ALIGN)}${qs('Text size', 'size', q.size, [[80, '80%'], [90, '90%'], [100, '100%'], [115, '115%'], [130, '130%'], [150, '150%']])}</div>`;
    if (q.type == 'mcq') h += `<label>Options (one per line)<textarea rows="3" data-q="opts">${esc(q.opts)}</textarea></label>`;
    if (q.type == 'match') h += `<label>Pairs (left | right, one per line)<textarea rows="3" data-q="opts">${esc(q.opts)}</textarea></label>`;
    h += q.subs.map((s, j) => `<div class="sr" data-i="${j}"><input data-s="text" placeholder="Sub-question ${j + 1}" value="${esc(s.text)}"><input data-s="marks" type="number" min="0" step="0.5" placeholder="Marks" value="${esc(s.marks)}"><button class="sm" data-a="ds" aria-label="Delete sub-question">✕</button></div>`).join('')
      + `<div class="btns"><button class="sm" data-a="as">+ Sub-question</button>${q.tbl ? '' : '<button class="sm" data-a="tbl">+ Table</button>'}${q.img ? '' : '<button class="sm" type="button" onclick="this.nextElementSibling.click()">+ Image</button><input type="file" data-img accept="image/png,image/jpeg,image/webp" hidden>'}</div>`;
    if (q.tbl) h += `<div class="tw"><div class="tg" style="grid-template-columns:repeat(${q.tbl[0].length},minmax(84px,1fr))">${q.tbl.map((r, ri) => r.map((c, ci) => `<input data-tr="${ri}" data-tc="${ci}" value="${esc(c)}">`).join('')).join('')}</div></div>`
      + `<div class="btns"><button class="sm" data-a="ar">+ Row</button><button class="sm" data-a="ac">+ Column</button><button class="sm" data-a="dr">− Row</button><button class="sm" data-a="dc">− Column</button><button class="sm" data-a="dt">Remove table</button></div>`
      + `<div class="g3">${qs('Cell align', 'tal', q.tal, ALIGN.slice(1))}${qi('Col widths %', 'tw', q.tw, 'text', 'placeholder="30,35,35"')}${qi('Row height mm', 'th', q.th, 'number', 'min="0"')}</div><label class="ck"><input type="checkbox" data-q="tb" data-c="1"${q.tb !== 0 ? ' checked' : ''}>Table borders</label>`;
    if (q.img) h += `<img class="imgp" src="${q.img.src}" alt=""><div class="g3"><label>Width %<input type="range" min="15" max="100" data-i="w" value="${q.img.w}"></label><label>Align<select data-i="al">${['left', 'center', 'right'].map(a => `<option${q.img.al == a ? ' selected' : ''}>${a}</option>`).join('')}</select></label><label>Caption<input data-i="cap" value="${esc(q.img.cap)}"></label></div><button class="sm" data-a="di">Remove image</button>`;
    return h + '</div>';
  }

  function rf() {
    const p = E.p, t = TPL[p.tpl];
    $('#form').innerHTML = `<div class="tb"><button data-f="b"><b>B</b></button><button data-f="i"><i>I</i></button><button data-f="u"><u>U</u></button><button data-f="ul">• List</button><select data-sym><option value="">Symbols…</option>${SYMS.map(s => `<option>${s}</option>`).join('')}</select></div>`
      + `<div class="card"><h3>Paper</h3>${f('Paper name', 'name')}<div class="g2">${sel('Status', 'status', [['draft', 'Draft'], ['final', 'Final']])}${sel('Template', 'tpl', Object.keys(TPL).map(k => [k, TPL[k].n]))}</div></div>`
      + `<div class="card"><h3>School header</h3>${f('School name', 'd.school')}${f('Address', 'd.addr')}${f('Contact', 'd.contact')}<div class="g2"><label>Logo (this paper)<input type="file" id="lg" accept="image/png,image/jpeg,image/webp"></label>${sel('Logo position', 'lp', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right'], ['none', 'No logo']])}</div></div>`
      + `<div class="card"><h3>Examination</h3>${f('Examination name', 'd.exam')}<div class="g2">${f('Session', 'd.session')}${f('Class', 'd.cls')}${f('Section', 'd.sec')}${f('Subject', 'd.subject')}${f('Full marks', 'd.full', 'number', 'min="0"')}${f('Time', 'd.time')}</div>${f('Date', 'd.date')}${ck('Show Name line', 'd.sN')}${ck('Show Roll line', 'd.sR')}${ck('Show Section line', 'd.sS')}</div>`
      + `<div class="card"><h3>Layout</h3><div class="g2">${sel('Font', 'font', [['serif', 'Noto Serif Bengali'], ['sans', 'Noto Sans Bengali']])}${sel('Question numbers', 'ns', NSTYLES)}${sel('Sub-question numbers', 'ss', NSTYLES)}${f('Margin mm (default ' + t.m + ')', 'fmt.m', 'number', 'min="3" max="30" step="0.5"')}${f('Font size %', 'fmt.fs', 'number', 'min="70" max="150"')}${f('Space between questions mm', 'fmt.gap', 'number', 'min="0" max="15" step="0.5"')}</div>${ck('Page numbers', 'foot')}${t.two ? ck('Cutting line between the two copies', 'fmt.cut') : ''}</div>`
      + p.qs.map(qcard).join('')
      + `<div class="card"><div class="qh"><select id="nt">${TYPES.map(x => `<option value="${x[0]}">${x[1]}</option>`).join('')}</select><button class="p" data-a="add">+ Add</button></div></div>`;
  }

  /* ---------- events ---------- */
  const form = () => $('#form');
  document.addEventListener('focusin', e => { if (e.target.matches('#form [data-q=text],#form [data-q=instr],#form [data-s=text],#form [data-tc],#form [data-i=cap],#form [data-q=opts]')) E.last = e.target; });
  document.addEventListener('input', e => {
    const el = e.target; if (!E.p || !el.closest('#form')) return;
    if (el.dataset.k) { set(el.dataset.k, el.dataset.c ? (el.checked ? 1 : 0) : el.value); if (el.dataset.k == 'd.school') { const s = Pref.get('school', {}); s.name = el.value; Pref.set('school', s); } ch(el.dataset.k == 'tpl'); return; }
    if (el.dataset.sym !== undefined) return;
    const c = el.closest('.qc'); if (!c) return; const q = E.p.qs.find(x => x.id == c.dataset.id); if (!q) return;
    if (el.dataset.q) { const k = el.dataset.q; q[k] = el.dataset.c ? (el.checked ? 1 : 0) : (k == 'lines' ? Math.max(0, Math.min(15, +el.value || 0)) : el.value); ch(k == 'type' || k == 'tal'); }
    else if (el.dataset.s) { q.subs[+el.closest('.sr').dataset.i][el.dataset.s] = el.value; ch(0); }
    else if (el.dataset.tr !== undefined) { q.tbl[+el.dataset.tr][+el.dataset.tc] = el.value; ch(0); }
    else if (el.dataset.i) { q.img[el.dataset.i] = el.dataset.i == 'w' ? +el.value : el.value; ch(0); }
  });
  document.addEventListener('change', e => {
    const el = e.target; if (!E.p || !el.closest('#form')) return;
    if (el.matches('[data-sym]')) { if (el.value) ins(el.value); el.value = ''; return; }
    if (el.id == 'lg' && el.files[0]) U.img(el.files[0], 300).then(s => { E.p.logo = s; ch(0); App.toast('Logo updated'); }).catch(m => alert(m));
    if (el.matches('[data-img]') && el.files[0]) { const q = E.p.qs.find(x => x.id == el.closest('.qc').dataset.id); U.img(el.files[0], 1000).then(s => { q.img = { src: s, w: 60, al: 'center', cap: '' }; ch(1); }).catch(m => alert(m)); }
  });
  function fire(el) { el.dispatchEvent(new Event('input', { bubbles: true })); }
  function ins(txt) { const t = E.last; if (!t) return App.toast('Tap inside a text box first'); const s = t.selectionStart; t.value = t.value.slice(0, s) + txt + t.value.slice(t.selectionEnd); t.focus(); t.setSelectionRange(s + txt.length, s + txt.length); fire(t); }
  function fmt(k) {
    const t = E.last; if (!t) return App.toast('Tap inside a text box first');
    const s = t.selectionStart, e = t.selectionEnd, v = t.value;
    if (k == 'ul') { const a = v.lastIndexOf('\n', s - 1) + 1; let b = v.indexOf('\n', e); if (b < 0) b = v.length; t.value = v.slice(0, a) + v.slice(a, b).split('\n').map(l => /^- /.test(l) ? l : '- ' + l).join('\n') + v.slice(b); }
    else { t.value = v.slice(0, s) + `[${k}]` + v.slice(s, e) + `[/${k}]` + v.slice(e); t.focus(); t.setSelectionRange(s + 3, e + 3); }
    fire(t);
  }
  document.addEventListener('click', e => {
    if (!E.p) return;
    const fb = e.target.closest('#form [data-f]'); if (fb) return fmt(fb.dataset.f);
    const b = e.target.closest('#form [data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a == 'add') { E.p.qs.push(E.nq($('#nt').value)); return ch(1); }
    const c = b.closest('.qc'), qs = E.p.qs, i = qs.findIndex(x => x.id == c.dataset.id), q = qs[i];
    if (a == 'up' && i > 0) [qs[i - 1], qs[i]] = [qs[i], qs[i - 1]];
    if (a == 'dn' && i < qs.length - 1) [qs[i + 1], qs[i]] = [qs[i], qs[i + 1]];
    if (a == 'dup') { const n = JSON.parse(JSON.stringify(q)); n.id = U.uid(); qs.splice(i + 1, 0, n); }
    if (a == 'del') { if ((q.text || q.subs.length || q.tbl || q.img) && !confirm('Delete this block?')) return; qs.splice(i, 1); }
    if (a == 'bank') { DB.put('bank', { id: U.uid(), q: JSON.parse(JSON.stringify(q)), cls: E.p.d.cls, subject: E.p.d.subject, type: q.type, created: Date.now() }).then(() => App.toast('Saved to Question Bank')).catch(x => alert(x.message)); return; }
    if (a == 'as') q.subs.push({ text: '', marks: '' });
    if (a == 'ds') q.subs.splice(+b.closest('.sr').dataset.i, 1);
    if (a == 'tbl') q.tbl = [['', '', ''], ['', '', ''], ['', '', '']];
    if (a == 'ar') q.tbl.push(q.tbl[0].map(() => ''));
    if (a == 'ac') q.tbl.forEach(r => r.push(''));
    if (a == 'dr' && q.tbl.length > 1) q.tbl.pop();
    if (a == 'dc' && q.tbl[0].length > 1) q.tbl.forEach(r => r.pop());
    if (a == 'dt') q.tbl = null;
    if (a == 'di') q.img = null;
    ch(1);
  });
  $('#t1').onclick = () => tab('edit'); $('#t2').onclick = () => tab('prev');
  $('#back').onclick = () => App.go('saved');
  function tab(t) { $('#prev').classList.toggle('off', t == 'edit'); $('#t1').classList.toggle('on', t == 'edit'); $('#t2').classList.toggle('on', t == 'prev'); rp(1); if (t == 'prev') scrollTo(0, 0); }

  /* ---------- preview ---------- */
  function rp(second) {
    const p = E.p; if (!p || $('#v-ed').hidden) return;
    const t = TPL[p.tpl], host = $('#pages'), sw = sheetW(t);
    $('#ps').textContent = `@media print{@page{size:${sw}mm ${t.h}mm;margin:0}}`;
    const r = E.r = Pg.build(p, host);
    const imgs = [...host.querySelectorAll('img')];
    if (!second && imgs.some(i => !i.complete)) Promise.all(imgs.map(i => i.decode ? i.decode().catch(() => 0) : 0)).then(() => rp(1));
    const fit = Math.min(1, (($('#prev').clientWidth || innerWidth) - 28) / (sw * 3.7795));
    host.dataset.fit = fit; host.style.zoom = E.Z || fit;
    E.pi = Math.min(E.pi, host.children.length - 1);
    const tt = Marks.total(p), fm = +p.d.full;
    $('#info').textContent = `${t.n} · paper ${t.w}×${t.h} mm${t.two ? ' ×2 on a 297×210 mm sheet' : ''} · ${host.children.length} sheet${host.children.length > 1 ? 's' : ''} · marks ${tt}${fm ? ' / ' + fm : ''} · zoom ${Math.round((E.Z || fit) * 100)}%`;
    const c = Marks.issues(p);
    if (r.over) c.push(['e', 'One block is taller than a whole page. Shorten it, reduce its size or choose a larger template. Nothing has been removed.']);
    if (imgs.some(i => i.complete && !i.naturalWidth)) c.push(['e', 'An image could not be displayed. Remove it and upload it again.']);
    $('#chk').innerHTML = '<b>Pre-export checklist</b>' + (c.length ? c.map(x => `<div class="ck2 ${x[0]}">⚠ ${esc(x[1])}</div>`).join('') : '<div class="ck2 o">✓ All checks passed</div>');
  }
  E.rp = rp; E.fitNow = () => { E.Z = 0; rp(1); };
  const goPage = d => { const h = $('#pages').children; E.pi = Math.max(0, Math.min(h.length - 1, E.pi + d)); if (h[E.pi]) h[E.pi].scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const zoom = d => { const h = $('#pages'); E.Z = Math.max(.25, Math.min(2.5, (E.Z || +h.dataset.fit || 1) + d)); h.style.zoom = E.Z; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pv]'); if (!b || !E.p) return; const a = b.dataset.pv;
    if (a == 'zi') zoom(.1); if (a == 'zo') zoom(-.1); if (a == 'fit') E.fitNow();
    if (a == 'pp') goPage(-1); if (a == 'pn') goPage(1);
    if (a == 'draft') { E.p.status = 'draft'; E.save().then(() => App.toast('Draft saved')); }
    if (a == 'print' || a == 'pdf') Pdf.go(a);
    if (a == 'export') U.dl((E.p.name || 'paper').replace(/[^\w\u0980-\u09FF -]+/g, '_') + '.paper.json', JSON.stringify(E.p));
  });
  addEventListener('resize', () => { if (E.p && !$('#v-ed').hidden && !E.Z) rp(1); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (E.p) rp(1); });
})();
