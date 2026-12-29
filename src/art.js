// Original, code-generated SVG illustrations. Flat cut-paper shapes only:
// no text, no external references, no gradients (so several SVGs can share
// one HTML page without id clashes). Nothing user-typed is ever written into
// the SVG; the seed is only hashed.

import { COLOUR_HEX } from './sanitize.js';

export const SCENES = ['home', 'street', 'park', 'river', 'hill', 'garden', 'market', 'school', 'night', 'bedroom'];
export const POSES = ['stand', 'wave', 'walk', 'sit', 'reach', 'hug', 'sleep'];

const W = 800;
const H = 600;
const GROUND = 470;

const SKIN = ['#8D5524', '#A0673E', '#C68642', '#E0AC69', '#6B3E26'];
const HAIR = ['#2B1B14', '#3B2418', '#1A1A1A', '#5A3A22'];
const INK = '#2A2440';

function hash(str) {
  let h = 2166136261;
  for (const ch of String(str)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

const n = (v) => (Math.round(v * 10) / 10).toString();

function lighten(hex, amt) {
  const v = parseInt(hex.slice(1), 16);
  const ch = (s) => Math.min(255, Math.round(((v >> s) & 255) + (255 - ((v >> s) & 255)) * amt));
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

// ---------------------------------------------------------------- scenes
function sky(night) {
  if (night) {
    let stars = '';
    for (let i = 0; i < 26; i++) {
      const x = (i * 137) % W;
      const y = 30 + ((i * 89) % 260);
      stars += `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 3 : 1.8}" fill="#FFF4C2"/>`;
    }
    return `<rect width="${W}" height="${H}" fill="#1F2A5C"/>${stars}<circle cx="660" cy="100" r="44" fill="#FFF1B8"/><circle cx="680" cy="88" r="40" fill="#1F2A5C"/>`;
  }
  return `<rect width="${W}" height="${H}" fill="#CFE9F6"/><circle cx="690" cy="95" r="46" fill="#FFD45C"/>` +
    `<g fill="#FFFFFF" opacity="0.9"><ellipse cx="170" cy="90" rx="70" ry="24"/><ellipse cx="215" cy="75" rx="45" ry="22"/><ellipse cx="480" cy="130" rx="60" ry="18"/></g>`;
}

const ground = (fill = '#9CCB6E') => `<rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="${fill}"/>`;

function tree(x, s = 1, top = '#5FA65A') {
  return `<g><rect x="${n(x - 10 * s)}" y="${n(GROUND - 150 * s)}" width="${n(20 * s)}" height="${n(150 * s)}" fill="#8A5A3B"/>` +
    `<circle cx="${n(x)}" cy="${n(GROUND - 170 * s)}" r="${n(62 * s)}" fill="${top}"/>` +
    `<circle cx="${n(x - 45 * s)}" cy="${n(GROUND - 140 * s)}" r="${n(40 * s)}" fill="${top}"/>` +
    `<circle cx="${n(x + 45 * s)}" cy="${n(GROUND - 140 * s)}" r="${n(40 * s)}" fill="${top}"/></g>`;
}

function house(x, w, h, accent, roof = '#C2553A', wall = '#F6E3C4') {
  return `<g><rect x="${x}" y="${GROUND - h}" width="${w}" height="${h}" fill="${wall}"/>` +
    `<polygon points="${x - 15},${GROUND - h} ${x + w / 2},${GROUND - h - w * 0.45} ${x + w + 15},${GROUND - h}" fill="${roof}"/>` +
    `<rect x="${x + w * 0.38}" y="${GROUND - h * 0.55}" width="${w * 0.24}" height="${h * 0.55}" rx="6" fill="${accent}"/>` +
    `<rect x="${x + w * 0.1}" y="${GROUND - h * 0.75}" width="${w * 0.2}" height="${w * 0.2}" fill="#9FD3EA" stroke="#FFFFFF" stroke-width="4"/>` +
    `<rect x="${x + w * 0.7}" y="${GROUND - h * 0.75}" width="${w * 0.2}" height="${w * 0.2}" fill="#9FD3EA" stroke="#FFFFFF" stroke-width="4"/></g>`;
}

function flowers(x0, count, accent) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + i * 34;
    const y = GROUND + 30 + (i % 2) * 22;
    s += `<rect x="${x - 1.5}" y="${y}" width="3" height="18" fill="#3E7D3A"/><circle cx="${x}" cy="${y}" r="9" fill="${i % 2 ? accent : '#FFFFFF'}"/><circle cx="${x}" cy="${y}" r="3.5" fill="#FFD45C"/>`;
  }
  return s;
}

function kite(x, y, accent) {
  return `<g><polygon points="${x},${y - 40} ${x + 30},${y} ${x},${y + 45} ${x - 30},${y}" fill="${accent}"/>` +
    `<path d="M${x} ${y + 45} q 20 40 -10 70 q -25 30 5 60" fill="none" stroke="${INK}" stroke-width="2"/>` +
    `<polygon points="${x - 6},${y + 80} ${x + 8},${y + 74} ${x + 2},${y + 88}" fill="#FFD45C"/></g>`;
}

const SCENE_DRAW = {
  home: (a) => sky(false) + ground() + house(470, 230, 170, a) + tree(110, 0.9) + flowers(30, 6, a),
  street: (a) => sky(false) + ground('#B9B2A6') +
    house(20, 150, 140, lighten(a, 0.3), '#7A5BA8', '#F3D9B1') + house(230, 140, 170, '#5B8FB9', '#C2553A', '#EBD2C0') +
    house(600, 170, 150, '#E36F4C', '#3D7A6B', '#F6E3C4') +
    `<rect x="450" y="${GROUND - 210}" width="8" height="210" fill="${INK}"/><circle cx="454" cy="${GROUND - 215}" r="16" fill="#FFE08A"/>` +
    kite(520, 120, a),
  park: (a) => sky(false) + ground() + tree(90) + tree(720, 0.85, '#4E9A58') +
    `<g><rect x="560" y="${GROUND - 60}" width="140" height="12" rx="4" fill="#A36A43"/><rect x="560" y="${GROUND - 85}" width="140" height="10" rx="4" fill="#A36A43"/><rect x="570" y="${GROUND - 50}" width="10" height="50" fill="#6D4630"/><rect x="680" y="${GROUND - 50}" width="10" height="50" fill="#6D4630"/></g>` +
    flowers(200, 8, a),
  river: (a) => sky(false) + ground() +
    `<path d="M0 ${GROUND + 20} C 200 ${GROUND - 10} 600 ${GROUND + 60} ${W} ${GROUND + 25} L ${W} ${H} L 0 ${H} Z" fill="#5DB4E0"/>` +
    `<g fill="#9C9486"><ellipse cx="150" cy="${GROUND + 70}" rx="40" ry="14"/><ellipse cx="290" cy="${GROUND + 90}" rx="42" ry="14"/><ellipse cx="440" cy="${GROUND + 72}" rx="40" ry="14"/><ellipse cx="590" cy="${GROUND + 92}" rx="42" ry="14"/></g>` +
    `<g stroke="#FFFFFF" stroke-width="3" fill="none" opacity="0.8"><path d="M60 ${GROUND + 110} q 20 -10 40 0"/><path d="M500 ${GROUND + 120} q 20 -10 40 0"/></g>` +
    `<g fill="#3E7D3A"><rect x="720" y="${GROUND - 60}" width="6" height="70"/><rect x="735" y="${GROUND - 40}" width="6" height="50"/></g>` +
    `<circle cx="730" cy="${GROUND - 66}" r="9" fill="${a}"/>`,
  hill: (a) => sky(false) + `<ellipse cx="400" cy="${GROUND + 80}" rx="520" ry="200" fill="#7FBF5E"/>` + ground('#8FC766') +
    kite(160, 110, a) + kite(620, 170, '#F08A24') + kite(450, 80, '#8A4FC7'),
  garden: (a) => sky(false) + ground('#A67C52') +
    `<g fill="#F3E2C7">${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 52}" y="${GROUND - 70}" width="16" height="70" rx="3"/>`).join('')}<rect y="${GROUND - 55}" width="${W}" height="10"/></g>` +
    `<g fill="#4F9A4A">${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${60 + i * 85}" cy="${GROUND + 40}" rx="26" ry="12"/>`).join('')}</g>` +
    flowers(40, 22, a),
  market: (a) => sky(false) + ground('#D9C29B') +
    [60, 300, 540].map((x, i) => {
      const stripe = i === 1 ? a : ['#E36F4C', '#3D7A6B'][i / 2];
      return `<g><rect x="${x}" y="${GROUND - 140}" width="200" height="140" fill="#F7EBD3"/>` +
        Array.from({ length: 5 }, (_, k) => `<rect x="${x + k * 40}" y="${GROUND - 175}" width="40" height="40" fill="${k % 2 ? '#FFFFFF' : stripe}"/>`).join('') +
        `<rect x="${x}" y="${GROUND - 70}" width="200" height="16" fill="#A36A43"/>` +
        Array.from({ length: 6 }, (_, k) => `<circle cx="${x + 22 + k * 31}" cy="${GROUND - 82}" r="12" fill="${['#F4A62A', '#F2C335', '#7DBA4C'][k % 3]}"/>`).join('') + '</g>';
    }).join(''),
  school: (a) => sky(false) + ground() +
    `<g><rect x="380" y="${GROUND - 220}" width="380" height="220" fill="#E9C6A5"/><polygon points="360,${GROUND - 220} 570,${GROUND - 300} 780,${GROUND - 220}" fill="#A84432"/>` +
    `<circle cx="570" cy="${GROUND - 250}" r="20" fill="#FFFFFF"/><circle cx="570" cy="${GROUND - 250}" r="3" fill="${INK}"/><path d="M570 ${GROUND - 250} l 0 -13 M570 ${GROUND - 250} l 9 4" stroke="${INK}" stroke-width="3"/>` +
    [410, 490, 650].map((x) => `<rect x="${x}" y="${GROUND - 180}" width="50" height="50" fill="#9FD3EA" stroke="#FFFFFF" stroke-width="4"/>`).join('') +
    `<rect x="545" y="${GROUND - 110}" width="50" height="110" fill="${a}"/></g>` + tree(150, 0.8),
  night: (a) => sky(true) + `<ellipse cx="200" cy="${GROUND + 60}" rx="420" ry="150" fill="#2E4A3A"/><ellipse cx="650" cy="${GROUND + 80}" rx="380" ry="140" fill="#284033"/>` +
    ground('#30503E') + `<path d="M0 ${GROUND + 90} C 250 ${GROUND + 40} 500 ${GROUND + 120} ${W} ${GROUND + 70}" stroke="#E8D9A8" stroke-width="14" fill="none" opacity="0.6"/>` +
    `<circle cx="720" cy="${GROUND - 40}" r="14" fill="${a}" opacity="0.9"/><rect x="714" y="${GROUND - 26}" width="12" height="26" fill="#6D4630"/>`,
  bedroom: (a) => `<rect width="${W}" height="${H}" fill="#F2DDC6"/><rect y="${GROUND + 10}" width="${W}" height="${H - GROUND}" fill="#B98B66"/>` +
    `<rect x="70" y="70" width="190" height="160" fill="#22305E" stroke="#FFFFFF" stroke-width="10"/><circle cx="200" cy="120" r="24" fill="#FFF1B8"/><circle cx="212" cy="112" r="22" fill="#22305E"/>` +
    `<circle cx="110" cy="110" r="3" fill="#FFF4C2"/><circle cx="150" cy="180" r="2.5" fill="#FFF4C2"/><circle cx="230" cy="190" r="3" fill="#FFF4C2"/>` +
    `<rect x="300" y="${GROUND - 120}" width="420" height="30" rx="10" fill="#8A5A3B"/><rect x="290" y="${GROUND - 200}" width="24" height="210" rx="8" fill="#8A5A3B"/><rect x="700" y="${GROUND - 150}" width="24" height="160" rx="8" fill="#8A5A3B"/>` +
    `<rect x="310" y="${GROUND - 150}" width="400" height="36" rx="14" fill="#FFFFFF"/>` +
    `<path d="M380 ${GROUND - 150} Q 540 ${GROUND - 205} 708 ${GROUND - 150} L 708 ${GROUND - 104} L 380 ${GROUND - 104} Z" fill="${a}"/>` +
    `<g fill="#FFFFFF" opacity="0.5"><circle cx="460" cy="${GROUND - 140}" r="6"/><circle cx="560" cy="${GROUND - 150}" r="6"/><circle cx="650" cy="${GROUND - 135}" r="6"/></g>`,
};

// ---------------------------------------------------------------- child
function child({ x, pose, accent, seed }) {
  const h = hash(seed);
  const skin = SKIN[h % SKIN.length];
  const hair = HAIR[(h >> 3) % HAIR.length];
  const style = (h >> 6) % 3; // 0 short, 1 puffs, 2 long
  const trousers = '#3B4A7A';

  if (pose === 'sleep') {
    // Lying down, head on the left, blanket in the accent colour.
    const y = GROUND - 150;
    return `<g data-figure="child" data-pose="sleep">` +
      `<ellipse cx="${x - 20}" cy="${y}" rx="44" ry="20" fill="#FFFFFF"/>` +
      `<circle cx="${x}" cy="${y - 6}" r="30" fill="${skin}"/>` +
      `<path d="M${x - 30} ${y - 14} q 30 -34 60 0 q -30 -14 -60 0 z" fill="${hair}"/>` +
      `<path d="M${x - 14} ${y - 4} q 6 5 12 0 M${x + 6} ${y - 4} q 6 5 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M${x - 2} ${y + 10} q 4 4 8 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
      `<rect x="${x + 26}" y="${y + 6}" width="250" height="40" rx="18" fill="${accent}"/></g>`;
  }

  const sit = pose === 'sit';
  const lift = sit ? 40 : 0;
  const headY = GROUND - 175 + lift;
  const bodyTop = headY + 36;
  const bodyBottom = bodyTop + 82;
  const arm = (side, kind) => {
    const sx = x + side * 34;
    const sy = bodyTop + 14;
    let ex; let ey;
    if (kind === 'up') { ex = sx + side * 26; ey = sy - 70; }
    else if (kind === 'forward') { ex = sx + 62; ey = sy + 18; }
    else { ex = sx + side * 14; ey = sy + 62; }
    return `<path d="M${sx} ${sy} L${n(ex)} ${n(ey)}" stroke="${skin}" stroke-width="15" stroke-linecap="round"/><circle cx="${n(ex)}" cy="${n(ey)}" r="9" fill="${skin}"/>`;
  };
  const armKinds = {
    stand: ['down', 'down'], wave: ['down', 'up'], walk: ['down', 'down'], sit: ['down', 'down'],
    reach: ['up', 'up'], hug: ['forward', 'forward'],
  }[pose] || ['down', 'down'];

  let legs;
  if (sit) {
    legs = `<rect x="${x - 30}" y="${bodyBottom - 6}" width="78" height="24" rx="10" fill="${trousers}"/>` +
      `<rect x="${x + 30}" y="${bodyBottom - 2}" width="20" height="${GROUND - bodyBottom + 2}" rx="8" fill="${trousers}"/>` +
      `<rect x="${x + 4}" y="${bodyBottom - 2}" width="20" height="${GROUND - bodyBottom + 2}" rx="8" fill="${trousers}"/>` +
      `<rect x="${x - 50}" y="${bodyBottom + 6}" width="110" height="${GROUND - bodyBottom - 6}" fill="#A36A43" opacity="0.0"/>`;
  } else if (pose === 'walk') {
    legs = `<path d="M${x - 10} ${bodyBottom - 4} L${x - 34} ${GROUND - 6}" stroke="${trousers}" stroke-width="20" stroke-linecap="round"/>` +
      `<path d="M${x + 10} ${bodyBottom - 4} L${x + 34} ${GROUND - 6}" stroke="${trousers}" stroke-width="20" stroke-linecap="round"/>`;
  } else {
    legs = `<rect x="${x - 24}" y="${bodyBottom - 6}" width="20" height="${GROUND - bodyBottom}" rx="8" fill="${trousers}"/>` +
      `<rect x="${x + 4}" y="${bodyBottom - 6}" width="20" height="${GROUND - bodyBottom}" rx="8" fill="${trousers}"/>`;
  }

  const hairBack = style === 2
    ? `<rect x="${x - 40}" y="${headY - 20}" width="80" height="78" rx="30" fill="${hair}"/>`
    : style === 1
      ? `<circle cx="${x - 40}" cy="${headY - 24}" r="17" fill="${hair}"/><circle cx="${x + 40}" cy="${headY - 24}" r="17" fill="${hair}"/>`
      : '';

  return `<g data-figure="child" data-pose="${pose}">` +
    legs +
    `<ellipse cx="${x - 16}" cy="${GROUND - 2}" rx="17" ry="8" fill="${INK}"/><ellipse cx="${x + 18}" cy="${GROUND - 2}" rx="17" ry="8" fill="${INK}"/>` +
    hairBack +
    `<path d="M${x - 38} ${bodyBottom} L${x - 32} ${bodyTop + 6} Q ${x} ${bodyTop - 6} ${x + 32} ${bodyTop + 6} L${x + 38} ${bodyBottom} Z" fill="${accent}"/>` +
    `<path d="M${x - 14} ${bodyTop + 2} q 14 14 28 0" fill="none" stroke="#FFFFFF" stroke-width="4" opacity="0.7"/>` +
    arm(-1, armKinds[0]) + arm(1, armKinds[1]) +
    `<circle cx="${x}" cy="${headY}" r="38" fill="${skin}"/>` +
    `<path d="M${x - 39} ${headY - 4} Q ${x - 36} ${headY - 46} ${x} ${headY - 44} Q ${x + 36} ${headY - 46} ${x + 39} ${headY - 4} Q ${x + 10} ${headY - 30} ${x - 39} ${headY - 4} Z" fill="${hair}"/>` +
    `<circle cx="${x - 13}" cy="${headY + 2}" r="4.5" fill="${INK}"/><circle cx="${x + 13}" cy="${headY + 2}" r="4.5" fill="${INK}"/>` +
    `<circle cx="${x - 22}" cy="${headY + 14}" r="6" fill="#F28B82" opacity="0.55"/><circle cx="${x + 22}" cy="${headY + 14}" r="6" fill="#F28B82" opacity="0.55"/>` +
    `<path d="M${x - 10} ${headY + 16} Q ${x} ${headY + 26} ${x + 10} ${headY + 16}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    '</g>';
}

// ---------------------------------------------------------------- animals
const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#FFFFFF"/>`;

const ANIMAL_DRAW = {
  fox: (x) => `<g data-animal="fox">` +
    `<path d="M${x + 40} ${GROUND - 30} Q ${x + 110} ${GROUND - 50} ${x + 95} ${GROUND - 110} Q ${x + 70} ${GROUND - 60} ${x + 30} ${GROUND - 50} Z" fill="#E07A2E"/>` +
    `<path d="M${x + 95} ${GROUND - 110} Q ${x + 105} ${GROUND - 80} ${x + 90} ${GROUND - 72} Q ${x + 85} ${GROUND - 95} ${x + 95} ${GROUND - 110} Z" fill="#FFFFFF"/>` +
    `<ellipse cx="${x}" cy="${GROUND - 40}" rx="48" ry="36" fill="#E07A2E"/><ellipse cx="${x}" cy="${GROUND - 30}" rx="26" ry="22" fill="#FBEBD9"/>` +
    `<polygon points="${x - 38},${GROUND - 100} ${x - 30},${GROUND - 140} ${x - 12},${GROUND - 108}" fill="#C9631F"/><polygon points="${x + 12},${GROUND - 108} ${x + 30},${GROUND - 140} ${x + 38},${GROUND - 100}" fill="#C9631F"/>` +
    `<path d="M${x - 40} ${GROUND - 100} Q ${x} ${GROUND - 130} ${x + 40} ${GROUND - 100} L ${x} ${GROUND - 62} Z" fill="#E07A2E"/>` +
    `<path d="M${x - 22} ${GROUND - 88} L ${x} ${GROUND - 62} L ${x + 22} ${GROUND - 88} Q ${x} ${GROUND - 78} ${x - 22} ${GROUND - 88} Z" fill="#FBEBD9"/>` +
    eye(x - 15, GROUND - 98) + eye(x + 15, GROUND - 98) + `<circle cx="${x}" cy="${GROUND - 64}" r="5" fill="${INK}"/>` +
    `<rect x="${x - 30}" y="${GROUND - 12}" width="14" height="12" rx="5" fill="${INK}"/><rect x="${x + 16}" y="${GROUND - 12}" width="14" height="12" rx="5" fill="${INK}"/></g>`,
  elephant: (x) => `<g data-animal="elephant">` +
    `<ellipse cx="${x + 20}" cy="${GROUND - 70}" rx="80" ry="56" fill="#9AA3B5"/>` +
    `<rect x="${x - 30}" y="${GROUND - 40}" width="26" height="40" rx="8" fill="#8891A4"/><rect x="${x + 50}" y="${GROUND - 40}" width="26" height="40" rx="8" fill="#8891A4"/>` +
    `<circle cx="${x - 50}" cy="${GROUND - 110}" r="42" fill="#9AA3B5"/>` +
    `<ellipse cx="${x - 22}" cy="${GROUND - 108}" rx="30" ry="38" fill="#B7BECC"/>` +
    `<path d="M${x - 82} ${GROUND - 100} Q ${x - 108} ${GROUND - 50} ${x - 84} ${GROUND - 26}" stroke="#9AA3B5" stroke-width="20" fill="none" stroke-linecap="round"/>` +
    eye(x - 62, GROUND - 120) + `<path d="M${x - 75} ${GROUND - 90} q -6 10 4 16" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
  rabbit: (x) => `<g data-animal="rabbit">` +
    `<ellipse cx="${x - 14}" cy="${GROUND - 160}" rx="12" ry="40" fill="#EDEAE6"/><ellipse cx="${x + 14}" cy="${GROUND - 160}" rx="12" ry="40" fill="#EDEAE6"/>` +
    `<ellipse cx="${x - 14}" cy="${GROUND - 158}" rx="5" ry="28" fill="#F5B3C3"/><ellipse cx="${x + 14}" cy="${GROUND - 158}" rx="5" ry="28" fill="#F5B3C3"/>` +
    `<ellipse cx="${x}" cy="${GROUND - 42}" rx="42" ry="44" fill="#EDEAE6"/><circle cx="${x + 40}" cy="${GROUND - 30}" r="14" fill="#FFFFFF"/>` +
    `<circle cx="${x}" cy="${GROUND - 104}" r="32" fill="#EDEAE6"/>` + eye(x - 12, GROUND - 108) + eye(x + 12, GROUND - 108) +
    `<path d="M${x - 5} ${GROUND - 92} L ${x + 5} ${GROUND - 92} L ${x} ${GROUND - 86} Z" fill="#E88AA0"/>` +
    `<ellipse cx="${x - 18}" cy="${GROUND - 4}" rx="16" ry="7" fill="#D8D3CD"/><ellipse cx="${x + 18}" cy="${GROUND - 4}" rx="16" ry="7" fill="#D8D3CD"/></g>`,
  owl: (x) => `<g data-animal="owl">` +
    `<rect x="${x - 40}" y="${GROUND - 34}" width="80" height="34" rx="6" fill="#8A5A3B"/>` +
    `<path d="M${x - 44} ${GROUND - 34} Q ${x - 52} ${GROUND - 150} ${x} ${GROUND - 160} Q ${x + 52} ${GROUND - 150} ${x + 44} ${GROUND - 34} Z" fill="#9C6B43"/>` +
    `<polygon points="${x - 40},${GROUND - 140} ${x - 34},${GROUND - 176} ${x - 16},${GROUND - 152}" fill="#7C522F"/><polygon points="${x + 16},${GROUND - 152} ${x + 34},${GROUND - 176} ${x + 40},${GROUND - 140}" fill="#7C522F"/>` +
    `<ellipse cx="${x}" cy="${GROUND - 70}" rx="28" ry="34" fill="#E9CFA6"/>` +
    `<circle cx="${x - 18}" cy="${GROUND - 120}" r="18" fill="#FFFFFF"/><circle cx="${x + 18}" cy="${GROUND - 120}" r="18" fill="#FFFFFF"/>` +
    eye(x - 18, GROUND - 120, 8) + eye(x + 18, GROUND - 120, 8) +
    `<polygon points="${x - 7},${GROUND - 104} ${x + 7},${GROUND - 104} ${x},${GROUND - 92}" fill="#F2A93B"/>` +
    `<path d="M${x - 14} ${GROUND - 70} q 7 6 14 0 q 7 6 14 0 M${x - 14} ${GROUND - 56} q 7 6 14 0 q 7 6 14 0" stroke="#C9A77A" stroke-width="3" fill="none"/></g>`,
  turtle: (x) => `<g data-animal="turtle">` +
    `<ellipse cx="${x - 72}" cy="${GROUND - 36}" rx="26" ry="20" fill="#8CC56B"/>` + eye(x - 80, GROUND - 42) +
    `<path d="M${x - 88} ${GROUND - 28} q 8 6 16 0" stroke="${INK}" stroke-width="2.5" fill="none"/>` +
    `<rect x="${x - 50}" y="${GROUND - 24}" width="22" height="24" rx="8" fill="#8CC56B"/><rect x="${x + 28}" y="${GROUND - 24}" width="22" height="24" rx="8" fill="#8CC56B"/>` +
    `<path d="M${x - 64} ${GROUND - 22} Q ${x - 60} ${GROUND - 110} ${x} ${GROUND - 112} Q ${x + 60} ${GROUND - 110} ${x + 64} ${GROUND - 22} Z" fill="#3E8E5A"/>` +
    `<g fill="#6DB37E"><polygon points="${x - 18},${GROUND - 92} ${x + 18},${GROUND - 92} ${x + 26},${GROUND - 64} ${x},${GROUND - 46} ${x - 26},${GROUND - 64}"/><circle cx="${x - 44}" cy="${GROUND - 50}" r="10"/><circle cx="${x + 44}" cy="${GROUND - 50}" r="10"/></g>` +
    `<rect x="${x - 66}" y="${GROUND - 28}" width="132" height="10" rx="5" fill="#2F6E46"/></g>`,
  cat: (x) => `<g data-animal="cat">` +
    `<path d="M${x + 36} ${GROUND - 12} Q ${x + 100} ${GROUND - 20} ${x + 80} ${GROUND - 90} Q ${x + 76} ${GROUND - 104} ${x + 66} ${GROUND - 96}" stroke="#8C8C99" stroke-width="14" fill="none" stroke-linecap="round"/>` +
    `<path d="M${x - 40} ${GROUND} Q ${x - 46} ${GROUND - 80} ${x} ${GROUND - 86} Q ${x + 46} ${GROUND - 80} ${x + 40} ${GROUND} Z" fill="#8C8C99"/>` +
    `<ellipse cx="${x}" cy="${GROUND - 40}" rx="18" ry="30" fill="#D9D9E0"/>` +
    `<polygon points="${x - 36},${GROUND - 118} ${x - 30},${GROUND - 156} ${x - 8},${GROUND - 130}" fill="#8C8C99"/><polygon points="${x + 8},${GROUND - 130} ${x + 30},${GROUND - 156} ${x + 36},${GROUND - 118}" fill="#8C8C99"/>` +
    `<circle cx="${x}" cy="${GROUND - 110}" r="36" fill="#8C8C99"/>` +
    eye(x - 13, GROUND - 114, 5) + eye(x + 13, GROUND - 114, 5) +
    `<polygon points="${x - 5},${GROUND - 100} ${x + 5},${GROUND - 100} ${x},${GROUND - 94}" fill="#F2A0B3"/>` +
    `<path d="M${x - 8} ${GROUND - 90} q 8 6 16 0 M${x - 20} ${GROUND - 98} l -22 -4 M${x - 20} ${GROUND - 94} l -22 4 M${x + 20} ${GROUND - 98} l 22 -4 M${x + 20} ${GROUND - 94} l 22 4" stroke="${INK}" stroke-width="2" fill="none"/></g>`,
};

function svgWrap(inner, label, align = 'xMidYMid') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" preserveAspectRatio="${align} slice">${inner}</svg>`;
}

/** The flat background colour of the cover, so the page around it can match. */
export function coverBackground(colour) {
  return lighten(COLOUR_HEX[colour] || COLOUR_HEX.blue, 0.82);
}

/** One story page illustration. */
export function renderPageSvg({ scene, pose, animal, colour, seed }) {
  const accent = COLOUR_HEX[colour] || COLOUR_HEX.blue;
  const draw = SCENE_DRAW[scene] || SCENE_DRAW.park;
  const drawAnimal = ANIMAL_DRAW[animal] || ANIMAL_DRAW.cat;
  const inBed = scene === 'bedroom' && pose === 'sleep';
  const childX = inBed ? 360 : 300;
  const animalX = pose === 'hug' ? 450 : 560;
  let art = draw(accent);
  if (inBed) {
    // The friend curls up on the floor beside the bed, a little smaller.
    art += `<g transform="translate(160 ${GROUND + 40}) scale(0.7) translate(-160 -${GROUND})">${drawAnimal(160)}</g>`;
    art += child({ x: childX, pose, accent, seed });
  } else {
    art += `<ellipse cx="${childX}" cy="${GROUND + 6}" rx="70" ry="10" fill="${INK}" opacity="0.12"/>`;
    art += child({ x: childX, pose, accent, seed }) + drawAnimal(animalX);
  }
  return svgWrap(art, `Illustration: ${scene}, the child and the ${animal}`);
}

/** Cover illustration: the child and the animal inside a round nest frame. */
export function renderCoverSvg({ animal, colour, seed }) {
  const accent = COLOUR_HEX[colour] || COLOUR_HEX.blue;
  const drawAnimal = ANIMAL_DRAW[animal] || ANIMAL_DRAW.cat;
  let twigs = '';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI;
    const x1 = 400 + Math.cos(a) * 300;
    const y1 = 470 + Math.sin(a) * 90;
    twigs += `<path d="M${n(x1 - 60)} ${n(y1)} Q ${n(x1)} ${n(y1 - 28 + (i % 3) * 14)} ${n(x1 + 60)} ${n(y1 + 4)}" stroke="${i % 2 ? '#8A5A3B' : '#B07A4F'}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  }
  const inner = `<rect width="${W}" height="${H}" fill="${lighten(accent, 0.82)}"/>` +
    `<circle cx="400" cy="300" r="270" fill="${lighten(accent, 0.6)}"/>` +
    Array.from({ length: 10 }, (_, i) => `<circle cx="${n(400 + Math.cos(i * 0.63) * 240)}" cy="${n(250 + Math.sin(i * 0.63) * 190)}" r="${i % 2 ? 5 : 8}" fill="#FFFFFF" opacity="0.8"/>`).join('') +
    child({ x: 320, pose: 'wave', accent, seed }) + drawAnimal(500) +
    `<ellipse cx="400" cy="520" rx="330" ry="70" fill="#9C6B43"/>` + twigs;
  return svgWrap(inner, `Cover illustration: the child and the ${animal}`, 'xMidYMax');
}
