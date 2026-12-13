import {fiveYearEntries,pudongFiveYearSource,withVerifiedAdditions} from './data/verified-school-additions.js?v=20261211-tuition';
import {schools,sources} from './data/xuhui-2026-junior.js';
import mapConfig from './map-config.js';
import {districts,districtLabels,stages,districtKey,hrefOk,buildCatalog} from './catalog.js';
import {recordKey,makeAdmissions,catchmentMatches} from './admissions.js?v=20261211-admissions';
import {resolveStructure} from './structure.js?v=20261211-admissions';
import {seatPolicy,seatFilters,seatInfo,seatMatches} from './government-seats.js?v=20261211-seats';
const $=s=>document.querySelector(s);
const fieldsLabels={ownershipLabel:'办别原文',level:'机构等级',schoolCode:'学校代码',notice:'招生简章',enrollment:'招生计划',catchment:'招生范围'};
const names={public:'公办',private:'民办',special:'特教',other:'其他',unknown:'未核实'};
const nodes={q:$('#q'),district:$('#district'),stage:$('#stage'),year:$('#year'),seats:$('#government-seats'),list:$('#list'),details:$('#details'),count:$('#count')};
let catalog=resolveStructure(buildCatalog(schools,{})), pack=catalog.rows, packState='loading', missingPacks=[], policyDirs=new Map(), preschoolDirs=new Map();
let seatIndex={}, seatLoading=true;
let admissions=makeAdmissions(null), admissionsStatus='loading';
const perPage=20;let currentPage=1;
const schoolKey=s=>[s.district,s.stage,s.year,s.id].join('/');
function el(tag,txt,cls){const o=document.createElement(tag);if(txt!==undefined)o.textContent=txt;if(cls)o.className=cls;return o}
function append(parent,...children){parent.append(...children);return parent}
function ext(url,label,cls){if(!/^https?:\/\//i.test(url))throw new Error('Bad public source URL');const a=el('a',label,cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function ref(id,page){const s=sources[id];return ext(s.url+(page?'#page='+page:''),s.title+(page?' · 第 '+page+' 页':''),'source-link')}
function optionList(node,list){node.replaceChildren(...list.map(([v,k])=>{const o=el('option',k);o.value=v;return o}))}
function listOptions(){
 optionList(nodes.seats,Object.entries(seatFilters));
 optionList(nodes.district,[['all','全市'],...Object.entries(districtLabels)]);
 optionList(nodes.stage,[['all','全部学段'],...Object.entries(stages)]);
 optionList(nodes.year,[['all','不限招生年'],...([...new Set(schools.map(x=>x.year))].sort((a,b)=>b-a).map(y=>[y,y+' 年详细招生档案'])),['unknown','学校索引']]);
}
function citation(src){
 const u=new URL(src.url);if(src.page)u.hash='page='+src.page;
 return ext(u.href,src.title+(src.year?' · '+src.year+' 年':'')+(src.page?' · 第 '+src.page+' 页':'')+' ↗','source-link');
}
function renderCoverage(){
 const d=nodes.district.value, st=nodes.stage.value, single=d!=='all'&&st!=='all';
 const mapKey=d+'/'+st;
 const p=$('#coverage-summary'), holder=$('#coverage-table'), detail=$('#coverage-detail');
 const stat=packState==='loading'?'正在加载扩展资料。':missingPacks.length?'以下数据文件未加载：'+missingPacks.map(k=>stages[k]).join('、')+'。已加载资料仍可查看。':'';
 const cs=pack.filter(s=>schoolAdmissions(s)?.catchment.length||s.feeder||s.campuses.some(c=>c.feeder)), fs=pack.filter(s=>admissions.table.get(recordKey(s))?.fees.length);
 const profiles=pack.filter(s=>admissions.table.get(recordKey(s))?.profile).length;
 $('#admissions-summary').textContent=admissionsStatus==='ready'?'逐校补充：公办入学范围或方式 '+cs.length+' 条（'+new Set(cs.map(s=>s.district)).size+' 区），收费公示 '+fs.length+' 条，已逐校核实特色简介 '+profiles+' 条。市级通用政策不计入逐校收费。':admissionsStatus==='loading'?'正在加载对口与收费资料。':'对口与收费补充资料未加载。其他资料仍可查看。';
  const verifiedSeats=pack.filter(s=>['yes','no'].includes(seatInfo(s,seatIndex).status));
 $('#seat-summary').textContent=(seatLoading?'更多政府购买学位资料加载中。':'政府购买学位：')+verifiedSeats.length+' 条民办小学或初中记录已核实（'+new Set(verifiedSeats.map(s=>s.district)).size+' 区）；其余结果不推断。';
 p.textContent=pack.length+' 条学校记录，'+[...catalog.cells.keys()].filter(k=>!k.startsWith('municipal/')).length+' 个区×学段有学校。'+stat;
 const table=el('table',undefined,'coverage-matrix'), tr=el('tr');
 for(const title of ['区域',...Object.values(stages)]){const th=el('th',title);th.scope='col';append(tr,th)}
 append(table,append(el('thead'),tr));
 const body=el('tbody');
 for(const [id,label] of Object.entries(districts)){
  const row=el('tr'), labelEl=el('th',label);labelEl.scope='row';append(row,labelEl);
  for(const [key,stage] of Object.entries(stages)){
   const k=id+'/'+key, n=catalog.cells.get(k)?.length||0, info=catalog.coverage.get(k);
   const hasSources=info?.sources.length||(['primary','junior'].includes(key)&&policyDirs.has(id))||(key==='kindergarten'&&preschoolDirs.has(id));
   const label=n?n+' 条':hasSources?'官方入口':'待补资料';
   const btn=el('button',label,'coverage-chip '+(n?'has-rows':hasSources?'has-entry':'is-pending'));btn.type='button';
   if(k===mapKey)btn.setAttribute('aria-pressed','true');else btn.setAttribute('aria-pressed','false');
   btn.setAttribute('aria-label',districts[id]+stage+'，'+label);
   btn.addEventListener('click',()=>{nodes.district.value=id;nodes.stage.value=key;nodes.year.value='all';nodes.seats.value='all';nodes.q.value='';document.querySelector('input[value=all][name=kind]').checked=true;changeFilters();$('#coverage-detail').focus()});
   append(row,append(el('td'),btn));
  }
  append(body,row);
 }
 append(table,body);
 const expanded=holder.querySelector('details')?.open||false;
 const fold=el('details',undefined,'coverage-fold');fold.open=expanded;append(fold,el('summary','查看 16 区 × 4 学段覆盖表'),table);
 holder.replaceChildren(fold);
 detail.replaceChildren();
 const municipalN=pack.filter(s=>s.district==='municipal').length;
 if(municipalN){const button=el('button','查看市属学校（'+municipalN+' 条）','outline');button.type='button';button.addEventListener('click',()=>{nodes.district.value='municipal';nodes.stage.value='all';nodes.year.value='all';nodes.seats.value='all';nodes.q.value='';document.querySelector('input[value=all][name=kind]').checked=true;changeFilters();nodes.district.focus()});append(detail,el('p','官方名录市属记录单列，不计入 16 区覆盖表。'),button)}
 if(single){
  const info=catalog.coverage.get(mapKey), n=catalog.cells.get(mapKey)?.length||0;
  const desc=info?.status==='verified'?'有已核对的官方资料，不代表该区学校名录完整。':info?.status==='partial'?'仅核对到部分资料。':'资料待补，不能据此判断学校数量或是否招生。';
  append(detail,el('h3',districtLabels[d]+' · '+stages[st]),el('p',n+' 条收录学校。'+desc));
  for(const note of info?.notes||[])append(detail,el('p',note));
  if(info?.sources.length)append(detail,append(el('ul'),...info.sources.map(src=>append(el('li'),citation(src)))));
  const directory=st==='kindergarten'?preschoolDirs.get(d):['primary','junior'].includes(st)?policyDirs.get(d):null;
  if(directory?.length){
   append(detail,el('p','该区招生政策入口（不计入学校条目）：'),append(el('ul'),...directory.map(src=>append(el('li'),citation(src)))));
  }
  if(mapKey==='xuhui/junior')append(detail,append(el('ul'),...['schools','public','private','latest'].map(id=>append(el('li'),ref(id)))));
 }else{append(detail,el('p','选择覆盖表中的区与学段，可以查看该组合的收录状态和可用官方入口。'))}
}
function mapLink(c){const q=new URLSearchParams({keyword:c.address,city:'310000',view:'map',callnative:'0',src:'schoolmap'});return 'https://uri.amap.com/search?'+q}
function writeSources(){const list=$('#source-links');for(const [id,s] of Object.entries(sources))append(list,append(el('li'),ref(id),el('span',s.date?' · '+s.date:'')));append(list,el('li','本页数据核对日期：2026-12-10；本节徐汇初中专题文件年份：2026。'))}
let current=null,activeCampus=null, map=null,mapsApi=null,fitDone=false;
const marks=new Map(),points=new Map(),attempted=new Set();
let geocoder=null, pending=[], geocoding=false, geocodeFailed=false;
const kind=()=>document.querySelector('input[name=kind]:checked').value;
const normalized=s=>String(s??'').trim().normalize('NFKC').toLowerCase();
function matches(s){
 if((nodes.district.value!=='all'&&s.district!==nodes.district.value)||(nodes.stage.value!=='all'&&s.stage!==nodes.stage.value)||(nodes.year.value!=='all'&&String(s.year??'unknown')!==nodes.year.value))return false;
 if(kind()!=='all'&&s.ownership!==kind())return false;
 if(!seatMatches(s,nodes.seats.value,seatIndex))return false;
 const q=normalized(nodes.q.value).split(/\s+/).filter(Boolean);
 const ad=schoolAdmissions(s);
 if($('#scope-only').checked)return catchmentMatches(ad,nodes.q.value);
 const feed=[s.feeder,...s.campuses.map(c=>c.feeder)].filter(Boolean).flatMap(f=>[f.lottery,f.paired]);
 const raw=[s.name,s.type,s.districtName,s.stageName,...s.campuses.flatMap(c=>[c.name,c.address]),...feed,...(ad?.catchment||[]).map(x=>x.scopes.join(' ')),Object.values(s.fields||{}).map(fieldText).join(' ')].map(normalized).join(' ');
 return q.every(v=>raw.includes(v));
}
function renderList(){
 const visible=pack.filter(matches), totalPages=Math.max(1,Math.ceil(visible.length/perPage)), pager=$('#pages');
 currentPage=Math.min(currentPage,totalPages);
 nodes.count.textContent=(packState==='loading'?'扩展资料加载中 · ':'')+visible.length+' 条学校记录 · '+visible.reduce((sum,s)=>sum+s.campuses.length,0)+' 个公开校址记录';
 nodes.list.replaceChildren();
 if(!visible.length)append(nodes.list,el('p',$('#scope-only').checked?(nodes.q.value.trim()?'未在已录入的对口原文中找到。可改搜居委会名、路名或官方小区名，再查本区招生原表。':'输入小区名、居委会或门牌后查询。'):nodes.seats.value!=='all'?'未找到符合筛选的民办小学或初中。可切换区域、学段或办学性质；未收录不等于政策未覆盖。':'暂无符合条件的学校条目。试试切换筛选，或查看下方资料覆盖；这里没有记录不等于没有学校。','empty'));
 const shown=visible.slice((currentPage-1)*perPage,currentPage*perPage);
 for(const s of shown){
  const seat=seatInfo(s,seatIndex);
  const b=el('button',undefined,'school-row');b.type='button';if(current && schoolKey(s)===schoolKey(current))b.setAttribute('aria-current','true');
  const addr=s.campuses[0]?.address||'校址未核实';
  append(b,append(el('span',undefined,'row-head'),el('span',s.name,'row-name'),el('span',names[s.ownership],'tag '+s.ownership)),el('span',s.districtName+' · '+s.stageName+' · '+addr+(s.campuses.length>1?' 等 '+s.campuses.length+' 个校址':''),'row-address'));
  if(seat.status!=='na'&&(seat.status!=='unknown'||nodes.seats.value!=='all'))append(b,el('span','购买学位 · '+seat.label,'seat-badge '+seat.status));
  b.addEventListener('click',()=>select(s,null,true));append(nodes.list,b);
 }
 pager.replaceChildren();pager.hidden=totalPages===1;
 if(!pager.hidden){
  for(const [label,delta] of [['上一页',-1],['下一页',1]]){
   const b=el('button',label,'outline');b.type='button';b.disabled=currentPage+delta<1||currentPage+delta>totalPages;
   if(delta===1)append(pager,el('span','第 '+currentPage+' / '+totalPages+' 页'));
   b.addEventListener('click',()=>{currentPage+=delta;fitDone=false;renderList();nodes.list.scrollTop=0;nodes.list.firstElementChild?.focus({preventScroll:true})});append(pager,b);
  }
 }
 const d=districts[nodes.district.value]||'上海市', stage=stages[nodes.stage.value]||'学校';
 const external=$('#map-external');external.href=mapLink({address:d+stage});external.textContent='在高德搜索'+d+stage+' ↗';
 draw(shown);if(map&&mapsApi)queueVisible(shown);
}
function fact(key,value){return append(el('div',key,'fact'),el('strong',value))}
function showFeeder(parent,f){
 if(!f)return;
 append(parent,el('p','公办入学方式：'+f.type+'（原表第 '+f.number+' 条）'));
 if(f.lottery)append(parent,el('p','原表电脑派位栏：'+f.lottery));
 if(f.paired)append(parent,el('p','原表对口入学栏：'+f.paired));
 append(parent,ref('public',f.page));
}
function fieldText(v){
 if(Array.isArray(v))return v.map(fieldText).filter(Boolean).join('；');
 if(v&&typeof v==='object')return Object.entries(v).map(([label,value])=>label+'：'+fieldText(value)).join('；');
 if(typeof v==='boolean')return v?'是':'否';
 return String(v??'').trim();
}
function schoolAdmissions(s){
 const a=admissions.table.get(recordKey(s));
 const parts=(s.campusAdmissions||[]).map(p=>{
  const source=p.source, added=admissions.table.get(recordKey({...s,id:p.id}));
  if(added?.catchment.length)return added.catchment.map(c=>({...c,type:p.label+' · '+c.type}));
  return source&&p.original?[{year:source.year||2026,type:p.label+' · 官方划片范围',scopes:[fieldText(p.original)],source:source.url,geographic:true}]:[];
 }).flat();
 if(!parts.length)return a;
 const catchment=[...(a?.catchment||[]),...parts];
 return {...a,catchment,fees:a?.fees||[],text:catchment.filter(c=>c.geographic).flatMap(c=>c.scopes).join('\n').normalize('NFKC').toLowerCase().replace(/\s+/g,'')};
}
function renderStructure(parent,s){
 const x=s.structure,box=append(el('section',undefined,'admissions-block'),el('h3','学校与校区关系'));
 const code=s.fields?.['学校招生代码']||s.fields?.schoolCode;
 if(x){
  append(box,el('strong',x.status==='separate'?'官方另列招生单位':x.status==='directory'?'同一名录机构 · 多园区':'同一所学校 · 多校区'),el('p',x.note),citation({url:x.url,title:'学校与校区官方名录'}));
 }else append(box,el('p',s.campuses.length>1?'官方资料列出多个地址，但本站尚未核实各地址之间的机构关系。':'按官方条目单列；与其他同名、附属、分校或集团校未建立合并关系。'));
 if(code)append(box,el('p','招生代码：'+code+'。这是招生识别信息，不单凭代码判断是否独立设校。'));
 append(parent,box);
}
function renderProfile(parent,s){
 const profile=admissions.table.get(recordKey(s))?.profile;
 const box=append(el('section',undefined,'admissions-block'),el('h3','学校简介'));
 const basis=s.district==='municipal'?'官方名录将其列为市属学校，所在区另核。':'收录于'+s.districtName+'学校目录。';
 const label=typeof s.type==='string'&&s.type?s.type:(s.ownership==='unknown'?s.stageName+'（办别待核）':names[s.ownership]+s.stageName);
 const extra=s.stage==='kindergarten'&&s.fields?.level?'公示机构等级：'+s.fields.level+'。':'';
 append(box,el('p',fieldText(profile?.summary)||s.name+'为'+label+'，'+basis+extra));
 append(box,append(el('dl',undefined,'school-profile'),
  ...[
   ['办学特色',fieldText(profile?.features)||'尚未核实学校公示的特色资料。'],
   ['梯队与定位',fieldText(profile?.tier)||'无统一官方梯队；本站暂无足够可比资料作分档。'],
   ['升学表现',s.stage==='kindergarten'?'不以升学率评价幼儿园。':fieldText(profile?.outcomes)||'尚未核实有明确年份、统计范围和分母的公开升学数据。'],
   ['口碑',fieldText(profile?.reputation)||'暂无可核验的代表性调查，不用个别网帖作整体评价。']
  ].flatMap(([k,v])=>[el('dt',k),el('dd',v)])));
 if(profile)append(box,append(el('ul'),...profile.sources.map(x=>append(el('li'),citation(x)))));
 else if(s.expansion&&s.citations.length)append(box,citation(s.citations[0]));
 else if(!s.expansion)append(box,ref('schools',s.schoolPage));
 append(parent,box);
}
function scopeItem(value){
 const node=el('li'), q=nodes.q.value.trim();
 const i=q?value.indexOf(q):-1;
 if(i<0)return append(node,document.createTextNode(value));
 return append(node,document.createTextNode(value.slice(0,i)),el('mark',value.slice(i,i+q.length),'scope-highlight'),document.createTextNode(value.slice(i+q.length)));
}
function renderAdmissions(parent,s){
 const a=schoolAdmissions(s);
 if(s.ownership==='public'&&['primary','junior'].includes(s.stage)){
  const box=append(el('section',undefined,'admissions-block'),el('h3','公办对口范围与入学方式'));
  if(a?.catchment.length){
   for(const x of a.catchment){
    const fold=el('details',undefined,'admissions-entry');
    fold.open=x.scopes.length<=8||$('#scope-only').checked;
    append(fold,el('summary',x.year+' 年 · '+x.type+(x.scopes.length>1?'（'+x.scopes.length+' 条）':'')));
    if(x.note)append(fold,el('p',x.note));
    append(fold,append(el('ul'),...x.scopes.map(scopeItem)),citation({url:x.source,title:'对口范围／入学方式原文',year:x.year}));
    append(box,fold);
   }
  }else if(s.feeder||s.campuses.some(c=>c.feeder))append(box,el('p','这所学校的对口小学／派位规则见下方校区资料，不等于按住址直接对口。'));
  else append(box,el('p',admissionsStatus==='loading'?'正在加载补充资料。':'本站未核实逐校对口范围。'));
  if(!a?.catchment.length&&policyDirs.has(s.district)){
   append(box,append(el('ul'),...policyDirs.get(s.district).map(src=>append(el('li'),citation(src)))));
  }
  const five=fiveYearEntries(s);
  if(five.length){
   const notes=append(el('div',undefined,'admissions-entry'),el('strong','浦东 2026 · 五年内只安排一次同校对口入学','key-term'),
    el('p','一个门牌号按一居住户计算；同一居住户多孩除外。以下只列公示覆盖的校区／学段，不是对口地址清单。'),
    append(el('ul'),...five.map(r=>el('li',(r.campus||'官方未单列校区')+' · '+r.locality+' · '+r.starts+' 年开始实施'))),
    citation({url:pudongFiveYearSource,title:'浦东新区 2026 年校区名单',year:2026}));
   append(box,notes);
  }
  append(box,append(el('p',undefined,'policy-caveat'),el('strong','对口不等于保证录取。','key-term'),document.createTextNode(' 须核对当年原表、地址范围及资格条件。')));
  append(parent,box);
 }
 const fee=append(el('section',undefined,'admissions-block'),el('h3','学费与其他收费'));
 for(const x of a?.fees||[]){
  append(fee,append(el('div',undefined,'admissions-entry'),el('strong',x.year+' 年公示'),append(el('ul'),...x.items.map(y=>append(el('li',undefined,'fee-line'),document.createTextNode(y.label+'：'),el('strong',y.value,'key-term fee-value')))),...(x.note?[el('p',x.note)]:[]),citation({url:x.source,title:'收费或招生公示原文',year:x.year})));
 }
 if(s.district==='pudong'&&s.ownership==='private'&&a?.fees.length)append(fee,el('p','核准学费与政府购买学位后的家庭实付不同。实际缴费以当年、对应招生类别的学校公示为准。','policy-caveat'));
 const rules=admissions.rules.filter(r=>r.stages.includes(s.stage)&&(!r.ownership||r.ownership===s.ownership));
 if(!a?.fees.length&&!rules.some(r=>r.substitutes))append(fee,el('p',admissionsStatus==='loading'?'正在加载收费资料。':'本站未核实该校收费金额，不代表免费。'));
 for(const r of rules)append(fee,append(el('div',undefined,'admissions-entry'),el('strong',r.title),el('p',r.text),citation({url:r.source,title:'收费政策原文'})));
 append(fee,el('p','学费、住宿费、保育教育费及其他费用分别列示，不合计为实缴价。以对应学年、班型和学生类别的公示为准。'));
 append(parent,fee);
}
function renderGovernmentSeats(parent,s){
 const a=seatInfo(s,seatIndex);
 if(a.status==='na')return;
 const box=append(el('section',undefined,'admissions-block'),el('h3','政府购买学位'),el('strong','2026 年 · '+a.label,'seat-status '+a.status));
 if(a.entries.length){
  const lines=a.entries.map(x=>append(el('li'),el('span',x.scope==='plan'?(x.status==='yes'?'计划标注纳入：':'计划标注未纳入：')+x.label:'学校层面的招生公示标注：'+(x.status==='yes'?'是':'否')),el('br'),citation({url:x.source,title:'该区分类招生计划',year:x.year})));
  append(box,append(el('ul'),...lines));
 }else append(box,el('p',seatLoading?'正在核对更多官方记录。':'没有核到明确公示，不能当作未纳入。'));
 append(box,el('p','学校仍为民办；是否适用要看当年具体计划。超过公办生均经费标准的学费差额由家庭承担；住宿等收费另看简章。'),citation(seatPolicy));
 append(parent,box);
}
function renderDetail(s,wanted){
 const d=nodes.details;d.replaceChildren();
 if(!s){append(d,el('h2','学校详情'),el('p','点选学校即可查看。'));return}
 const row=append(el('div',undefined,'detail-heading'),el('h2',s.name),el('span',names[s.ownership],'tag '+s.ownership));
 append(d,row,el('p',[s.districtName,s.stageName,s.type,s.year?s.year+' 年':'官方学校索引'].filter(Boolean).join(' · ')));
 const button=el('button','复制详情链接','outline');button.type='button';
 button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);button.textContent='已复制'}catch{button.textContent='可从浏览器地址栏复制'}});
 const actions=append(el('div',undefined,'detail-actions'),button);
 if(hrefOk(s.website))append(actions,ext(s.website,'学校官网 ↗','outline'));append(d,actions);
 renderGovernmentSeats(d,s);
 renderAdmissions(d,s);
 renderStructure(d,s);
 renderProfile(d,s);
 if(s.expansion){
  const details=append(el('section'),el('h3','公开校址'));
  if(!s.campuses.length)append(details,el('p','校址未核实，不在地图上生成点位。'));
  for(const c of s.campuses){
   const card=append(el('div',undefined,'campus'+(c.id===wanted?' is-selected':'')),el('strong',c.name),el('p',c.address),
    ext(mapLink({...c,address:[districts[s.district]||'上海市',c.address].join(' ')}),'高德查询此校址 ↗','source-link'));
   card.id='campus-'+c.id;append(details,card);
  }
  const f=append(el('section'),el('h3','招生与学校资料'));
  for(const [label,v] of Object.entries(s.fields)){
   if(label==='campuses'&&Array.isArray(v))continue;
   const val=fieldText(v);if(val)append(f,el('p',(fieldsLabels[label]||label)+'：'+val));
  }
  append(f,el('p','招生简章、招生人数与入学范围如未单独列出，表示本站未核实，不代表没有。'));
  const pages=append(el('section'),el('h3','官方资料来源'),append(el('ul'),...s.citations.map(src=>append(el('li'),citation(src)))));
  const articles=append(el('section'),el('h3','学校分析文章'));
  if(s.articles.length)append(articles,append(el('ul'),...s.articles.map(src=>append(el('li'),citation(src)))));
  else append(articles,el('p','暂未发布。'));
  append(d,details,f,pages,articles);return;
 }
 const f=el('div',undefined,'detail-grid');
 append(f,fact('在校学生数（公示原表口径）',s.studentCount),fact('初中招生计划（班级数）',s.classes!==null?s.classes+' 班（校级）':s.campuses.some(c=>c.classes!==null)?'见各校区':'公示资料未核实'));
 if(s.plan)append(f,fact('民办招生计划总人数',s.plan.total+' 人'),fact('是否购买学位',s.plan.purchased?'是':'否'));
 append(d,f,ref('schools',s.schoolPage));
 const details=append(el('section'),el('h3','校区、校址及入学方式'));
 if(s.feeder){append(details,el('p','以下入学方式按学校公示，未拆分到具体校区。'));showFeeder(details,s.feeder)}
 for(const c of s.campuses){
  const card=el('div',undefined,'campus'+(c.id===wanted?' is-selected':''));card.id='campus-'+c.id;
  append(card,el('strong',c.name),el('p',c.address));
  if(c.note)append(card,el('p',c.note));
  if(c.classes!==null)append(card,el('p','招生计划：'+c.classes+' 班（公示班级数）'));
  if(c.feeder)showFeeder(card,c.feeder);
  if(!c.feeder&&!s.feeder&&s.ownership==='public')append(card,el('p','未核实该校址的独立公办入学条目。'));
  append(card,ext(mapLink(c),'高德查询此校址 ↗','source-link'));append(details,card);
 }
 append(d,details);
 if(s.plan){
  const p=append(el('section',undefined,'plan'),el('h3','民办分类招生计划'));
  const table=el('table'), head=el('thead'), hr=el('tr'), body=el('tbody');
  for(const label of ['类别','直升','走读','住宿','接受调剂']){const th=el('th',label);th.scope='col';append(hr,th)}
  append(head,hr);for(const c of s.plan.categories)append(body,append(el('tr'),...c.map(v=>el('td',String(v)))));
  append(table,head,body);append(p,append(el('div',undefined,'table-scroll'),table),el('p','分类限制和资格以该年原表为准；计划总数不是公开统招人数。'),ref('private',s.plan.page));append(d,p);
 }
 if(s.ownership==='special')append(d,el('p','属于特殊教育学校，普通初中对口资料不适用；具体入学方式请向学校或区招考中心查询。'));
 const pages=append(el('section'),el('h3','招生简章与更多原文'));
 if(s.notice)append(pages,ext(s.notice.url,s.notice.title+' ↗','source-link'));else append(pages,el('p','独立校级简章未核实直达链接。可查学校官网和徐汇招考中心公告。'));
 append(pages,append(el('ul'),...['district','nonlocal','staffing','latest'].map(id=>append(el('li'),ref(id)))));
 append(d,pages);
 const articles=append(el('section'),el('h3','学校分析文章'));
 if(s.articles.length){append(articles,append(el('ul'),...s.articles.map(a=>append(el('li'),ext(a.url,a.title,'source-link')))))}else append(articles,el('p','暂未发布。'));
 append(d,articles);
}
function syncFilters(url){
 for(const [param,control] of [['district',nodes.district],['stage',nodes.stage],['year',nodes.year],['seat',nodes.seats]]){
  if(control.value!=='all')url.searchParams.set(param,control.value);else url.searchParams.delete(param);
 }
}
function select(s,cid,push){
 current=s;activeCampus=s.campuses.some(c=>c.id===cid)?cid:null;
 if(push){const url=new URL(location.href);url.searchParams.set('school',s.id);url.searchParams.set('district',s.district);url.searchParams.set('stage',s.stage);url.searchParams.set('year',s.year??'unknown');if(activeCampus)url.searchParams.set('campus',activeCampus);else url.searchParams.delete('campus');history.pushState({},'',url)}
 renderDetail(s,activeCampus);renderList();if(push){nodes.details.focus({preventScroll:true});nodes.details.scrollIntoView({block:'start'})}
}
function changeFilters(){
 currentPage=1;fitDone=false;current=null;activeCampus=null;
 const url=new URL(location.href);url.searchParams.delete('school');url.searchParams.delete('campus');syncFilters(url);history.replaceState({},'',url);
 renderDetail(null);renderList();renderCoverage();
}
function route(){
 const q=new URLSearchParams(location.search), d=districtKey(q.get('district')), st=q.get('stage'), year=q.get('year');
 nodes.seats.value=Object.hasOwn(seatFilters,q.get('seat')||'')?q.get('seat'):'all';
 nodes.district.value=d||'all';nodes.stage.value=stages[st]?st:'all';nodes.year.value=[...nodes.year.options].some(o=>o.value===year)?year:'all';
 fitDone=false;currentPage=1;
 const s=pack.find(x=>(x.id===q.get('school')||Object.hasOwn(x.aliases||{},q.get('school')||''))&&(!d||x.district===d)&&(!st||x.stage===st)&&(!year||String(x.year??'unknown')===year));
 if(s){
  nodes.stage.value=s.stage;nodes.district.value=s.district;nodes.year.value=String(s.year??'unknown');
  nodes.q.value='';document.querySelector('input[value=all][name=kind]').checked=true;
  currentPage=Math.floor(Math.max(0,pack.filter(matches).indexOf(s))/perPage)+1;
  select(s,s.aliases?.[q.get('school')]||q.get('campus'),false);
 }else {current=null;activeCampus=null;renderDetail(null);renderList()}
 renderCoverage();
}
function pinFor(s){return el('span',names[s.ownership][0],'pin '+s.ownership)}
function draw(visible){
 if(!map||!mapsApi)return;
 const show=new Set(visible.map(schoolKey));const ons=[];
 for(const [key,{marker,school}] of marks){marker.setMap(show.has(schoolKey(school))?map:null);if(show.has(schoolKey(school)))ons.push(marker)}
 if(ons.length&&!fitDone){map.setFitView(ons,false,[35,35,35,35],15);fitDone=true}
 if(current){const c=activeCampus&&points.get(schoolKey(current)+'/'+activeCampus);if(c)map.setCenter(c)}
 const selectedCount=visible.reduce((a,s)=>a+s.campuses.length,0);
 $('#map-status').textContent='本页显示 '+ons.length+' / '+selectedCount+' 个校址。点位来自高德地址解析；未匹配到具体门牌的校址只留在列表，不代表学区边界。'+(geocodeFailed?' 部分地址暂时无法解析，仍可在学校详情中打开高德。':'');
}
const lowNumber=t=>normalized(t).match(/\d+\s*(?:弄|号|村)/g)||[];
function precise(c,o){
 const a=normalized(o.formattedAddress), cpart=normalized(c.address), nums=lowNumber(cpart);
 if(!a.includes(o.schoolDistrict)||!nums.length||!nums.every(n=>a.includes(n.replace(/\s+/g,''))))return false;
 const street=cpart.replace(/^上海市/,'').replace(o.schoolDistrict,'').trim().match(/^\D{2,}(?=\d)/)?.[0];
 return !!street&&a.includes(street)&&!!o.location&&/门牌|兴趣点|号/.test(o.level||'');
}
async function queueVisible(visible){
 if(!geocoder)return;
 if(current){
  const c=activeCampus?current.campuses.find(x=>x.id===activeCampus):current.campuses[0];
  if(c)visible=[current,...visible.filter(s=>s!==current)];
 }
 pending=visible.flatMap(s=>s.campuses.map(c=>[s,c])).filter(([s,c])=>!attempted.has(schoolKey(s)+'/'+c.id));
 if(geocoding)return;
 geocoding=true;
 try{
 while(pending.length){
  const [s,c]=pending.shift(), k=schoolKey(s)+'/'+c.id;
  if(attempted.has(k))continue;attempted.add(k);
  if(c.position?.coordinate==='gcj02'&&Array.isArray(c.position.value)&&c.position.value.length===2&&c.position.value.every(Number.isFinite)){
   addMark(s,c,c.position.value);fitDone=false;draw(pack.filter(matches).slice((currentPage-1)*perPage,currentPage*perPage));continue
  }
  const completeAddress=[(!districts[s.district]||c.address.includes(s.districtName))?'':s.districtName,c.address].filter(Boolean).join('');
  const all=await callGeocoder(geocoder,completeAddress);
  if(all===null)geocodeFailed=true;
  const o=all?.find(x=>precise(c,{...x,schoolDistrict:s.districtName}));if(o)addMark(s,c,o.location);
  if(o)fitDone=false;
  draw(pack.filter(matches).slice((currentPage-1)*perPage,currentPage*perPage));
  await new Promise(resolve=>setTimeout(resolve,140));
 }
 }finally{geocoding=false}
}
function callGeocoder(g,address){
 return new Promise(resolve=>{
  const timeout=setTimeout(()=>resolve(null),6000);
  g.getLocation(address,(status,result)=>{clearTimeout(timeout);resolve(status==='complete'&&Array.isArray(result?.geocodes)?result.geocodes:status==='no_data'?[]:null)});
 });
}
function addMark(s,c,p){
 const marker=new mapsApi.Marker({position:p,title:s.name+' · '+c.name,content:pinFor(s),anchor:'center'});
 marker.on('click',()=>select(s,c.id,true));marks.set(schoolKey(s)+'/'+c.id,{marker,school:s});points.set(schoolKey(s)+'/'+c.id,p);
}
async function loadMaps(){
 const {webKey,serviceHost}=mapConfig;
 if(!webKey||!serviceHost)return;
 const u=new URL(serviceHost);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!u.pathname.endsWith('/_AMapService'))throw Error('Invalid AMap security proxy');
 window._AMapSecurityConfig={serviceHost:u.href};
 $('#map-title').textContent='正在连接高德地图…';
 await new Promise((resolve,reject)=>{
  const callback='schoolMapAmapReady';const script=document.createElement('script');
  const timeout=setTimeout(()=>reject(Error('AMap timeout')),12000);
  window[callback]=()=>{clearTimeout(timeout);delete window[callback];resolve()};
  script.onerror=()=>{clearTimeout(timeout);reject(Error('AMap load failed'))};
  const query=new URLSearchParams({v:'2.0',key:webKey,callback,plugin:'AMap.Geocoder'});
  script.src='https://webapi.amap.com/maps?'+query;document.head.append(script);
 });
 mapsApi=window.AMap;
 if(!mapsApi?.Map||!mapsApi?.Geocoder)throw Error('AMap API unavailable');
 $('#map').hidden=false;
 map=new mapsApi.Map('map',{zoom:12,center:[121.4375,31.174],viewMode:'2D'});
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('AMap basemap timeout')),10000);map.on('complete',()=>{clearTimeout(timer);resolve()})});
 $('#map-message').hidden=true;
 geocoder=new mapsApi.Geocoder({city:'上海市'});
 renderList();
}
listOptions();writeSources();
nodes.q.addEventListener('input',()=>{currentPage=1;fitDone=false;renderList()});
$('#scope-only').addEventListener('change',()=>{currentPage=1;fitDone=false;renderList()});
for(const n of [nodes.district,nodes.stage,nodes.year,nodes.seats,$('#ownership')])n.addEventListener('change',changeFilters);
window.addEventListener('popstate',route);route();
const loadedPacks={};
fetch(new URL('./data/government-seats-2026.json?v=20261211-seats',import.meta.url)).then(r=>{
 if(!r.ok)throw Error('government seats file');return r.json();
}).then(x=>{if(x&&typeof x==='object'&&!Array.isArray(x))seatIndex=x;}).catch(()=>{}).finally(()=>{
 seatLoading=false;renderList();renderCoverage();if(current)renderDetail(current,activeCampus);
});
fetch(new URL('./data/admissions-2026.json?v=20261211-admissions',import.meta.url)).then(r=>{
 if(!r.ok)throw Error('missing admissions data');return r.json();
}).then(data=>{
 admissions=makeAdmissions(withVerifiedAdditions(data));admissionsStatus='ready';
}).catch(()=>{admissionsStatus='error'}).finally(()=>{renderList();renderCoverage();if(current)renderDetail(current,activeCampus)});

fetch(new URL('./data/expansion/policy-sources.json',import.meta.url)).then(res=>res.ok?res.json():null).then(policy=>{
 if(!policy)return;
 const checked=list=>Array.isArray(list)?list.filter(x=>hrefOk(x?.url)&&typeof x.title==='string'):[];
 for(const section of policy.districts||[]){
  const id=districtKey(section.district), sources=checked(section.sources);
  if(id&&sources.length)policyDirs.set(id,sources);
  const preschool=checked(section.kindergartenSources);
  if(id&&preschool.length)preschoolDirs.set(id,preschool);
 }
 const city=checked(policy.city);
 if(city.length)append($('#other-sources'),el('h3','市级政策入口'),append(el('ul'),...city.map(src=>append(el('li'),citation(src)))));
 renderCoverage();
}).catch(()=>{});

const initialLink=location.search;
Promise.all(Object.keys(stages).map(async stage=>{
 try{
  const res=await fetch(new URL('./data/expansion/'+stage+'.json',import.meta.url));
  if(!res.ok)throw Error('missing stage data');
  const object=await res.json();
  if(!Array.isArray(object?.rows)||!Array.isArray(object?.coverage))throw Error('bad stage data schema');
  loadedPacks[stage]=object;
 }catch{missingPacks.push(stage)}
})).then(()=>{
 catalog=resolveStructure(buildCatalog(schools,Object.fromEntries(Object.keys(stages).map(k=>[k,loadedPacks[k]]))));
 pack=catalog.rows;packState='done';
 if(location.search===initialLink&&new URLSearchParams(location.search).has('school'))route();else{renderList();renderCoverage()}
});
loadMaps().catch(()=>{
 map?.destroy?.();map=null;mapsApi=null;geocoder=null;
 $('#map').hidden=true;$('#map-message').hidden=false;
 $('#map-title').textContent='暂时无法加载高德地图';
 $('#map-help').textContent='请稍后再试。学校列表、筛选、资料原文和高德跳转仍然可用。';
});
