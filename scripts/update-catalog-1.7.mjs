import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const write=(p,v)=>fs.writeFileSync(path.join(root,p),JSON.stringify(v,null,2)+'\n');
const readText=p=>fs.readFileSync(path.join(root,p),'utf8').trim();
const langs=['ko','ja','zh','en'];
const rows=read('web/data/dictionary.json'),sources=read('web/data/sources.json'),version=read('web/data/version.json');
const oldIds=new Set(rows.map(r=>r.id));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const addSource=(r,s)=>{if(!r.sources.includes(s))r.sources.push(s);};
const sourceGear='warfarin-gear-17',sourceMat='warfarin-items-17',sourceVariants='talos-aic-index-en';
sources[sourceGear]={name:'Warfarin Wiki v1.7 — four-language gear catalog',url:'https://warfarin.wiki/kr/gear',license:'Fan wiki; localized catalog labels matched by item order. Game assets © GRYPHLINE. Cross-checked with /en/gear, /jp/gear, /cn/gear.'};
sources[sourceMat]={name:'Warfarin Wiki v1.7 — four-language item catalog (2026-11-25)',url:'https://warfarin.wiki/kr/items',license:'Fan wiki; localized item labels matched by item order across /kr/items, /jp/items, /cn/items, /en/items. Game assets © GRYPHLINE.'};
sources[sourceVariants]={name:'Talos Wiki AIC Products — English index',url:'https://endfield.wiki.gg/wiki/Category:AIC_Products',license:'Compared with saved 200-entry English list. Parenthetical container labels combine known localized base and contents; not independently verified in-game names. English-only entries may lack current localizations.'};
const index=new Map(rows.map(r=>[r.names.en,r]));
const changes=[],added=[],variants=[],reviewed=[];
const tsv=p=>readText(p).split(/\r?\n/).slice(1).map(line=>Object.fromEntries(line.split('\t').map((v,i)=>[langs[i],v])));
function insert(names,category,subcategory,source,verified){
 const stem='catalog17-'+slug(names.en);let id=stem,n=2;while(oldIds.has(id))id=stem+'-'+n++;oldIds.add(id);
 const r={id,category,subcategory,names,aliases:Object.fromEntries(langs.map(l=>[l,[]])),sources:[source],official:false,verified,glossary:false,gameVersion:'1.7',updated:'2026-12-07'};
 rows.push(r);index.set(names.en,r);added.push({id,en:names.en,category});return r;
}
function patch(names,category,subcategory,source){
 let r=index.get(names.en);
 if(!r){r=insert(names,category,subcategory,source,Object.fromEntries(langs.map(l=>[l,'wiki'])));}
 else{
  for(const l of langs){const old=r.names[l];if(old!==names[l]){if(old&&!r.aliases[l].includes(old))r.aliases[l].push(old);changes.push({id:r.id,en:names.en,lang:l,from:old,to:names[l]});r.names[l]=names[l];}r.verified[l]='wiki';}
  addSource(r,source);
 }
 r.updated='2026-12-07';r.gameVersion='1.7';reviewed.push(r.id);return r;
}
const gear=tsv('scripts/gear-1.7.tsv');for(const names of gear){const en=names.en;const sub=/Gloves|Gauntlets|Wraps|Hands|Handguard/i.test(en)?'글러브':/Armor|Plate|Overalls|Vest|Cuirass/i.test(en)&&!(/Slab/.test(en))?'방어구':'부속품';patch(names,'equipment',sub,sourceGear);}
const mats=tsv('scripts/materials-1.7.tsv');for(const names of mats){const rare=['Talos Cap','Crimson Spearleaf','Protocolith'].includes(names.en);const resource=['Inergen','Xiragen'].includes(names.en);patch(names,rare?'material':resource?'resource':'material',rare?'Rare Materials':resource?'Natural Resources':'AIC Products',sourceMat);}
const specific=index.get('CuPKG Luminarite Component');if(!specific.aliases.ko.includes('적동 명양부품'))specific.aliases.ko.push('적동 명양부품');
const imageIds=read('scripts/catalog-1.7-image-ids.json');
for(const [en,id] of Object.entries(imageIds)){const r=index.get(en);if(!r)continue;const source=r.category==='equipment'?sourceGear:sourceMat;const url='https://static.warfarin.wiki/v5/itemicon/'+id+'.webp';r.thumbnail={...r.thumbnail,iconId:id,urls:[...new Set([url,...(r.thumbnail?.urls||[])])],source,match:['Frontiers HVY Steel Plate','Luminarite','CuPKG Luminarite Component'].includes(en)?'catalog-image-verified':'catalog-id-candidate'};addSource(r,source);}
const catalog=readText('scripts/industry-catalog-en.txt').split(/\r?\n/);
// Variant labels are descriptive and explicitly marked unverified in the UI, not invented official strings.
for(const en of catalog){if(index.has(en))continue;const m=en.match(/^(.+) \((.+)\)$/);let names={ko:'',ja:'',zh:'',en},verified={ko:false,ja:false,zh:false,en:'wiki'};
 if(m){const base=index.get(m[1]),content=index.get(m[2]);if(base&&content){for(const l of langs.slice(0,3)){if(base.names[l]&&content.names[l]){names[l]=`${base.names[l]} (${content.names[l]})`;verified[l]='unverified';}}}}
 const r=insert(names,'material','AIC Products',sourceVariants,verified);
 if(m){r.notes='용기 및 내용물 명칭을 조합한 검색용 표기입니다. 괄호 안 명칭은 인게임 공식 전체 명칭이 아닙니다. / Descriptive container + contents label, not a verified full in-game name.';variants.push(en);}
 else{r.notes='영어 카탈로그에 존재하지만 최신 4개 언어 인게임 명칭은 확인되지 않았습니다. / English catalog entry; current localized names unverified.';}
}
const missing=rows.filter(r=>langs.some(l=>!r.names[l]?.trim()));const missingImages=rows.filter(r=>!r.thumbnail?.urls?.length);
const categories=read('web/data/categories.json');for(const c of categories)c.count=rows.filter(r=>r.category===c.id).length;
const catalogMissing=catalog.filter(en=>!index.has(en));
const report={before:1895,total:rows.length,gearCount:rows.filter(r=>r.category==='equipment').length,gearReviewed:gear.length,materialReviewed:mats.length,added,changes,descriptiveVariants:variants,englishCatalogSize:catalog.length,englishCatalogMissing:catalogMissing,missingLocaleRows:missing.length,missingImageRows:missingImages.length,thumbnailCandidates:rows.length-missingImages.length,notes:'SKPORT is dynamically loaded and was not directly enumerated. Gear and material names from Warfarin 1.7, supplemental Talos Wiki English list. Thumbnail URLs are candidates unless explicitly checked; no bulk image download or live deployment performed.'};
write('web/data/dictionary.json',rows);write('web/data/categories.json',categories);write('web/data/sources.json',sources);write('web/data/version.json',{...version,version:'2026.12.07.16',count:rows.length,thumbnailCandidates:rows.length-missingImages.length});write('scripts/catalog-1.7-report.json',report);
for(const [p,items] of [['unresolved-images.tsv',missingImages],['unresolved-locales.tsv',missing]])fs.writeFileSync(path.join(root,'scripts',p),'id\tcategory\tko\tja\tzh\ten\n'+items.map(r=>[r.id,r.category,...langs.map(l=>r.names[l])].join('\t')).join('\n')+'\n');
if(catalogMissing.length)throw Error('English catalog missing: '+catalogMissing.join(', '));
console.log(JSON.stringify({total:report.total,gearCount:report.gearCount,added:added.length,changedFields:changes.length,variants:variants.length,englishCatalogSize:catalog.length,missingLocaleRows:missing.length,missingImageRows:missingImages.length},null,2));
