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

// Dictionary catalog art was intentionally removed; retain only the app icon.
for (const row of rows) { delete row.image; delete row.imageSource; }
fs.writeFileSync(file, JSON.stringify(rows, null, 2) + '\n', 'utf8');
const categories = [...new Set(rows.map(row => row.category))].sort().map(id => ({ id, count: rows.filter(row => row.category === id).length }));
fs.writeFileSync(path.join(root, 'web', 'data', 'categories.json'), JSON.stringify(categories, null, 2) + '\n', 'utf8');
const versionFile = path.join(root, 'web', 'data', 'version.json');
const version = JSON.parse(fs.readFileSync(versionFile, 'utf8'));
version.version = '2026.12.07.5'; version.updated = '2026-12-07'; version.count = rows.length;
fs.writeFileSync(versionFile, JSON.stringify(version, null, 2) + '\n', 'utf8');
console.log(`Wiki facility entries applied: ${facilities.length}; total dictionary entries: ${rows.length}`);
