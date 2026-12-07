import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {languages,t,categoryName} from '../web/js/i18n.js';
const rows=JSON.parse(fs.readFileSync(new URL('../web/data/dictionary.json',import.meta.url)));
const app=fs.readFileSync(new URL('../web/js/app.js',import.meta.url),'utf8');
const slice=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b));
const node=()=>({children:[],value:'',append(...n){this.children.push(...n)},replaceChildren(){this.children=[]},setAttribute(){}});
const elCategory=node(),elCategoryTabs=node(),elComplete={checked:false},el={query:{value:''}};
const ctx=vm.createContext({rows,languages,t,categoryName,elCategory,elCategoryTabs,elComplete,el,ui:()=> 'ko',state:{rows,page:1},storage:{get:(k,d)=>d,set(){}},document:{createElement:node},$:node});
vm.runInContext(slice('const mainGroups=','const state=') .split('let mainCategory=')[0]+"\nlet mainCategory='all';"+slice('const clean=','const pronunciationVisible=')+slice('function searchScore','function makeCopyCell')+slice('function renderCatalogGroups','function apply()'),ctx);
const run=s=>vm.runInContext(s,ctx);
for(const [q,term,n] of [['절망','심연을 건너는 자',15],['절망 장갑','심연을 건너는 자 장갑',1],['탈로사이트','유령수정',1],['암관','매립형 파이프 입구',4],['매립형입구','매립형 파이프 입구',1]]){
 el.query.value=q;elCategory.value='all';const results=run('matching()');assert(results.length>=n);assert(results.some(r=>r.names.ko.includes(term)));console.log(q,results.length);
}
el.query.value='';run("mainCategory='other';renderCatalogGroups()");assert.deepEqual(elCategory.children.filter(n=>n.label).map(n=>n.label),['장비·육성','공장·제작','아이템·재화','임무·콘텐츠']);
for(const [id,n] of [['equipment',250],['group:gear',309],['group:factory',776],['group:goods',365],['group:world',243]]){elCategory.value=id;assert.equal(run('matching().length'),n);}
elCategory.value='equipment';el.query.value='절망';assert.equal(run('matching().length'),15);
console.log('PASS: actual application search, grouped options and category filtering (DOM stub)');
