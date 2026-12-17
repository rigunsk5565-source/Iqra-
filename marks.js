/* Marks rule: if sub-questions carry marks, only those count; otherwise the parent's marks count. Never both. */
window.Marks = {
  sub: q => q.subs.reduce((a, s) => a + (+s.marks || 0), 0),
  q: q => q.type == 'head' ? 0 : (Marks.sub(q) || +q.marks || 0),
  total: p => p.qs.reduce((a, q) => a + Marks.q(q), 0),
  /* returns [['e'|'w', message], ...] */
  issues(p) {
    const c = [], d = p.d, tt = Marks.total(p), fm = +d.full;
    if (!String(d.school).trim()) c.push(['e', 'School name is missing']);
    if (!String(d.exam).trim()) c.push(['e', 'Examination name is missing']);
    if (!String(d.subject).trim()) c.push(['e', 'Subject is missing']);
    if (!String(d.cls).trim()) c.push(['w', 'Class is missing']);
    if (!p.qs.some(q => q.type != 'head')) c.push(['e', 'The paper has no questions']);
    if (!fm || fm <= 0) c.push(['w', 'Full marks not set (the header will show the calculated total: ' + tt + ')']);
    else if (fm != tt) c.push(['w', `Assigned marks (${tt}) do not match full marks (${fm})`]);
    p.qs.forEach((q, i) => {
      const L = 'Block ' + (i + 1);
      if (!String(q.text).trim() && !q.tbl && !q.img) c.push(['w', L + ' has no text']);
      q.subs.forEach((s, j) => { if (!String(s.text).trim()) c.push(['w', `${L}, sub-question ${j + 1} has no text`]); });
      if (q.type == 'mcq' && q.opts.split('\n').filter(x => x.trim()).length < 2) c.push(['w', L + ': an MCQ needs at least 2 options']);
      if (q.type == 'match' && !q.opts.includes('|')) c.push(['w', L + ': write match pairs as  left | right']);
      if (+q.marks && Marks.sub(q)) c.push(['w', L + ': marks entered on both the question and its sub-questions; only the sub-question marks are counted']);
    });
    return c;
  }
};
