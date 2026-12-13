import {attachNanjingMap} from './map.js';
import {mergeKindergartens} from './data/verified-20261211.js';
import {districts,stages,ownerships,scopeStages,districtLabel,safeURL,selectSchools,key,mapURL} from './catalog.js?v=20261211-nanjing';
const $=s=>document.querySelector(s);
function el(tag,text=null,cls=null){const n=document.createElement(tag);if(text!==null)n.textContent=text;if(cls)n.className=cls;return n}
function add(n,...xs){n.append(...xs);return n}
function link(raw,title,external=true){const url=external?safeURL(raw):raw;if(!url)return el('span',title);const a=el('a',title,'source-link');a.href=url;if(external){a.target='_blank';a.rel='noopener noreferrer'}return a}
function refs(sources){return add(el('ul',null,'policy-links'),...(Array.isArray(sources)?sources:[]).filter(s=>safeURL(s.url)).map(s=>add(el('li'),link(s.url,s.title+' ↗'))))}
const terms=/(?:施教区|实际常住|房屋产权|人户一致|户籍|学籍|居住证|原市区|入学资格|统筹|长幼随学|电脑随机派位|指标生|不按住宅对口|[一二三四五六七八九十0-9]+年(?:以上|以内|内)?)/g;
function emphasis(text){const value=String(text??''), p=el('p');let position=0;for(const m of value.matchAll(terms)){p.append(value.slice(position,m.index),el('strong',m[0],'nj-em'));position=m.index+m[0].length}p.append(value.slice(position));return p}
function opts(node,values){node.replaceChildren(...values.map(([v,t])=>{const o=el('option',t);o.value=v;return o}))}
const districtOptions=Object.keys(districts).map(d=>[d,districtLabel(d)]);
const data=p=>fetch(new URL('./data/'+p+'?v=20261211-nanjing',import.meta.url)).then(r=>{if(!r.ok)throw Error(p);return r.json()});

async function schools(){
 const q=$('#q'), district=$('#district'), stage=$('#stage'), owner=$('#ownership'), scope=$('#scope'), status=$('#status'), list=$('#results'), detail=$('#detail'), pages=$('#pager');
 opts(district,[['all','全市'],...districtOptions]);opts(stage,[['all','全部学段'],...Object.entries(stages)]);opts(owner,[['all','不限'],...Object.entries(ownerships)]);
 let rows=[], page=1, selected=null, ready=false;
 const mapPanel=attachNanjingMap(s=>{show(s,true);sync(s.id);render()});
 function sync(id){
  const u=new URL(location.href);u.search='';
  for(const [k,v] of Object.entries({q:q.value.trim(),district:district.value,stage:stage.value,ownership:owner.value,scope:scope.checked?'yes':'',school:id||''}))if(v&&v!=='all')u.searchParams.set(k,v);
  history.replaceState({},'',u);
 }
 function field(title,value){return add(el('div',null,'nj-field'),el('h3',title),emphasis(value))}
 function show(s,scroll=false){
  selected=s;
  if(!s){detail.replaceChildren(el('h2','学校详情'),el('p','点选列表中的学校查看官方来源。'));return;}
  const title=add(el('div',null,'detail-heading'),el('h2',s.name),el('span',ownerships[s.ownership],'tag '+s.ownership));
  detail.replaceChildren(title,el('p',districtLabel(s.district)+' · '+stages[s.stage]+' · '+s.year+' 年资料'));
  if(s.kind)detail.append(el('p',s.kind,'nj-region-note'));
  const districtURL='./policies.html?district='+encodeURIComponent(s.district)+'&stage='+s.stage;
  if(s.addressType==='consultation')detail.append(field('招考咨询点（非校区定位）',s.address));
  else if(s.address)detail.append(field('公开校址',s.address),add(el('p',null,'nj-map-link'),link(mapURL([('南京市'+(s.district==='江北新区'?'':s.district)),s.address].join(' ')),'高德查看该校址 ↗')));
  else detail.append(field('公开校址','本站未核实校址，不据此显示精确位置。'));
  if(s.scope)detail.append(field(scopeStages.has(s.stage)?(s.scopeType==='lottery'?'原公示派位计划／范围':s.scopeType==='feeder'?'原公示毕业小学／多校划片':'原公示施教区／入学方式'):s.stage==='high'?'原公示招生范围或批次':'原公示入园范围',s.scope));
  else detail.append(field('招生范围',s.stage==='high'?'普通高中不按住宅对口，具体招生区域与批次查当年计划。':'本站未核实逐校范围，不表示没有划片。'));
  if(s.codes?.length)detail.append(field('招生代码',s.codes.join('、')));
  if(s.note)detail.append(emphasis(s.note));
  detail.append(add(el('div',null,'nj-field'),el('h3','官方资料与政策'),refs((s.sources||[s.source]).map((url,i)=>({url,title:(i?'补充依据':'学校资料原文')+' · '+s.year+' 年'}))),link(districtURL,'该区同学段入学政策 ↗',false)));
  if(scroll){detail.focus({preventScroll:true});detail.scrollIntoView({block:'start'})}
 }
 function render(){
  if(!ready)return;
  const input={district:district.value,stage:stage.value,ownership:owner.value,q:q.value,scopeOnly:scope.checked};
  const found=selectSchools(rows,input), max=Math.max(1,Math.ceil(found.length/20));page=Math.min(page,max);
  status.textContent=found.length+' 条学校或校区条目';
  list.replaceChildren();pages.replaceChildren();
  if(!found.length)list.append(el('p',scope.checked&&!q.value.trim()?'输入小区名、路名或门牌后查询。':'没有匹配条目。请切换筛选，或核对区教育局原文；未收录不等于没有。','empty'));
  const visible=found.slice((page-1)*20,page*20);mapPanel.setVisible(visible);
  for(const s of visible){
   const b=add(el('button',null,'school-row'),add(el('span',null,'row-head'),el('span',s.name,'row-name'),el('span',ownerships[s.ownership],'tag '+s.ownership)),el('span',districtLabel(s.district)+' · '+stages[s.stage]+' · '+(s.address||'校址待核'),'row-address'));
   b.type='button';if(s.id===selected?.id)b.setAttribute('aria-current','true');
   b.addEventListener('click',()=>{show(s,true);sync(s.id);render()});list.append(b);
  }
  if(max>1){
   for(const [label,step] of [['上一页',-1],['下一页',1]]){const b=el('button',label,'outline');b.type='button';b.disabled=step<0?page===1:page===max;b.addEventListener('click',()=>{page+=step;render();list.scrollTop=0});if(step>0)pages.append(el('span','第 '+page+' / '+max+' 页'));pages.append(b)}
  }
 }
 function coverage(){
  const table=el('table',null,'coverage-matrix nj-coverage');const h=add(el('tr'),el('th','招生管理区'),...Object.values(stages).map(x=>el('th',x)));table.append(add(el('thead'),h));const body=el('tbody');table.append(body);
  const counts=new Map();for(const r of rows){const k=key(r.district,r.stage);counts.set(k,(counts.get(k)||0)+1)}
  for(const d of Object.keys(districts)){const tr=add(el('tr'),el('th',districtLabel(d)));for(const st of Object.keys(stages)){const v=counts.get(key(d,st))||0;const b=el('button',v||'—');b.type='button';b.disabled=!v;b.setAttribute('aria-label',districtLabel(d)+stages[st]+'：'+v+' 条');b.addEventListener('click',()=>{district.value=d;stage.value=st;q.value='';scope.checked=false;owner.value='all';changed();$('#schools').scrollIntoView()});tr.append(add(el('td'),b));}body.append(tr)}
  $('#coverage').replaceChildren(table);
 }
 function changed(){page=1;show(null);sync();render();}
 for(const n of [district,stage,owner,scope])n.addEventListener('change',changed);
 q.addEventListener('input',changed);
 try{
  const baseline=await data('schools.json');if(!Array.isArray(baseline))throw Error('school data');rows=mergeKindergartens(baseline);
  ready=true;const params=new URLSearchParams(location.search);
  if(districts[params.get('district')])district.value=params.get('district');
  if(stages[params.get('stage')])stage.value=params.get('stage');
  if(ownerships[params.get('ownership')])owner.value=params.get('ownership');
  q.value=params.get('q')||'';scope.checked=params.get('scope')==='yes';
  const s=rows.find(row=>row.id===params.get('school'));
  if(s){district.value=s.district;stage.value=s.stage;show(s);}
  render();coverage();
 }catch{status.textContent='南京学校资料暂未加载。请重试或查区级官方来源。';}
}
function card(x,header=x.title||stages[x.stage]){
 const tags=add(el('div',null,'policy-tags'),...(x.basis||[]).map(s=>el('span',s)));
 return add(el('article',null,'policy-card'),el('h3',header),tags,emphasis(x.summary||x.text),...(x.difference?[add(el('p',null,'policy-diff'),el('strong','关键区别：'),x.difference)]:[]),refs(x.sources));
}
async function policies(){
 const d=$('#policy-district'), st=$('#policy-stage'), details=$('#policy-detail'), compare=$('#district-compare'), status=$('#policy-status');
 opts(d,districtOptions);opts(st,Object.entries(stages));const params=new URLSearchParams(location.search);
 d.value=districts[params.get('district')]?params.get('district'):'gulou';st.value=stages[params.get('stage')]?params.get('stage'):'junior';
 let rows=new Map();
 function render(){
  details.replaceChildren(el('h3',districtLabel(d.value)+'：四学段入学政策'));
  for(const [k,label] of Object.entries(stages)){const x=rows.get(key(d.value,k));details.append(x?card(x):card({summary:'本站尚未核实该区逐学段正式文件，请先看全市规则及当地教育部门公告。'},label));}
  compare.replaceChildren(...Object.keys(districts).map(id=>{const x=rows.get(key(id,st.value)),button=el('button',districtLabel(id),'policy-district-button');button.type='button';button.addEventListener('click',()=>{d.value=id;render();details.scrollIntoView({block:'start'})});return add(el('article',null,'policy-card'),button,emphasis(x?.difference||x?.summary||'区级正式细则待核。'))}));
  const u=new URL(location.href);u.searchParams.set('district',d.value);u.searchParams.set('stage',st.value);history.replaceState({},'',u);
 }
 d.addEventListener('change',render);st.addEventListener('change',render);
 const r=await Promise.allSettled([data('city-policy.json'),data('district-policy.json')]);
 if(r[0].status==='fulfilled'){
  const x=r[0].value;$('#city-rules').replaceChildren(...x.stages.map(v=>card(v)));$('#updates').replaceChildren(...x.updates.map(v=>card(v)));$('#differences').replaceChildren(...x.comparison.map(v=>card(v)));
 }else $('#city-rules').replaceChildren(el('p','暂未成功加载市级规则。'));
 if(r[1].status==='fulfilled'){
  rows=new Map(r[1].value.map(x=>[key(x.district,x.stage),x]));status.textContent='已收录 '+rows.size+' / 48 个区与学段的官方摘要；江北新区直管区单列。';
 }else status.textContent='区级摘要暂未加载。';
 render();
}
if(document.body.dataset.view==='policy')policies();else schools();
