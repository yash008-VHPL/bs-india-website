#!/usr/bin/env node
/*
 * Lists every English string the site translates, and checks the dictionaries.
 *
 *   node scripts/i18n-keys.mjs               print the key count and any gaps
 *   node scripts/i18n-keys.mjs --json        print all keys as JSON
 *   node scripts/i18n-keys.mjs --check hi,mr exit 1 if hi or mr misses a key
 *                                            or carries a stale one
 *
 * Keys come from two places:
 *   1. literal t('...') calls anywhere in src/
 *   2. data that is passed through t() at render time (product data, page
 *      tables). DATA below says which properties of which files those are.
 * When you add a new data-driven string field, add it to DATA.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SRC = new URL('../src/', import.meta.url).pathname;

const STR = String.raw`'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|` + '`(?:[^`\\\\$]|\\\\.)*`';
const unq = (lit) => {
  const body = lit.slice(1, -1);
  return body.replace(/\\(u\{?[0-9a-fA-F]+\}?|.)/gs, (m, c) => {
    if (c === 'n') return '\n';
    if (c === 't') return '\t';
    if (c[0] === 'u') return String.fromCodePoint(parseInt(c.replace(/[u{}]/g, ''), 16));
    return c;
  });
};
const strings = (text) => [...text.matchAll(new RegExp(STR, 'g'))].map(m => unq(m[0]));

// file -> scalar properties / array properties whose values are shown via t()
const DATA = {
  'data/products.js':        { scalar: ['label', 'desc', 'subtitle', 'type', 'tagline', 'description', 'dosageNote', 'packaging'],
                               array:  ['benefits', 'applications'] },
  'components/Navbar.jsx':   { scalar: ['label', 'badge'] },
  'pages/Home.jsx':          { scalar: ['label'] },
  'pages/Company.jsx':       { scalar: ['title', 'text', 'l', 't', 'regions', 'label'], array: ['quals', 'items', 'work'] },
  'pages/Contact.jsx':       { objects: ['SEGMENT_LABEL', 'FIELD_ERRORS', 'MESSAGES'] },
  'pages/Products.jsx':      { scalar: ['label'] },
  'pages/Species.jsx':       { scalar: ['label', 'headline', 'intro'], array: ['ch'] },
  'pages/Legal.jsx':         { scalar: ['title', 'intro'] },
};
// Map legend: regions, office roles and city names (display only).
const MAP_JSON = 'components/indiaMapData.json';

function walk(dir) {
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function collectKeys() {
  const keys = new Set();
  for (const f of walk(SRC).filter(f => /\.(jsx?|mjs)$/.test(f))) {
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(new RegExp(String.raw`\b(?:t|fill)\(\s*(` + STR + String.raw`)\s*[,)]`, 'g'))) keys.add(unq(m[1]));
  }
  for (const [file, spec] of Object.entries(DATA)) {
    const text = readFileSync(join(SRC, file), 'utf8');
    for (const prop of spec.scalar || []) {
      for (const m of text.matchAll(new RegExp(String.raw`[\s{,]${prop}\s*:\s*(` + STR + ')', 'g'))) keys.add(unq(m[1]));
    }
    for (const prop of spec.array || []) {
      for (const m of text.matchAll(new RegExp(String.raw`[\s{,]${prop}\s*:\s*\[([\s\S]*?)\]`, 'g'))) strings(m[1]).forEach(s => keys.add(s));
    }
    for (const name of spec.objects || []) {
      const m = text.match(new RegExp(String.raw`const ${name}\s*=\s*\{([\s\S]*?)\};`));
      if (m) for (const v of m[1].matchAll(new RegExp(':\\s*(' + STR + ')', 'g'))) keys.add(unq(v[1]));
    }
  }
  const map = JSON.parse(readFileSync(join(SRC, MAP_JSON), 'utf8'));
  for (const kind of ['dairy', 'poultry', 'commodity']) for (const r of map[kind] || []) { keys.add(r[1]); if (r[2]) keys.add(r[2]); }
  for (const r of map.company || []) { keys.add(r[0]); keys.add(r[1]); }

  // Not translatable: empty, purely numeric/symbolic, or internal ids.
  const INTERNAL = new Set(['poultry', 'dairy', 'all', 'poultry-supplement', 'dairy-supplement', 'commodity']);
  return [...keys].filter(k => k.trim() && /[A-Za-z]/.test(k) && !INTERNAL.has(k)).sort();
}

const args = process.argv.slice(2);
const keys = collectKeys();
if (args.includes('--json')) {
  process.stdout.write(JSON.stringify(keys, null, 2) + '\n');
} else {
  const ci = args.indexOf('--check');
  const langs = ci >= 0 ? (args[ci + 1] || '').split(',').filter(l => l && l !== 'en') : [];
  let bad = 0;
  console.log(`${keys.length} English strings`);
  for (const lang of langs) {
    const p = join(SRC, 'i18n/dict', `${lang}.json`);
    const dict = existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {};
    const missing = keys.filter(k => !dict[k]);
    const stale = Object.keys(dict).filter(k => !keys.includes(k));
    console.log(`${lang}: ${keys.length - missing.length}/${keys.length} translated, ${missing.length} missing, ${stale.length} stale`);
    missing.slice(0, 20).forEach(k => console.log(`  missing: ${k.slice(0, 90)}`));
    stale.slice(0, 20).forEach(k => console.log(`  stale:   ${k.slice(0, 90)}`));
    if (missing.length || stale.length) bad = 1;
  }
  process.exit(bad);
}
