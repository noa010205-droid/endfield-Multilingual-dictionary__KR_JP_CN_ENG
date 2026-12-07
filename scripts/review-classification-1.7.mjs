import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const write=(p,v)=>fs.writeFileSync(path.join(root,p),JSON.stringify(v,null,2)+'\n');
const langs=['ko','ja','zh','en'];
const rows=read('web/data/dictionary.json'),sources=read('web/data/sources.json'),version=read('web/data/version.json');
const index=new Map(rows.map(r=>[r.id,r]));
const sourceList={
 'official-operators-review':{name:'Official operator catalog (KO/JA/EN)',url:'https://endfield.gryphline.com/',license:'Official operator names; Chinese separately checked where available.'},
 'warfarin-operators-review':{name:'Warfarin Wiki v1.7 — operators (Chinese)',url:'https://warfarin.wiki/cn/operators',license:'Fan catalog, game names and images © respective owners.'},
 'mimino-announced-review':{name:'Mimino v1.7 announced operator / promotional image',url:'https://endfieldtools.dev/',license:'Promotional image, not a character portrait; announcement status retained.'},
 'client-localization-review':{name:'Client localization export (2026-06-22)',url:sources['endfield-game-data'].url,license:'Provided client tables. Historical evidence, not a current version confirmation.'},
 'warfarin-weapons-review':{name:'Warfarin Wiki v1.7 — weapon images',url:'https://warfarin.wiki/en/weapons',license:'Individual weapon image links confirmed. Game artwork © respective owners.'},
 'enemy-image-review':{name:'Warfarin enemy entity IDs / EndfieldTools icon paths',url:'https://warfarin.wiki/en/enemies',license:'Exact enemy IDs; individual image URLs may be untested. Game artwork © respective owners.'}
};Object.assign(sources,sourceList);
const patches=read('scripts/review17-patches.json');
for(const [id,patch] of Object.entries(patches)){
 const r=index.get(id);
 if(!r){if(!patch.id||!patch.names)throw Error('Missing reviewed base row '+id);rows.push(patch);index.set(id,patch);continue;}
 const oldAliases=r.aliases,oldSources=r.sources;
 Object.assign(r,patch);
 r.aliases=Object.fromEntries(langs.map(l=>[l,[...new Set([...(oldAliases[l]||[]),...(r.aliases[l]||[])])]]));
 r.sources=[...new Set([...oldSources,...r.sources])];
}
const categories=[...new Set(rows.map(r=>r.category))].sort().map(id=>({id,count:rows.filter(r=>r.category===id).length}));
const missingImages=rows.filter(r=>!r.thumbnail?.urls?.length),missingNames=rows.filter(r=>langs.some(l=>!r.names[l]?.trim()));
write('web/data/dictionary.json',rows);write('web/data/categories.json',categories);write('web/data/sources.json',sources);write('web/data/version.json',{...version,version:'2026.12.07.17',count:rows.length,thumbnailCandidates:rows.length-missingImages.length});
for(const [p,items] of [['unresolved-images.tsv',missingImages],['unresolved-locales.tsv',missingNames]])fs.writeFileSync(path.join(root,'scripts',p),'id\tcategory\tko\tja\tzh\ten\n'+items.map(r=>[r.id,r.category,...langs.map(l=>r.names[l])].join('\t')).join('\n')+'\n');
console.log(JSON.stringify({total:rows.length,missingImages:missingImages.length,missingNames:missingNames.length,categories},null,2));
