import fs from 'node:fs';

const read = path => JSON.parse(fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const write = (path, value) => fs.writeFileSync(new URL('../' + path, import.meta.url), JSON.stringify(value, null, 2) + '\n');
const paths = { rows: 'web/data/dictionary.json', sources: 'web/data/sources.json', categories: 'web/data/categories.json', version: 'web/data/version.json' };
const rows = read(paths.rows), sources = read(paths.sources), version = read(paths.version);
const notices = {
  ko: 'https://endfield.gryphline.com/ko-kr/news/0740',
  ja: 'https://endfield.gryphline.com/ja-jp/news/0740',
  zh: 'https://endfield.hypergryph.com/news/5979',
  en: 'https://endfield.gryphline.com/en-us/news/0740'
};
const langs = Object.keys(notices);
const sourceIds = langs.map(lang => 'official-world-of-shrooms-' + lang);
for (const [lang, url] of Object.entries(notices)) {
  sources['official-world-of-shrooms-' + lang] = {
    name: 'Arknights: Endfield — Meeting You in the World o\'Shrooms update notes (' + lang.toUpperCase() + ')',
    url,
    license: 'Official localized announcement; confirms names, category and rarity, not client data or artwork.'
  };
}

const mimino = rows.find(row => row.id === 'legacy-operator-mimino-002');
if (mimino?.category !== 'operator') throw new Error('Stable Mimino operator entry not found');
const weaponId = 'official-weapon-star-of-tomorrow';
const weaponNames = {ko:'떠오르는 별', ja:'ライジングスター', zh:'明日之星', en:'Star of Tomorrow'};
const weapons = rows.filter(row => row.category === 'weapon' &&
  (row.id === weaponId || langs.some(lang => row.names[lang] === weaponNames[lang])));
if (weapons.length > 1) throw new Error('Multiple matches for Star of Tomorrow');
const weapon = weapons[0] || {
  id: weaponId, category: 'weapon', subcategory: '권총', names: {},
  aliases: Object.fromEntries(langs.map(lang => [lang, []])), sources: []
};
if (!weapons.length) rows.push(weapon);
function verify(row, names, notes) {
  for (const lang of langs) {
    const previous = row.names[lang];
    if (previous && previous !== names[lang] && !row.aliases[lang].includes(previous)) row.aliases[lang].push(previous);
  }
  Object.assign(row, {
    names, sources: [...new Set([...row.sources, ...sourceIds])], official: true,
    verified: Object.fromEntries(langs.map(lang => [lang, 'official'])),
    glossary: true, notes, gameVersion: '1.7', updated: '2026-12-10', reviewStatus: 'official-announcement'
  });
}
verify(mimino, {ko:'미미노', ja:'ミミノ', zh:'米米诺', en:'Mimino'}, '5성 오퍼레이터. 공식 버전 공지의 한국어·일본어·중국어 간체·영어 표기를 확인했습니다.');
weapon.subcategory = '권총';
verify(weapon, weaponNames, '5성 권총. 공식 버전 공지의 한국어·일본어·중국어 간체·영어 표기를 확인했습니다.');

const counts = new Map();
for (const row of rows) counts.set(row.category, (counts.get(row.category) || 0) + 1);
const missingImages = rows.filter(row => !row.thumbnail?.urls?.length);
write(paths.rows, rows);
write(paths.sources, sources);
write(paths.categories, [...counts.keys()].sort().map(id => ({id, count: counts.get(id)})));
write(paths.version, {...version, version: '2026.12.10.22', updated: '2026-12-10', count: rows.length, thumbnailCandidates: rows.length - missingImages.length});
const imageReport = new URL('./unresolved-images.tsv', import.meta.url);
fs.writeFileSync(imageReport, 'id\tcategory\tko\ten\n' + missingImages.map(row => [row.id,row.category,row.names.ko,row.names.en].join('\t')).join('\n') + '\n');
const unverified = new URL('./latest-review-unverified.tsv', import.meta.url);
fs.writeFileSync(unverified, fs.readFileSync(unverified, 'utf8').split(/\r?\n/).filter(line => !line.startsWith(mimino.id + '\t')).join('\n'));
console.log(JSON.stringify({entries: rows.length, operator: mimino.id, weapon: weapon.id}));
