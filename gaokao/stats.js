import {provinceSupplement} from './data/verified-20261211.js';
import {provinces,metrics,score,pct,officialHref,computed,rankings,rateText} from './logic.js?v=20261211';
const $=s=>document.querySelector(s);
const el=(tag,text=null,cl=null)=>{const n=document.createElement(tag);if(text!==null)n.textContent=text;if(cl)n.className=cl;return n};
const add=(node,...items)=>{node.append(...items);return node};
const human=new Intl.NumberFormat('zh-CN');
function count(n,approx=false){return score(n)?(approx?'约 ':'')+human.format(n):'—'}
function link(raw,title){const url=officialHref(raw);if(!url)return el('span',title);const a=el('a',title,'source-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function refs(s){return add(el('ul',null,'policy-links'),...(s||[]).filter(x=>officialHref(x.url)).map(x=>add(el('li'),link(x.url,x.title+' ↗'))))}
function opts(tag,a){tag.replaceChildren(...a.map(([v,t])=>{const o=el('option',t);o.value=v;return o}))}
function t(headers,rows){
 const tab=el('table',null,'stats-table');
 tab.append(add(el('thead'),add(el('tr'),...headers.map(h=>{const th=el('th',h);th.scope='col';return th}))),add(el('tbody'),...rows));
 return tab;
}
function ncell(v){return el('td',v,'num'+(v==='—'?' stats-missing':''))}
function context(r){
 const p=add(el('td',null,'stats-context'),el('p',r.scope||'统计口径待补'),...(r.note?[el('p',r.note)]:[]));
 p.append(add(el('details'),el('summary','查看官方原文'),refs(r.sources)));
 return p;
}
const region=$('#region'),year=$('#year'), rankYear=$('#rank-year'), den=$('#rank-den'), uni=$('#uni-select'), uniR=$('#uni-region');
const provOpts=provinces.map(s=>[s,s]);const allRegion=[['all','所有地区'],...provOpts];
let rows=[], institutions=[], sources=[];
function renderStats(){
 const picked=rows.filter(r=>(region.value==='all'||r.region===region.value)&&(year.value==='all'||String(r.year)===year.value));
 $('#data-status').textContent=picked.length?'显示 '+picked.length+' 条已核实记录。空格不代表 0。':'尚未核实选定地区、年份的官方数据。缺项不估算。';
 $('#stat-table').replaceChildren();
 if(!picked.length)return;
 $('#stat-table').append(t(['地区／年份','报名人数','实考人数','总录取','本科录取','一本','二本','总录取率','本科录取率','口径及官方原文'],picked.map(r=>{
  const match=num=>{
   if(num==='admitted'&&typeof r.reportedRate==='number')return rateText(r.reportedRate)+'（官方）';
   for(const d of ['examinees','registrations']){const rate=computed(r,num,d);if(rate!==null)return rateText(rate)+(d==='examinees'?'（占实考）':'（占报名）')}
   return '—';
  };
  return add(el('tr'),el('th',r.region+' · '+r.year),...metrics.map(k=>ncell(k==='examinees'&&score(r.examAnnouncement)&&!score(r[k])?count(r.examAnnouncement,true)+'（参考规模公告）':count(r[k],r.approx?.includes(k)))),ncell(match('admitted')),ncell(match('undergraduate')),context(r));
 })));
}
function renderRank(){
 const gs=rankings(rows,Number(rankYear.value),den.value), root=$('#rank-table');
 root.replaceChildren();
 $('#rank-status').textContent=gs.length?'只在各组已核实的省级样本之间排序，不是全国完整榜。':'当前没有至少两个同年、同口径且分子分母都已核实的省级地区，暂不生成排名。';
 for(const g of gs){
  const rr=g.list.map((x,i)=>add(el('tr'),ncell(String(i+1)),el('th',x.region),ncell(rateText(x.rate)),ncell(count(x.r.undergraduate)),ncell(count(x.r[den.value])),context(x.r)));
  root.append(el('h3',g.group+' · '+g.list.length+' 个地区'),t(['样本名次','地区','本科录取率','实际本科录取','选定分母','口径及官方原文'],rr));
 }
}
function renderUni(){
 const selected=institutions.filter(r=>(uni.value==='all'||r.school===uni.value)&&(uniR.value==='all'||r.region===uniR.value));
 $('#uni-status').textContent=selected.length?'显示 '+selected.length+' 条已核实记录；计划列不计入录取率。':'尚无符合筛选的官方分省记录；下方仍可打开官方招生入口。';
 $('#uni-table').replaceChildren();
 if(selected.length)$('#uni-table').append(t(['学校','地区／年份','实际录取','公布计划','占同口径考生','官方原文'],selected.map(x=>{
  const same=x.denominatorVerified===true&&score(x.denominator)?pct(x.admitted,x.denominator):null;
  return add(el('tr'),el('th',x.school),ncell(x.region+' · '+x.year),ncell(count(x.admitted,x.approx?.includes('admitted'))),ncell(count(x.planned)),ncell(rateText(same)),context(x));
 })));
}
async function start(){
 opts(region,[['全国','全国历史样本'],...allRegion]);opts(uniR,allRegion);opts(year,[['all','全部年份']]);opts(rankYear,[]);
 opts(uni,[['all','全部高校'],['清华大学','清华大学'],['北京大学','北京大学']]);
 try{
  const r=await fetch(new URL('./data/official.json?v=20261211',import.meta.url));if(!r.ok)throw Error('stats');
  const x=await r.json();rows=[...x.stats,...provinceSupplement].sort((a,b)=>b.year-a.year||a.region.localeCompare(b.region,'zh-CN'));institutions=x.universities;sources=x.universitySources;
  const years=[...new Set(rows.map(x=>x.year))].sort((a,b)=>b-a),allYears=years.map(s=>[s,String(s)]);
  opts(year,[['all','全部年份'],...allYears]);opts(rankYear,allYears.filter(([y])=>rows.some(x=>x.year===y&&x.region!=='全国')));
  const names=[...new Set(['清华大学','北京大学',...institutions.map(r=>r.school)])];
  opts(uni,[['all','全部高校'],...names.map(n=>[n,n])]);
  $('#uni-sources').append(...sources.map(s=>add(el('article',null,'policy-card'),el('h3',s.title),el('p',s.text),refs(s.sources))));
  const s=new URLSearchParams(location.search);if([...region.options].some(o=>o.value===s.get('region')))region.value=s.get('region');
  renderStats();renderRank();renderUni();
 }catch{$('#data-status').textContent='统计资料未成功加载，请重试。';}
}
for(const x of [region,year])x.addEventListener('change',renderStats);
for(const x of [rankYear,den])x.addEventListener('change',renderRank);
for(const x of [uni,uniR])x.addEventListener('change',renderUni);
start();
