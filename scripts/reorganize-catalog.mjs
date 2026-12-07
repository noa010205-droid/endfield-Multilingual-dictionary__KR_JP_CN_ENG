import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const write=(p,v)=>fs.writeFileSync(path.join(root,p),JSON.stringify(v,null,2)+'\n');
const rows=read('web/data/dictionary.json'),sources=read('web/data/sources.json'),version=read('web/data/version.json');
const source='warfarin-rift-trekker';
sources[source]={name:'Warfarin Wiki v1.7 — Rift Trekker / 심연을 건너는 자',url:'https://warfarin.wiki/kr/gear',license:'Fan wiki: same numbered entries in KR/JP/CN/EN gear catalog. Individual gear page IDs; game asset © GRYPHLINE. CDN paths follow item ID convention.'};
const alias=(r,value)=>{if(!r.aliases.ko.includes(value))r.aliases.ko.push(value);};
const added=[];
for(const line of fs.readFileSync(path.join(root,'scripts/rift-trekker.tsv'),'utf8').trim().split(/\r?\n/).slice(1)){
 const [suffix,ko,ja,zh,en,part]=line.split('\t');
 const iconId='item_equip_t4_parts_wuling02_'+suffix;
 const names={ko:'심연을 건너는 자 '+ko,ja:'渡淵'+ja,zh:'涉渊'+zh,en:'Rift Trekker '+en};
 let r=rows.find(r=>r.id==='wiki-gear-'+iconId||r.names.en===names.en);
 if(!r){r={id:'wiki-gear-'+iconId,category:'equipment',subcategory:part,names,aliases:{ko:[],ja:[],zh:[],en:[]},sources:[source],official:false,verified:{ko:'wiki',ja:'wiki',zh:'wiki',en:'wiki'},glossary:true,notes:'와파린 위키 1.7의 4개 언어 장비 명칭 대조. 세트 효과 없는 장비군. 절망은 사용자 지정 검색 별칭.',gameVersion:'1.7',updated:'2026-12-07',thumbnail:{iconId,urls:[`https://static.warfarin.wiki/v5/itemicon/${iconId}.webp`,`https://endfieldtools.dev/assets/images/endfield/itemicon/${iconId}.png`],source,match:suffix==='body_06'?'catalog-image-verified':'item-id-candidate'}};rows.push(r);added.push(r.id);}
 alias(r,'절망');alias(r,'절망 '+ko);alias(r,'심연을 건너는 자');
}
const talosite=rows.find(r=>r.id==='talosite');if(!talosite)throw Error('Talosite not found');alias(talosite,'탈로사이트');
const pipes=rows.filter(r=>r.category==='facility'&&/^Conduit (Inlet|Outlet)( Manifold)?$/.test(r.names.en));if(pipes.length!==4)throw Error('Expected four conduit facilities');
for(const r of pipes){alias(r,'암관');alias(r,r.names.ko.replace('매립형 파이프','암관'));alias(r,r.names.ko.replace(' 파이프',''));}
const categories=[...new Set(rows.map(r=>r.category))].sort().map(id=>({id,count:rows.filter(r=>r.category===id).length}));
const missingImages=rows.filter(r=>!r.thumbnail?.urls?.length);
write('web/data/dictionary.json',rows);write('web/data/sources.json',sources);write('web/data/categories.json',categories);write('web/data/version.json',{...version,version:'2026.12.07.19',count:rows.length,thumbnailCandidates:rows.length-missingImages.length});
const review=read('scripts/catalog-review-report.json');review.total=rows.length;review.counts=Object.fromEntries(categories.map(({id,count})=>[id,{total:count,images:rows.filter(r=>r.category===id&&r.thumbnail?.urls?.length).length,complete:rows.filter(r=>r.category===id&&Object.values(r.names).every(n=>n?.trim())).length}]));review.missingImageRows=missingImages.length;write('scripts/catalog-review-report.json',review);
write('scripts/category-rework-report.json',{count:rows.length,added,riftTrekkerCount:rows.filter(r=>r.names.en.startsWith('Rift Trekker ')).length,pipeAliases:pipes.map(r=>r.id),talosite:talosite.id});
console.log(JSON.stringify({count:rows.length,added:added.length,pipes:pipes.length}));
