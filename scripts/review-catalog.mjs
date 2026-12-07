import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const write=(p,v)=>fs.writeFileSync(path.join(root,p),JSON.stringify(v,null,2)+'\n');
const rows=read('web/data/dictionary.json'),sources=read('web/data/sources.json'),version=read('web/data/version.json'),maps=read('scripts/review-image-map.json'),reference=read('scripts/facility-review-names.json');
const langs=['ko','ja','zh','en'];
const base='https://endfieldtools.dev/assets/images/endfield/';
const itemUrls=id=>[base+'itemicon/'+id+'.png',base+'itemiconbig/'+id+'.png'];
const attach=(r,urls,source,match,more={})=>{r.thumbnail={...r.thumbnail,...more,urls:[...new Set([...urls,...(r.thumbnail?.urls||[])])],source,match};if(!r.sources.includes(source))r.sources.push(source);};
const patchName=(r,l,n)=>{if(r.names[l]===n)return false;const old=r.names[l];if(old&&!r.aliases[l].includes(old))r.aliases[l].push(old);r.names[l]=n;r.verified[l]='wiki';return true;};
let renamed=0,gearAdded=0,facilityAdded=0,setAdded=0;const changes=[];
for(const r of rows){
 const en=r.names.en;
 if(r.category==='equipment'&&maps.gear[en]){attach(r,itemUrls(maps.gear[en]),'endfieldtools-thumbnails','catalog-image-verified',{iconId:maps.gear[en]});gearAdded++;}
 if(r.category==='facility'){
  if(reference[en]){if(patchName(r,'ko',reference[en])){renamed++;changes.push({id:r.id,ko:r.names.ko});if(!r.sources.includes('official-rename-1.6'))r.sources.push('official-rename-1.6');}if(!r.sources.includes('warfarin-facilities'))r.sources.push('warfarin-facilities');}
  if(/^Conduit (Inlet|Outlet)( Manifold)? Template$/.test(en)&&r.names.ko.includes('암관')){const alias=r.names.ko.replace('암관','매립형 파이프');if(!r.aliases.ko.includes(alias))r.aliases.ko.push(alias);}
  const b=maps.facility[en];if(b){const verified=['gas_pump_1','udpipe_loader_1','udpipe_loader_2','udpipe_unloader_1','udpipe_unloader_2'].includes(b);const url='https://static.warfarin.wiki/v5/buildingimage/image_'+b+'.webp';const exactExtra={soil_corp_potato_1:base+'itemiconbig/item_port_soil_corp_potato_1.png',mushman_1:base+'itemiconbig/item_port_mushman_1.png'}[b];attach(r,[...(exactExtra?[exactExtra]:[]),url],'warfarin-facilities',verified||exactExtra?'catalog-image-verified':'building-id-candidate',{buildingId:b});facilityAdded++;}
 }
}
// Set thumbnails use a representative piece, not an unrelated icon.
for(const r of rows.filter(r=>r.category==='set')){
 const en=r.names.en, id=maps.set[en];
 if(id){attach(r,itemUrls(id),'endfieldtools-thumbnails','set-representative-verified',{representative:true});setAdded++;continue;}
 const piece=rows.find(x=>x.category==='equipment'&&x.names.en.toLowerCase().startsWith(en.toLowerCase()+' ')&&x.thumbnail?.urls?.length);
 if(piece){attach(r,piece.thumbnail.urls,'endfieldtools-thumbnails','set-representative-name-match',{representative:true,representativeId:piece.id});setAdded++;}
}
sources['official-rename-1.6']={name:'GRYPHLINE — 단청도 업데이트 공식 명칭 변경',url:'https://endfield.gryphline.com/ko-kr/news/9560',license:'Official notice; Korean conduit name updated.'};
sources['warfarin-facilities']={name:'Warfarin Wiki v1.7 — facility catalog / game assets © GRYPHLINE',url:'https://warfarin.wiki/kr/facilities',license:'Fan wiki; 112 listed names checked against dictionary English/Korean; building IDs from individual pages. Some image URLs are candidates following verified CDN pattern, not individually tested.'};
const missing=rows.filter(r=>langs.some(l=>!r.names[l]?.trim()));
const missingImages=rows.filter(r=>!r.thumbnail?.urls?.length);
const counts=Object.fromEntries([...new Set(rows.map(r=>r.category))].map(c=>[c,{total:rows.filter(r=>r.category===c).length,images:rows.filter(r=>r.category===c&&r.thumbnail?.urls?.length).length,complete:rows.filter(r=>r.category===c&&langs.every(l=>r.names[l]?.trim())).length}]));
const catalogMissing=Object.keys(reference).filter(en=>!rows.some(r=>r.category==='facility'&&r.names.en===en));
const report={total:rows.length,renamed,changes,gearAdded,facilityAdded,setAdded,facilityCatalogSize:Object.keys(reference).length,catalogMissing,counts,missingLocaleRows:missing.length,missingImageRows:missingImages.length,notes:'Image candidate URLs do not guarantee HTTP availability. SKPORT dynamic list not readable. 112 Warfarin facility names matched; no direct SKPORT completeness claim.'};
write('web/data/dictionary.json',rows);write('web/data/sources.json',sources);write('web/data/version.json',{...version,version:'2026.12.07.15',thumbnailCandidates:rows.length-missingImages.length});write('scripts/catalog-review-report.json',report);
fs.writeFileSync(path.join(root,'scripts/unresolved-images.tsv'),'id\tcategory\tko\ten\n'+missingImages.map(r=>[r.id,r.category,r.names.ko,r.names.en].join('\t')).join('\n')+'\n');
console.log(JSON.stringify(report,null,2));
