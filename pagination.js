/* Layout engine. The preview and the printed PDF use the SAME elements, so they cannot differ.
   Pg.build(paper, hostElement) -> { n: sheets, over: true if one block is taller than a page } */
(function () {
  const esc = U.esc;
  /* tiny rich text: [b]bold[/b] [i]italic[/i] [u]underline[/u], lines starting "- " are bullets, "1. " numbered */
  const rt = s => String(s == null ? '' : s).split('\n').map(l => {
    const h = esc(l).replace(/\[b\](.*?)\[\/b\]/g, '<b>$1</b>').replace(/\[i\](.*?)\[\/i\]/g, '<i>$1</i>').replace(/\[u\](.*?)\[\/u\]/g, '<u>$1</u>');
    if (/^- /.test(l)) return `<div class="bl">• ${h.slice(2)}</div>`;
    if (/^\d+[.)] /.test(l)) return `<div class="nl">${h}</div>`;
    return `<div>${h || '&nbsp;'}</div>`;
  }).join('');

  function header(p) {
    const d = p.d, lg = p.logo && p.lp != 'none' ? `<img src="${p.logo}" alt="">` : '';
    const cl = p.lp == 'right' ? 'r' : p.lp == 'center' ? 'c' : '';
    const cd = [d.cls ? 'Class: ' + esc(d.cls) + (d.sec ? ' (' + esc(d.sec) + ')' : '') : '', d.subject ? 'Subject: ' + esc(d.subject) : ''].filter(Boolean).join(' | ');
    const ad = [d.addr, d.contact].filter(x => x).map(esc).join(' · ');
    return `<div class="hd"><div class="top ${cl}">${lg}<div><div class="sn">${esc(d.school)}</div>${ad ? `<div class="ad">${ad}</div>` : ''}<div class="en">${esc(d.exam)}${d.session ? ' – ' + esc(d.session) : ''}</div><div>${cd}</div></div></div>`
      + `<div class="meta"><span>${d.time ? 'Time: ' + esc(d.time) : '&nbsp;'}</span><span>${esc(d.date)}</span><span>Full Marks: ${esc(d.full || Marks.total(p))}</span></div>`
      + (d.sN || d.sR || d.sS ? `<div class="stu">${d.sN ? '<span>Name: ____________________</span>' : ''}${d.sR ? '<span>Roll: ____________</span>' : ''}${d.sS ? '<span>Section: __________</span>' : ''}</div>` : '') + '</div>';
  }

  function extra(q) {
    let h = '';
    const L = String(q.opts || '').split('\n').filter(x => x.trim());
    if (q.type == 'mcq') h += `<div class="opts">${L.map((o, i) => `<div>${Num.of('a', i)} ${esc(o)}</div>`).join('')}</div>`;
    if (q.type == 'match') h += `<table class="mt">${L.map(o => { const a = o.split('|'); return `<tr><td>${esc(a[0])}</td><td>${esc((a[1] || '').trim())}</td></tr>`; }).join('')}</table>`;
    if (q.tbl && q.tbl.length) {
      const w = String(q.tw || '').split(',').map(x => parseFloat(x)).filter(x => x > 0), nc = q.tbl[0].length;
      const cg = w.length == nc ? `<colgroup>${w.map(x => `<col style="width:${x}%">`).join('')}</colgroup>` : '';
      const rh = +q.th > 0 ? `height:${+q.th}mm;` : '';
      h += `<table class="gt${q.tb === 0 ? ' nb' : ''}" style="text-align:${q.tal || 'left'}">${cg}${q.tbl.map(r => '<tr>' + r.map(c => `<td style="${rh}">${rt(c)}</td>`).join('') + '</tr>').join('')}</table>`;
    }
    if (q.img && q.img.src) h += `<figure class="fg" style="text-align:${q.img.al || 'center'}"><img src="${q.img.src}" alt="" style="width:${+q.img.w || 60}%">${q.img.cap ? `<figcaption>${esc(q.img.cap)}</figcaption>` : ''}</figure>`;
    return h;
  }

  function units(p) {
    let n = 0; const o = [];
    for (const q of p.qs) {
      if (q.type == 'head') { o.push({ h: 1, html: `<div class="head" style="text-align:${q.align || 'center'}">${rt(q.text)}</div>` }); continue; }
      const mk = !Marks.sub(q) && +q.marks ? q.marks : '';
      const label = String(q.num || '').trim() ? esc(q.num) : Num.of(p.ns, n++);
      const st = `text-align:${q.align || 'left'};${+q.size && +q.size != 100 ? `font-size:${+q.size}%` : ''}`;
      const body = (q.instr ? `<div class="ins">${rt(q.instr)}</div>` : '') + rt(q.text) + extra(q);
      const main = `<div class="row"><span class="no">${label}</span><div class="tx" style="${st}">${body}</div><span class="mk">${mk}</span></div>`;
      const subs = q.subs.map((s, i) => `<div class="row sub"><span class="no">${Num.of(p.ss, i)}</span><div class="tx">${rt(s.text)}${q.type == 'tf' ? '<span class="tf">True / False</span>' : ''}</div><span class="mk">${+s.marks || ''}</span></div>`);
      const la = +q.lines > 0 ? `<div class="al">${'<div></div>'.repeat(Math.min(+q.lines, 15))}</div>` : '';
      if (subs.length <= 4) o.push({ html: `<div class="q">${main}${subs.join('')}${la}</div>` });
      else { /* long question: keep the first sub-question with the main text, let the rest flow */
        o.push({ html: `<div class="q" style="margin-bottom:0">${main}${subs[0]}</div>` });
        subs.slice(1, -1).forEach(s => o.push({ html: `<div class="q" style="margin-bottom:0">${s}</div>` }));
        o.push({ html: `<div class="q">${subs[subs.length - 1]}${la}</div>` });
      }
    }
    const r = [];
    for (let i = 0; i < o.length; i++) { if (o[i].h && o[i + 1]) { r.push(o[i].html + o[i + 1].html); i++; } else r.push(o[i].html); } /* heading stays with next block */
    return r;
  }

  function build(p, host) {
    const t = TPL[p.tpl], f = p.fmt || {}, m = f.m === '' || f.m == null ? t.m : +f.m, fs = t.fs * (+f.fs || 100) / 100, gap = f.gap === '' || f.gap == null ? 2.6 : +f.gap;
    host.innerHTML = ''; host.style.zoom = 1;
    let over = false; const pg = [];
    const mk = () => {
      const g = document.createElement('div');
      g.className = 'page' + (t.two ? '' : ' sheet');
      g.style.cssText = `width:${t.w}mm;height:${t.h}mm;padding:${m}mm;font-size:${fs}pt;font-family:${FONTS[p.font] || FONTS.serif};--gap:${gap}mm`;
      g.innerHTML = '<div class="pb"></div><div class="pf"></div>';
      host.appendChild(g); pg.push(g); return g.firstChild;
    };
    const full = b => b.scrollHeight > b.clientHeight + 1;
    let b = mk(); b.insertAdjacentHTML('beforeend', header(p));
    for (const u of units(p)) {
      b.insertAdjacentHTML('beforeend', u);
      if (full(b)) {
        const el = b.lastElementChild;
        if (b.children.length > 1) { el.remove(); b = mk(); b.appendChild(el); if (full(b)) over = true; }
        else over = true;
      }
    }
    pg.forEach((g, i) => { if (p.foot) g.lastChild.textContent = `Page ${i + 1} of ${pg.length}`; });
    if (t.two) { /* every logical A5 page is cloned, so left and right copies are identical */
      host.innerHTML = '';
      pg.forEach(g => {
        const s = document.createElement('div'); s.className = 'sheet2 sheet';
        g.style.margin = '0'; s.append(g, g.cloneNode(true));
        if (f.cut !== 0) s.insertAdjacentHTML('beforeend', '<div class="cut"></div>');
        host.appendChild(s);
      });
    }
    return { n: pg.length, over };
  }
  window.Pg = { build, rt };
})();
