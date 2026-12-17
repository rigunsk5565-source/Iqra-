/* Paper templates. w/h = ONE paper in mm. Template 5 puts two copies of an A5 paper (148.5 x 210) on a 297 x 210 sheet. */
window.TPL = {
  a4p:  { n: 'A4 Portrait',  use: 'Classes 1–4',                 w: 210,   h: 297, fs: 12,   m: 15 },
  a5p:  { n: 'A5 Portrait',  use: 'Nursery / Upper Nursery',     w: 148,   h: 210, fs: 10.5, m: 10 },
  a4l:  { n: 'A4 Landscape', use: 'Worksheets, special exams',   w: 297,   h: 210, fs: 12,   m: 12 },
  a5l:  { n: 'A5 Landscape', use: 'Compact activities',          w: 210,   h: 148, fs: 10,   m: 8 },
  a4x2: { n: 'A4 Landscape – Two identical copies', use: 'One sheet, two A5 portrait papers (cut in the middle)', w: 148.5, h: 210, sw: 297, fs: 10.5, m: 8, two: 1 }
};
window.sheetW = t => t.sw || t.w;
window.FONTS = {
  serif: "'Noto Serif Bengali','Noto Serif',serif",
  sans: "'Noto Sans Bengali',system-ui,sans-serif"
};
window.TYPES = [['head', 'Section heading'], ['short', 'Short answer'], ['long', 'Long answer'], ['fill', 'Fill in the blanks'], ['mcq', 'Multiple choice (MCQ)'], ['tf', 'True / False'], ['match', 'Match the following'], ['one', 'One-word answer'], ['custom', 'Custom question']];
window.NSTYLES = [['n', '1. 2. 3.'], ['a', '(a) (b) (c)'], ['i', '(i) (ii) (iii)'], ['bl', 'ক) খ) গ)'], ['bd', '১) ২) ৩)']];
window.SYMS = ['±', '×', '÷', '√', 'π', '²', '³', '½', '¼', '°', '≤', '≥', '≠', '≈', '∞', '∑', '∆', '→', '₁', '₂', '✓'];
