import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'web', 'data', 'dictionary.json');
const rows = JSON.parse(fs.readFileSync(file, 'utf8'));

// Complete page list shown by Talos Wiki's Category:Facilities (138 pages).
// English is the source language in this list; unverified locale cells remain blank.
const facilities = [
  '"Eukaryotic Prince"', '"Forge of Sweetness"', '"Idol Pose" Ad Stand', '"Morning Star" Companion-Type Figurine', '"Ribbon Voice" Microphone',
  'Acid Resistant Pump Mk II', 'Acid Soaker Mk I', 'AF1 Armor Fragger', 'Aketine Plot', 'Amber Rice Plot', "Amma's Tender Love",
  'Ballpea Plot', 'Beam Tower', 'Belt Bridge', 'Bipolar Forge of Luminance', 'Buckflower Plot',
  'Cabbage Plot', 'Cabbage Plot (A)', 'Chubby Lung Balloon', 'Chubby Lung Bollard', 'Citrome Plot', 'Conduit Inlet', 'Conduit Inlet Manifold', 'Conduit Outlet', 'Conduit Outlet Manifold', 'Converger', 'Crunchcane Plot',
  'Deluge Tower', 'Depot Bus Port', 'Depot Bus Section', 'Depot Loader', 'Depot Unloader',
  'Easy Stash', 'Electric Mining Rig', 'Electric Mining Rig Mk II', 'Electric Nexus', 'Electric Pylon', 'Electrocharger Model A-2', 'Expanded Crucible',
  'Facility/Combat & Support', 'Facility/Depot Access', 'Facility/Logistics Units', 'Facility/Miscellaneous', 'Facility/Ornamental', 'Facility/Planting', 'Facility/Power', 'Facility/Production I', 'Facility/Production II', 'Facility/Resourcing', 'Filling Unit', 'Fitting Unit', 'Fluid Pump', 'Fluid Supply Unit', 'Fluid Tank', 'Fluid-Gas Transmuting Unit', 'Forge of Equilibrium', 'Forge of Luminance', 'Forge of the Sky',
  'Gas Dispersing Unit', 'Gas Extractor', 'Gas Reactor Globe', 'Gas Tank', 'Gearing Unit', 'Grenade Tower', 'Grinding Unit', 'Gun Tower',
  'HE Grenade Tower', 'Heavy Gun Tower', 'Hot Roast Party', 'Howlerbeast Playground', 'Hydro Mining Rig', 'Hyper Beam Tower',
  'Item Control Port', 'Jincao Plot', 'LN Tower', 'Lord of the Hamburgers', 'Lucid Dream', 'Lung by the Lantern',
  'Marsh Gas Mk I', 'Matoberry Plot', 'Medical Tower', 'Memo Beacon', 'Miniature Tree on a Hill', 'Moulding Unit',
  'Oilseed Bloom Plot', 'Omnidirectional Sonic Tower',
  'Packaging Unit', 'Pingtuber Plot', 'Pipe', 'Pipe Bridge', 'Pipe Control Port', 'Pipe Converger', 'Pipe Splitter', 'Planting Unit', 'Portable Originium Rig', 'Protocol Automation-Core (PAC)', 'Protocol Stash', 'Purification Unit',
  'Rainbow', 'Reactor Crucible', 'Rebuilding Supply Port', 'Redistribution Made Manifest', 'Redjade Ginseng Plot', 'Reed Rye Plot', 'Refining Unit', 'Relay Tower', 'Relishroom Plot', 'Relishroom Plot (A)',
  'Sandleaf Plot', 'Sanguine Memories', 'Seed-Picking Unit', 'Sentry Tower', 'Separating Unit', 'Shockingly Delish!', 'Shredding Unit', 'Sledgehammer Mortar', 'Solid-Gas Transmuting Unit', 'Sourberry Plot', 'Sourberry Plot (A)', 'Splitter', 'Sprinkler', 'Sub-PAC', 'Surge Tower', 'Sweet Prayer',
  'Tartpepper Plot', 'Thermal Bank', 'Tiger Cage', 'Torrent Gun Tower', 'Transport Belt', 'Tube Professor', 'Waste Treatment Unit',
  'Xiranite Pylon', 'Xiranite Relay', 'Yazhen Plot', 'Zipline Pylon', 'Zipline Tower'
];

const normalizeId = name => 'wiki-facility-' + name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const name of facilities) {
  if (name.startsWith('Facility/')) continue;
  const id = normalizeId(name);
  const existing = rows.find(row => row.id === id || row.names?.en === name);
  if (existing) {
    existing.category = 'facility';
    existing.sources ||= [];
    if (!existing.sources.includes('talos-wiki-facilities')) existing.sources.push('talos-wiki-facilities');
    continue;
  }
  rows.push({
    id, category: 'facility', subcategory: null,
    names: { ko: '', ja: '', zh: '', en: name },
    aliases: { ko: [], ja: [], zh: [], en: [] },
    sources: ['talos-wiki-facilities'], official: false,
    verified: { ko: false, ja: false, zh: false, en: 'wiki' }, glossary: true,
    notes: 'Talos Wiki 시설 분류의 영문 표기입니다. 한국어·일본어·중국어 표기는 공식 대조 전입니다.',
    gameVersion: '1.7', updated: '2026-12-07'
  });
}

// Category pages are navigation pages, not facilities.
for (let i = rows.length - 1; i >= 0; i--) {
  if (rows[i].id?.startsWith('wiki-facility-facility-')) rows.splice(i, 1);
}
const facilityNames = [
  ['Electric Mining Rig', '전동 채굴기', '電動採鉱機', '电驱矿机'],
  ['Transport Belt', '컨베이어 벨트', 'ベルトコンベア', '传送带'],
  ['Belt Bridge', '물류 브리지', 'ベルトブリッジ', '物流桥'],
  ['Electric Pylon', '전력 공급기', '送電スタンド', '供电桩']
];
for (const [en, ko, ja, zh] of facilityNames) {
  const row = rows.find(x => x.category === 'facility' && x.names?.en === en);
  if (!row) throw new Error(`Missing facility: ${en}`);
  Object.assign(row.names, { ko, ja, zh });
  Object.assign(row.verified, { ko: 'wiki', ja: 'wiki', zh: 'wiki', en: 'wiki' });
  row.notes = `Talos Wiki 개별 시설 문서: https://endfield.wiki.gg/wiki/${en.replaceAll(' ', '_')}`;
}

const itemPages = [
  { id: 'wiki-item-industrial-explosive', category: 'material', subcategory: 'Usables', names: { ko: '공업 폭발물', ja: '工業爆弾', zh: '工业爆炸物', en: 'Industrial Explosive' }, url: 'https://endfield.wiki.gg/wiki/Industrial_Explosive' },
  { id: 'wiki-item-wood', category: 'resource', subcategory: 'Naturals', names: { ko: '원목', ja: '木材', zh: '原木', en: 'Wood' }, url: 'https://endfield.wiki.gg/wiki/Wood' },
  { id: 'wiki-item-originium-powder', category: 'material', subcategory: 'AIC Products', names: { ko: '오리지늄 가루', ja: '源石粉末', zh: '源石粉末', en: 'Originium Powder' }, url: 'https://endfield.wiki.gg/wiki/Originium_Powder' },
  { id: 'wiki-item-ferrium-part', category: 'material', subcategory: 'AIC Products', names: { ko: '페리움 부품', ja: '鉄製部品', zh: '铁制零件', en: 'Ferrium Part' }, url: 'https://endfield.wiki.gg/wiki/Ferrium_Part' },
  { id: 'wiki-item-amethyst-ore', category: 'resource', subcategory: 'Naturals', names: { ko: '자수정 광석', ja: '紫晶鉱物', zh: '紫晶矿', en: 'Amethyst Ore' }, url: 'https://endfield.wiki.gg/wiki/Amethyst' },
  { id: 'wiki-item-amethyst-fiber', category: 'material', subcategory: 'AIC Products', names: { ko: '자수정 섬유', ja: '紫晶繊維', zh: '紫晶纤维', en: 'Amethyst Fiber' }, url: 'https://endfield.wiki.gg/wiki/Amethyst_Fiber' },
  { id: 'wiki-item-citrome', category: 'resource', subcategory: 'Naturals', names: { ko: '시트론', ja: 'シトローム', zh: '柑实', en: 'Citrome' }, url: 'https://endfield.wiki.gg/wiki/Citrome' },
  { id: 'wiki-item-citrome-seed', category: 'resource', subcategory: 'Naturals', names: { ko: '시트론 씨앗', ja: 'シトロームの種', zh: '柑实种子', en: 'Citrome Seed' }, url: 'https://endfield.wiki.gg/wiki/Citrome_Seed' },
  { id: 'wiki-item-citrome-powder', category: 'material', subcategory: 'Usables', names: { ko: '시트론 가루', ja: 'シトローム粉末', zh: '柑实粉末', en: 'Citrome Powder' }, url: 'https://endfield.wiki.gg/wiki/Citrome_Powder' },
  { id: 'wiki-item-ground-citrome-powder', category: 'material', subcategory: 'AIC Products', names: { ko: '고운 시트론 가루', ja: 'シトローム細粉', zh: '细磨柑实粉末', en: 'Ground Citrome Powder' }, url: 'https://endfield.wiki.gg/wiki/Ground_Citrome_Powder' },
  { id: 'wiki-item-umbraline', category: 'resource', subcategory: 'Naturals', names: { ko: '다크 시트론', ja: '黒銀シトローム', zh: '黯银柑实', en: 'Umbraline' }, url: 'https://endfield.wiki.gg/wiki/Umbraline' },
  { id: 'wiki-item-siegeknuckles-gauntlets', category: 'material', subcategory: 'Gatherables', names: { ko: '파괴자의 권갑', ja: '攻城者のガントレット', zh: '破城者拳甲', en: 'Siegeknuckles Gauntlets' }, url: 'https://endfield.wiki.gg/wiki/Siegeknuckles_Gauntlets' },
  { id: 'wiki-item-t-cuprium', category: 'material', subcategory: 'AIC Products', names: { ko: '회형 적동', ja: '赤銅・晦', zh: '晦状赤铜', en: 'T-Cuprium' }, url: 'https://endfield.wiki.gg/wiki/T-Cuprium' },
  { id: 'wiki-item-t-cuprium-part', category: 'material', subcategory: 'AIC Products', names: { ko: '회형 적동 부품', ja: '赤銅部品・晦', zh: '晦状赤铜零件', en: 'T-Cuprium Part' }, url: 'https://endfield.wiki.gg/wiki/T-Cuprium_Part' },
  { id: 'wiki-item-cuprium-solution', category: 'material', subcategory: 'AIC Products', names: { ko: '적동 용액', ja: '赤銅溶液', zh: '赤铜溶液', en: 'Cuprium Solution' }, url: 'https://endfield.wiki.gg/wiki/Cuprium_Solution' },
  { id: 'wiki-item-cuprium-bottle', category: 'material', subcategory: 'AIC Products', names: { ko: '적동 병', ja: '赤銅ボトル', zh: '赤铜瓶', en: 'Cuprium Bottle' }, url: 'https://endfield.wiki.gg/wiki/Cuprium_Bottle' },
  { id: 'wiki-item-xiranite-component', category: 'material', subcategory: 'AIC Products', names: { ko: '식양 장비 부품', ja: '息壌装備部品', zh: '息壤装备原件', en: 'Xiranite Component' }, url: 'https://endfield.wiki.gg/wiki/Xiranite_Component' },
  { id: 'wiki-item-buckflower', category: 'resource', subcategory: 'Naturals', names: { ko: '메밀꽃', ja: '蕎花', zh: '荞花', en: 'Buckflower' }, url: 'https://endfield.wiki.gg/wiki/Buckflower' },
  { id: 'wiki-item-buckflower-seed', category: 'resource', subcategory: 'Naturals', names: { ko: '메밀꽃 씨앗', ja: '蕎花の種', zh: '荞花种子', en: 'Buckflower Seed' }, url: 'https://endfield.wiki.gg/wiki/Buckflower_Seed' },
  { id: 'wiki-item-ferrium-ore', category: 'resource', subcategory: 'Naturals', names: { ko: '페리움 광석', ja: '青鉄鉱物', zh: '蓝铁矿', en: 'Ferrium Ore' }, url: 'https://endfield.wiki.gg/wiki/Ferrium_Ore' },
  { id: 'wiki-item-ferrium', category: 'material', subcategory: 'AIC Products', names: { ko: '페리움 조각', ja: '青鉄塊', zh: '蓝铁块', en: 'Ferrium' }, url: 'https://endfield.wiki.gg/wiki/Ferrium' },
  { id: 'wiki-item-carbon', category: 'material', subcategory: 'AIC Products', names: { ko: '카본 조각', ja: '炭塊', zh: '碳块', en: 'Carbon' }, url: 'https://endfield.wiki.gg/wiki/Carbon' },
  { id: 'wiki-item-carbon-powder', category: 'material', subcategory: 'AIC Products', names: { ko: '카본 가루', ja: '炭塊粉末', zh: '碳粉末', en: 'Carbon Powder' }, url: 'https://endfield.wiki.gg/wiki/Carbon_Powder' },
  { id: 'wiki-item-ferrium-powder', category: 'material', subcategory: 'AIC Products', names: { ko: '페리움 가루', ja: '青鉄粉末', zh: '蓝铁粉末', en: 'Ferrium Powder' }, url: 'https://endfield.wiki.gg/wiki/Ferrium_Powder' },
  { id: 'wiki-item-buckpill-s', category: 'material', subcategory: 'Usables', names: { ko: '메밀꽃 회복제(소)', ja: '火映蕎花錠剤Ⅰ', zh: '小瓶荞复锭剂', en: 'Buckpill [S]' }, url: 'https://endfield.wiki.gg/wiki/Buckpill_%28S%29' },
  { id: 'wiki-item-buckpill-l', category: 'material', subcategory: 'Usables', names: { ko: '메밀꽃 회복제(대)', ja: '火映蕎花錠剤Ⅱ', zh: '大瓶荞复锭剂', en: 'Buckpill [L]' }, url: 'https://endfield.wiki.gg/wiki/Buckpill_%28L%29' },
  { id: 'wiki-facility-buckflower-plot', category: 'facility', subcategory: 'Planting', names: { ko: '메밀꽃 논배미', ja: '蕎花畑', zh: '荞花田块', en: 'Buckflower Plot' }, url: 'https://endfield.wiki.gg/wiki/Buckflower_Plot' }
];
for (const item of itemPages) {
  const existing = rows.find(row => row.id === item.id || row.names?.en === item.names.en);
  const row = existing || {
    id: item.id, category: item.category, subcategory: item.subcategory,
    names: item.names, aliases: { ko: [], ja: [], zh: [], en: [] },
    sources: [], official: false, verified: { ko: 'wiki', ja: 'wiki', zh: 'wiki', en: 'wiki' },
    glossary: true, notes: '', gameVersion: '1.7', updated: '2026-12-07'
  };
  row.category = item.category; row.subcategory = item.subcategory; row.names = item.names;
  row.sources ||= [];
  if (!row.sources.includes('talos-wiki-item-pages')) row.sources.push('talos-wiki-item-pages');
  row.verified = { ...(row.verified || {}), ko: 'wiki', ja: 'wiki', zh: 'wiki', en: 'wiki' };
  row.notes = `Talos Wiki 개별 항목의 In Other Languages 표기: ${item.url}`;
  if (!existing) rows.push(row);
}
const talosite = rows.find(row => row.id === 'talosite');
if (talosite) {
  talosite.names = { ...talosite.names, ko: '유령수정', ja: 'タロサイト', zh: '塔晶', en: 'Talosite' };
  talosite.aliases = { ...(talosite.aliases || {}), ko: [...new Set([...(talosite.aliases?.ko || []), '탈로사이트'])] };
  talosite.sources ||= [];
  if (!talosite.sources.includes('talos-wiki-item-pages')) talosite.sources.push('talos-wiki-item-pages');
  talosite.verified = { ...talosite.verified, ko: 'wiki', ja: 'wiki', zh: 'wiki', en: 'wiki' };
  talosite.glossary = true;
  talosite.notes = 'Talos Wiki Talosite 문서의 In Other Languages 표기: https://endfield.wiki.gg/wiki/Talosite';
}

// English names visible in the wiki's AIC Products module, with unknown translations left blank.
const aicNames = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'wiki-aic-names.json'), 'utf8'));
for (const en of aicNames) {
  if (rows.some(row => row.names?.en?.toLowerCase() === en.toLowerCase())) continue;
  const id = 'wiki-item-aic-' + en.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (rows.some(row => row.id === id)) throw new Error(`Duplicate generated ID: ${id}`);
  rows.push({ id, category: 'material', subcategory: 'AIC Products', names: { ko: '', ja: '', zh: '', en }, aliases: { ko: [], ja: [], zh: [], en: [] }, sources: ['talos-wiki-items'], official: false, verified: { ko: false, ja: false, zh: false, en: 'wiki' }, glossary: true, notes: 'Talos Wiki Module:Item/AIC Products: https://endfield.wiki.gg/wiki/Module:Item/AIC_Products', gameVersion: '1.7', updated: '2026-12-07' });
}
const ggCatalog = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'endfieldgg-catalog.json'), 'utf8'));
for (const [group, names] of Object.entries(ggCatalog)) {
  const source = group === 'weapons' ? 'endfieldgg-weapons' : 'endfieldgg-recipes';
  const category = group === 'weapons' ? 'equipment' : 'material';
  for (const en of names) {
    const existing = rows.find(row => row.names?.en?.normalize('NFKC').toLowerCase() === en.normalize('NFKC').toLowerCase());
    if (existing) { if (!existing.sources.includes(source)) existing.sources.push(source); continue; }
    const id = 'endfieldgg-' + group + '-' + en.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (rows.some(row => row.id === id)) throw new Error(`Duplicate generated ID: ${id}`);
    rows.push({ id, category, subcategory: group === 'weapons' ? 'Weapons' : 'Recipe products', names: { ko: '', ja: '', zh: '', en }, aliases: { ko: [], ja: [], zh: [], en: [] }, sources: [source], official: false, verified: { ko: false, ja: false, zh: false, en: 'database' }, glossary: true, notes: 'Endfield.gg 목록의 영어 이름. 다른 언어 표기는 확인되지 않았습니다.', gameVersion: '1.7', updated: '2026-12-07' });
  }
}
// Korean names matched by the site's stable item-page URL; preserve prior alternatives.
const endfieldtoolsNames = [
  ['Steel Bottle', '강철 병'], ['Steel Part', '강철 부품'], ['Fitting Unit', '부품 가공기'],
  ['Shredding Unit', '분쇄기'], ['Moulding Unit', '성형기'], ['Fluid Pump', '양수기'],
  ['Grinding Unit', '연마기'], ['Planting Unit', '재배기'], ['Memo Beacon', '전언 신호기'],
  ['Refining Unit', '정련로'], ['Relay Tower', '중계기'], ['Filling Unit', '충진기'],
  ['Waste Treatment Unit', '폐기물 처리기'], ['Packaging Unit', '포장기']
];
for (const [en, ko] of endfieldtoolsNames) {
  const row = rows.find(x => x.names?.en === en);
  if (!row) throw new Error(`Missing existing term ${en}`);
  if (row.names.ko && row.names.ko !== ko && !row.aliases.ko.includes(ko)) row.aliases.ko.push(ko);
  if (!row.names.ko) { row.names.ko = ko; row.verified.ko = 'database'; }
  if (!row.sources.includes('endfieldtools-items')) row.sources.push('endfieldtools-items');
}
// Dictionary catalog art was intentionally removed; retain only the app icon.
for (const row of rows) { delete row.image; delete row.imageSource; }
fs.writeFileSync(file, JSON.stringify(rows, null, 2) + '\n', 'utf8');
const categories = [...new Set(rows.map(row => row.category))].sort().map(id => ({ id, count: rows.filter(row => row.category === id).length }));
fs.writeFileSync(path.join(root, 'web', 'data', 'categories.json'), JSON.stringify(categories, null, 2) + '\n', 'utf8');
const versionFile = path.join(root, 'web', 'data', 'version.json');
const version = JSON.parse(fs.readFileSync(versionFile, 'utf8'));
version.version = '2026.12.07.10'; version.updated = '2026-12-07'; version.count = rows.length;
fs.writeFileSync(versionFile, JSON.stringify(version, null, 2) + '\n', 'utf8');
console.log(`Wiki facility entries applied: ${facilities.length}; verified item pages applied: ${itemPages.length + 1}; total dictionary entries: ${rows.length}`);
