import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dir=path.join(root,'web','data');
const read=n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json'),'utf8'));
const write=(n,data)=>fs.writeFileSync(path.join(dir,n+'.json'),JSON.stringify(data,null,2)+'\n');
const rows=read('dictionary'), sources=read('sources'), version=read('version');
const client=JSON.parse(fs.readFileSync(path.join(root,'scripts','client-items.json'),'utf8'));
const langs=['ko','ja','zh','en'];
const norm=v=>String(v??'').normalize('NFKC').trim().toLowerCase();
const exact=(a,b)=>langs.every(l=>norm(a[l])===norm(b[l]));
const sourceId='endfield-game-data';
const typeMap={
  1:'currency',2:'currency',3:'currency',4:'operator',5:'weapon',6:'equipment',
  7:'material',8:'material',9:'facility',10:'facility',11:'facility',12:'facility',
  13:'story',14:'recruitment',19:'material',21:'currency',22:'item',25:'material',
  26:'material',27:'material',28:'resource',29:'currency',32:'item',33:'item',
  34:'resource',37:'currency',38:'currency',39:'recipe',40:'recipe',41:'resource',
  42:'material',43:'item',44:'currency',45:'material',47:'recipe',48:'item',
  49:'currency',50:'item',51:'currency',52:'item',53:'currency',54:'facility',
  55:'item',56:'item',57:'story',58:'item',59:'item',60:'item',61:'material',
  62:'item',63:'item',64:'recipe',65:'currency',66:'item',67:'item',68:'item',
  69:'item',70:'item',71:'material',72:'item',73:'item',74:'material',75:'material',
  76:'item',77:'currency',78:'item',79:'currency',80:'currency',81:'recruitment',
  82:'recruitment',83:'recruitment',84:'currency',85:'item',86:'item',87:'material',
  88:'material',89:'item',90:'item',91:'item',92:'currency',93:'item',94:'item',
  95:'material',96:'item',97:'item',98:'item',99:'story',100:'medal'
};
const preferredType=items=>items.find(x=>x.type===6)||items.find(x=>x.type===5)||items[0];
const enCounts=new Map();
for(const g of client) enCounts.set(norm(g.names.en),(enCounts.get(norm(g.names.en))||0)+1);
const priorCount=rows.length, touched=new Set(), newIds=new Set(), conflicts=[];
let added=0, merged=0, filled=0, replaced=0;
const existing=rows.slice();
for(const row of existing) if(row.subcategory==='Weapons')row.category='weapon';
for(const g of client){
  const item=preferredType(g.items), category=typeMap[item.type]||'item';
  const candidates=existing.filter(r=>{
    if(touched.has(r.id))return false;
    if(exact(r.names,g.names))return true;
    const enSame=norm(r.names.en)===norm(g.names.en);
    const present=langs.slice(0,3).filter(l=>norm(r.names[l]));
    const same=present.filter(l=>norm(r.names[l])===norm(g.names[l]));
    if(enSame&&enCounts.get(norm(g.names.en))===1&&(present.length===0||same.length>0))return true;
    // These two legacy English variants have all three other locales identical.
    return ['legacy-operator-endministrator-003','merger'].includes(r.id)&&present.length===3&&same.length===3;
  });
  if(candidates.length){
    merged++;
    for(const row of candidates){
      touched.add(row.id);
      for(const l of langs){
        const old=row.names[l], next=g.names[l];
        if(!old)filled++;
        else if(old!==next){
          replaced++;
          conflicts.push({id:row.id,language:l,previous:old,client:next});
          if(!row.aliases[l].includes(old))row.aliases[l].push(old);
        }
        row.names[l]=next;row.verified[l]='client';
      }
      if(!row.sources.includes(sourceId))row.sources.push(sourceId);
      row.clientItems=g.items;
      row.clientExport='2026-06-22';
      row.official=true;row.glossary=true;
      if([4,5,6,9,10,11,54].includes(item.type)&&!(row.category==='resource'&&item.type===6))row.category=category;
      row.notes=(row.notes?row.notes+' / ':'')+'2026-06-22 클라이언트 추출 원문 대조. 이전 표기는 별칭에 보존.';
      row.updated='2026-12-07';
    }
  }else{
    const id='client-item-'+item.id;
    if(rows.some(r=>r.id===id)||newIds.has(id))throw Error('Duplicate ID '+id);
    newIds.add(id);
    rows.push({id,category,subcategory:item.typeLabel,names:g.names,aliases:Object.fromEntries(langs.map(l=>[l,[]])),
      sources:[sourceId],official:true,verified:Object.fromEntries(langs.map(l=>[l,'client'])),glossary:true,
      notes:'2026-06-22 클라이언트 추출 원문. 내부용·테스트 명칭이 포함될 수 있음. 최신 버전 미검증.',
      gameVersion:'2026-06-22 export',updated:'2026-12-07',clientExport:'2026-06-22',clientItems:g.items});
    added++;
  }
}
sources[sourceId]={...sources[sourceId],name:'EndFieldGameData — 2026-06-22 client localization export',license:'User-provided v0.2.0 export. Names matched using ItemTable name.id and original localization tables; latest live version not verified.'};
const categories=[...new Set(rows.map(r=>r.category))].sort().map(id=>({id,count:rows.filter(r=>r.category===id).length}));
const represented=new Set(rows.flatMap(r=>(r.clientItems||[]).map(i=>i.id)));
const totalRaw=client.reduce((n,g)=>n+g.items.length,0);
if(represented.size!==totalRaw||added+merged!==client.length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Client import coverage failed');
const report={priorCount,added,mergedNameGroups:merged,updatedExistingRows:touched.size,filledNames:filled,replacedNames:replaced,rawItemIds:represented.size,uniqueClientNames:client.length,missingRawItems:28,total:rows.length,conflicts};
write('dictionary',rows);write('categories',categories);write('sources',sources);
write('version',{...version,version:'2026.12.07.12',count:rows.length,clientExport:'2026-06-22',clientItemIds:represented.size,clientNameGroups:client.length});
fs.writeFileSync(path.join(root,'scripts','client-import-report.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
