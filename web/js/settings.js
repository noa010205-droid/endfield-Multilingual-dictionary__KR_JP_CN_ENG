const langs = ['ko','ja','zh','en'];
const languageNames = ['한국어','日本語','简体中文','English'];
const siteRoot = new URL('../',import.meta.url);
const prefix = 'endfield:' + siteRoot.pathname + ':';
const cachePrefix = 'endfield:' + siteRoot.pathname + ':';
const memory = new Map();
const defaults = {
  lang:'ko', theme:'light', saveHistory:true, historyLimit:30, history:[], pins:[],
  query:'', category:'', panels:{}, filters:{}, showPronunciation:true
};
const copyValue = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
export const storage = {
  get(key, fallback = defaults[key]) {
    if (memory.has(key)) return copyValue(memory.get(key));
    try {
      const raw = localStorage.getItem(prefix+key);
      if (raw !== null) return JSON.parse(raw);
    } catch {}
    return copyValue(fallback);
  },
  set(key, value) {
    // A disabled history must never save a search or sentence by another code path.
    if ((key === 'history' || key === 'query') && !this.get('saveHistory',true)) value = key === 'history' ? [] : '';
    memory.set(key,copyValue(value));
    try { localStorage.setItem(prefix+key,JSON.stringify(value)); } catch {}
  }
};
function wipeAll() {
  memory.clear();
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(prefix)) localStorage.removeItem(k);
  } catch {}
}
const texts = {
  display:['화면 및 검색','表示・検索','显示与搜索','Display and search'],
  lang:['인터페이스 언어','表示言語','界面语言','Interface language'],
  theme:['테마','テーマ','主题','Theme'],
  light:['라이트','ライト','浅色','Light'], dark:['다크','ダーク','深色','Dark'],
  pronunciation:['로마자 발음 표기 표시 (자동 생성 · 참고용)','ローマ字の読みを表示（自動生成・参考）','显示罗马字读音（自动生成，仅供参考）','Show romanized readings (automatic, reference only)'],
  searches:['검색 기록','検索履歴','搜索历史','Search history'],
  saveSearch:['이 브라우저에 검색 기록 저장','このブラウザーに検索履歴を保存','在此浏览器中保存搜索记录','Save searches on this browser'],
  limit:['최근 검색어 최대 개수','検索履歴の上限','最近搜索数量上限','Recent search limit'],
  data:['로컬 데이터','ローカルデータ','本地数据','Local data'],
  pins:['즐겨찾기 · 상단 고정','お気に入り・ピン留め','收藏与置顶','Favorites and pins'],
  clear:['삭제','消去','清除','Clear'], reset:['설정 초기화','設定をリセット','重置设置','Reset preferences'],
  clearCache:['사이트 캐시 지우기','サイトのキャッシュを消去','清除此站点的缓存','Clear site cache'],
  cacheNote:['오프라인 파일과 이미지 캐시만 삭제해.','オフライン用ファイルと画像キャッシュを消去します。','仅清除离线文件和图片缓存。','Removes cached offline files.'],
  refresh:['최신 파일로 새로고침','最新版に更新','刷新至最新版本','Refresh site files'],
  all:['이 사전의 로컬 데이터 전체 삭제','この辞典のローカルデータをすべて削除','清除此词典的所有本地数据','Delete all local dictionary data'],
  confirm:['이 작업을 진행할까?','実行しますか？','确定继续吗？','Continue?'],
  cache:['캐시 사용량','キャッシュ使用量','缓存用量','Cached data'],
  usage:['이 브라우저가 보고한 출처 전체 사용량','このオリジン全体の推定使用量','浏览器报告的整个来源估计用量','Estimated usage for this origin'],
  backup:['백업 및 복원','バックアップ・復元','备份与恢复','Backup and restore'],
  includeSearch:['검색 기록 포함','検索履歴を含める','包含搜索历史','Include search history'],
  export:['JSON 내보내기','JSONを書き出す','导出 JSON','Export JSON'],
  merge:['기존 데이터와 병합','既存データと統合','合并现有数据','Merge with current data'],
  replace:['백업 데이터로 교체','バックアップで置き換える','用备份替换','Replace with backup'],
  import:['백업 불러오기','バックアップを読み込む','导入备份','Import backup'],
  imported:['백업을 복원했어.','バックアップを復元しました。','备份已恢复。','Backup restored.'],
  invalid:['백업 형식, 버전 또는 크기를 확인해 줘.','形式、バージョン、サイズを確認してください。','请检查备份格式、版本或大小。','Check the backup format, version and size.'],
  done:['완료','完了','完成','Done'],
  error:['작업을 완료하지 못했어.','操作を完了できませんでした。','操作未能完成。','Could not complete the operation.'],
  offline:['오프라인','オフライン','离线','Offline'],
  update:['새 버전이 준비됐어. 다시 열면 적용돼.','新しいバージョンは次回の起動時に適用されます。','新版本将在下次打开时生效。','An update is ready for the next visit.'],
  backupHint:['백업은 이 기기에 저장돼. 개인 문장이 포함된 파일은 직접 관리해 줘.','バックアップは端末に保存されます。個人の文章を含むファイルはご自身で管理してください。','备份保存在本机，请妥善保管含私人文本的文件。','Backups stay on your device. Keep files containing private text secure.'],
  sources:['자료 출처 및 이용 안내','出典と利用案内','资料来源与使用说明','Sources and notices'],
  version:['자료 확인일','資料確認日','资料核对日期','Data checked'],
  srcOfficial:['공식 사이트 · 패치 노트','公式サイト・アップデート情報','官方网站与更新公告','Official site and patch notes'],
  srcWiki:['도감 데이터 · 게임 이미지','図鑑データ・ゲーム画像','图鉴数据','Catalog data'],
};
const notices = [
  ['본 용어사전은 AI를 활용하여 제작되었으며, 일부 번역이나 데이터가 부정확하거나 누락되어 있을 수 있습니다. 정확한 정보는 공식 게임 내 표기를 참고해 주세요.','本辞典はAIを利用して制作しています。表記の誤りや不足があるため、正確な情報はゲーム内の公式表記をご確認ください。','本词典借助 AI 制作，可能存在错译或数据缺漏；请以游戏内官方用语为准。','This dictionary was created with AI assistance. Translations and data may contain errors or omissions. Consult official in-game wording for accuracy.'],
  ['본 웹사이트는 명일방주: 엔드필드의 공식 웹사이트가 아닌 비공식 팬메이드 용어사전입니다. 게임 및 관련 이미지에 대한 권리는 각 권리자에게 있습니다.','本サイトはアークナイツ：エンドフィールドの非公式ファン辞典です。ゲームと画像の権利は各権利者に帰属します。','本网站是《明日方舟：终末地》非官方玩家词典。游戏及相关图片的权利归各权利人所有。','This is an unofficial fan-made Arknights: Endfield dictionary. The game and its artwork belong to their respective rights holders.']
];
const indexOfLang = lang => Math.max(0,langs.indexOf(lang));
const t = (key,lang) => texts[key][indexOfLang(lang)];
function tag(tagName, value, parent, cls='') {
  const node = document.createElement(tagName);
  if (value !== undefined) node.textContent=value;
  if (cls) node.className=cls;
  if (parent) parent.append(node);
  return node;
}
function button(parent,label,click) {
  const node=tag('button',label,parent); node.type='button'; node.addEventListener('click',click); return node;
}
function select(parent,label,options,current,onChange) {
  const wrap=tag('label',label+' ',parent,'setting-control');
  const node=tag('select',undefined,wrap);
  for(const [value,name] of options) node.add(new Option(name,value));
  node.value=current; node.onchange=()=>onChange(node.value);
  return node;
}
function check(parent,label,value,change) {
  const wrap=tag('label',undefined,parent,'setting-control');
  const node=tag('input',undefined,wrap); node.type='checkbox'; node.checked=value;
  wrap.append(document.createTextNode(' '+label)); node.onchange=()=>change(node.checked); return node;
}
export function renderFooter(root,lang) {
  const open=root.querySelector('details')?.open ?? storage.get('panels',{}).notices ?? false;
  root.replaceChildren();
  const section=tag('details',undefined,root); section.open=open;
  const summary=tag('summary',t('sources',lang),section);
  section.ontoggle=()=>{if(section.isConnected)storage.set('panels',{...storage.get('panels',{}),notices:section.open});};
  notices.forEach(row=>tag('p',row[indexOfLang(lang)],section));
  const region={ko:'ko-kr',ja:'ja-jp',en:'en-us'}[lang];
  const wiki={ko:'kr',ja:'jp',zh:'cn',en:'en'}[lang];
  const sources=tag('p',undefined,section);
  for(const [key,url] of [['srcOfficial',lang==='zh'?'https://endfield.hypergryph.com/':'https://endfield.gryphline.com/'+region+'/news'],['srcWiki','https://warfarin.wiki/'+wiki]]) {
    const link=tag('a',t(key,lang),sources);link.href=url;link.target='_blank';link.rel='noopener noreferrer';sources.append(' · ');
  }
  sources.lastChild.remove(); summary.title=t('sources',lang);
}
const scalarString=(v,n)=>typeof v==='string' && v.length<=n;
const plain=v=>v!==null && typeof v==='object' && !Array.isArray(v);
const bounded=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const keys=Object.keys(defaults);
function validated(data) {
  if(!plain(data))throw new Error('data');
  const out={};
  for(const k of keys) {
    if(!Object.hasOwn(data,k))continue;
    const v=data[k]; let valid=false;
    if(k==='lang') valid=langs.includes(v);
    if(k==='theme') valid=['light','dark'].includes(v);
    if(k==='saveHistory'||k==='showPronunciation') valid=typeof v==='boolean';
    if(k==='historyLimit') valid=bounded(v,1,200);
    if(k==='category'||k==='query')valid=scalarString(v,1000);
    if(k==='pins'||k==='history') valid=Array.isArray(v)&&v.length<=(k==='pins'?10000:200)&&v.every(x=>scalarString(x,1000));
    if(k==='filters'||k==='panels')valid=plain(v)&&Object.keys(v).length<=100&&Object.entries(v).every(([key,val])=>/^[\w.-]{1,64}$/.test(key)&&!['__proto__','prototype','constructor'].includes(key)&&(typeof val==='boolean'||scalarString(val,120)));
    if(!valid)throw new Error(k);
    out[k]=v;
  }
  return out;
}
function unique(items,signature=x=>x) {
  const seen=new Set();return items.filter(x=>{const key=signature(x);if(seen.has(key))return false;seen.add(key);return true;});
}
export function exportSettings(search=true) {
  const data={};for(const k of keys)data[k]=storage.get(k);
  if(!search||!data.saveHistory){delete data.history;delete data.query;}
  return {format:'endfield-lexicon',version:1,created:new Date().toISOString(),data};
}
export function importSettings(raw,merge,ids) {
  if(!plain(raw)||raw.format!=='endfield-lexicon'||raw.version!==1||!plain(raw.data))throw new Error('format');
  const d=validated(raw.data);
  const final=merge?Object.fromEntries(keys.map(k=>[k,storage.get(k)])):copyValue(defaults);
  for(const [k,v] of Object.entries(d)) {
    if(k==='pins'||k==='history') final[k]=unique(merge?[...v,...final[k]]:v);
    else if(k==='filters'||k==='panels')final[k]={...final[k],...v};
    else final[k]=v;
  }
  final.pins=final.pins.filter(id=>ids.has(id)); final.history=final.history.slice(0,final.historyLimit);
  storage.set('saveHistory',final.saveHistory);
  for(const k of keys)storage.set(k,final[k]);
}
export async function clearProjectCache() {
  if(!('caches' in globalThis))return;
  const names=await caches.keys();
  await Promise.all(names.filter(s=>s.startsWith(cachePrefix)).map(s=>caches.delete(s)));
}
export function initSettings({root,ui,apply,rows}) {
  let info='', includeSearch=true,mode='merge';
  const refresh=()=>{
    const lang=ui(), label=k=>t(k,lang);
    root.replaceChildren();
    function section(key){const s=tag('section',undefined,root,'settings-group');tag('h2',label(key),s);return s;}
    const display=section('display');
    select(display,label('lang'),langs.map((x,i)=>[x,languageNames[i]]),lang,x=>{storage.set('lang',x);apply();});
    select(display,label('theme'),['light','dark'].map(x=>[x,label(x)]),storage.get('theme'),x=>{storage.set('theme',x);apply();});
    check(display,label('pronunciation'),storage.get('showPronunciation',true),v=>{storage.set('showPronunciation',v);apply();});
    check(display,label('saveSearch'),storage.get('saveHistory'),v=>{storage.set('saveHistory',v);if(!v)storage.set('query','');apply();});
    const lim=tag('label',label('limit')+' ',display,'setting-control'),number=tag('input',undefined,lim);
    number.type='number';number.min='1';number.max='200';number.value=storage.get('historyLimit');
    number.onchange=()=>{const v=Number(number.value);if(!bounded(v,1,200)){number.value=storage.get('historyLimit');return;}storage.set('historyLimit',v);storage.set('history',storage.get('history').slice(0,v));apply();};
    const d=section('data'),status=tag('p',info,d);status.setAttribute('role','status');
    const counts=[['history','searches'],['pins','pins']];
    for(const [key,name] of counts){
      const line=tag('div',label(name)+' · '+storage.get(key,[]).length+' ',d,'setting-control');
      const b=button(line,label('clear'),()=>{if(confirm(label(name)+' — '+label('confirm'))){storage.set(key,[]);apply();}});b.disabled=!storage.get(key,[]).length;
    }
    if(navigator.storage?.estimate){
      const usage=tag('p','',d);
      navigator.storage.estimate().then(x=>{if(usage.isConnected && typeof x.usage==='number') usage.textContent=label('usage')+' · '+(x.usage/1048576).toFixed(1)+' MiB';}).catch(()=>{});
    }
    const controls=tag('div',undefined,d,'settings-actions');
    button(controls,label('clearCache'),async()=>{if(!confirm(label('cacheNote')+' '+label('confirm')))return;try{await clearProjectCache();status.textContent=label('done');}catch{status.textContent=label('error');}});
    button(controls,label('refresh'),async()=>{
      try {
        const reg=await navigator.serviceWorker?.getRegistration(siteRoot.href);await reg?.update();
        const worker=reg?.waiting??reg?.active;
        if(worker){
          const channel=new MessageChannel();
          await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('timeout')),60000);channel.port1.onmessage=e=>{clearTimeout(timeout);channel.port1.close();e.data?.ok?resolve():reject(new Error('refresh'));};worker.postMessage({type:'refresh-shell'},[channel.port2]);});
          if(reg.waiting){
            navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
            reg.waiting.postMessage({type:'activate-update'});return;
          }
        }
        location.reload();
      }catch{status.textContent=label('error');}
    });
    button(controls,label('reset'),()=>{if(!confirm(label('reset')+' — '+label('confirm')))return;const preserved=['history','pins','saveHistory'];for(const k of keys.filter(x=>!preserved.includes(x)))storage.set(k,defaults[k]);apply();});
    button(controls,label('all'),async()=>{if(!confirm(label('all')+' — '+label('confirm')))return;try{await clearProjectCache();wipeAll();location.reload();}catch{status.textContent=label('error');}});
    const b=section('backup');tag('p',label('backupHint'),b);
    check(b,label('includeSearch'),includeSearch,v=>{includeSearch=v;});
    button(b,label('export'),()=>{const json=JSON.stringify(exportSettings(includeSearch),null,2);
      const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='endfield-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);});
    select(b,label('import'),[['merge',label('merge')],['replace',label('replace')]],mode,v=>{mode=v;});
    const file=tag('input',undefined,b);file.type='file';file.accept='application/json,.json';file.hidden=true;
    button(b,label('import'),()=>file.click());
    file.onchange=async()=>{try{const selected=file.files[0];if(!selected)return;if(selected.size>12*1024*1024)throw new Error('size');const data=JSON.parse(await selected.text());if(mode==='replace'&&!confirm(label('replace')+' — '+label('confirm')))return;importSettings(data,mode==='merge',new Set(rows.map(r=>r.id)));info=label('imported');apply();}catch{status.textContent=label('invalid');}finally{file.value='';}};
  };
  refresh();return refresh;
}
