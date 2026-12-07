import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const write=(p,data)=>fs.writeFileSync(path.join(root,p),JSON.stringify(data,null,2)+'\n');
const rows=read('web/data/dictionary.json'), sources=read('web/data/sources.json'), version=read('web/data/version.json');
const langs=['ko','ja','zh','en'];
const norm=s=>String(s??'').normalize('NFKC').trim().toLowerCase().replace(/\(a\)/g,'[a]');
const slug=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'term';
const complete=r=>langs.every(l=>r.names[l]);
const before=rows.filter(r=>!complete(r)).length;
const report={before:rows.length,missingBefore:before,groups:{}};
for(const [category,filename,source] of [['facility','facilities','archive-locales-1.7'],['weapon','weapons','archive-locales-1.7'],['set','sets','archive-locales-1.7'],['enemy','enemies','archive-locales-1.7'],['material','materials','talos-locales']]){
 const stat=report.groups[category]={sourceRows:0,added:0,filledRows:0,filledCells:0,matched:0,conflicts:[]};
 const lines=fs.readFileSync(path.join(root,`scripts/locale-${filename}.tsv`),'utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/).slice(1);
 for(const line of lines){
  const vals=line.split('\t');if(vals.length!==4||vals.some(v=>!v.trim()))throw Error('Bad locale row '+line);
  const names=Object.fromEntries(langs.map((l,i)=>[l,vals[i]]));stat.sourceRows++;
  const hits=rows.filter(r=>r.category===category&&norm(r.names.en)===norm(names.en));
  if(!hits.length){
   let id=`archive-${category}-${slug(names.en)}`;let n=2;while(rows.some(r=>r.id===id))id=`archive-${category}-${slug(names.en)}-${n++}`;
   rows.push({id,category,subcategory:null,names,aliases:Object.fromEntries(langs.map(l=>[l,[]])),sources:[source],official:false,verified:Object.fromEntries(langs.map(l=>[l,'wiki'])),glossary:true,notes:'다국어 색인에서 동일 영문 명칭을 대응한 자료. SKPORT 직접 대조 및 내부 ID는 미확인.',gameVersion:'1.7 reference',updated:'2026-12-07'});stat.added++;continue;
  }
  for(const r of hits){
   stat.matched++;let filled=false;
   for(const l of langs){
    if(!r.names[l]){r.names[l]=names[l];r.verified[l]='wiki';stat.filledCells++;filled=true;}
    else if(r.names[l]!==names[l]){if(!r.aliases[l].includes(names[l]))r.aliases[l].push(names[l]);stat.conflicts.push({id:r.id,language:l,existing:r.names[l],reference:names[l]});}
   }
   if(filled)stat.filledRows++;
   if(!r.sources.includes(source))r.sources.push(source);
  }
 }
}
const categoryCounts=[...new Set(rows.map(r=>r.category))].sort().map(id=>({id,count:rows.filter(r=>r.category===id).length}));
const pending=rows.filter(r=>!complete(r));
report.after=rows.length;report.missingAfter=pending.length;report.missingByCategory=Object.fromEntries(categoryCounts.map(c=>[c.id,pending.filter(r=>r.category===c.id).length]).filter(([,n])=>n));
sources['archive-locales-1.7']={name:'Endfield Archive — v1.7 다국어 명칭 색인 (팬 위키)',url:'https://wiki.nuts.fan/endfield/languages/',license:'Cross-language reference. Facilities: 131 listed rows, 125 unique English names. Threats: 95 names from previously collected directory; 59 empty directory rows not imported. Not a direct SKPORT API export.'};
sources['talos-locales']={name:'Endfield Talos Wiki — In Other Languages',url:'https://endfield.wiki.gg/wiki/Category:AIC_Products',license:'Community reference; localized names only.'};
write('web/data/dictionary.json',rows);write('web/data/categories.json',categoryCounts);write('web/data/sources.json',sources);write('web/data/version.json',{...version,version:'2026.12.07.14',count:rows.length});write('scripts/locale-import-report.json',report);
fs.writeFileSync(path.join(root,'scripts/unresolved-locales.tsv'),'\uFEFFid\tcategory\tko\tja\tzh\ten\n'+pending.map(r=>[r.id,r.category,...langs.map(l=>r.names[l])].join('\t')).join('\n')+'\n');
console.log(JSON.stringify({...report,groups:Object.fromEntries(Object.entries(report.groups).map(([k,v])=>[k,{...v,conflicts:v.conflicts.length}]))},null,2));
