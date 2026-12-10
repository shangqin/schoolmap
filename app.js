import {schools,sources} from './data/xuhui-2026-junior.js';
import mapConfig from './map-config.js';
const $=s=>document.querySelector(s);
const names={public:'公办',private:'民办',special:'特教'};
const nodes={q:$('#q'),district:$('#district'),stage:$('#stage'),year:$('#year'),list:$('#list'),details:$('#details'),count:$('#count')};
const pack=schools;
const schoolKey=s=>[s.district,s.stage,s.year,s.id].join('/');
function el(tag,txt,cls){const o=document.createElement(tag);if(txt!==undefined)o.textContent=txt;if(cls)o.className=cls;return o}
function append(parent,...children){parent.append(...children);return parent}
function ext(url,label,cls){if(!/^https?:\/\//i.test(url))throw new Error('Bad public source URL');const a=el('a',label,cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function ref(id,page){const s=sources[id];return ext(s.url+(page?'#page='+page:''),s.title+(page?' · 第 '+page+' 页':''),'source-link')}
function optionList(node,list){node.replaceChildren(...list.map(([v,k])=>{const o=el('option',k);o.value=v;return o}))}
function uniq(list){return [...new Map(list)]}
function listOptions(){optionList(nodes.district,uniq(pack.map(x=>[x.district,x.districtName])));optionList(nodes.stage,uniq(pack.map(x=>[x.stage,x.stageName])));optionList(nodes.year,uniq(pack.map(x=>[x.year,String(x.year)+' 年'])).sort((a,b)=>b[0]-a[0]))}
function mapLink(c){const q=new URLSearchParams({keyword:c.address,city:'310000',view:'map',callnative:'0',src:'schoolmap'});return 'https://uri.amap.com/search?'+q}
function writeSources(){const list=$('#source-links');for(const [id,s] of Object.entries(sources))append(list,append(el('li'),ref(id),el('span',s.date?' · '+s.date:'')));append(list,el('li','本页数据核对日期：2026-12-10；学校资料年份：2026。'))}
let current=null,activeCampus=null, map=null,mapsApi=null,loaded=false,generation=0,fitDone=false;
const marks=new Map(),points=new Map();
const kind=()=>document.querySelector('input[name=kind]:checked').value;
const normalized=s=>String(s??'').trim().normalize('NFKC').toLowerCase();
function matches(s){
 if(s.district!==nodes.district.value||s.stage!==nodes.stage.value||String(s.year)!==nodes.year.value)return false;
 if(kind()!=='all'&&s.ownership!==kind())return false;
 const q=normalized(nodes.q.value).split(/\s+/).filter(Boolean);
 const feed=[s.feeder,...s.campuses.map(c=>c.feeder)].filter(Boolean).flatMap(f=>[f.lottery,f.paired]);
 const raw=[s.name,s.type,...s.campuses.flatMap(c=>[c.name,c.address]),...feed].map(normalized).join(' ');
 return q.every(v=>raw.includes(v));
}
function renderList(){
 const visible=pack.filter(matches);
 nodes.count.textContent=visible.length+' 所学校 · '+visible.reduce((sum,s)=>sum+s.campuses.length,0)+' 个公示校址';
 nodes.list.replaceChildren();
 if(!visible.length)append(nodes.list,el('p','没有符合条件的学校。试试缩短关键词或切换办学性质。','empty'));
 for(const s of visible){
  const b=el('button',undefined,'school-row');b.type='button';if(current && schoolKey(s)===schoolKey(current))b.setAttribute('aria-current','true');
  append(b,append(el('span',undefined,'row-head'),el('span',s.name,'row-name'),el('span',names[s.ownership],'tag '+s.ownership)),el('span',s.campuses[0].address.replace(/^上海市徐汇区/,'')+(s.campuses.length>1?' 等 '+s.campuses.length+' 个校址':''),'row-address'));
  b.addEventListener('click',()=>select(s,null,true));append(nodes.list,b);
 }
 draw(visible);
}
function fact(key,value){return append(el('div',key,'fact'),el('strong',value))}
function showFeeder(parent,f){
 if(!f)return;
 append(parent,el('p','公办入学方式：'+f.type+'（原表第 '+f.number+' 条）'));
 if(f.lottery)append(parent,el('p','原表电脑派位栏：'+f.lottery));
 if(f.paired)append(parent,el('p','原表对口入学栏：'+f.paired));
 append(parent,ref('public',f.page));
}
function renderDetail(s,wanted){
 const d=nodes.details;d.replaceChildren();
 if(!s){append(d,el('h2','学校详情'),el('p','点选学校即可查看。'));return}
 const row=append(el('div',undefined,'detail-heading'),el('h2',s.name),el('span',names[s.ownership],'tag '+s.ownership));
 append(d,row,el('p',s.districtName+' · '+s.stageName+' · '+s.type+' · '+s.year+' 年'));
 const button=el('button','复制详情链接','outline');button.type='button';
 button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);button.textContent='已复制'}catch{button.textContent='可从浏览器地址栏复制'}});
 append(d,append(el('div',undefined,'detail-actions'),button,ext(s.website,'学校官网 ↗','outline')));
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
function select(s,cid,push){
 current=s;activeCampus=cid;
 if(push){const url=new URL(location.href);url.searchParams.set('school',s.id);url.searchParams.set('district',s.district);url.searchParams.set('stage',s.stage);url.searchParams.set('year',s.year);if(cid)url.searchParams.set('campus',cid);else url.searchParams.delete('campus');history.pushState({},'',url)}
 renderDetail(s,cid);renderList();if(push){nodes.details.focus({preventScroll:true});nodes.details.scrollIntoView({block:'start'})}
}
function route(){
 const q=new URLSearchParams(location.search),s=pack.find(x=>x.id===q.get('school')&&(!q.get('district')||x.district===q.get('district'))&&(!q.get('stage')||x.stage===q.get('stage'))&&(!q.get('year')||String(x.year)===q.get('year')));if(s){nodes.stage.value=s.stage;nodes.district.value=s.district;nodes.year.value=s.year;select(s,q.get('campus'),false)}
 else{current=null;activeCampus=null;renderDetail(null);renderList()}
}
function pinFor(s){return el('span',names[s.ownership][0],'pin '+s.ownership)}
function draw(visible){
 if(!map||!mapsApi)return;
 const show=new Set(visible.map(schoolKey));const ons=[];
 for(const [key,{marker,school}] of marks){marker.setMap(show.has(schoolKey(school))?map:null);if(show.has(schoolKey(school)))ons.push(marker)}
 if(ons.length&&!fitDone){map.setFitView(ons,false,[35,35,35,35],15);fitDone=true}
 if(current){const c=activeCampus&&points.get(schoolKey(current)+'/'+activeCampus);if(c)map.setCenter(c)}
 const selectedCount=visible.reduce((a,s)=>a+s.campuses.length,0);
 $('#map-status').textContent='显示 '+ons.length+' / '+selectedCount+' 个校址。标记为高德地址解析结果，不代表学区边界。'+(loaded&&ons.length<selectedCount?' 未匹配到具体门牌的校址留在列表，不在图上猜测。':'');
}
const lowNumber=t=>normalized(t).match(/\d+\s*(?:弄|号|村)/g)||[];
function precise(c,o){
 const a=normalized(o.formattedAddress), cpart=normalized(c.address), nums=lowNumber(cpart);
 if(!a.includes('徐汇区')||!nums.length||!nums.every(n=>a.includes(n.replace(/\s+/g,''))))return false;
 const street=cpart.replace(/^上海市徐汇区/,'').match(/^\D{2,}(?=\d)/)?.[0];
 return !!street&&a.includes(street)&&!!o.location&&/门牌|兴趣点|号/.test(o.level||'');
}
function callGeocoder(g,address){
 return new Promise(resolve=>{
  const timeout=setTimeout(()=>resolve([]),6000);
  g.getLocation(address,(status,result)=>{clearTimeout(timeout);resolve(status==='complete'&&Array.isArray(result?.geocodes)?result.geocodes:[])});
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
 await new Promise(resolve=>{const timer=setTimeout(resolve,1800);map.on('complete',()=>{clearTimeout(timer);resolve()})});
 $('#map-message').hidden=true;
 const g=new mapsApi.Geocoder({city:'上海市'});
 // Sequential queries avoid bursting upstream service rate limits. Only school addresses, never visitor data.
 const token=++generation;
 for(const s of pack)for(const c of s.campuses){
  if(generation!==token)return;
  if(c.position?.coordinate==='gcj02'){addMark(s,c,c.position.value);continue}
  const all=await callGeocoder(g,c.address);
  const o=all.find(x=>precise(c,x));if(o)addMark(s,c,o.location);
  if((marks.size&&marks.size%4===0)||marks.size===1){fitDone=false;draw(pack.filter(matches))}
  await new Promise(resolve=>setTimeout(resolve,140));
 }
 loaded=true;fitDone=false;draw(pack.filter(matches));
}
listOptions();writeSources();
nodes.q.addEventListener('input',()=>{fitDone=false;renderList()});
for(const n of [nodes.district,nodes.stage,nodes.year,$('#ownership')])n.addEventListener('change',()=>{fitDone=false;renderList()});
window.addEventListener('popstate',route);route();
loadMaps().catch(()=>{
 $('#map').hidden=true;$('#map-message').hidden=false;
 $('#map-title').textContent='暂时无法加载高德地图';
 $('#map-help').textContent='请稍后再试。学校列表、筛选、资料原文和高德跳转仍然可用。';
});
