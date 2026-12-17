/* Print / Save-as-PDF. The browser's own print engine is used on purpose: it shapes Bengali conjuncts correctly
   and uses real physical page sizes (the @page size is set by editor.js from the chosen template). */
window.Pdf = {
  go(kind) {
    const p = Ed.p; if (!p) return;
    Ed.rp(1);
    const bad = Marks.issues(p).filter(x => x[0] == 'e').map(x => '• ' + x[1]);
    if (Ed.r && Ed.r.over) bad.push('• Some content does not fit on a page');
    if (bad.length && !confirm('Please check before exporting:\n\n' + bad.join('\n') + '\n\nExport anyway?')) return;
    if (kind == 'pdf') App.toast('In the print window choose “Save as PDF”', 4000);
    const old = document.title;
    document.title = (p.name || 'question-paper').replace(/[^\w\u0980-\u09FF -]+/g, '_');
    const back = () => { document.title = old; removeEventListener('afterprint', back); };
    addEventListener('afterprint', back);
    setTimeout(() => window.print(), kind == 'pdf' ? 900 : 100);
  }
};
