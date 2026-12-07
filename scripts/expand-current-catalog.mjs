import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const write=(p,v)=>fs.writeFileSync(new URL('../'+p,import.meta.url),JSON.stringify(v,null,2)+'\n');
const rows=read('web/data/dictionary.json'),sources=read('web/data/sources.json'),version=read('web/data/version.json');
const ids=read('scripts/current-catalog-ids.json'),langs=['ko','ja','zh','en'];const added=[],updated=[];
const sourceFor=kind=>'warfarin-1.7-current-'+kind;
for(const kind of ['gear','items'])sources[sourceFor(kind)]={name:'Warfarin Wiki v1.7 — '+kind+' four localized catalogs (2026-11-25)',url:'https://warfarin.wiki/kr/'+kind,license:'Fan wiki; matching catalog entries and detail IDs, not SKPORT official API. Images © GRYPHLINE.'};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function load(file,kind,cat){
 for(const line of fs.readFileSync(new URL('./'+file,import.meta.url),'utf8').trim().split(/\r?\n/).slice(1)){
  const [index,ko,ja,zh,en,part]=line.split('\t'),names={ko,ja,zh,en},gameId=ids[kind][index],src=sourceFor(kind);
  // Match within the intended category, with a bilingual exact match for renamed English labels.
  let r=rows.find(x=>x.category===cat&&x.names.en===en)||rows.find(x=>x.category===cat&&x.names.ko===ko&&x.names.zh===zh)||rows.find(x=>gameId&&x.clientItems?.some(y=>y.id===gameId));
  if(!r&&cat==='resource')r=rows.find(x=>['resource','material'].includes(x.category)&&x.names.ko===ko&&x.names.zh===zh);
  if(!r){r={id:'current-17-'+kind+'-'+(gameId||slug(en)),category:cat,subcategory:part||'공업 생산품',names:{...names},aliases:{ko:[],ja:[],zh:[],en:[]},sources:[],official:false,verified:{},glossary:true,notes:'',gameVersion:'1.7',updated:'2026-12-07'};rows.push(r);added.push({id:r.id,category:cat,en});}
  else updated.push({id:r.id,en,previous:{...r.names},categoryBefore:r.category});
  for(const l of langs){const old=r.names[l];if(old&&old!==names[l]&&!r.aliases[l].includes(old))r.aliases[l].push(old);r.names[l]=names[l];r.verified[l]='wiki';}
  r.category=cat;r.subcategory=part||'공업 생산품';r.gameVersion='1.7';r.updated='2026-12-07';r.glossary=true;r.reviewStatus='current-1.7-catalog';r.notes='와파린 위키 v1.7 네 언어 도감 대조 (목록 번호 '+index+'). SKPORT 공식 API 직접 검증은 아님.';if(!r.sources.includes(src))r.sources.push(src);
  if(gameId){r.catalogGameId=gameId;const url=`https://static.warfarin.wiki/v5/itemicon/${gameId}.webp`,alt=`https://endfieldtools.dev/assets/images/endfield/itemiconbig/${gameId}.png`;r.thumbnail={...r.thumbnail,iconId:gameId,urls:[...new Set([url,...(r.thumbnail?.urls||[]),alt])],source:src,match:['item_equip_t4_suit_atb01_body_06','item_gas_water'].includes(gameId)?'catalog-image-verified':'catalog-game-id-candidate'};}
 }
}
load('current-gear-1.7.tsv','gear','equipment');load('current-aic-1.7.tsv','items','material');load('current-resources-1.7.tsv','items','resource');load('current-extra-1.7.tsv','items','item');
// Current names from the individual detail page may differ from the list title.
const proto=rows.find(r=>r.names.en==='Proto Xiran-Cuprium Material');if(proto&&!proto.aliases.en.includes('Proto Xiran-Cuprium'))proto.aliases.en.push('Proto Xiran-Cuprium');
const aic=read('scripts/aic-1.7-en-list.json');const missing=aic.filter(en=>!rows.some(r=>r.category==='material'&&(r.names.en===en||r.aliases.en.includes(en))));if(missing.length)throw Error('Missing AIC entries: '+missing.join(', '));
const categories=[...new Set(rows.map(r=>r.category))].sort().map(id=>({id,count:rows.filter(r=>r.category===id).length}));const noImage=rows.filter(r=>!r.thumbnail?.urls?.length);
write('web/data/dictionary.json',rows);write('web/data/categories.json',categories);write('web/data/sources.json',sources);write('web/data/version.json',{...version,version:'2026.12.07.21',count:rows.length,thumbnailCandidates:rows.length-noImage.length});
const report={count:rows.length,added,updated,aicNameCoverage:aic.length,gearCount:rows.filter(r=>r.category==='equipment').length,missingImageRows:noImage.length,sourceLimit:'SKPORT dynamic catalogs unavailable; Warfarin v1.7 four language lists used. Other item types not exhaustively compared.'};write('scripts/current-catalog-report.json',report);
fs.writeFileSync(new URL('./unresolved-images.tsv',import.meta.url),'id\tcategory\tko\ten\n'+noImage.map(r=>[r.id,r.category,r.names.ko,r.names.en].join('\t')).join('\n')+'\n');
console.log(JSON.stringify({count:rows.length,added:added.length,updated:updated.length,aic:aic.length,gear:report.gearCount,missingImageRows:noImage.length}));
