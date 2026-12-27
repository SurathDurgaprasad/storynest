// Age-appropriateness guard. Applied to every LLM-generated page (and checked
// against the English templates in the test suite). A page that trips any rule
// is rejected and the book falls back to the reviewed templates.

export const BANNED_WORDS = [
  'kill', 'killed', 'killing', 'die', 'died', 'dead', 'death', 'blood', 'bloody',
  'gun', 'guns', 'knife', 'weapon', 'bomb', 'war', 'fight', 'punch', 'hit',
  'hate', 'stupid', 'idiot', 'dumb', 'ugly', 'shut up', 'scary', 'terrifying',
  'monster', 'ghost', 'demon', 'devil', 'witch', 'zombie', 'nightmare', 'evil',
  'beer', 'wine', 'drunk', 'cigarette', 'smoke', 'drugs', 'sexy', 'kiss',
  'hurt', 'injured', 'poison', 'steal', 'stole', 'lost forever', 'alone forever',
];

const MARKUP = /[<>{}`]|&[a-z#0-9]+;|javascript:|https?:\/\//i;

export const MAX_PAGE_CHARS = 320;

/** Returns a list of problems (empty when the page is acceptable). */
export function checkPageText(text) {
  const problems = [];
  if (typeof text !== 'string' || !text.trim()) return ['empty page'];
  if ([...text].length > MAX_PAGE_CHARS) problems.push('page too long');
  if (MARKUP.test(text)) problems.push('markup or link');
  if (/[\u0000-\u0008\u000B-\u001F\u007F]/.test(text)) problems.push('control characters');
  const lower = text.toLowerCase();
  for (const w of BANNED_WORDS) {
    if (new RegExp(`\\b${w}\\b`, 'u').test(lower)) problems.push(`unsuitable word: ${w}`);
  }
  return problems;
}
