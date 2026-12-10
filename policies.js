import {districts,districtKey,stages,hrefOk} from './catalog.js';
const root=document.querySelector('#policies');
if(root)setup();
function setup(){
 const city=root.querySelector('#policy-city'), highlights=root.querySelector('#policy-updates');
 const detail=root.querySelector('#policy-detail'), comparison=root.querySelector('#policy-comparison');
 const district=root.querySelector('#policy-district'),stage=root.querySelector('#policy-stage'),status=root.querySelector('#policy-status');
 const data=new Map(),sources=new Map();
 const opts=(element,entries)=>element.replaceChildren(...entries.map(([id,label])=>{const o=el('option',label);o.value=id;return o}));
 opts(district,Object.entries(districts));opts(stage,Object.entries(stages));
 district.value='xuhui';stage.value='junior';
 for(const input of [district,stage])input.addEventListener('change',renderDistrict);
 load('policy-city.json').then(p=>{
  city.replaceChildren(...(p.city||[]).filter(x=>stages[x.stage]).map(card));
  highlights.replaceChildren(...(p.updates||[]).map(x=>append(el('article',null,'policy-note'),el('h3',x.title),el('p',x.text),links(x.sources))));
 }).catch(()=>city.replaceChildren(el('p','暂未加载全市摘要。请访问上海市教委官网的入学报考与招生栏目。')));
 Promise.allSettled([load('policy-districts-2026.json'),load('expansion/policy-sources.json')]).then(([pack,dirs])=>{
  if(pack.status==='fulfilled'&&Array.isArray(pack.value))for(const r of pack.value){
   const d=districtKey(r.district),k=d+'/'+r.stage;
   if(districts[d]&&stages[r.stage]&&typeof r.summary==='string'&&r.sources?.some(x=>hrefOk(x.url)))data.set(k,r);
  }
  if(dirs.status==='fulfilled')for(const value of dirs.value.districts||[]){
   const id=districtKey(value.district);
   if(!districts[id])continue;
   sources.set(id,value);
  }
  status.textContent='已核实 '+data.size+' / 64 个区与学段政策摘要。无摘要的条目仅提供已核实官方入口。';
  renderDistrict();
 });
 function renderDistrict(){
  const d=district.value,st=stage.value;
  detail.replaceChildren(el('h3',districts[d]+'：四学段入学政策'),
   ...Object.keys(stages).map(key=>{
    const x=data.get(d+'/'+key);
    if(x)return card(x,key===st);
    const index=sources.get(d), official=key==='kindergarten'?index?.kindergartenSources:['primary','junior'].includes(key)?index?.sources:[];
    return append(el('article',null,'policy-card'),el('h4',stages[key]),el('p','区级细则暂未核实；请先看上方市级规则。'),links(official));
   }));
  comparison.replaceChildren(...Object.entries(districts).map(([id,text])=>{
    const x=data.get(id+'/'+st), item=el('article',null,'policy-card');
    const jump=el('button',text,'policy-district-button');jump.type='button';
    jump.addEventListener('click',()=>{district.value=id;renderDistrict();detail.focus();detail.scrollIntoView({block:'start'});});
    append(item,jump);
    if(x)append(item,badges(x.basis),el('p',x.difference||x.summary));
    else append(item,el('p','区级细则待核实。'));
    return item;
  }));
  root.querySelector('#policy-compare-title').textContent='横向比较 16 区 · '+stages[st];
 }
}
function load(path){return fetch(new URL('./data/'+path+'?v=20261211-policy',import.meta.url)).then(r=>{if(!r.ok)throw Error(path);return r.json()})}
function el(tag,v=null,cl=null){const n=document.createElement(tag);if(v!==null)n.textContent=v;if(cl)n.className=cl;return n}
function append(n,...parts){n.append(...parts);return n}
function links(list){return append(el('ul',null,'policy-links'),...(list||[]).filter(x=>hrefOk(x?.url)&&typeof x.title==='string').map(x=>{
 const a=el('a',x.title+' ↗');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';return append(el('li'),a);
}))}
function badges(list){return append(el('div',null,'policy-tags'),...(Array.isArray(list)?list.slice(0,8):[]).map(s=>el('span',s)))}
function card(x,active=false){return append(el('article',null,'policy-card'+(active?' policy-current':'')),el('h4',stages[x.stage]),badges(x.basis),el('p',x.summary),...(x.difference?[append(el('p',null,'policy-diff'),el('strong','关键区别：'),document.createTextNode(x.difference))]:[]),links(x.sources))}
