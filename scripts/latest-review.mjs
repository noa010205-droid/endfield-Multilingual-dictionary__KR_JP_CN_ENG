import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const write=(p,v)=>fs.writeFileSync(new URL('../'+p,import.meta.url),JSON.stringify(v,null,2)+'\n');
const rows=read('web/data/dictionary.json'),sources=read('web/data/sources.json'),version=read('web/data/version.json');
const exact=read('scripts/legacy-exact-localization.json'),images=read('scripts/latest-verified-images.json'),current=read('scripts/latest-catalog-names.json');
const langs=['ko','ja','zh','en'];const changes=[],legacy=[],newImages=[];
const oldAlert='이전 수집 자료에서 유지한 용어입니다. 최신 인게임 표기와 4개 언어 명칭을 다시 확인해야 합니다.';
const manual={
 'legacy-industry-valley-iv-055':['region','지역'], 'legacy-industry-wuling-056':['region','지역'], 'legacy-industry-origin-lodespring-057':['region','지역·거점'], 'legacy-industry-sky-king-flats-construction-site-058':['region','지역·거점'],
 'legacy-industry-blueprint-059':['recipe','청사진'], 'legacy-industry-system-blueprint-060':['recipe','청사진'], 'legacy-industry-cuprium-ore-066':['resource','광석'], 'legacy-industry-essence-067':['essence','기질 시스템'], 'legacy-industry-stock-redistribution-068':['shop','물자 관리'], 'legacy-industry-depot-node-069':['facility','물류·저장'], 'legacy-industry-environment-monitoring-070':['content','탐사 콘텐츠'], 'legacy-industry-aic-steward-071':['industry','공업 관리 시스템'], 'legacy-industry-aurylene-072':['resource','탐사 수집물'], 'legacy-industry-sanity-073':['currency','행동력'], 'legacy-industry-sanity-meds-074':['item','이성 회복제'], 'legacy-industry-oroberyl-075':['currency','모집 재화'], 'legacy-lore-automated-industry-complex-aic-054':['industry','공업 시스템'],
 'legacy-lore-omv-dijiang-051':['region','지역·거점'], 'legacy-lore-tele-protocol-tp-053':['industry','프로토콜 시스템']
};
const subMap={'AIC Products':'공업 생산품','Gatherables':'채집물','Recipe products':'제작 산출물','Usables':'소모품','Planting':'재배','Naturals':'자연 자원','Weapons':'무기'};
const ores=new Set(['Cuprium Ore','Ferrium Ore','Amethyst Ore','Originium Ore']);
const ingredient=new Set(['Flour','Ground Pepper','Starch','Sugar','Seed Oil','Spice Mix 130']);
const rawPlants=new Set(['Aketine','Amber Rice','Buckflower','Citrome','Jincao','Redjade Ginseng','Reed Rye','Sandleaf','Tartpepper','Yazhen','Oilseed Bloom','Ballpea','Pingtuber','Wood','Umbraline']);
const change=(r,cat,sub,reason)=>{if(r.category!==cat)changes.push({id:r.id,ko:r.names.ko,en:r.names.en,from:r.category,to:cat,reason});r.category=cat;if(sub)r.subcategory=sub;};
const addSource=(r,s)=>{if(!r.sources.includes(s))r.sources.push(s);};
sources['review-exact-client-text']={name:'2026-06-22 client localization — four-language exact string match',url:'https://github.com/3aKHP/EndFieldGameData',license:'User-provided localization tables; same string ID across KR/JP/CN/EN. This is not proof of current live version.'};
sources['review-images-1.7']={name:'EndfieldTools.DEV EF 1.7 — directly inspected item and enemy image URLs',url:'https://endfieldtools.dev/items/',license:'Direct external game image references; asset © GRYPHLINE.'};
for(const kind of ['operators','gear'])sources['review-warfarin-'+kind]={name:'Warfarin Wiki 1.7 — '+kind+' (2026-11-25)',url:'https://warfarin.wiki/kr/'+kind,license:'Four localized catalog pages compared by corresponding entry; fan wiki, not official API.'};
for(const r of rows){
 const c=current[r.id];if(c){for(const l of langs){const old=r.names[l];if(old!==c.names[l]&&!r.aliases[l].includes(old))r.aliases[l].push(old);r.names[l]=c.names[l];r.verified[l]='wiki';}addSource(r,'review-warfarin-'+c.catalog);r.gameVersion='1.7';r.glossary=true;r.reviewCatalogEntry=c.entry;}
 const en=r.names.en, types=new Set((r.clientItems||[]).map(i=>i.type));
 if(subMap[r.subcategory])r.subcategory=subMap[r.subcategory];
 if(manual[r.id])change(r,...manual[r.id],'legacy 용도 기준');
 if(ores.has(en))change(r,'resource','광석','천연 채굴 자원');
 else if(r.category==='material' && (rawPlants.has(en)||(/ Seed$/.test(en)&&r.clientItems?.some(i=>i.id.startsWith('item_plant')||i.id.includes('seed'))&&!en.startsWith('Powdered'))))change(r,'resource','작물·씨앗','채집·재배 원료');
 if(r.category==='facility'&&types.has(12)&&!types.has(8)&&!types.has(9)&&!types.has(54))change(r,'recipe','설비 제작 공식·템플릿','설비 자체가 아닌 원본 type 12 템플릿');
 if(types.has(19))change(r,'essence','무기 기질','원본 type 19');
 if(r.category==='material'&&[7,25,26,27,42,71,75,87,88,95].some(t=>types.has(t)))change(r,'growth',types.has(42)?'오퍼레이터 증표':types.has(25)?'무기 경험치 재료':'육성·강화 재료','원본 육성용 아이템 유형');
 if(r.category==='material'&&ingredient.has(en))r.subcategory='요리 재료';
 if(r.category==='material'&&r.subcategory==='공업 생산품 및 일반 재료')r.subcategory='공업 생산품·일반 재료';
 if(r.category==='class')r.subcategory=['Heat','Cryo','Electric','Nature','Physical'].includes(en)?'속성':'직업';
 if(r.sources.includes('legacy-glossary')){
  const old=r.notes||'';const hasLatest=r.sources.some(s=>/archive-locales-1\.7|warfarin|official-rename-1\.6/.test(s));
  const evidence=c?'와파린 위키 v1.7 (2026-11-25) 네 언어 목록 직접 대조.':hasLatest?'기존 1.7 다국어 자료 또는 공식 변경 공지 대조 기록 유지.':r.clientItems?.length?'2026-06-22 원본 아이템 ID와 네 언어 명칭 대조.':exact[r.id]?'2026-06-22 원본 문자열 ID에서 네 언어 명칭 일치 확인.':'보존된 기존 명칭이며 최신 4개 언어 원문 재검증이 필요합니다.';
  if(exact[r.id]){r.glossary=true;for(const l of langs)if(!r.verified[l])r.verified[l]='client';addSource(r,'review-exact-client-text');r.reviewLocalizationTextIds=exact[r.id].textIds;}
  // Do not promote old data to current live verification or overwrite newer names.
  r.reviewStatus=c?'current-1.7-catalog':hasLatest?'prior-1.7-source':r.clientItems?.length||exact[r.id]?'client-2026-06-22':'latest-unverified';
  const cleaned=old.replace(oldAlert,'').replace(/^\s*\/\s*/,'').trim();
  r.notes=[evidence,cleaned&&!/^(2026-06-22 클라이언트 추출 원문 대조\. 이전 표기는 별칭에 보존\.)$/.test(cleaned)?cleaned:''].filter(Boolean).join(' / ');
  legacy.push({id:r.id,category:r.category,ko:r.names.ko,en:r.names.en,status:r.reviewStatus});
 }
 if(images[r.id]&&!r.thumbnail?.urls?.length){r.thumbnail={urls:[images[r.id]],source:'review-images-1.7',match:'catalog-image-verified'};addSource(r,'review-images-1.7');newImages.push(r.id);}
}
// Keep all stable IDs (including exact duplicates) for existing bookmarks. Put same-name copies into the same category when they are the same ore.
const categories=[...new Set(rows.map(r=>r.category))].sort().map(id=>({id,count:rows.filter(r=>r.category===id).length}));
const missing=rows.filter(r=>!r.thumbnail?.urls?.length);
write('web/data/dictionary.json',rows);write('web/data/categories.json',categories);write('web/data/sources.json',sources);write('web/data/version.json',{...version,version:'2026.12.07.20',count:rows.length,thumbnailCandidates:rows.length-missing.length});
write('scripts/latest-review-report.json',{total:rows.length,changes,legacy,newImages,currentCatalogCount:Object.keys(current).length,missingImages:missing.length,categoryCounts:Object.fromEntries(categories.map(x=>[x.id,x.count]))});
fs.writeFileSync(new URL('../scripts/unresolved-images.tsv',import.meta.url),'id\tcategory\tko\ten\n'+missing.map(r=>[r.id,r.category,r.names.ko,r.names.en].join('\t')).join('\n')+'\n');
fs.writeFileSync(new URL('../scripts/latest-review-unverified.tsv',import.meta.url),'id\tcategory\tko\ten\tstatus\n'+legacy.filter(x=>x.status==='latest-unverified').map(x=>[x.id,x.category,x.ko,x.en,x.status].join('\t')).join('\n')+'\n');
const report=read('scripts/catalog-review-report.json');report.total=rows.length;report.missingImageRows=missing.length;report.counts=Object.fromEntries(categories.map(({id,count})=>[id,{total:count,images:rows.filter(r=>r.category===id&&r.thumbnail?.urls?.length).length,complete:rows.filter(r=>r.category===id&&Object.values(r.names).every(n=>n?.trim())).length}]));write('scripts/catalog-review-report.json',report);
console.log(JSON.stringify({total:rows.length,reclassified:changes.length,legacy:legacy.length,legacyStatus:Object.fromEntries([...new Set(legacy.map(r=>r.status))].map(s=>[s,legacy.filter(r=>r.status===s).length])),newImages:newImages.length,missing:missing.length,categories},null,2));
