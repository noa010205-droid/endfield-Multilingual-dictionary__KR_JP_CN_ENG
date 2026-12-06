import {makeIndex, detectTerms, protectable, translateProtected} from './glossary.js';

const languages=['ko','ja','zh','en'];
const names={ko:'한국어',ja:'日本語',zh:'简体中文',en:'English'};
const tags={ko:'ko',ja:'ja',zh:'zh-Hans',en:'en'};
const defaults={source:'ko',target:'en',official:true,aliases:true,highlight:true,saveHistory:false,historyLimit:20};
const labels={
 title:['문장 번역기','文章翻訳','句子翻译','Sentence translator'],
 input:['원문','原文','原文','Source text'],result:['번역 결과','翻訳結果','译文','Translation'],
 source:['원문 언어','原文の言語','原文语言','Source language'],target:['대상 언어','訳文の言語','目标语言','Target language'],
 prompt:['번역할 문장을 입력하세요.','翻訳する文章を入力してください。','输入要翻译的句子。','Enter text to translate.'],
 run:['번역','翻訳','翻译','Translate'],stop:['취소','中止','取消','Cancel'],swap:['언어 교환','言語を入れ替え','交换语言','Swap languages'],
 auto:['자동 감지','自動検出','自动检测','Detect automatically'],detect:['언어 감지','言語を検出','检测语言','Detect language'],
 copy:['복사','コピー','复制','Copy'],clear:['비우기','消去','清空','Clear'],
 matches:['감지된 게임 용어','検出されたゲーム用語','已识别的游戏术语','Detected game terms'],
 nomatch:['감지된 용어 없음','該当する用語なし','暂无匹配术语','No matching terms'],
 choose:['후보 선택','候補を選択','选择候选项','Select a match'],apply:['번역에 적용','翻訳に適用','应用到译文','Apply to translation'],
 checked:['명칭 대조됨','名称照合済み','名称已核对','Name checked'],unchecked:['표기 확인 필요','表記要確認','名称待核对','Name unverified'],
 favorite:['즐겨찾기','お気に入り','收藏','Favorite'],lookup:['사전에서 보기','辞書で開く','在词典中查看','Open in dictionary'],
 prefs:['번역 설정','翻訳設定','翻译设置','Translation settings'],official:['공식 용어 우선 적용','公式用語を優先','优先使用官方术语','Prefer official terms'],
 aliases:['약어·별칭 감지','略称・別名を検出','识别缩写和别称','Detect aliases and abbreviations'],
 highlight:['적용된 용어 강조','適用用語を強調','高亮已应用术语','Highlight applied terms'],
 saveHistory:['이 기기에 번역 기록 저장','この端末に履歴を保存','在此设备保存翻译历史','Save translation history on this device'],
 historyLimit:['최대 기록 수','履歴の上限','历史数量上限','History limit'],history:['번역 기록','翻訳履歴','翻译历史','Translation history'],
 clearAll:['기록 전체 삭제','すべての履歴を削除','清除全部历史','Clear all history'],remove:['삭제','削除','删除','Delete'],
 confirm:['저장한 번역 기록을 삭제할까요?','保存した翻訳履歴を削除しますか？','删除已保存的翻译历史？','Delete saved translation history?'],
 emptyHistory:['저장된 번역 없음','保存された翻訳なし','暂无已保存的翻译','No saved translations'],
 compatibility:['언어 조합별 지원 상태','言語ペアの対応状況','语言组合支持状态','Language-pair support'],
 probe:['12개 언어 조합 확인','12組の対応状況を確認','检查 12 个语言组合','Check all 12 language pairs'],
 ready:['사용 가능','利用可能','可用','Available'],unavailable:['미지원','利用不可','不支持','Unavailable'],
 downloadable:['언어팩 필요','言語パックが必要','需要语言包','Language pack needed'],downloading:['언어팩 다운로드 중','言語パックをダウンロード中','正在下载语言包','Downloading language pack'],
 checking:['지원 상태 확인 중','対応状況を確認中','正在检查支持状态','Checking availability'],processing:['기기에서 번역 중','端末で翻訳中','正在本机翻译','Translating on device'],
 review:['일부 용어의 위치를 복구했습니다. 앞뒤 문법을 확인해 주세요.','一部の用語を復元しました。前後の文法を確認してください。','部分术语已恢复，请检查前后语法。','Some terms were restored separately. Check the surrounding grammar.'],
 unsupported:['현재 사용 중인 브라우저 또는 기기에서는 브라우저 내장 AI 번역 기능을 지원하지 않습니다. 최신 버전의 호환 브라우저를 이용해 주세요. 용어사전의 검색, 복사, 즐겨찾기 등 기본 기능은 정상적으로 사용할 수 있습니다.','このブラウザーまたは端末では内蔵AI翻訳を利用できません。対応ブラウザーの最新版をお使いください。辞書検索、コピー、お気に入りは利用できます。','当前浏览器或设备不支持内置 AI 翻译。请使用兼容浏览器的最新版本。词典搜索、复制和收藏仍可使用。','This browser or device does not support built-in AI translation. Use a current compatible browser. Dictionary search, copying and favorites are still available.'],
 noPair:['현재 브라우저에서는 선택한 언어 조합의 번역을 지원하지 않습니다. 다른 언어 조합을 선택해 주세요.','選択した言語ペアには対応していません。別の組み合わせを選んでください。','当前浏览器不支持所选语言组合，请选择其他组合。','This browser does not support this language pair. Select another pair.'],
 pack:['번역 기능을 처음 사용하려면 브라우저에서 필요한 번역 언어팩을 다운로드해야 할 수 있습니다. 다운로드 시 인터넷 연결과 추가 저장공간이 필요할 수 있습니다.','初回はブラウザーが言語パックを取得する場合があります。インターネット接続と空き容量が必要です。','首次使用时浏览器可能需要下载语言包。下载可能需要联网和额外存储空间。','On first use, the browser may download a language pack. This can require an internet connection and additional storage.'],
 same:['서로 다른 두 언어를 선택하세요.','異なる言語を選択してください。','请选择两种不同的语言。','Choose two different languages.'],
 secure:['번역하려면 HTTPS 연결이 필요합니다.','翻訳には HTTPS 接続が必要です。','翻译需要 HTTPS 安全连接。','Translation requires a secure HTTPS connection.'],
 manual:['원문 언어를 직접 선택하거나 언어 감지를 실행하세요.','原文の言語を選ぶか、自動検出を実行してください。','请选择原文语言或运行语言检测。','Choose a source language or run language detection.'],
 detectorError:['언어를 확인할 수 없습니다. 원문 언어를 직접 선택하세요.','言語を判定できません。原文の言語を選んでください。','无法确定语言，请手动选择原文语言。','Could not detect the language. Select the source language manually.'],
 retry:['번역을 완료하지 못했습니다. 연결·저장공간·브라우저 정책을 확인한 뒤 다시 번역하세요.','翻訳できませんでした。接続、空き容量、ブラウザー設定を確認して再試行してください。','翻译未完成。请检查网络、存储空间及浏览器策略，然后重试。','Translation did not finish. Check the connection, storage space and browser policies, then retry.'],
 offline:['오프라인입니다. 이미 준비된 언어팩만 사용할 수 있습니다.','オフラインです。準備済みの言語パックのみ利用できます。','当前已离线，仅可使用已就绪的语言包。','Offline. Only language packs already available on this device can be used.'],
 done:['번역 완료','翻訳完了','翻译完成','Translation complete'],cancelled:['번역 취소됨','翻訳を中止しました','已取消翻译','Translation cancelled'],
 statusError:['지원 상태를 확인하지 못했습니다. 다시 확인해 주세요.','対応状況を確認できません。もう一度確認してください。','无法检查支持状态，请重试。','Could not check availability. Please try again.'],
 privacy:['번역은 기기에서 처리됩니다. 언어팩 다운로드는 브라우저가 관리합니다.','翻訳は端末内で処理されます。言語パックはブラウザーが管理します。','翻译在本机运行，语言包由浏览器管理。','Translation runs on this device. Language packs are managed by your browser.'],
 help:['브라우저 호환성 문서','ブラウザー対応情報','浏览器兼容性文档','Browser compatibility documentation'],
 hint:['후보를 선택하여 용어를 적용하거나 제외할 수 있습니다.','候補を選んで用語の適用を変更できます。','可选择候选项或排除识别的术语。','Select a match or disable a term before translating.']
};

function element(tag,text,cls){
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 if(cls)node.className=cls;
 return node;
}
function button(label,fn){
 const b=element('button',label);b.type='button';b.addEventListener('click',fn);return b;
}
function readPrefs(storage) {
 const raw=storage.get('translatePrefs',{})||{};
 const p={...defaults};
 for(const k of ['official','aliases','highlight','saveHistory'])if(typeof raw[k]==='boolean')p[k]=raw[k];
 if([...languages,'auto'].includes(raw.source))p.source=raw.source;
 if(languages.includes(raw.target))p.target=raw.target;
 if(Number.isFinite(Number(raw.historyLimit)))p.historyLimit=Math.max(1,Math.min(100,Math.round(Number(raw.historyLimit))));
 return p;
}
function scopedStyles(){
 if(document.getElementById('endfield-translation-layout'))return;
 const style=element('style');style.id='endfield-translation-layout';
 style.textContent=`
 .ef-tr{display:grid;gap:1rem}.ef-tr [hidden],.ef-tr-settings [hidden]{display:none!important}
 .ef-tr h2,.ef-tr h3{margin:.2rem 0}.ef-tr-panes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
 .ef-tr-pane{display:grid;align-content:start;gap:.65rem;min-width:0}.ef-tr textarea,.ef-tr-output{width:100%;min-width:0;box-sizing:border-box;min-height:160px;font:inherit;line-height:1.6;color:inherit;background:transparent;border:1px solid currentColor;padding:12px;white-space:pre-wrap;overflow-wrap:anywhere}
 .ef-tr textarea{resize:vertical}.ef-tr-actions,.ef-tr-fields,.ef-tr-term,.ef-tr-checks{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem}.ef-tr-checks{margin-block:.5rem}
 .ef-tr-fields label,.ef-tr-checks label{display:inline-flex;gap:.45rem;align-items:center}.ef-tr button,.ef-tr select,.ef-tr-settings button,.ef-tr-settings select{font:inherit}
 .ef-tr .ef-tr-primary{background:#fffa00;color:#101010;border:1px solid #101010;padding:.45rem 1rem}
 .ef-tr button:disabled{opacity:.55;cursor:not-allowed}.ef-tr .ef-tr-msg{border-inline-start:4px solid #fffa00;margin:0;padding:.55rem .8rem}
 .ef-tr-term{border-block-end:1px solid currentColor;padding:.65rem 0}.ef-tr-term img,.ef-tr-term .ef-tr-thumb{width:44px;height:44px;object-fit:contain}
 .ef-tr-term .ef-tr-thumb{display:grid;place-items:center;overflow:hidden}.ef-tr-term .ef-tr-thumb>*{max-width:100%;max-height:100%}
 .ef-tr-output mark{background:#fffa00;color:#101010}.ef-tr-history{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.5rem;margin:.5rem 0}.ef-tr-history button:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:start}
 .ef-tr-lookup{font-size:.9em}.ef-tr-settings ul{padding-inline-start:1.3rem}.ef-tr-pairlist{columns:2}.ef-tr-settings label input[type=number]{width:5em}
 @media(max-width:680px){.ef-tr-panes{grid-template-columns:minmax(0,1fr)}.ef-tr-pairlist{columns:1}.ef-tr textarea,.ef-tr-output{min-height:125px}}
 `;document.head.append(style);
}
export function initTranslator({root,rows,ui,storage,onPin,onLookup,thumb,copy,categoryName}) {
 scopedStyles();
 const tr=k=>(labels[k]||[k,k,k,k])[Math.max(0,languages.indexOf(ui()))];
 const index=makeIndex(rows),byId=new Map(rows.map(r=>[r.id,r]));
 let prefs=readPrefs(storage),sourceText='',output='',resultIds=[],detectedLang='',notice='',detail='';
 let hits=[],choices=new Map(),active=null,revision=0,probeGeneration=0,state='checking',settingsHost=null;
 let timer,renderedTerms,renderedHistory,outputEl,run,stop,detectBtn,status,sourceArea,srcSel,tgtSel;
 const api=()=>globalThis.Translator;
 const effective=()=>prefs.source==='auto'?detectedLang:prefs.source;
 const getHistory=()=>{const h=storage.get('translations',[]);return Array.isArray(h)?h.filter(x=>x&&typeof x.input==='string'&&typeof x.output==='string'&&languages.includes(x.source)&&languages.includes(x.target)):[];};
 function save(){storage.set('translatePrefs',{...prefs});}
 function translateRow(hit) {
   const ids=choices.get(hit.key);
   if(ids===false)return null;
   if(ids)return hit.options.find(x=>x.row.id===ids)?.row;
   return hit.ambiguous?null:hit.options[0].row;
 }
 function cancel(){
   revision++;
   if(active){active.abort();active=null;notice='cancelled';detail='';}
 }
 function invalidate(){
   cancel();notice='';detail='';output='';resultIds=[];renderOutput();updateStatus();
 }
 function updateStatus(){
   if(!status)return;
   const secure=globalThis.isSecureContext,source=effective();
   let reason=!secure?'secure':!api()?.availability||!api()?.create?'unsupported':!source?'manual':source===prefs.target?'same':
     state==='unavailable'?'noPair':state==='error'?'statusError':state==='checking'?'checking':
     (state==='downloadable'||state==='downloading')?'pack':'ready';
   if(navigator.onLine===false&&reason==='pack')reason='offline';
   status.textContent=(notice?tr(notice)+(detail?' '+detail:''):tr(reason));
   if((reason==='unsupported'||reason==='secure')&&notice)status.textContent=tr(reason)+' '+status.textContent;
   run.disabled=!!active||!sourceText.trim()||!['ready','pack'].includes(reason);
   stop.disabled=!active;detectBtn.hidden=prefs.source!=='auto';
   detectBtn.disabled=!!active||!sourceText.trim()||!globalThis.LanguageDetector?.create;
 }
 async function probe(){
   const version=++probeGeneration;
   const s=effective(),t=prefs.target;
   state='checking';updateStatus();
   if(!api()?.availability||!globalThis.isSecureContext||!s||s===t)return;
   try{
     const a=await api().availability({sourceLanguage:tags[s],targetLanguage:tags[t]});
     if(version===probeGeneration)state=['available','downloadable','downloading','unavailable'].includes(a)?a:'error';
   }catch{if(version===probeGeneration)state='error';}
   updateStatus();
 }
 function selectLang(value,auto,change,label){
   const select=element('select');select.setAttribute('aria-label',tr(label));
   if(auto&&globalThis.LanguageDetector?.create&&globalThis.isSecureContext)select.add(new Option(tr('auto'),'auto'));
   for(const l of languages)select.add(new Option(names[l],l));
   select.value=value;select.onchange=()=>change(select.value);return select;
 }
 function changePair(k,v){
   prefs[k]=v;save();detectedLang='';choices.clear();invalidate();refresh();
 }
 function renderOutput(){
   if(!outputEl)return;
   outputEl.replaceChildren();outputEl.lang=tags[prefs.target];if(!output)return;
   const terms=[...new Set(resultIds.map(id=>byId.get(id)?.names[prefs.target]).filter(Boolean))].sort((a,b)=>b.length-a.length);
   if(!prefs.highlight||!terms.length){outputEl.textContent=output;return;}
   let cursor=0;
   while(cursor<output.length){
     let pos=Infinity,term='';
     for(const t of terms){const i=output.indexOf(t,cursor);if(i>=0&&i<pos){pos=i;term=t;}}
     if(!term){outputEl.append(document.createTextNode(output.slice(cursor)));break;}
     outputEl.append(document.createTextNode(output.slice(cursor,pos)),element('mark',term));cursor=pos+term.length;
   }
 }
 function analyze(){
   hits=detectTerms(index,sourceText,effective(),prefs.aliases);renderMatches();
 }
 function renderMatches(){
   if(!renderedTerms)return;
   renderedTerms.replaceChildren();
   const unique=new Map(hits.map(h=>[h.key,h]));
   if(!unique.size){renderedTerms.append(element('p',tr('nomatch')));return;}
   renderedTerms.append(element('p',tr('hint')));
   for(const h of unique.values()){
     const row=translateRow(h)||h.options[0].row;
     const line=element('div',undefined,'ef-tr-term');
     if(thumb){const image=element('span',undefined,'ef-tr-thumb'),t=thumb(row);if(t)image.append(t);line.append(image);}
     line.append(element('strong',h.surface));
     if(h.options.length>1){
       const selection=element('select');selection.setAttribute('aria-label',tr('choose')+' '+h.surface);
       selection.add(new Option(tr('choose'),''));
       for(const {row:o} of h.options)selection.add(new Option((o.names[prefs.target]||'—')+' · '+(categoryName?.(o.category) || o.category),o.id));
       selection.value=translateRow(h)?.id||'';
       selection.onchange=()=>{choices.set(h.key,selection.value||false);invalidate();renderMatches();};line.append(selection);
     }else line.append(element('span',row.names[prefs.target]||'—'));
     const verified=protectable(row,prefs.target);
     line.append(element('small',(categoryName?.(row.category)||row.category)+' · '+tr(verified?'checked':'unchecked')));
     const toggle=element('input');toggle.type='checkbox';toggle.checked=!!translateRow(h)&&verified&&prefs.official;
     toggle.disabled=!prefs.official||!verified||(h.options.length>1&&!translateRow(h));
     toggle.onchange=()=>{choices.set(h.key,toggle.checked?row.id:false);invalidate();renderMatches();};
     const lab=element('label');lab.append(toggle,document.createTextNode(tr('apply')));line.append(lab);
     if(row.names[prefs.target])line.append(button(tr('copy'),()=>copy(row.names[prefs.target])));
     line.append(button(tr('favorite'),()=>onPin(row)),button(tr('lookup'),()=>onLookup(row)));
     renderedTerms.append(line);
   }
 }
 function showHistory(){
   if(!renderedHistory)return;renderedHistory.replaceChildren();
   const h=getHistory();
   if(!h.length){renderedHistory.append(element('p',tr('emptyHistory')));return;}
   renderedHistory.append(button(tr('clearAll'),()=>{if(confirm(tr('confirm'))){storage.set('translations',[]);showHistory();}}));
   for(const [idx,item] of h.entries()){
     const group=element('div',undefined,'ef-tr-history');
     const label=names[item.source]+' → '+names[item.target]+' · '+new Date(item.date).toLocaleDateString(tags[ui()])+' · '+item.input;
     group.append(button(label,()=>{
       cancel();choices.clear();prefs.source=item.source;prefs.target=item.target;prefs.official=!!item.official;save();
       sourceText=item.input;output=item.output;resultIds=Array.isArray(item.termIds)?item.termIds:[];notice='';refresh();
     }),button(tr('remove'),()=>{const fresh=getHistory();storage.set('translations',fresh.filter(v=>!(v.date===item.date&&v.input===item.input&&v.target===item.target)));showHistory();}));
     renderedHistory.append(group);
   }
 }
 async function detectSource(){
   if(active||!sourceText.trim()||!globalThis.LanguageDetector?.create)return;
   const job=new AbortController(),v=++revision;active=job;let detector;
   notice='processing';updateStatus();
   try{
     detector=await LanguageDetector.create({signal:job.signal,monitor:m=>m.addEventListener('downloadprogress',e=>progress(e,v))});
     const [first]=await detector.detect(sourceText,{signal:job.signal});
     if(v!==revision)return;
     const lang=first?.detectedLanguage?.split('-')[0];
     if(!languages.includes(lang)||first.confidence<0.45)throw new Error('unknown language');
     detectedLang=lang;notice='';detail='';analyze();
   }catch{if(v===revision){detectedLang='';notice='detectorError';detail='';}}
   finally{detector?.destroy();if(v===revision){active=null;await probe();}}
 }
 function progress(e,v){
   if(v!==revision)return;
   notice='downloading';detail=Number.isFinite(e.loaded)&&e.loaded>=0&&e.loaded<=1?Math.round(e.loaded*100)+'%':'';
   updateStatus();
 }
 async function execute(){
   if(active||run.disabled)return;
   const v=++revision,j=new AbortController(),input=sourceText,s=effective(),t=prefs.target;
   active=j;notice='processing';detail='';updateStatus();
   let engine;
   try{
     // Called directly by the click handler while transient user activation is present.
     engine=await api().create({sourceLanguage:tags[s],targetLanguage:tags[t],signal:j.signal,monitor:m=>m.addEventListener('downloadprogress',e=>progress(e,v))});
     if(v!==revision)return;
     notice='processing';detail='';updateStatus();analyze();
     const spans=prefs.official?hits.flatMap(h=>{const r=translateRow(h);return r&&protectable(r,t)?[{id:r.id,start:h.start,end:h.end,target:r.names[t]}]:[];}):[];
     const res=await translateProtected({engine,text:input,spans,signal:j.signal,protectNumbers:prefs.official});
     if(v!==revision)return;
     output=res.output;resultIds=[...new Set(spans.map(x=>x.id))];notice=res.review?'review':'done';detail='';
     if(prefs.saveHistory){
       const item={input,output,source:s,target:t,date:new Date().toISOString(),official:prefs.official,termIds:resultIds.slice()};
       storage.set('translations',[item,...getHistory().filter(h=>!(h.input===input&&h.source===s&&h.target===t&&h.output===output))].slice(0,prefs.historyLimit));
     }
     renderOutput();showHistory();
   }catch(e){if(v===revision){notice=e.name==='AbortError'?'cancelled':'retry';detail='';}}
   finally{engine?.destroy();if(v===revision){active=null;await probe();}}
 }
 function updatePref(k,value){
   prefs[k]=value;save();
   if(k==='saveHistory'&&!value)storage.set('translations',[]);
   if(k==='historyLimit')storage.set('translations',getHistory().slice(0,value));
   if(k==='official'||k==='aliases'){choices.clear();invalidate();}
   refresh();
 }
 function preferences(host,extra){
   const group=element('div',undefined,'ef-tr-checks');
   for(const key of ['official','aliases','highlight','saveHistory']){
     const lab=element('label'),ck=element('input');ck.type='checkbox';ck.checked=prefs[key];ck.onchange=()=>updatePref(key,ck.checked);
     lab.append(ck,document.createTextNode(tr(key)));group.append(lab);
   }
   const lab=element('label',tr('historyLimit')),num=element('input');num.type='number';num.min=1;num.max=100;num.value=prefs.historyLimit;
   num.onchange=()=>updatePref('historyLimit',Math.max(1,Math.min(100,Number(num.value)||20)));lab.append(num);group.append(lab);host.append(group);
   if(!extra)return;
   const pair=element('div',undefined,'ef-tr-fields');
   for(const key of ['source','target']){const lab=element('label',tr(key));lab.append(selectLang(prefs[key],key==='source',v=>changePair(key,v),key));pair.append(lab);}
   const report=element('ul',undefined,'ef-tr-pairlist');report.setAttribute('aria-live','polite');
   const check=button(tr('probe'),async()=>{
     check.disabled=true;
     const pairs=languages.flatMap(s=>languages.filter(t=>s!==t).map(t=>[s,t]));
     const statuses=await Promise.all(pairs.map(async([s,t])=>{
       let x='unsupported';if(!globalThis.isSecureContext)x='secure';
       else if(api()?.availability)try{x=await api().availability({sourceLanguage:tags[s],targetLanguage:tags[t]});}catch{x='statusError';}
       return element('li',names[s]+' → '+names[t]+' · '+tr(x==='available'?'ready':x));
     }));report.replaceChildren(...statuses);check.disabled=false;
   });
   const doc=element('a',tr('help'));doc.href='https://developer.chrome.com/docs/ai/translator-api';doc.target='_blank';doc.rel='noopener noreferrer';
   host.append(pair,element('h3',tr('compatibility')),element('p',!api()?.create?tr('unsupported'):tr('pack')),check,report,doc,element('p',tr('privacy')));
 }
 function settings(host){settingsHost=host;host.classList.add('ef-tr-settings');host.replaceChildren();preferences(host,true);}
 function refresh(){
   prefs=readPrefs(storage);
   if(prefs.source==='auto'&&!globalThis.LanguageDetector?.create){prefs.source='ko';save();}
   root.classList.add('ef-tr');root.replaceChildren();
   const heading=element('h2',tr('title'));status=element('p',undefined,'ef-tr-msg');status.setAttribute('role','status');
   const fields=element('div',undefined,'ef-tr-fields');
   srcSel=selectLang(prefs.source,true,v=>changePair('source',v),'source');tgtSel=selectLang(prefs.target,false,v=>changePair('target',v),'target');
   const sl=element('label',tr('source')),tl=element('label',tr('target'));sl.append(srcSel);tl.append(tgtSel);
   const swap=button('⇄',()=>{const from=effective();if(!from)return;const oldOutput=output;invalidate();prefs.source=prefs.target;prefs.target=from;save();choices.clear();if(oldOutput)sourceText=oldOutput;refresh();});swap.title=tr('swap');swap.setAttribute('aria-label',tr('swap'));
   fields.append(sl,swap,tl);detectBtn=button(tr('detect'),detectSource);fields.append(detectBtn);
   if(prefs.source==='auto'&&effective())fields.append(element('small',names[effective()]));
   const panes=element('div',undefined,'ef-tr-panes'),left=element('div',undefined,'ef-tr-pane'),right=element('div',undefined,'ef-tr-pane');
   const inpLabel=element('label',tr('input'));inpLabel.htmlFor='ef-tr-input';
   sourceArea=element('textarea');sourceArea.id='ef-tr-input';sourceArea.value=sourceText;sourceArea.placeholder=tr('prompt');sourceArea.lang=tags[effective()]||'';
   sourceArea.oninput=()=>{sourceText=sourceArea.value;choices.clear();if(prefs.source==='auto'){detectedLang='';probe();}invalidate();clearTimeout(timer);timer=setTimeout(analyze,140);};
   const la=element('div',undefined,'ef-tr-actions');
   la.append(button(tr('copy'),()=>copy(sourceText)),button(tr('clear'),()=>{choices.clear();sourceText='';detectedLang='';invalidate();refresh();sourceArea.focus();}));
   left.append(inpLabel,sourceArea,la);
   const outLabel=element('strong',tr('result'));outLabel.id='ef-tr-result-label';
   outputEl=element('div',undefined,'ef-tr-output');outputEl.setAttribute('aria-labelledby',outLabel.id);outputEl.setAttribute('role','region');outputEl.tabIndex=0;
   const ra=element('div',undefined,'ef-tr-actions');ra.append(button(tr('copy'),()=>copy(output)));right.append(outLabel,outputEl,ra);panes.append(left,right);
   const actions=element('div',undefined,'ef-tr-actions');run=button(tr('run'),execute);run.className='ef-tr-primary';stop=button(tr('stop'),()=>{cancel();updateStatus();});actions.append(run,stop);
   const opts=element('details');opts.open=!!storage.get('translateOptionsOpen',false);opts.append(element('summary',tr('prefs')));opts.ontoggle=()=>storage.set('translateOptionsOpen',opts.open);preferences(opts,false);
   renderedTerms=element('div');const history=element('details');history.open=!!storage.get('translateHistoryOpen',false);history.ontoggle=()=>storage.set('translateHistoryOpen',history.open);history.append(element('summary',tr('history')));renderedHistory=element('div');history.append(renderedHistory);
   root.append(heading,status,fields,panes,actions,opts,element('h3',tr('matches')),renderedTerms,history);
   analyze();renderOutput();showHistory();probe();
   if(settingsHost?.isConnected)settings(settingsHost);
 }
 document.addEventListener('endfield:translator-settings',e=>{if(e.detail instanceof Element)settings(e.detail);});
 window.addEventListener('online',probe);window.addEventListener('offline',probe);
 refresh();return {refresh,settings,cancel};
}

