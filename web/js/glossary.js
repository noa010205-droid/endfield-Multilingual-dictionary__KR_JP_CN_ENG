// The native Translator API has no glossary parameter. Match terms here and
// keep an exact record of every replacement, including repeated occurrences.
const languages = ['ko', 'ja', 'zh', 'en'];
const common = new Set('사 결 시 원 나 열기 냉기 자연 물리 전기 이성 모집 청사진 장갑 재료 부품 si arcane nature heat electric physical guard striker supporter caster defender kit essence blueprint material san​ity'.replace('\u200b', '').split(' '));
const word = /[\p{L}\p{M}\p{N}_]/u;
const latin = /[\p{Script=Latin}\p{N}_]/u;
const hangul = /\p{Script=Hangul}/u;
const particles = /^(?:에게서|에게|한테|에서|으로|까지|부터|처럼|보다|이다|입니다|이랑|하고|께서|은|는|이|가|을|를|와|과|의|로|에|도|만|랑|야|임|님)(?:$|[^\p{Script=Hangul}])/u;

function flatten(input) {
  const chars = [], starts = [], ends = [];
  let offset = 0;
  for (const point of input) {
    const end = offset + point.length;
    for (let c of point.normalize('NFKC').toLowerCase()) {
      if (/\s/u.test(c)) c = ' ';
      if (c === ' ' && chars.at(-1) === ' ') ends[ends.length-1] = end;
      else { chars.push(c); starts.push(offset); ends.push(end); }
    }
    offset = end;
  }
  return {chars,starts,ends};
}

export function makeIndex(rows) {
  const roots = Object.fromEntries(languages.map(l => [l, new Map()]));
  for (const row of rows) {
    for (const lang of languages) {
      const aliases = Array.isArray(row.aliases?.[lang]) ? row.aliases[lang] : [];
      const entries = [[row.names[lang], false], ...aliases.map(s => [s, true])];
      for (const [value,alias] of entries) {
        if (typeof value !== 'string' || !value.trim()) continue;
        let node = roots[lang];
        for (const c of flatten(value.trim()).chars) {
          if (!node.has(c)) node.set(c,new Map());
          node = node.get(c);
        }
        if (!node.matches) node.matches = [];
        if (!node.matches.some(x=>x.row.id===row.id)) node.matches.push({row,alias});
      }
    }
  }
  return roots;
}

function boundaries(chars,start,end,lang) {
  const left = chars[start-1] || '', right = chars[end] || '';
  if (latin.test(chars[start]) && latin.test(left)) return false;
  if (latin.test(chars[end-1]) && latin.test(right)) return false;
  if (lang==='en') return !(word.test(left)&&latin.test(left)) && !(word.test(right)&&latin.test(right));
  if (lang==='ko' && hangul.test(chars[start]) && hangul.test(left)) return false;
  if (lang==='ko' && hangul.test(chars[end-1]) && hangul.test(right)) return particles.test(chars.slice(end,end+7).join(''));
  return true;
}

export function detectTerms(index,text,lang,allowAliases=true) {
  if (!index[lang] || !text) return [];
  const {chars,starts,ends} = flatten(text);
  const hits = [];
  for (let i=0; i<chars.length;) {
    let node=index[lang], best=null;
    for (let j=i;j<chars.length;j++) {
      node=node.get(chars[j]);
      if (!node) break;
      if (!node.matches || !boundaries(chars,i,j+1,lang)) continue;
      const options=node.matches.filter(o=>allowAliases||!o.alias);
      if (!options.length) continue;
      const surface=text.slice(starts[i],ends[j]),key=chars.slice(i,j+1).join('');
      const ambiguous=options.length>1 || common.has(key) || [...key].length<2;
      best={start:starts[i],end:ends[j],surface,key,options,ambiguous,next:j+1};
    }
    if (!best) { i++; continue; }
    hits.push(best); i=best.next;
  }
  return hits;
}

export function protectable(row,lang) {
  if (!row || !row.names?.[lang] || row.glossary===false) return false;
  const v = typeof row.verified==='object' && row.verified ? row.verified[lang] : row.verified;
  return v===true || ['official','verified','cross-checked','database','crosschecked'].includes(v);
}

function checkAbort(signal) {
  if (signal?.aborted) throw new DOMException('Cancelled','AbortError');
}

async function translateWithinQuota(engine,text,signal) {
  checkAbort(signal);
  if (!text.trim()) return text;
  // Keep paragraphs together unless the native engine reports a real quota.
  if (Number.isFinite(engine.inputQuota) && engine.measureInputUsage &&
      await engine.measureInputUsage(text,{signal}) > engine.inputQuota) {
    if ([...text].length<2) throw new RangeError('Input quota exceeded');
    const atoms=text.match(/ZXQ[A-Z0-9]+QXZ|[^]/gu);
    if (atoms.length<2) throw new RangeError('Input quota exceeded');
    const mid=Math.floor(atoms.length/2);
    let split=mid;
    for(let d=0;d<Math.ceil(mid/2);d++) {
      const pos=[mid-d,mid+d].find(n=>n>0 && n<atoms.length && /[.!?。！？\s]/u.test(atoms[n-1]));
      if(pos!==undefined){split=pos;break;}
    }
    const left=await translateWithinQuota(engine,atoms.slice(0,split).join(''),signal);
    const right=await translateWithinQuota(engine,atoms.slice(split).join(''),signal);
    return left+right;
  }
  const [,lead,body,tail]=text.match(/^(\s*)([\s\S]*?)(\s*)$/u);
  const output=await engine.translate(body,{signal});
  checkAbort(signal);
  return lead+output+tail;
}

// When the engine damages a marker, recover from its original source spans.
// The UI explicitly flags those results for a grammar review.
export async function translateProtected({engine,text,spans,signal}) {
  const numbers=Array.from(text.matchAll(/\d+(?:[.,:/-]\d+)*(?:\s?(?:%|％|FPS|fps|ms|km|kg|MPa|kW|MW|kWh|°C|℃))?/gu),m=>({
    start:m.index,end:m.index+m[0].length,target:m[0],id:null
  })).filter(n=>!spans.some(s=>s.start<n.end&&s.end>n.start));
  const all=[...spans,...numbers].sort((a,b)=>a.start-b.start);
  let prefix='ZXQEF';
  while(text.toUpperCase().includes(prefix)) prefix+='X';
  const tokens = new RegExp(prefix+'(\\d+)QXZ','gi');
  let output='',review=false,offset=0,spanIndex=0;
  for (const line of text.split(/(\r\n|\r|\n)/u)) {
    checkAbort(signal);
    if(!line.trim()){output+=line;offset+=line.length;continue;}
    const lineEnd=offset+line.length;
    let cursor=offset, marked='';
    const t=[];
    while(spanIndex<all.length && all[spanIndex].start<lineEnd){
      const s=all[spanIndex++];
      if(s.start<cursor||s.end>lineEnd) continue;
      marked+=text.slice(cursor,s.start)+prefix+t.length+'QXZ';
      cursor=s.end;t.push(s);
    }
    marked+=text.slice(cursor,lineEnd);
    if (!t.length) output+=await translateWithinQuota(engine,marked,signal);
    else {
      let translated=await translateWithinQuota(engine,marked,signal);
      const found=Array.from(translated.matchAll(tokens),m=>Number(m[1]));
      const valid=found.length===t.length && new Set(found).size===t.length && found.every(n=>n>=0 && n<t.length);
      const residual=translated.replace(tokens,'').toUpperCase().includes(prefix);
      if(valid && !residual) output+=translated.replace(tokens,(_,n)=>t[Number(n)].target);
      else {
        review=true;cursor=offset;
        for(const s of t){
          output+=await translateWithinQuota(engine,text.slice(cursor,s.start),signal)+s.target;
          cursor=s.end;
        }
        output+=await translateWithinQuota(engine,text.slice(cursor,lineEnd),signal);
      }
    }
    offset=lineEnd;
  }
  return {output,review};
}
