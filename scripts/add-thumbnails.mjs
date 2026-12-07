import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const write=(p,data)=>fs.writeFileSync(path.join(root,p),JSON.stringify(data,null,2)+'\n');
const rows=read('web/data/dictionary.json'), icons=read('scripts/client-icon-map.json'), overrides=read('scripts/thumbnail-overrides.json');
const base='https://endfieldtools.dev/assets/images/endfield/';
const priority={operator:4,weapon:5,equipment:6};
const safeId=s=>typeof s==='string'&&/^[A-Za-z0-9_-]+$/.test(s);
let matched=0,manual=0;
for(const row of rows){
 delete row.thumbnail;
 const direct=overrides[row.id];
 if(direct?.length){row.thumbnail={urls:direct,source:'endfieldtools',match:'catalog'};manual++;continue;}
 const entries=(row.clientItems||[]).filter(i=>icons[i.id]);
 const preferred=priority[row.category];
 const item=entries.find(i=>i.type===preferred)||(!preferred?entries[0]:null);
 if(!item)continue;
 const icon=icons[item.id].iconId;
 if(!safeId(icon))continue;
 const urls=[];
 if(item.type===4&&safeId(item.id)&&item.id.startsWith('chr_')) urls.push(base+'charremoteicon/icon_'+item.id+'.png');
 urls.push(base+'itemicon/'+icon+'.png',base+'itemiconbig/'+icon+'.png');
 if(item.type===4&&safeId(item.id)) urls.push('https://lulush.microgg.cn/BeyondUID/resource/charremoteicon/icon_'+item.id+'.png');
 row.thumbnail={urls:[...new Set(urls)],source:'endfieldtools',match:'client-icon-id',itemId:item.id,iconId:icon};matched++;
}
const sources=read('web/data/sources.json');
sources['endfieldtools-thumbnails']={name:'EndfieldTools.DEV — game images © GRYPHLINE',url:'https://endfieldtools.dev/',license:'External references only. Individual client-ID image URLs are not exhaustively checked. Game assets remain the property of their rights holders.'};
const version=read('web/data/version.json');
write('web/data/dictionary.json',rows);write('web/data/sources.json',sources);write('web/data/version.json',{...version,version:'2026.12.07.14',thumbnailCandidates:matched+manual});
console.log(JSON.stringify({rows:rows.length,clientIconMatches:matched,verifiedCatalogOverrides:manual,withoutThumbnail:rows.length-matched-manual},null,2));
