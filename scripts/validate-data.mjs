import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const web = path.join(root, 'web');
const rows = JSON.parse(fs.readFileSync(path.join(web, 'data/dictionary.json'), 'utf8'));
const categories = JSON.parse(fs.readFileSync(path.join(web, 'data/categories.json'), 'utf8'));
const sources = JSON.parse(fs.readFileSync(path.join(web, 'data/sources.json'), 'utf8'));
const errors = [];
const warnings = [];
const ids = new Set();
const langs = ['ko', 'ja', 'zh', 'en'];
const categoryIds = new Set(categories.map(x => x.id));
let missingNames = 0, missingImages = 0, images = 0, brokenImages = 0;
const missingByLanguage = Object.fromEntries(langs.map(x => [x, 0]));
const categoryCounts = {};
const requestedTerms = [
  ['적동광석', 'cuprium-ore'], ['혁동 부품', 'hetonite-part'], ['오리지늄 크러스트', 'origocrust'],
  ['분배기', 'splitter'], ['합류기', 'merger'], ['파이프', 'pipe'], ['합성기', 'gearing-unit'],
  ['오염수처리기', 'water-treatment-node'], ['박격포', 'heavy-mortar'], ['탈로사이트', 'talosite'],
  ['위기협약', 'contingency-contract'], ['전쟁의 메아리', 'legacy-content-echoes-of-war-137']
];

for (const [i, row] of rows.entries()) {
  const at = `entry[${i}]${row?.id ? ` ${row.id}` : ''}`;
  if (!row || typeof row !== 'object') { errors.push(`${at}: not an object`); continue; }
  if (!row.id || ids.has(row.id)) errors.push(`${at}: missing or duplicate id`);
  ids.add(row.id);
  if (!row.category || !categoryIds.has(row.category)) errors.push(`${at}: unknown category ${row.category}`);
  categoryCounts[row.category] = (categoryCounts[row.category] || 0) + 1;
  for (const k of ['names', 'aliases', 'verified']) if (!row[k] || typeof row[k] !== 'object') errors.push(`${at}: missing ${k}`);
  for (const lang of langs) {
    if (!(lang in (row.names || {})) || !(lang in (row.aliases || {})) || !(lang in (row.verified || {}))) errors.push(`${at}: incomplete ${lang} schema`);
    if (!String(row.names?.[lang] || '').trim()) { missingNames++; missingByLanguage[lang]++; }
    if (!Array.isArray(row.aliases?.[lang])) errors.push(`${at}: aliases.${lang} must be an array`);
  }
  if (!Array.isArray(row.sources)) errors.push(`${at}: sources must be an array`);
  else for (const source of row.sources) if (!sources[source]) errors.push(`${at}: unknown source ${source}`);
  if (row.image) {
    images++;
    if (path.isAbsolute(row.image) || row.image.includes('..')) errors.push(`${at}: image path must be relative`);
    const image = path.join(web, row.image);
    if (!fs.existsSync(image)) { brokenImages++; errors.push(`${at}: missing image ${row.image}`); }
    else if (!fs.statSync(image).size) { brokenImages++; errors.push(`${at}: empty image ${row.image}`); }
  } else missingImages++;
}

if (!rows.length) errors.push('dictionary is empty');
if (new Set(rows.map(x => x.id)).size !== rows.length) errors.push('duplicate IDs detected');
for (const row of categories) {
  const actual = rows.filter(x => x.category === row.id).length;
  if (actual !== row.count) errors.push(`category count mismatch for ${row.id}: ${row.count} != ${actual}`);
}
for (const [term, id] of requestedTerms) {
  const row = rows.find(x => x.id === id);
  const searchable = row && [...langs.flatMap(lang => [row.names?.[lang], ...(row.aliases?.[lang] || [])])].filter(Boolean);
  if (!searchable?.includes(term)) errors.push(`requested industrial search term missing: ${term} (${id})`);
}
for (const f of ['index.html', 'js/app.js', 'css/style.css', 'css/overrides.css', 'data/dictionary.json', 'data/categories.json', 'data/sources.json', 'data/version.json', 'sw.js', 'manifest.webmanifest', '.nojekyll']) {
  if (!fs.existsSync(path.join(web, f))) errors.push(`missing deploy file web/${f}`);
}
if (missingNames) warnings.push(`${missingNames} localized names are empty; see per-language counts.`);
if (missingImages) warnings.push(`${missingImages} entries have no mapped image.`);
const bytes = dir => fs.readdirSync(dir, { withFileTypes: true }).reduce((sum, ent) => {
  const p = path.join(dir, ent.name); return sum + (ent.isDirectory() ? dirSize(p) : fs.statSync(p).size);
}, 0);
const dirSize = dir => bytes(dir);
console.log(JSON.stringify({
  status: errors.length ? 'FAIL' : 'PASS', entries: rows.length, categories: categoryCounts,
  missingLocalizedNames: missingNames, missingByLanguage, entriesWithImages: images,
  missingImages, brokenImages, webBytes: dirSize(web), errors, warnings
}, null, 2));
if (errors.length) process.exitCode = 1;
