import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const write=(p,v)=>fs.writeFileSync(path.join(root,p),JSON.stringify(v,null,2)+'\n');
const rows=read('web/data/dictionary.json'), sources=read('web/data/sources.json');
const langs=['ko','ja','zh','en'];
const pending=()=>rows.filter(r=>langs.some(l=>!r.names[l]?.trim()));
const countMissing=()=>pending().reduce((a,r)=>a+langs.filter(l=>!r.names[l]?.trim()).length,0);
const before=pending().length, beforeCells=countMissing();
const report={before, beforeCells, changes:[]};
const data=fs.readFileSync(path.join(root,'scripts/locale-completion.tsv'),'utf8').trim().split(/\r?\n/).slice(1);
for(const line of data){
 const [id,ko,ja,zh,en,ref]=line.split('\t');
 const names={ko,ja,zh,en};
 if(!ref||langs.some(l=>!names[l])) throw Error('Invalid reference row: '+line);
 const r=rows.find(r=>r.id===id);
 if(!r) throw Error('Unknown target: '+id);
 if(r.names.en && r.names.en!==en) throw Error('Unexpected English name: '+id);
 const source=ref==='sm2l5m3'?'warfarin-mission-locales':'warfarin-item-locales';
 const changed={};
 for(const l of langs){
  const old=r.names[l];
  if(old!==names[l]){if(old&&!r.aliases[l].includes(old))r.aliases[l].push(old);r.names[l]=names[l];changed[l]={old,new:names[l]};}
  r.verified[l]='wiki';
 }
 if(!r.sources.includes(source))r.sources.push(source);
 r.notes=(id==='water-treatment-node'?'동일 임무 ID sm2l5m3의 네 언어 임무 목표에서 확인.':'와파린 위키 v1.7 아이템 목록 네 언어 대응 (목록 번호 '+ref+').')+' 팬 위키 기반 대조, 공식 API 직접 검증 아님.';
 r.updated='2026-12-07';
 report.changes.push({id,ref,changed});
}
// Rebuild pending reports after completion, not before.
const remaining=pending();
report.after=remaining.length;report.afterCells=countMissing();
if(remaining.length) throw Error('Unexpected remaining missing rows: '+remaining.map(r=>r.id).join(', '));
sources['warfarin-item-locales']={name:'Warfarin Wiki v1.7 — 아이템 다국어 색인',url:'https://warfarin.wiki/kr/items',license:'Fan wiki; KR/JP/CN/EN catalog names cross-referenced by matching list entries. Not official API data.'};
sources['warfarin-mission-locales']={name:'Warfarin Wiki v1.7 — Spring’s Return III 다국어 임무 목표',url:'https://warfarin.wiki/kr/missions/sm2l5m3',license:'Same mission ID and objective in KR/JP/CN/EN.'};
write('web/data/dictionary.json',rows);write('web/data/sources.json',sources);
write('scripts/locale-completion-report.json',report);
const review=read('scripts/catalog-review-report.json');review.missingLocaleRows=remaining.length;for(const [c,v] of Object.entries(review.counts))v.complete=rows.filter(r=>r.category===c&&langs.every(l=>r.names[l]?.trim())).length;write('scripts/catalog-review-report.json',review);
fs.writeFileSync(path.join(root,'scripts/unresolved-locales.tsv'),'\uFEFFid\tcategory\tko\tja\tzh\ten\n'+remaining.map(r=>[r.id,r.category,...langs.map(l=>r.names[l])].join('\t')).join('\n')+(remaining.length?'\n':''));
console.log(JSON.stringify({before,after:report.after,beforeCells,afterCells:report.afterCells,targets:report.changes.length}));
