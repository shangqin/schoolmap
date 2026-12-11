import {districtContextSupplement} from './data/verified-20261211.js';
import {computed,officialHref,rankings,rateText,score} from '../gaokao/logic.js?v=20261211';
const districts='黄浦区 徐汇区 长宁区 静安区 普陀区 虹口区 杨浦区 闵行区 宝山区 嘉定区 浦东新区 金山区 松江区 青浦区 奉贤区 崇明区'.split(' ');
const $=s=>document.querySelector(s);
const el=(tag,text=null,cl=null)=>{const n=document.createElement(tag);if(text!==null)n.textContent=text;if(cl)n.className=cl;return n};
const add=(n,...parts)=>{n.append(...parts);return n};
const fmt=new Intl.NumberFormat('zh-CN');
const quantity=(r,k)=>score(r[k])?(r.approx?.includes(k)?'约 ':'')+fmt.format(r[k]):'—';
const opts=(node,x)=>node.replaceChildren(...x.map(([v,t])=>{const o=el('option',t);o.value=v;return o}));
function refs(list){return add(el('ul',null,'policy-links'),...list.filter(x=>officialHref(x.url)).map(s=>{const a=el('a',s.title+' ↗');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';return add(el('li'),a)}));}
function context(r){return add(el('td',null,'stats-context'),el('p',r.scope),...(r.note?[el('p',r.note)]:[]),add(el('details'),el('summary','查看官方来源'),refs(r.sources||[])))}
function table(headers,body){return add(el('table',null,'stats-table'),add(el('thead'),add(el('tr'),...headers.map(h=>{const th=el('th',h);th.scope='col';return th}))),add(el('tbody'),...body));}
const td=x=>el('td',x,'num'+(x==='—'?' stats-missing':''));
function rate(r,key){
 const direct=key==='admitted'?r.totalRate:r.reportedRate;
 if(typeof direct==='number')return rateText(direct)+(r.rateScope==='forecast'?'（预计）':'（官方公布）');
 for(const denominator of ['examinees','registrations']){const n=computed(r,key,denominator);if(n!==null)return rateText(n)+(denominator==='examinees'?'（占实考）':'（占报名）')}
 return '—';
}
const region=$('#region'),year=$('#year'), rankYear=$('#rank-year'), rankDen=$('#rank-den');
let rows=[];
function stats(){
 const selected=rows.filter(r=>(region.value==='all'||r.region===region.value)&&(year.value==='all'||r.year===Number(year.value)));
 const root=$('#stats-table');root.replaceChildren();
 $('#stats-status').textContent=selected.length?'已找到 '+selected.length+' 条官方记录。空格表示未核实。':'未核实该区、该年份的可引用数据。不会以招生计划或分数线补值。';
 if(!selected.length)return;
 root.append(table(['地区／年度','报名人数','实考人数','实际普高录取','高中阶段总录取','普高录取率','高中阶段总录取率','统计口径及出处'],selected.map(r=>add(el('tr'),el('th',r.region+' · '+r.year),...['registrations','examinees','undergraduate','admitted'].map(k=>td(quantity(r,k))),td(rate(r,'undergraduate')),td(rate(r,'admitted')),context(r)))));
}
function rank(){
 const ranked=rankings(rows,Number(rankYear.value),rankDen.value,districts);
 const root=$('#rank-table');root.replaceChildren();
 $('#rank-status').textContent=ranked.length?'仅比较符合口径的样本，不是 16 区完整排名。':'暂未核实至少两个同年同口径的区级实际普高录取率，不生成榜单。全市数据不参与区排序。';
 for(const g of ranked)root.append(el('h3',g.group),table(['样本名次','报名区','普高录取率','实际普高录取','同口径分母','官方出处'],g.list.map((v,i)=>add(el('tr'),td(String(i+1)),el('th',v.region),td(rateText(v.rate)),td(quantity(v.r,'undergraduate')),td(quantity(v.r,rankDen.value)),context(v.r)))));
}
for(const n of [region,year])n.addEventListener('change',stats);for(const n of [rankYear,rankDen])n.addEventListener('change',rank);
opts(region,[['全市','上海全市'],['all','全市与各区'],...districts.map(x=>[x,x])]);opts(year,[['all','全部年份']]);
fetch(new URL('./data/official.json?v=20261211',import.meta.url)).then(r=>{if(!r.ok)throw Error('data');return r.json();}).then(x=>{
 rows=[...x,...districtContextSupplement].sort((a,b)=>b.year-a.year);const years=[...new Set(rows.map(r=>r.year))].sort((a,b)=>b-a),optsYears=years.map(x=>[x,String(x)]);
 opts(year,[['all','全部年份'],...optsYears]);opts(rankYear,optsYears);
 const p=new URLSearchParams(location.search);if([...region.options].some(o=>o.value===p.get('region')))region.value=p.get('region');
 stats();rank();
}).catch(()=>{$('#stats-status').textContent='中考统计暂时无法加载。请重试。'});

fetch(new URL('./data/school-supply.json?v=20261211',import.meta.url)).then(r=>{if(!r.ok)throw Error('supply');return r.json();}).then(x=>{
 $('#supply-status').textContent=x.length?'2025 学年 · 上海全市及 16 区。':'尚未核实学校供给表。';
 if(x.length)$('#supply-table').append(table(['学校统计地区','学年','普高学校招生','来源与口径'],x.map(r=>add(el('tr'),el('th',r.region),td(r.year),td(quantity(r,'schoolEnrollments')),context(r)))));
}).catch(()=>{$('#supply-status').textContent='学校供给表暂未加载。'});
