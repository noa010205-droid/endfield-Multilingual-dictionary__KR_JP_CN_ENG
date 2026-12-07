import {languages,native,t,categoryName} from './i18n.js';
import {storage,initSettings,renderFooter} from './settings.js';

const $=s=>document.querySelector(s), ui=()=>storage.get('lang','ko');
const el={
 languages:$('#languages'),theme:$('#theme'),tabs:$('#tabs'),notice:$('#notice'),dictionary:$('#dictionary'),
 form:$('#search-form'),query:$('#q'),clear:$('#clear-query'),recent:$('#recent'),history:$('#history-list'),
 clearHistory:$('#clear-history'),pinned:$('#pinned'),
 pinCount:$('#pin-count'),pinList:$('#pin-list'),title:$('#section-title'),columns:$('#column-head'),
 results:$('#results'),pager:$('#pager'),settings:$('#settings'),
 footer:$('#footer'),toast:$('#toast'),dialog:$('#entry-detail'),detail:$('#detail-content')
};
const labels=['ko','ja','zh','en'];
const elCategory=$('#category-filter'),elComplete=$('#complete-filter'),elCategoryTabs=$('#category-tabs');
const mainGroups=['all','operator','weapon','enemy','other'];
// Fixed, task-oriented groups, rather than alphabetic category order.
const otherGroups=[
 {id:'gear',labels:['장비·육성','装備・育成','装备与养成','Gear & progression'],categories:['equipment','set','essence','growth','class','recruitment']},
 {id:'factory',labels:['공장·제작','工場・製作','工厂与制作','Factory & crafting'],categories:['resource','material','facility','recipe','industry']},
 {id:'goods',labels:['아이템·재화','アイテム・通貨','物品与货币','Items & currencies'],categories:['item','currency','shop']},
 {id:'world',labels:['임무·콘텐츠','任務・コンテンツ','任务与玩法','Missions & content'],categories:['region','story','content','medal','lore']}
];
const otherOrder=otherGroups.flatMap(g=>g.categories);
const groupLabel=(g,lang)=>g.labels[languages.indexOf(lang)]||g.labels[0];
const categoryMatch=(row,id)=>id==='all'||row.category===id||otherGroups.some(g=>'group:'+g.id===id&&g.categories.includes(row.category));
const rankOther=r=>{const n=otherOrder.indexOf(r.category);return n<0?otherOrder.length:n;};
const groupOf=r=>['operator','weapon','enemy','boss'].includes(r.category)?(r.category==='boss'?'enemy':r.category):'other';
let mainCategory=storage.get('mainCatalogCategory','all');
if(!mainGroups.includes(mainCategory))mainCategory='all';
elComplete.checked=storage.get('completeOnly',false);
elCategory.addEventListener('change',()=>{storage.set('catalogCategory',elCategory.value);state.page=1;renderResults();});
elComplete.addEventListener('change',()=>{storage.set('completeOnly',elComplete.checked);state.page=1;renderResults();});
const state={rows:[],version:null,page:1,tab:storage.get('tab','dictionary')==='settings'?'settings':'dictionary',refreshSettings:null,toastTimer:0};
const clean=v=>String(v??'').normalize('NFKC').toLocaleLowerCase().trim();
const romanKey=v=>clean(v).normalize('NFD').replace(/\p{M}/gu,'').replace(/[\s'’·・-]+/g,'');
const pronunciationVisible=()=>storage.get('showPronunciation',true);
function pronunciationNode(row,lang){
 const value=row.pronunciations?.[lang];if(lang==='en'||!value||!pronunciationVisible())return null;
 const node=document.createElement('span');node.className='pronunciation';node.textContent=value;node.lang=({ko:'ko-Latn',ja:'ja-Latn',zh:'zh-Latn'})[lang];
 node.title=({ko:'자동 생성 발음 표기 (참고용)',ja:'自動生成の読み方（参考）',zh:'自动生成的读音（仅供参考）',en:'Automatically generated reading (reference only)'})[ui()];
 return node;
}
const safe=fn=>{try{return fn()}catch{return undefined}};

function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const p=document.createElementNS(svg.namespaceURI,'path');
 const d=name==='moon'?'M20.4 15.2A8.6 8.6 0 0 1 8.8 3.6 8.8 8.8 0 1 0 20.4 15.2Z':name==='copy'?'M8 8V4h12v12h-4M4 8h12v12H4z':'M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z';
 p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.8');p.setAttribute('stroke-linecap','square');svg.append(p);return svg;
}
function toast(message){el.toast.textContent=message;clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.toast.replaceChildren(),2200);}
async function copy(value){
 try{await navigator.clipboard.writeText(String(value));toast(t(ui(),'copied'));}
 catch{toast(t(ui(),'copyError'));}
}
function byId(id){return state.rows.find(x=>x.id===id);}
function nameText(row,lang){
 const v=row.names?.[lang];if(v)return v;
 return ({ko:'미확인',ja:'未確認',zh:'未确认',en:'Unverified'})[ui()];
}
function resetEmptySearchScope(){if(el.query.value.trim() && !matching().length && state.rows.some(r=>searchScore(r,clean(el.query.value)))){mainCategory='all';storage.set('mainCatalogCategory','all');storage.set('catalogCategory','all');renderCatalogGroups();}}
function saveQuery(){storage.set('query',el.query.value);state.page=1;resetEmptySearchScope();renderResults();}
function searchScore(row,q){
 let best=0;
 for(const lang of languages){
  const roman=romanKey(row.pronunciations?.[lang]),rq=romanKey(q);
  if(roman&&rq&&/^[a-z0-9]+$/i.test(rq)){if(roman===rq)best=Math.max(best,4);else if(roman.startsWith(rq))best=Math.max(best,3);else if(roman.includes(rq))best=Math.max(best,2);}
  const terms=[row.names?.[lang],...(row.aliases?.[lang]||[])].filter(Boolean).map(clean);
  for(const value of terms){
   if(value===q)best=Math.max(best,4);
   else if(value.startsWith(q))best=Math.max(best,3);
   else if(value.includes(q))best=Math.max(best,2);
   else if(value.replace(/\s+/g,'').includes(q.replace(/\s+/g,'')))best=Math.max(best,2);
  }
 }
 return best;
}
function matching(){
 const q=clean(el.query.value);
 return state.rows.map((row,index)=>({row,index,score:q?searchScore(row,q):1}))
  .filter(x=>x.score && (mainCategory==='all'||groupOf(x.row)===mainCategory) && categoryMatch(x.row,elCategory.value) && (!elComplete.checked||labels.every(l=>x.row.names?.[l]?.trim())))
   .sort((a,b)=>b.score-a.score||(mainCategory==='other'?(rankOther(a.row)-rankOther(b.row)||String(a.row.names?.[ui()]||a.row.names.en).localeCompare(String(b.row.names?.[ui()]||b.row.names.en),ui(),{numeric:true})):0)||a.index-b.index).map(x=>x.row);
}
function makeCopyCell(row,lang,primary){
 const cell=document.createElement('div');cell.className='cell'+(primary?' primary':'');
 const block=document.createElement('div');block.className='word-block';
 const mini=document.createElement('span');mini.className='mini-label';mini.textContent=native[lang];
 const word=document.createElement('span');word.className='word';word.textContent=nameText(row,lang);
 block.append(mini,word);
 const reading=pronunciationNode(row,lang);if(reading)block.append(reading);
 const meta=document.createElement('div');meta.className='entry-meta';
 if(row.verified?.[lang]==='unverified')meta.textContent=t(ui(),'unchecked');
 const button=document.createElement('button');button.type='button';button.className='icon-btn copy-btn';button.setAttribute('aria-label',t(ui(),'copy')+' '+native[lang]);button.title=t(ui(),'copy');button.append(icon('copy'));
 button.disabled=!row.names?.[lang];button.onclick=()=>{if(row.names?.[lang])copy(row.names[lang]);};
 cell.append(button,block,meta);word.onclick=()=>showDetails(row);word.tabIndex=0;word.setAttribute('role','button');word.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showDetails(row);}};
 return cell;
}
function actionCell(row,isPinned=false){
 const actions=document.createElement('div');actions.className='entry-actions';
 const pin=document.createElement('button');pin.type='button';pin.className='icon-btn pin';pin.setAttribute('aria-pressed',String(storage.get('pins',[]).includes(row.id)));pin.setAttribute('aria-label',t(ui(),pin.getAttribute('aria-pressed')==='true'?'unpin':'pin'));pin.title=t(ui(),pin.getAttribute('aria-pressed')==='true'?'unpin':'pin');pin.append(icon('star'));
 pin.onclick=()=>togglePin(row.id);
 const details=document.createElement('button');details.type='button';details.className='icon-btn';details.textContent='i';details.setAttribute('aria-label',t(ui(),'details'));details.title=t(ui(),'details');details.onclick=()=>showDetails(row);actions.append(details,pin);
 if(isPinned){
  const ids=storage.get('pins',[]),i=ids.indexOf(row.id);
  for(const [text,delta] of [['↑',-1],['↓',1]]){const b=document.createElement('button');b.type='button';b.className='icon-btn move';b.textContent=text;b.title=t(ui(),delta<0?'up':'down');b.setAttribute('aria-label',b.title);b.disabled=i+delta<0||i+delta>=ids.length;b.onclick=()=>movePin(row.id,delta);actions.append(b);}
 }
 return actions;
}
// External game icons are loaded on demand. Missing assets never block search or copying.
const failedThumbnailUrls=new Set();
function thumbnail(row,large=false){
 const box=document.createElement(large?'div':'button');
 box.className=large?'detail-thumbnail':'entry-thumbnail';
 if(!large){box.type='button';box.title=t(ui(),'details');box.setAttribute('aria-label',nameText(row,ui())+' · '+t(ui(),'details'));box.onclick=()=>showDetails(row);}
 const urls=(row.thumbnail?.urls||[]).filter(url=>typeof url==='string'&&url.startsWith('https://'));
 const fallback=document.createElement('span');fallback.className='thumbnail-fallback';fallback.textContent='—';fallback.setAttribute('aria-hidden','true');box.append(fallback);
 if(!urls.length){box.classList.add('no-thumbnail');return box;}
 const img=document.createElement('img');img.alt='';img.loading=large?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';
 let index=0;
 const next=()=>{
  while(index<urls.length&&failedThumbnailUrls.has(urls[index]))index++;
  if(index>=urls.length){img.remove();box.classList.remove('has-image');box.classList.add('no-thumbnail');return;}
  img.src=urls[index++];
 };
 img.addEventListener('load',()=>{box.classList.add('has-image');});
 img.addEventListener('error',()=>{failedThumbnailUrls.add(img.src);next();});
 box.append(img);next();return box;
}
function renderRow(row,{pinned=false}={}){
 const article=document.createElement('article');article.className='entry entry-grid';article.dataset.id=row.id;
 const order=[ui(),...languages.filter(x=>x!==ui())];
 article.append(thumbnail(row));
 for(const lang of order)article.append(makeCopyCell(row,lang,lang===ui()));
 article.append(actionCell(row,pinned));return article;
}
function renderColumns(){
 el.columns.replaceChildren();
 const preview=document.createElement('span');preview.textContent=({ko:'이미지',ja:'画像',zh:'图像',en:'Image'})[ui()];el.columns.append(preview);
 for(const lang of [ui(),...languages.filter(x=>x!==ui())]){const h=document.createElement('span');h.textContent=native[lang];if(lang===ui())h.style.fontWeight='800';el.columns.append(h);}
 el.columns.append(document.createElement('span'));
}
function renderHistory(){
 const history=storage.get('history',[]),enabled=storage.get('saveHistory',true);
 el.recent.hidden=!enabled||!history.length;el.history.replaceChildren();
 for(const item of history){
  const chip=document.createElement('span');chip.className='chip';
  const use=document.createElement('button');use.type='button';use.textContent=item;use.title=item;use.onclick=()=>{el.query.value=item;saveQuery();};
  const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',t(ui(),'remove')+' '+item);remove.onclick=()=>{storage.set('history',history.filter(x=>x!==item));renderHistory();};
  chip.append(use,remove);el.history.append(chip);
 }
}
function renderPins(){
 const ids=storage.get('pins',[]).filter((x,i,a)=>a.indexOf(x)===i&&byId(x));
 storage.set('pins',ids);el.pinCount.textContent=ids.length;
 el.pinned.hidden=!ids.length;el.pinList.replaceChildren();
 for(const id of ids)el.pinList.append(renderRow(byId(id),{pinned:true}));
}
function renderResults(){
 const found=matching(),size=40,pages=Math.max(1,Math.ceil(found.length/size));state.page=Math.min(state.page,pages);
 const start=(state.page-1)*size,visible=found.slice(start,start+size);
 el.results.replaceChildren();
 if(!visible.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=t(ui(),'empty');el.results.append(empty);}
 else for(const row of visible)el.results.append(renderRow(row));
 el.title.textContent=el.query.value.trim()?t(ui(),'results'):t(ui(),'all');
 $('#result-count').textContent=t(ui(),'count').replace('{n}',String(found.length));
 el.pager.replaceChildren();
 if(pages>1){
  const prev=document.createElement('button');prev.type='button';prev.textContent=t(ui(),'previous');prev.disabled=state.page===1;prev.onclick=()=>{state.page--;renderResults();};
  const number=document.createElement('span');number.className='page-number';number.textContent=state.page+' / '+pages;
  const next=document.createElement('button');next.type='button';next.textContent=t(ui(),'next');next.disabled=state.page===pages;next.onclick=()=>{state.page++;renderResults();};
  el.pager.append(prev,number,next);
 }
 renderPins();renderHistory();
}
function togglePin(id){
 let ids=storage.get('pins',[]);ids=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];storage.set('pins',ids);renderResults();
}
function movePin(id,delta){
 const ids=storage.get('pins',[]),i=ids.indexOf(id),j=i+delta;if(j<0||j>=ids.length)return;
 [ids[i],ids[j]]=[ids[j],ids[i]];storage.set('pins',ids);renderPins();
}
function showDetails(row){
 el.detail.replaceChildren();
 const head=document.createElement('div');head.className='detail-name';
 const title=document.createElement('h2');title.textContent=nameText(row,ui());head.append(thumbnail(row,true),title);el.detail.append(head);
 const list=document.createElement('dl');list.className='detail-dl';
 const add=(label,value)=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value||'—';list.append(dt,dd);};
 for(const lang of languages){add(native[lang],row.names?.[lang]||'');const reading=pronunciationNode(row,lang);if(reading)list.lastElementChild.append(reading);const als=row.aliases?.[lang]||[];if(als.length)add(t(ui(),'aliases'),native[lang]+': '+als.join(', '));}
 add(t(ui(),'categories'),categoryName(ui(),row.category));
 add(t(ui(),'status'),row.official?t(ui(),'official'):row.glossary===false?t(ui(),'unchecked'):t(ui(),'community'));
 add(t(ui(),'game'),row.gameVersion||'—');add(t(ui(),'updated'),row.updated||'—');if(row.notes)add(t(ui(),'details'),row.notes);
 el.detail.append(list);
 const sources=document.createElement('div');sources.className='detail-sources';
 for(const id of row.sources||[]){const ref=window.endfieldSources?.[id];if(!ref)continue;const a=document.createElement('a');a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=ref.name;sources.append(a,document.createTextNode(' '));}
 if(row.thumbnail){const a=document.createElement('a');const war=row.thumbnail.source?.startsWith('warfarin-');a.href=war?(row.thumbnail.source==='warfarin-rift-trekker'||row.thumbnail.source.endsWith('-gear')?'https://warfarin.wiki/kr/gear':row.thumbnail.source.endsWith('-items')?'https://warfarin.wiki/kr/items':'https://warfarin.wiki/kr/facilities'):'https://endfieldtools.dev/';a.target='_blank';a.rel='noopener noreferrer';a.textContent=(war?'Images: Warfarin Wiki':'Images: EndfieldTools.DEV')+' / © GRYPHLINE';sources.append(a);if(row.thumbnail.representative)add(({ko:'이미지',ja:'画像',zh:'图片',en:'Image'})[ui()],({ko:'세트 대표 장비',ja:'セットの代表装備',zh:'套装代表装备',en:'Representative set piece'})[ui()]);}
 if(sources.childElementCount)el.detail.append(sources);
 el.dialog.showModal();
}
function renderCatalogGroups(){
 const lang=ui();elCategoryTabs.replaceChildren();elCategoryTabs.setAttribute('aria-label',t(lang,'categories'));
 for(const id of mainGroups){const b=document.createElement('button');b.type='button';b.textContent=(id==='all'?t(lang,'allCat'):categoryName(lang,id))+' ('+state.rows.filter(r=>id==='all'||groupOf(r)===id).length+')';b.setAttribute('aria-pressed',String(mainCategory===id));b.onclick=()=>{mainCategory=id;storage.set('mainCatalogCategory',id);storage.set('catalogCategory','all');state.page=1;renderCatalogGroups();renderResults();};elCategoryTabs.append(b);}
 const otherRows=state.rows.filter(r=>groupOf(r)==='other');
 const categories=[...new Set(otherRows.map(r=>r.category))];
 const addOption=(parent,id,label)=>{const option=document.createElement('option');option.value=id;option.textContent=label+' ('+otherRows.filter(r=>categoryMatch(r,id)).length+')';parent.append(option);};
 elCategory.replaceChildren();addOption(elCategory,'all',({ko:'기타 전체',ja:'その他すべて',zh:'全部其他',en:'All other entries'})[lang]);
 for(const group of otherGroups){const section=document.createElement('optgroup');section.label=groupLabel(group,lang);addOption(section,'group:'+group.id,groupLabel(group,lang)+' · '+t(lang,'allCat'));for(const id of group.categories.filter(c=>categories.includes(c)))addOption(section,id,categoryName(lang,id));elCategory.append(section);}
 for(const id of categories.filter(c=>!otherOrder.includes(c)))addOption(elCategory,id,categoryName(lang,id));
 elCategory.value=mainCategory==='other'?storage.get('catalogCategory','all'):'all';if(!elCategory.value)elCategory.value='all';
 elCategory.hidden=mainCategory!=='other';$('#subcategory-label').hidden=mainCategory!=='other';
}
function apply(){
 const lang=ui();document.documentElement.lang=lang==='zh'?'zh-Hans':lang;
  document.title=t(lang,'title');document.documentElement.dataset.theme=storage.get('theme','light');
 const theme=document.documentElement.dataset.theme;
 el.theme.replaceChildren(icon(theme==='light'?'moon':'sun'));el.theme.setAttribute('aria-label',t(lang,theme==='light'?'dark':'light'));el.theme.title=el.theme.getAttribute('aria-label');
 el.languages.replaceChildren();
 for(const code of languages){const button=document.createElement('button');button.type='button';button.textContent=native[code];button.classList.toggle('current',code===lang);button.setAttribute('aria-pressed',String(code===lang));button.onclick=()=>{storage.set('lang',code);apply();};el.languages.append(button);}
 for(const node of document.querySelectorAll('[data-t]'))node.textContent=t(lang,node.dataset.t);
 el.query.placeholder=t(lang,'placeholder');el.query.setAttribute('aria-label',t(lang,'searchLabel'));el.clear.setAttribute('aria-label',t(lang,'clear'));
 el.tabs.replaceChildren();
 for(const [id,key] of [['dictionary','dictionary'],['settings','settings']]){
  const b=document.createElement('button');b.type='button';b.textContent=t(lang,key);b.setAttribute('aria-current',state.tab===id?'page':'false');b.onclick=()=>switchTab(id);el.tabs.append(b);
 }
 el.dictionary.hidden=state.tab!=='dictionary';el.settings.hidden=state.tab!=='settings';
 renderCatalogGroups();
 $('#complete-label').textContent=({ko:'4개 언어 확인 항목만',ja:'4言語の名称が揃った項目のみ',zh:'仅显示四种语言齐全的条目',en:'Only entries with all four languages'})[lang];
 renderColumns();renderResults();renderHistory();
 renderFooter(el.footer,lang);
 if(state.version){const status=document.createElement('p');status.className='database-meta';status.textContent=String(state.version.updated||'')+' · '+String(state.version.gameVersion||'')+' · '+String(state.version.count||state.rows.length)+' · Build '+String(state.version.version||'').split('.').pop();el.footer.append(status);}
 state.refreshSettings?.();
}
function switchTab(id){state.tab=id;storage.set('tab',id);apply();}
function handleSearch(){
 const value=el.query.value.trim();storage.set('query',el.query.value);state.page=1;
 if(value&&storage.get('saveHistory',true)){const prior=storage.get('history',[]),history=[value,...prior.filter(x=>clean(x)!==clean(value))].slice(0,storage.get('historyLimit',30));storage.set('history',history);}
 resetEmptySearchScope();renderResults();renderHistory();
}
function addSource(name,url,license='Reference'){
 return {name,url,license};
}
async function load(){
 try{
  const response=await fetch(new URL('../data/dictionary.json?v=2026.12.07.21',import.meta.url),{cache:'reload'});if(!response.ok)throw new Error('HTTP '+response.status);
  const rows=await response.json();if(!Array.isArray(rows))throw new Error('Invalid dictionary');
  state.rows=rows;state.version=await fetch(new URL('../data/version.json?v=2026.12.07.21',import.meta.url),{cache:'reload'}).then(r=>r.ok?r.json():null).catch(()=>null);
  window.endfieldSources=await fetch(new URL('../data/sources.json',import.meta.url)).then(r=>r.ok?r.json():{}).catch(()=>({}));
  if(!state.rows.length)throw new Error('Empty dictionary');
  el.query.value=storage.get('query','');
  state.refreshSettings=initSettings({root:el.settings,ui,apply,rows:state.rows});
  apply();
  if('serviceWorker'in navigator&&location.protocol.startsWith('http')){
   navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{scope:new URL('../',import.meta.url).pathname}).then(reg=>{
    const showUpdate=()=>{if(!reg.waiting)return;el.notice.hidden=false;el.notice.replaceChildren(document.createTextNode(t(ui(),'update')+' '));const b=document.createElement('button');b.type='button';b.textContent=t(ui(),'updateNow');b.onclick=()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting?.postMessage({type:'SKIP_WAITING'});};el.notice.append(b);};
    if(reg.waiting)showUpdate();
    reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',()=>{if(reg.installing?.state==='installed'&&navigator.serviceWorker.controller)showUpdate();}));
   }).catch(()=>{});
  }
  if(navigator.onLine===false){el.notice.hidden=false;el.notice.textContent=t(ui(),'offline');}
 }catch(error){
  el.notice.hidden=false;el.notice.textContent=t(ui(),'loadFail')+' '+(error?.message||'');
  const retry=document.createElement('button');retry.type='button';retry.textContent=t(ui(),'retry');retry.onclick=load;el.notice.append(retry);
 }
}
el.form.addEventListener('submit',e=>{e.preventDefault();handleSearch();});
el.query.addEventListener('input',()=>{el.clear.hidden=!el.query.value;saveQuery();});
el.clear.addEventListener('click',()=>{el.query.value='';el.clear.hidden=true;saveQuery();el.query.focus();});
el.clearHistory.addEventListener('click',()=>{if(confirm(t(ui(),'confirm')))storage.set('history',[]);renderHistory();});
el.theme.addEventListener('click',()=>{storage.set('theme',storage.get('theme','light')==='light'?'dark':'light');apply();});
window.addEventListener('online',()=>{el.notice.hidden=true;});
window.addEventListener('offline',()=>{el.notice.hidden=false;el.notice.textContent=t(ui(),'offline');});
load();
