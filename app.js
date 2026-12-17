/* App shell: navigation, dashboard, saved papers, question bank, templates, school settings, backup. */
(function () {
  const $ = s => document.querySelector(s), esc = U.esc;
  const VIEWS = ['home', 'tpls', 'saved', 'bank', 'set', 'ed'];
  const NAV = [['home', '🏠', 'Home'], ['new', '➕', 'New paper'], ['saved', '📁', 'Saved'], ['bank', '❓', 'Bank'], ['tpls', '📐', 'Templates'], ['set', '⚙️', 'Settings']];
  const A = window.App = { papers: [], err: '' };
  let tt = 0;
  A.toast = (m, ms) => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, ms || 2200); };
  A.show = v => { VIEWS.forEach(x => $('#v-' + x).hidden = x != v); document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v == v)); scrollTo(0, 0); };
  A.load = async () => { try { A.papers = (await DB.all('papers')).sort((a, b) => b.mod - a.mod); A.err = ''; } catch (e) { A.err = e.message; A.papers = []; } };
  A.go = async v => {
    if (v == 'new') return A.create(Pref.get('tpl', 'a4p'));
    await A.load(); ({ home, saved, bank, tpls, set })[v](); A.show(v);
  };
  A.create = async tpl => { Pref.set('tpl', tpl); const p = Ed.blank(tpl); try { await DB.put('papers', p); } catch (e) { A.err = e.message; alert('Could not save to the local database: ' + e.message + '\nYou can still edit, but nothing will be saved. See README → Troubleshooting.'); } Ed.open(p); };

  const plist = L => L.length ? L.map(p => `<div class="li"><div class="t"><b>${esc(p.name)}</b> ${p.status == 'final' ? '✓' : '<span class="mut">(draft)</span>'}<small>${TPL[p.tpl] ? TPL[p.tpl].n : ''} · ${esc(p.d.cls)} ${esc(p.d.subject)} · ${new Date(p.mod).toLocaleString()}</small></div>`
    + `<button class="sm p" data-act="edit" data-id="${p.id}">Edit</button><button class="sm" data-act="dup" data-id="${p.id}">Duplicate</button><button class="sm" data-act="exp" data-id="${p.id}">Export</button><button class="sm" data-act="del" data-id="${p.id}">Delete</button></div>`).join('') : '<p class="mut">No papers yet.</p>';

  function home() {
    const L = A.papers;
    $('#v-home').innerHTML = (A.err ? `<div class="card err"><b>Storage problem:</b> ${esc(A.err)}<br>See README → Troubleshooting → IndexedDB errors.</div>` : '')
      + `<div class="card"><h2>Iqra Question Paper Designer</h2><p class="mut">Type the questions. The app does the layout. Everything is saved only in this browser.</p><button class="p big" data-act="new">＋ Create New Paper</button></div>`
      + `<div class="grid4" style="margin-bottom:12px"><div class="card"><div class="stat">${L.length}</div>Total papers</div><div class="card"><div class="stat">${L.filter(p => p.status != 'final').length}</div>Saved drafts</div><div class="card"><div class="stat">${Object.keys(TPL).length}</div>Templates</div></div>`
      + `<div class="card"><h3>Recently edited</h3>${plist(L.slice(0, 5))}</div>`;
  }
  function saved() {
    $('#v-saved').innerHTML = `<div class="card"><h2>Saved papers</h2><input id="sq" placeholder="Search by name, class or subject" aria-label="Search"><div id="sl"></div></div>`;
    const draw = () => { const q = $('#sq').value.toLowerCase(); $('#sl').innerHTML = plist(A.papers.filter(p => (p.name + p.d.cls + p.d.subject + p.d.exam).toLowerCase().includes(q))); };
    $('#sq').oninput = draw; draw();
  }
  async function bank() {
    let L = []; try { L = (await DB.all('bank')).sort((a, b) => b.created - a.created); } catch (e) { }
    $('#v-bank').innerHTML = `<div class="card"><h2>Question bank</h2><p class="mut">Save a block with the 💾 button in the editor. ${Ed.p ? 'Insert adds it to the paper you are editing.' : 'Open a paper to insert questions into it.'}</p><input id="bq" placeholder="Search questions, class, subject, type" aria-label="Search"><div id="bl"></div></div>`;
    const draw = () => { const s = $('#bq').value.toLowerCase(); $('#bl').innerHTML = L.filter(b => (b.q.text + b.cls + b.subject + b.type).toLowerCase().includes(s)).map(b => `<div class="li"><div class="t">${esc((b.q.text || '(no text)').slice(0, 110))}<small>${esc(b.cls)} ${esc(b.subject)} · ${esc(b.type)}</small></div>${Ed.p ? `<button class="sm p" data-act="ins" data-id="${b.id}">Insert</button>` : ''}<button class="sm" data-act="delb" data-id="${b.id}">Delete</button></div>`).join('') || '<p class="mut">Nothing saved yet.</p>'; };
    $('#bq').oninput = draw; draw(); A.bankList = L;
  }
  function tpls() {
    $('#v-tpls').innerHTML = `<h2>Templates</h2><div class="tgrid">${Object.keys(TPL).map(k => { const t = TPL[k]; return `<div class="card"><h3>${t.n}</h3><p>${t.use}</p><p class="mut">${t.two ? 'Sheet 297 × 210 mm, two papers of ' + t.w + ' × ' + t.h + ' mm' : t.w + ' × ' + t.h + ' mm'}<br>Default margin ${t.m} mm, font ${t.fs} pt</p><button class="p" data-act="use" data-id="${k}">Use this template</button></div>`; }).join('')}</div>`;
  }
  function set() {
    const s = Pref.get('school', { name: 'IQRA MODEL SCHOOL', addr: '', contact: '', logo: '', lp: 'left' });
    $('#v-set').innerHTML = `<div class="card"><h2>School settings</h2><p class="mut">These details are copied into every new paper.</p>
<label>School name<input data-sk="name" value="${esc(s.name)}"></label><label>Address<input data-sk="addr" value="${esc(s.addr)}"></label><label>Contact<input data-sk="contact" value="${esc(s.contact)}"></label>
<div class="g2"><label>Logo<input type="file" id="slg" accept="image/png,image/jpeg,image/webp"></label><label>Logo position<select data-sk="lp">${[['left', 'Left'], ['center', 'Centre'], ['right', 'Right'], ['none', 'No logo']].map(o => `<option value="${o[0]}"${s.lp == o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></label></div>
${s.logo ? `<img src="${s.logo}" alt="" style="max-height:70px"><br><button class="sm" data-act="rmlogo">Remove logo</button>` : ''}</div>
<div class="card"><h3>Backup and restore</h3><p class="mut">Papers are stored in <b>this browser on this device</b>. They do not sync to other phones or computers. Clearing browser data deletes them, so export a backup regularly.</p>
<div class="btns" style="display:flex;gap:8px;flex-wrap:wrap"><button class="p" data-act="bk">Export backup (all papers)</button><button data-act="rs">Import backup / paper file</button><input type="file" id="rsf" accept=".json,application/json" hidden></div></div>`;
  }

  document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.sk; if (!k) return; const s = Pref.get('school', { name: 'IQRA MODEL SCHOOL', addr: '', contact: '', logo: '', lp: 'left' }); s[k] = e.target.value; Pref.set('school', s); });
  document.addEventListener('change', async e => {
    const el = e.target;
    if (el.id == 'slg' && el.files[0]) { try { const s = Pref.get('school', { name: 'IQRA MODEL SCHOOL', addr: '', contact: '', logo: '', lp: 'left' }); s.logo = await U.img(el.files[0], 300); Pref.set('school', s); set(); } catch (m) { alert(m); } }
    if (el.id == 'rsf' && el.files[0]) { try { const n = await Backup.importFile(el.files[0]); A.toast(n + ' paper(s) restored'); A.go('saved'); } catch (m) { alert(m.message || m); } el.value = ''; }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, id = b.dataset.id, P = () => A.papers.find(p => p.id == id);
    if (a == 'new') A.create(Pref.get('tpl', 'a4p'));
    if (a == 'use') A.create(id);
    if (a == 'edit') Ed.open(P());
    if (a == 'dup') { const c = JSON.parse(JSON.stringify(P())); c.id = U.uid(); c.name += ' (copy)'; c.mod = Date.now(); c.status = 'draft'; await DB.put('papers', c); A.go($('#v-home').hidden ? 'saved' : 'home'); }
    if (a == 'exp') { const p = P(); U.dl((p.name || 'paper').replace(/[^\w\u0980-\u09FF -]+/g, '_') + '.paper.json', JSON.stringify(p)); }
    if (a == 'del') { if (!confirm('Delete “' + P().name + '”? This cannot be undone. (Export a backup first if unsure.)')) return; await DB.del('papers', id); if (Ed.p && Ed.p.id == id) Ed.p = null; A.go($('#v-home').hidden ? 'saved' : 'home'); }
    if (a == 'ins') { const it = A.bankList.find(x => x.id == id); if (it && Ed.p) { Ed.add(JSON.parse(JSON.stringify(it.q))); A.toast('Inserted into “' + Ed.p.name + '”'); } }
    if (a == 'delb') { if (confirm('Delete this saved question?')) { await DB.del('bank', id); A.go('bank'); } }
    if (a == 'rmlogo') { const s = Pref.get('school', {}); s.logo = ''; Pref.set('school', s); set(); }
    if (a == 'bk') Backup.exportAll().catch(m => alert(m.message));
    if (a == 'rs') $('#rsf').click();
  });

  $('#nav').innerHTML = NAV.map(n => `<button data-v="${n[0]}"><span aria-hidden="true">${n[1]}</span><span>${n[2]}</span></button>`).join('');
  $('#nav').onclick = e => { const b = e.target.closest('button'); if (b) A.go(b.dataset.v); };
  A.go('home');
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
