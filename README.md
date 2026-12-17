# IQRA QUESTION PAPER DESIGNER (v1.0)

A standalone, offline-capable web app for school teachers. You type the questions; the app handles numbering, marks, spacing, page breaks and print-ready layout. Bengali text is rendered with Noto Sans/Serif Bengali fonts that are **bundled inside the project** (no internet needed).

No Node.js, npm, server, database, login or paid service is required.

## Honest testing status (please read)

| What | Status |
|---|---|
| JavaScript syntax of every file | Checked |
| Logic in a simulated browser (jsdom): create paper, numbering, marks total, two-copy sheet is built with identical left/right copies, saved list, templates, IndexedDB read/write | Checked |
| Real page-break positions, Bengali shaping on screen, real PDF output and its page size, Android Chrome, Acode, Termux, 360/390/430/1366/1440/1920 px layouts, printing, offline mode | **NOT tested.** I had no real browser available. Use the "First run checklist" below and tell me what you see. |

## Folder structure

```
IQRA-QUESTION-PAPER-DESIGNER/
  index.html              the single page that loads everything
  manifest.webmanifest    lets Chrome install it as an app (PWA)
  sw.js                   service worker: offline support
  css/  fonts.css  style.css  editor.css  print.css
  js/   templates.js  numbering.js  marks.js  storage.js
        pagination.js  editor.js  pdf.js  app.js
  assets/logo.png         app icon / sample logo
  assets/fonts/           8 WOFF2 files (Noto Sans + Serif Bengali, 400 and 700, Bengali + Latin)
  README.md
```

How the code is split: `editor.js` only edits plain question data (JSON). `pagination.js` turns that data into pages. Preview and print use the same pages, so they cannot differ. `storage.js` is the only file that knows about IndexedDB, which makes a later move to Supabase easy.

## Technologies

HTML5, CSS3, vanilla JavaScript (no build step), IndexedDB (papers, question bank), LocalStorage (school details, last template), Service Worker + Web App Manifest. Fonts: Noto Sans Bengali and Noto Serif Bengali (SIL Open Font License), via the @fontsource packages.

## Features

- 5 templates: A4 Portrait, A5 Portrait, A4 Landscape, A5 Landscape, and **A4 Landscape with two identical A5 papers** (one sheet, left and right copies are cloned from the same layout, optional cutting line).
- Exam details, school name/address/contact/logo (saved once, copied to every new paper), logo left/centre/right/none.
- 9 block types, sub-questions, marks, instructions, answer lines, manual numbers, 5 numbering styles (1. / (a) / (i) / ক) / ১)).
- Text formatting: **B**, *I*, U, bullet list, numbered lines (type `1. `), symbols menu, alignment, text size.
- Tables (add/remove rows and columns, column widths in %, row height, borders, alignment) and images (upload, width, alignment, caption; aspect ratio is kept).
- Marks total with mismatch warning. If sub-questions have marks, only they are counted (never double-counted).
- Live preview with zoom, page buttons, and a pre-export checklist. Nothing is ever silently removed; if a block is taller than a page you get a warning.
- Autosave to IndexedDB, saved papers, search, duplicate, delete (with confirmation), question bank, backup export/import, single-paper export/import.

## Install and run on ANDROID (with Acode)

You do not install anything for the app itself. You only need a way to open `index.html` through a small local server, because IndexedDB, the service worker and offline mode work best when the address starts with `http://` instead of `file://`.

### 1. Download and extract the ZIP
1. Download the ZIP. Chrome saves it in the **Downloads** folder.
2. Open the **Files** app → Downloads → tap the ZIP → **Extract** (or "Extract all").
3. Move the extracted folder `IQRA-QUESTION-PAPER-DESIGNER` somewhere easy, for example **Documents**.

### 2. Open the project in Acode
1. Open Acode → tap the menu (☰) → **Open folder** (or "Add a folder").
2. Choose **Select folder** and pick `IQRA-QUESTION-PAPER-DESIGNER`. Allow access if Android asks.
3. In the file list, tap `index.html` to open it.
(Menu names differ slightly between Acode versions.)

### 3. Preview in Acode
1. With `index.html` open, tap the **▶ (Run / Preview)** button at the top right.
2. Choose to preview in the browser (recommended) or in-app.
3. Acode starts its own small local server and opens an `http://localhost:…` address. If the app opens and you can create a paper, you are done.

If Acode's preview shows a blank page, or saved papers do not stay after reload, use Termux (below).

### 4. Alternative: run a local server with Termux (most reliable)
1. Install **Termux** from F-Droid (the Play Store version is outdated).
2. In Termux run once:
   ```
   pkg update
   pkg install python
   termux-setup-storage
   ```
   (allow the storage permission)
3. Go to the project folder (change the path if you put it elsewhere) and start the server:
   ```
   cd ~/storage/shared/Documents/IQRA-QUESTION-PAPER-DESIGNER
   python -m http.server 8080
   ```
4. Open **Chrome** and go to `http://localhost:8080`.
5. Next time, only repeat steps 3–4. Keep Termux running in the background.
6. Optional: in Chrome menu → **Add to Home screen / Install app** so it starts like an app.

### 5. Test the app on your phone (first run checklist)
1. Tap **New paper** → type a Bengali question such as `নিচের শব্দগুলির অর্থ লেখো।` Check conjuncts (যুক্তাক্ষর) look right in the **Preview** tab.
2. Add a sub-question, type marks, set Full marks, check the checklist at the top of Preview.
3. Choose template **A4 Landscape – Two identical copies** (Edit tab → Template) and check that Preview shows two papers side by side.
4. Reload the page: your paper should be listed in **Saved**.
5. Turn on airplane mode, reload: the app should still open (after it has been opened once online/localhost).

### 6. Generate a PDF on Android
1. In **Preview** tap **Download PDF**. The browser's print window opens.
2. Choose destination **Save as PDF**.
3. Set **Paper size** to match the template (A4 for A4 and the two-copy sheet, A5 for A5), **Margins: None**, **Scale: 100% / Default**, and tick *Background graphics* if offered.
4. Tap the PDF button and choose where to save. Find it in **Downloads**.

> Why the print window? Browsers shape Bengali text correctly and know real millimetre page sizes. JavaScript PDF libraries (jsPDF, pdfmake) cannot reliably shape Bengali conjuncts, so this version deliberately uses the browser's own PDF engine. The **Download PDF** and **Print** buttons use the same engine.

### 7. Access and back up saved papers
- **Saved** tab lists all papers (Edit, Duplicate, Export, Delete).
- **Settings → Export backup** downloads one `.json` file with every paper, your question bank and school details. Copy it to Google Drive or another phone.
- **Settings → Import backup / paper file** restores it.
- Data lives in *this browser on this device only*. It does not sync. Clearing Chrome's site data or uninstalling the browser deletes it. Back up often.

## Install and run on DESKTOP (Windows/Mac/Linux)
1. Right-click the ZIP → **Extract All**.
2. Open the folder in **VS Code** (File → Open Folder).
3. Easiest: install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.
4. Or, with Python installed, open a terminal in the folder and run `python -m http.server 8080`, then visit `http://localhost:8080`.
5. Double-clicking `index.html` also works in Chrome/Edge/Firefox for basic use, but the service worker (offline install) needs `http://localhost`.
6. PDF: **Download PDF** → Destination **Save as PDF**, Paper size A4 or A5 as per template, Margins **None**.

## Testing the PDF
- Open the PDF → document properties: page size must be **210 × 297 mm** (A4), **148 × 210 mm** (A5), **297 × 210 mm** (A4 landscape and the two-copy sheet) or **210 × 148 mm** (A5 landscape). On a computer, `pdfinfo file.pdf` shows the "Page size".
- Two-copy template: the PDF must have ONE page per sheet containing two identical papers.
- Zoom in on Bengali words with conjuncts; compare with the preview.
- Print one test page on paper and measure the width with a ruler.
- If the size is wrong, set the paper size manually in the print dialog.

## Offline usage
Fonts, CSS and scripts are all local. Open the app once through `http://localhost` (Live Server / Termux / Acode preview) and Chrome stores it for offline use. The service worker is "network first": while you edit the code, you always see your latest changes; offline it falls back to the saved copy.

## Troubleshooting
- **Bengali fonts not loading / wrong shapes**: check `assets/fonts` has 8 `.woff2` files and `css/fonts.css` is linked in `index.html`. Hard-refresh. Never edit Bengali text in a legacy (non-Unicode) font.
- **Blank preview on a phone**: tap the **Preview** tab; check the top of Home for a red "Storage problem" box; open through `http://localhost`, not `file://`.
- **PDF export failures / wrong size**: allow pop-ups/printing, choose Save as PDF, set paper size manually, margins None.
- **IndexedDB errors**: private/incognito windows and some `file://` setups block it. Use a normal window and `http://localhost`; check free storage.
- **Saved papers disappearing**: caused by cleared site data, another browser or another address (`localhost:8080` and `localhost:8158` are different storage areas!). Always use the same address and keep backups.
- **Images not loading**: use PNG, JPG or WebP under 8 MB; remove and upload again. Images are shrunk to 1000 px.
- **Page overflow warning**: shorten the block, lower Font size % or margin, or use a larger template. The app never deletes content.
- **Offline not working**: open the app once via `http://localhost` first; make sure `sw.js` is in the project root.

## Known limitations
- PDF is made by the browser's Save-as-PDF, so the final dialog settings matter (see above).
- No drag and drop (use ↑ ↓ buttons). No cell merging in tables. Lists are text-based (`- ` bullets, `1. ` numbers). Rich text uses small tags ([b]…[/b]) that the toolbar inserts.
- Text size and alignment apply per block, not per word.
- Local data does not sync between devices.
- Page-break logic keeps a heading with its next block and keeps short blocks together; very long blocks with more than 4 sub-questions may split between sub-questions.

## Future deployment (not done now)
- **GitHub**: create a repository, upload the folder contents, Settings → Pages → deploy from the main branch.
- **Cloudflare Pages**: connect the repository; build command: none; output directory: `/`.
- Later: replace `js/storage.js` with Supabase calls (same function names `DB.all/get/put/del`) to add accounts, many schools and sync.

Licence note: Noto fonts are under the SIL Open Font License 1.1.
