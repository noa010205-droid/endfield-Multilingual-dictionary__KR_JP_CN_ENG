import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=path.join(root,'web','data','dictionary.json');
const rows=JSON.parse(fs.readFileSync(file,'utf8'));
const definitions=[
 {id:'cuprium-ore',image:'assets/materials/item_copper_ore.webp',imageSource:'Warfarin Wiki (fan database)',notes:'자연 자원. 검색어 적동광석을 별칭으로 지원합니다.'},
 {id:'cuprium-ingot',names:{ko:'적동 조각',ja:'赤銅塊',zh:'赤铜块',en:'Cuprium'},image:'assets/materials/item_copper_nugget.webp',imageSource:'Warfarin Wiki (fan database)',notes:'적동 광석을 정련해 얻는 금속 덩어리.'},
 {id:'cuprium-part',image:null,notes:'적동 조각을 가공해 만드는 기본 부품.',aliases:{ko:[],ja:[],zh:[],en:['Cuprium Parts']}},
 {id:'origocrust',image:'assets/materials/item_crystal_shell.webp',imageSource:'Warfarin Wiki (fan database)',notes:'오리지늄 크러스트와 일본어 표기 オリゴクラスト를 검색 별칭으로 지원합니다.'},
 {id:'splitter',image:null,notes:'컨베이어 벨트의 흐름을 여러 갈래로 나누는 물류 설비.'},
 {id:'merger',image:null,notes:'여러 컨베이어 흐름을 한 라인으로 합치는 물류 설비.'},
 {id:'pipe',image:null,notes:'액체·기체 물류용 설비.'},
 {id:'gearing-unit',image:'assets/industry/item_port_winder_1.webp',notes:'검색 편의를 위해 합성기를 별칭으로 지원합니다.'},
 {id:'water-treatment-node',image:null,names:{ko:'정수 노드',ja:'',zh:'',en:''},aliases:{ko:['오염수 처리기'],ja:[],zh:[],en:['Sewage treatment']},glossary:false,notes:'스토리 구역의 오염수 정화 설비. 다른 언어의 정식 표기는 확인되지 않아 비워 둡니다.'},
 {id:'heavy-mortar',image:'assets/industry/item_port_battle_rocket_1.webp',names:{ko:'중추 박격포',ja:'',zh:'',en:'Sledgehammer Mortar'},aliases:{ko:['박격포'],ja:[],zh:[],en:['Heavy Mortar']},notes:'박격포를 검색 별칭으로 지원합니다.'},
 {id:'talosite',image:null,names:{ko:'탈로사이트',ja:'',zh:'',en:''},aliases:{ko:['탈로사이트 교환소'],ja:[],zh:[],en:[]},glossary:false,notes:'요청 용어를 등록했습니다. 확인되지 않은 언어별 명칭은 비워 둡니다.'},
];
for(const def of definitions){const row=rows.find(x=>x.id===def.id);if(!row)throw new Error('missing row: '+def.id);Object.assign(row,def);}
rows.find(x=>x.id==='cuprium-ore').aliases={ko:['적동광석'],ja:[],zh:[],en:[]};
rows.find(x=>x.id==='cuprium-part').aliases={ko:[],ja:[],zh:[],en:['Cuprium Parts']};
rows.find(x=>x.id==='origocrust').aliases={ko:['오리지늄 크러스트','오리지늄크러스트'],ja:['オリゴクラスト'],zh:[],en:['Originium Crust']};
rows.find(x=>x.id==='splitter').aliases={ko:['분배기'],ja:[],zh:[],en:['Belt Splitter']};
rows.find(x=>x.id==='merger').aliases={ko:[],ja:[],zh:[],en:['Belt Merger']};
rows.find(x=>x.id==='pipe').aliases={ko:['배관'],ja:[],zh:[],en:['Pipeline']};
rows.find(x=>x.id==='gearing-unit').aliases={ko:['합성기'],ja:[],zh:[],en:[]};
rows.find(x=>x.id==='water-treatment-node').aliases={ko:['오염수 처리기','오염수처리기'],ja:[],zh:[],en:['Sewage treatment']};
const newTerms=[
 {id:'hetonite-part',category:'material',names:{ko:'혁동 부품',ja:'緋銅部品',zh:'赫铜零件',en:'Hetonite Part'},aliases:{ko:[],ja:[],zh:[],en:[]},image:null,imageSource:'Endfield Talos Wiki (CC BY-SA 4.0)',sources:['talos-wiki','warfarin-ko'],official:false,verified:{ko:'database',ja:'database',zh:'database',en:'database'},glossary:true,notes:'적동 부품과는 다른 혁동 계열 재료.',gameVersion:'1.7',updated:'2026-12-07'},
 {id:'pipe-splitter',category:'facility',names:{ko:'파이프 분류기',ja:'パイプ分流器',zh:'管道分流器',en:'Pipe Splitter'},aliases:{ko:['파이프 분배기','분배기'],ja:[],zh:[],en:[]},image:'assets/industry/Pipe_Splitter_icon.webp',imageSource:'Endfield Talos Wiki (CC BY-SA 4.0)',sources:['talos-wiki','game8-jp'],official:false,verified:{ko:'database',ja:'database',zh:'database',en:'database'},glossary:true,notes:'액체 파이프 흐름을 최대 세 갈래로 나누는 설비.',gameVersion:'1.7',updated:'2026-12-07'},
 {id:'pipe-merger',category:'facility',names:{ko:'파이프 합류기',ja:'パイプ合流器',zh:'管道合流器',en:'Pipe Merger'},aliases:{ko:['합류기'],ja:[],zh:[],en:[]},image:null,imageSource:null,sources:['talos-wiki','appmedia-jp'],official:false,verified:{ko:'database',ja:'database',zh:'unverified',en:'database'},glossary:true,notes:'여러 파이프 흐름을 한 파이프로 합치는 설비.',gameVersion:'1.7',updated:'2026-12-07'},
 {id:'contingency-contract',category:'content',names:{ko:'위기협약',ja:'危機契約',zh:'危机合约',en:'Contingency Contract'},aliases:{ko:['위기 협약','컨틴전시 컨트랙트'],ja:['危機契約 再燃試験作戦'],zh:['危机合约 重燃测试作战'],en:['CC','Contingency Contract: Re-Ignition Experimental Operation']},image:null,imageSource:null,sources:['official-en','official-ja','official-zh','legacy-glossary'],official:false,verified:{ko:'community',ja:'official',zh:'official',en:'official'},glossary:true,notes:'고난도 도전 콘텐츠. 시즌별 이벤트 명칭은 별칭으로 검색할 수 있습니다.',gameVersion:'1.7',updated:'2026-12-07'}
];
for(const row of newTerms){if(rows.some(x=>x.id===row.id))throw new Error('duplicate id: '+row.id);rows.push(row);}
fs.writeFileSync(file,JSON.stringify(rows,null,2)+'\n','utf8');
const categories=path.join(root,'web','data','categories.json');
fs.writeFileSync(categories,JSON.stringify([...new Set(rows.map(x=>x.category))].sort().map(id=>({id,count:rows.filter(x=>x.category===id).length})),null,2)+'\n','utf8');
const version=path.join(root,'web','data','version.json');
fs.writeFileSync(version,JSON.stringify({version:'2026.12.07.3',gameVersion:'1.7',updated:'2026-12-07',count:rows.length,sourceRows:146},null,2)+'\n','utf8');
console.log('Industry supplement applied; total entries: '+rows.length);
