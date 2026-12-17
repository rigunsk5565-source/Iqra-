window.Num = {
  BD: '০১২৩৪৫৬৭৮৯',
  BL: 'কখগঘঙচছজঝঞটঠডঢণ',
  rom(n) { return ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx'][n] || String(n); },
  /* style: n | a | i | bl | bd ; i is zero-based */
  of(st, i) {
    if (st == 'a') return '(' + String.fromCharCode(97 + i % 26) + ')';
    if (st == 'i') return '(' + Num.rom(i + 1) + ')';
    if (st == 'bl') return Num.BL[i % Num.BL.length] + ')';
    if (st == 'bd') return String(i + 1).replace(/\d/g, d => Num.BD[d]) + ')';
    return (i + 1) + '.';
  }
};
