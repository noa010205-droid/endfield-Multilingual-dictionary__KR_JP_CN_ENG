import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'dictionary.tsv'), 'utf8').replace(/^\uFEFF/, '');
const categoryMap = new Map([
  ['오퍼레이터','operator'], ['직업과 속성','class'], ['세계관과 기술','lore'],
  ['지역·공장·탐험','industry'], ['모집','recruitment'], ['장비 세트','set'],
  ['장비 부위','equipment'], ['콘텐츠·이벤트','content'],
]);
const slug = s => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'term';
const alias = (...xs) => Object.fromEntries(['ko','ja','zh','en'].map((l,i)=>[l,xs[i] ? [xs[i]] : []]));
const rows = source.split(/\r?\n/u).map(x=>x.trim()).filter(Boolean).map((line,i)=>{
  const [ko,ja,en,rawCategory,slot='',zh=''] = line.split('\t');
  const category=categoryMap.get(rawCategory) || 'other';
  return {id:`legacy-${category}-${slug(en)}-${String(i+1).padStart(3,'0')}`,category,subcategory:slot||null,
    names:{ko,ja,zh,en},aliases:{ko:[],ja:[],zh:[],en:[]},image:null,imageSource:null,
    sources:['legacy-glossary'],official:false,verified:{ko:false,ja:false,zh:false,en:false},glossary:false,
    notes:'이전 수집 자료에서 유지한 용어입니다. 최신 인게임 표기와 4개 언어 명칭을 다시 확인해야 합니다.',
    gameVersion:'1.7',updated:'2026-12-07'};
});

const sourceEntries = [
 {id:'cuprium-ore',category:'resource',names:{ko:'적동 광석',ja:'赤銅鉱石',zh:'赤铜矿',en:'Cuprium Ore'},aliases:alias('적동광석','','',''),image:'assets/industry/item_copper_ore.webp',sources:['warfarin-ko','talos-wiki'],verified:{ko:'database',ja:'unverified',zh:'database',en:'database'},notes:'자연 자원. 기존 검색어 “적동광석”도 별칭으로 지원합니다.'},
 {id:'cuprium-part',category:'material',names:{ko:'적동 부품',ja:'赤銅部品',zh:'赤铜零件',en:'Cuprium Part'},aliases:alias('혁동 부품','','','Cuprium Parts'),image:'assets/industry/item_copper_cmpt.webp',sources:['warfarin-ko','talos-wiki'],verified:{ko:'database',ja:'database',zh:'database',en:'database'},notes:'기본형은 적동 부품입니다. “혁동 부품”은 사용자가 제시한 검색 별칭으로 연결했습니다. 혁동 계열은 별도 상위 등급 명칭일 수 있습니다.'},
 {id:'cuprium-ingot',category:'material',names:{ko:'적동 조각',ja:'赤銅塊',zh:'赤铜块',en:'Cuprium'},aliases:alias('적동','','',''),image:'assets/industry/item_copper_nugget.webp',sources:['warfarin-ko','talos-wiki'],verified:{ko:'database',ja:'database',zh:'database',en:'database'},notes:'적동 광석을 정련해 얻는 금속 덩어리.'},
 {id:'origocrust',category:'material',names:{ko:'오리고 크러스트',ja:'結晶外殻',zh:'晶体外壳',en:'Origocrust'},aliases:alias('오리지늄 크러스트','オリゴクラスト','',''),image:'assets/industry/item_crystal_shell.webp',sources:['talos-wiki','warfarin-ko'],verified:{ko:'database',ja:'database',zh:'database',en:'database'},notes:'“오리지늄 크러스트”와 일본어 표기 オリゴクラスト를 검색 별칭으로 지원합니다.'},
 {id:'splitter',category:'facility',names:{ko:'분류기',ja:'分流器',zh:'分流器',en:'Splitter'},aliases:alias('분배기','','','Belt Splitter'),image:'assets/industry/item_port_splitter_1.webp',sources:['warfarin-ko','talos-wiki','game8-jp'],verified:{ko:'database',ja:'unverified',zh:'database',en:'database'},notes:'컨베이어 벨트의 흐름을 여러 갈래로 나누는 물류 설비.'},
 {id:'merger',category:'facility',names:{ko:'합류기',ja:'合流器',zh:'汇流器',en:'Merger'},aliases:alias('합류기','','','Belt Merger'),image:'assets/industry/item_port_merger_1.webp',sources:['warfarin-ko','talos-wiki','appmedia-jp'],verified:{ko:'database',ja:'database',zh:'unverified',en:'database'},notes:'여러 흐름을 한 컨베이어 라인으로 합치는 물류 설비.'},
 {id:'pipe',category:'facility',names:{ko:'파이프',ja:'パイプ',zh:'管道',en:'Pipe'},aliases:alias('배관','','','Pipeline'),image:'assets/industry/item_port_pipe_1.webp',sources:['talos-wiki'],verified:{ko:'database',ja:'database',zh:'database',en:'database'},notes:'액체·기체 물류용 설비.'},
 {id:'gearing-unit',category:'facility',names:{ko:'장비 부품 합성기',ja:'装備部品合成機',zh:'装备部件合成机',en:'Gearing Unit'},aliases:alias('합성기','','',''),image:'assets/industry/item_port_winder_1.webp',sources:['warfarin-ko','talos-wiki'],verified:{ko:'database',ja:'unverified',zh:'unverified',en:'database'},notes:'검색 편의를 위해 “합성기”를 별칭으로 지원합니다.'},
 {id:'water-treatment-node',category:'facility',names:{ko:'정수 노드',ja:'浄水ノード',zh:'净水节点',en:'Water Treatment Node'},aliases:alias('오염수 처리기','汚水処理機','污水处理机','Sewage Treatment Unit'),image:null,sources:['warfarin-ko','talos-wiki'],verified:{ko:'database',ja:'unverified',zh:'unverified',en:'unverified'},notes:'스토리 구역의 오염수 정화 설비 명칭. AIC 생산 설비와 구분합니다.'},
 {id:'heavy-mortar',category:'facility',names:{ko:'중추 박격포',ja:'重锤迫撃砲',zh:'重锤迫击炮',en:'Heavy Mortar'},aliases:alias('박격포','','','Mortar'),image:'assets/industry/item_port_battle_rocket_1.webp',sources:['warfarin-ko','talos-wiki'],verified:{ko:'database',ja:'unverified',zh:'unverified',en:'database'},notes:'요청 별칭 “박격포”도 검색됩니다.'},
 {id:'talosite',category:'currency',names:{ko:'탈로사이트',ja:'タロサイト',zh:'塔卫二石',en:'Talosite'},aliases:alias('탈로사이트 교환소','','','Talosite Exchange'),image:null,sources:['legacy-glossary'],verified:{ko:'unverified',ja:'unverified',zh:'unverified',en:'unverified'},glossary:false,notes:'요청한 용어를 검색용 미확인 항목으로 등록했습니다. 국가별 공식 명칭 확인 전에는 번역 용어집에서 보호하지 않습니다.'},
];
const existingIds=new Set(rows.map(x=>x.id));
for(const item of sourceEntries){
  if(existingIds.has(item.id)) throw new Error(`duplicate id: ${item.id}`);
  rows.push({subcategory:null,aliases:{ko:[],ja:[],zh:[],en:[]},image:null,imageSource:'Warfarin Wiki (fan database)',official:false,glossary:true,gameVersion:'1.7',updated:'2026-12-07',...item});
}

const dataDir=path.join(root,'web','data');
fs.mkdirSync(dataDir,{recursive:true});
fs.writeFileSync(path.join(dataDir,'dictionary.json'),JSON.stringify(rows,null,2)+'\n','utf8');
fs.writeFileSync(path.join(dataDir,'version.json'),JSON.stringify({version:'2026.12.07.1',gameVersion:'1.7',updated:'2026-12-07',count:rows.length,sourceRows:source.split(/\r?\n/u).filter(x=>x.trim()).length},null,2)+'\n','utf8');
const cats=[...new Set(rows.map(x=>x.category))].sort().map(id=>({id,count:rows.filter(x=>x.category===id).length}));
fs.writeFileSync(path.join(dataDir,'categories.json'),JSON.stringify(cats,null,2)+'\n','utf8');
console.log(`Prepared ${rows.length} terms (${rows.length-sourceEntries.length} reused + ${sourceEntries.length} additions).`);
