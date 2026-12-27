// Turn an order (and optionally a Claude-written story) into the print HTML for the PDF.
// Usage: node tools/render-book.mjs order.json out.html [story.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const SN = require('../web/engine.js');

const [orderPath, outPath, storyPath] = process.argv.slice(2);
if (!orderPath || !outPath) { console.error('usage: render-book.mjs order.json out.html [story.json]'); process.exit(2); }
const order = SN.normalise(JSON.parse(readFileSync(orderPath, 'utf8')));
const errs = SN.validate(order);
if (Object.keys(errs).length) { console.error('Order is not valid:', errs); process.exit(1); }

let story = SN.writeStory(order);
if (storyPath) {
  const s = JSON.parse(readFileSync(storyPath, 'utf8'));
  const plan = SN.scenePlan(order);
  const scenes = (s.pages || []).map(p => p.scene);
  if (scenes.join() !== plan.join()) { console.error('Story scenes do not match the page plan', plan, scenes); process.exit(1); }
  story = { ...story, title: s.title, dedication: s.dedication, pages: s.pages, source: 'claude' };
}
const body = SN.bookPages(story, order).map(p => SN.pageHTML(p, order.lang)).join('\n');
writeFileSync(outPath, `<!DOCTYPE html><html lang="${order.lang}"><head><meta charset="utf-8"><title>${SN.esc(story.title)}</title><link rel="stylesheet" href="book-print.css"></head><body>${body}</body></html>`);
console.log('wrote', outPath, '(' + story.source + ')');
