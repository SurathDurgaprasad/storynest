// Renders a book object to a self-contained HTML document.
//   mode 'preview' - screen layout with header and draft-translation banner
//   mode 'print'   - one 210 mm square sheet per page, used for the PDF
// Every string from the book is escaped; SVG comes from art.js, which never
// contains user text.

import { renderPageSvg, renderCoverSvg, coverBackground } from './art.js';
import { COLOUR_HEX } from './sanitize.js';
import { LANGUAGE_NAMES } from './templates/index.js';

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Fonts: all local. Noto first if installed, then Windows' Nirmala UI, which
// covers Telugu and Devanagari and is present on every Windows 10/11 install.
const FONT_STACKS = {
  en: '"Sitka Text", "Sitka Small", Cambria, Georgia, serif',
  te: '"Noto Sans Telugu", "Nirmala UI", Gautami, "Noto Sans", sans-serif',
  hi: '"Noto Sans Devanagari", "Nirmala UI", Mangal, "Noto Sans", sans-serif',
};
const DISPLAY_STACK = {
  en: '"Baloo 2", Grandstander, Bahnschrift, "Segoe UI Variable Display", "Segoe UI", sans-serif',
  te: '"Noto Sans Telugu", "Nirmala UI", Bahnschrift, sans-serif',
  hi: '"Noto Sans Devanagari", "Nirmala UI", Bahnschrift, sans-serif',
};

function styles({ accent, coverBg, lang, print }) {
  return `
:root {
  --ink: #1F2A63;
  --paper: #151C44;
  --sheet: #FFFBF4;
  --moon: #FFF3CF;
  --rose: #F290A8;
  --berry: #B23A60;
  --accent: ${accent};
  --cover-bg: ${coverBg};
  --story-font: ${FONT_STACKS[lang]};
  --display-font: ${DISPLAY_STACK[lang]};
  --ui-font: Andika, "Segoe UI", "Noto Sans", "Nirmala UI", sans-serif;
}
* { box-sizing: border-box; }
html, body { margin: 0; }
body { background: var(--paper); color: var(--ink); font-family: var(--ui-font); }
:lang(te) .text, :lang(te) .title-block { font-family: ${FONT_STACKS.te}; }
:lang(hi) .text, :lang(hi) .title-block { font-family: ${FONT_STACKS.hi}; }
.sheet { position: relative; background: var(--sheet); overflow: hidden; display: flex; flex-direction: column; }
.sheet .art { flex: 0 0 64%; overflow: hidden; background: #CFE9F6; }
.sheet .art svg { display: block; width: 100%; height: 100%; }
.sheet .words { flex: 1; display: flex; align-items: center; gap: 1.2em; padding: 0 8% 0 8%; border-top: 0.55em solid var(--accent); }
.text { font-family: var(--story-font); font-size: 1.32em; line-height: 1.55; margin: 0; max-width: 34em; text-wrap: pretty; }
:lang(te) .text, :lang(hi) .text { line-height: 1.85; font-size: 1.22em; }
.folio { flex: 0 0 auto; width: 2.4em; height: 2.4em; border-radius: 50%; display: grid; place-items: center; background: var(--ink); color: var(--moon); font-family: var(--display-font); font-weight: 700; font-size: 0.85em; font-variant-numeric: tabular-nums; }
.the-end { position: absolute; right: 8%; bottom: 5%; font-family: var(--display-font); font-size: 0.95em; letter-spacing: 0.02em; color: var(--accent); filter: brightness(0.75); }
.cover { background: var(--cover-bg); }
.cover .art { flex: 1 1 auto; min-height: 0; background: var(--cover-bg); }
.cover .title-block { flex: 0 0 auto; padding: 7% 8% 2%; }
.cover h1 { font-family: var(--display-font); font-weight: 700; font-stretch: 87.5%; font-size: 3.1em; line-height: 1.04; margin: 0; color: var(--ink); max-width: 13em; text-wrap: balance; }
.cover h1 .name { display: block; font-size: 1.6em; line-height: 0.95; color: var(--accent); filter: brightness(0.8) saturate(1.1); }
:lang(te) .cover h1, :lang(hi) .cover h1 { line-height: 1.3; font-stretch: normal; font-size: 2.4em; }
.cover .subtitle { margin: 0.6em 0 0; font-family: var(--story-font); font-size: 1.1em; }
${print ? `
@page { size: 210mm 210mm; margin: 0; }
html, body { background: #FFFFFF; }
body { font-size: 12pt; }
.sheet { width: 210mm; height: 210mm; page-break-after: always; break-after: page; }
.sheet:last-child { page-break-after: auto; break-after: auto; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
` : `
body { font-size: clamp(13px, 2.1vw, 17px); padding-bottom: 4rem; color: #FFFFFF; background-color: var(--paper); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cg fill='%23FFF3CF' opacity='.12'%3E%3Cpath d='M20 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z'/%3E%3Ccircle cx='86' cy='40' r='2'/%3E%3Ccircle cx='54' cy='96' r='1.6'/%3E%3C/g%3E%3C/svg%3E"); }
.draft-banner { position: sticky; top: 0; z-index: 2; background: var(--rose); color: var(--ink); padding: 0.75rem 1.25rem; font-size: 0.95rem; line-height: 1.6; text-align: center; }
.draft-banner strong { font-weight: 700; }
.draft-banner a { color: var(--ink); }
.book-head { max-width: 46rem; margin: 2.2rem auto 1.6rem; padding: 0 1.25rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem 1.5rem; }
.book-head p { margin: 0; font-size: 0.95rem; color: #DCDDF5; }
.book-head .brand { font-family: var(--display-font); font-weight: 800; font-size: 1.3rem; color: var(--moon); }
.book-head .brand::before { content: ""; display: inline-block; width: 0.85em; height: 0.85em; margin-right: 0.45em; border-radius: 50%; background: var(--moon); box-shadow: 0 0 0 0.25em rgba(255, 243, 207, 0.18); vertical-align: -0.08em; }
.actions { display: flex; flex-wrap: wrap; gap: 0.6rem; }
.actions a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 1.1rem; border-radius: 999px; border: 2px solid rgba(255, 255, 255, 0.35); color: #FFFFFF; font-weight: 700; text-decoration: none; }
.actions a:first-child { background: var(--rose); border-color: var(--rose); color: var(--ink); }
.actions a:hover { border-color: var(--moon); }
.actions a:focus-visible, .draft-banner a:focus-visible { outline: 3px solid var(--moon); outline-offset: 3px; border-radius: 999px; }
.draft-banner a:focus-visible { outline-color: var(--ink); border-radius: 2px; }
.pages { list-style: none; margin: 0 auto; padding: 0 1.25rem; max-width: 46rem; display: grid; gap: 2.4rem; color: var(--ink); }
.sheet { aspect-ratio: 1 / 1; border-radius: 4px 12px 12px 4px; box-shadow: 4px 4px 0 #F1E6D5, 8px 8px 0 #D7C8AE, 0 22px 36px -8px rgba(8, 10, 40, 0.55); }
.sheet::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 5%; background: linear-gradient(90deg, rgba(40, 20, 0, 0.2), transparent); z-index: 1; pointer-events: none; }
.cover { border-radius: 4px 18px 18px 4px; }
.cover::before { width: 6%; background: linear-gradient(90deg, rgba(0, 0, 0, 0.3), transparent); }
@media (max-width: 520px) { .cover h1 { font-size: 2.3em; } .text { font-size: 1.15em; } }
@media print { .draft-banner, .book-head { display: none; } body { background: #FFFFFF; } .sheet { box-shadow: none; } }
`}`;
}

/**
 * @param {object} book  result of buildTemplateBook / generateBook
 * @param {{mode?: 'preview'|'print', pdfHref?: string, formHref?: string}} opts
 */
export function renderBookHtml(book, { mode = 'preview', pdfHref, formHref } = {}) {
  const print = mode === 'print';
  const lang = book.language;
  const accent = COLOUR_HEX[book.colour] || COLOUR_HEX.blue;
  const langName = LANGUAGE_NAMES[lang];

  const title = escapeHtml(book.cover.title);
  const name = escapeHtml(book.childName);
  // Put the child's name on its own line in the cover title when it leads.
  const titleHtml = title.startsWith(name)
    ? `<span class="name">${name}</span>${title.slice(name.length).replace(/^[,\s]+/, '')}`
    : title;

  const cover = `<section class="sheet cover" aria-label="Cover">
  <div class="title-block"><h1>${titleHtml}</h1><p class="subtitle">${escapeHtml(book.cover.subtitle)}</p></div>
  <div class="art">${renderCoverSvg({ animal: book.animal, colour: book.colour, seed: book.seed })}</div>
</section>`;

  const pages = book.pages.map((p, i) => `<section class="sheet story" aria-label="Page ${p.number}">
  <div class="art">${renderPageSvg({ scene: p.scene, pose: p.pose, animal: book.animal, colour: book.colour, seed: book.seed })}</div>
  <div class="words"><span class="folio" aria-hidden="true">${p.number}</span><p class="text">${escapeHtml(p.text)}</p></div>${i === book.pages.length - 1 ? `
  <span class="the-end">${escapeHtml(book.theEnd)}</span>` : ''}
</section>`).join('\n');

  const banner = !print && book.draftTranslation
    ? `<div class="draft-banner" role="note"><strong>Draft translation</strong> (<span lang="${lang}">${escapeHtml(book.draftLabel)}</span>). This ${langName} text has not yet been checked by a native speaker. See NATIVE_REVIEW.md before printing it for a child.</div>`
    : '';

  const head = print ? '' : `<header class="book-head">
  <p class="brand">StoryNest</p>
  <p>${escapeHtml(langName)} edition, 10 pages and a cover.${book.source === 'anthropic' ? ' Story text written by Claude.' : ''}</p>
  ${(pdfHref || formHref) ? `<nav class="actions">${pdfHref ? `<a href="${escapeHtml(pdfHref)}">Download PDF</a>` : ''}${formHref ? `<a href="${escapeHtml(formHref)}">Make another book</a>` : ''}</nav>` : ''}
</header>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${styles({ accent, coverBg: coverBackground(book.colour), lang, print })}</style>
</head>
<body>
${banner}
${head}
<main class="${print ? 'print' : 'pages'}">
${cover}
${pages}
</main>
</body>
</html>
`;
}
