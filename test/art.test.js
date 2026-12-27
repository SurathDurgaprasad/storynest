import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SyntaxValidator } from 'fast-xml-validator';
import { XMLParser } from 'fast-xml-parser';
import { renderPageSvg, renderCoverSvg, SCENES, POSES } from '../src/art.js';
import { ANIMALS, COLOURS, COLOUR_HEX } from '../src/sanitize.js';
import { buildTemplateBook } from '../src/story.js';
import { THEMES } from '../src/sanitize.js';

// fast-xml-validator returns true for well-formed XML and throws otherwise.
function xmlCheck(xml) {
  try {
    return SyntaxValidator.validate(xml);
  } catch (e) {
    return { code: e.code, message: e.message };
  }
}

function assertValidSvg(svg, label) {
  const res = xmlCheck(svg);
  assert.equal(res, true, `${label}: ${JSON.stringify(res)}`);
  const doc = new XMLParser({ ignoreAttributes: false }).parse(svg);
  assert.ok(doc.svg, `${label}: root is <svg>`);
  assert.equal(doc.svg['@_xmlns'], 'http://www.w3.org/2000/svg');
  assert.ok(doc.svg['@_viewBox'], `${label}: has viewBox`);
}

test('the XML validator rejects malformed SVG (sanity check)', () => {
  assert.notEqual(xmlCheck('<svg><g></svg>'), true);
  assert.notEqual(xmlCheck('<svg a="1" a="2"/>'), true);
  assert.notEqual(xmlCheck('<svg>&</svg>'), true);
});

test('every scene x pose x animal renders valid SVG XML', () => {
  for (const scene of SCENES) for (const pose of POSES) for (const animal of ANIMALS) {
    assertValidSvg(renderPageSvg({ scene, pose, animal, colour: 'teal', seed: 'Mira' }), `${scene}/${pose}/${animal}`);
  }
});

test('the cover SVG is valid XML for every animal and colour', () => {
  for (const animal of ANIMALS) for (const colour of COLOURS) {
    assertValidSvg(renderCoverSvg({ animal, colour, seed: 'Mira' }), `cover ${animal}/${colour}`);
  }
});

test('the chosen colour is used as a palette accent', () => {
  for (const colour of COLOURS) {
    const svg = renderPageSvg({ scene: 'park', pose: 'stand', animal: 'owl', colour, seed: 'x' });
    assert.ok(svg.toLowerCase().includes(COLOUR_HEX[colour].toLowerCase()), colour);
  }
});

test('each animal has a distinct drawing marked with its id', () => {
  const svgs = ANIMALS.map((animal) => renderPageSvg({ scene: 'park', pose: 'stand', animal, colour: 'blue', seed: 'x' }));
  ANIMALS.forEach((a, i) => assert.match(svgs[i], new RegExp(`data-animal="${a}"`)));
  assert.equal(new Set(svgs).size, ANIMALS.length);
});

test('the child figure is present on every page', () => {
  const svg = renderPageSvg({ scene: 'home', pose: 'wave', animal: 'cat', colour: 'red', seed: 'x' });
  assert.match(svg, /data-figure="child"/);
});

test('SVGs carry no text nodes, scripts or external references', () => {
  const svg = renderPageSvg({ scene: 'market', pose: 'walk', animal: 'rabbit', colour: 'pink', seed: '<script>' });
  assert.doesNotMatch(svg, /<text|<script|href=|<foreignObject/i);
});

test('every page of every theme renders valid SVG', () => {
  for (const theme of THEMES) {
    const book = buildTemplateBook({ name: 'Mira', age: 5, pronoun: 'they', animal: 'turtle', colour: 'orange', city: 'Puddlewick', theme, language: 'en' });
    for (const p of book.pages) {
      assertValidSvg(renderPageSvg({ scene: p.scene, pose: p.pose, animal: 'turtle', colour: 'orange', seed: 'Mira' }), `${theme} p${p.number}`);
    }
  }
});

test('the same seed always draws the same picture', () => {
  const a = renderPageSvg({ scene: 'river', pose: 'sit', animal: 'elephant', colour: 'green', seed: 'Ishaan' });
  const b = renderPageSvg({ scene: 'river', pose: 'sit', animal: 'elephant', colour: 'green', seed: 'Ishaan' });
  assert.equal(a, b);
});
