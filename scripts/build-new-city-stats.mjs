import fs from 'node:fs';
import crypto from 'node:crypto';
import {districts,stages,ownerships,norm,safeURL} from '../nanjing/catalog.js';
import {officialHref,score,provinces} from '../gaokao/logic.js';
const input=process.env.OFFICIAL_EXPORTS||'/tmp';
const read=(path,fallback=[])=>fs.existsSync(input+'/'+path)?JSON.parse(fs.readFileSync(input+'/'+path)):fallback;
const write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x)+'\n');
const by=(...fields)=>(a,b)=>{for(const f of fields){const k=typeof f==='function'?f:r=>r[f];const x=k(a),y=k(b);if(typeof x==='number'&&typeof y==='number'&&x!==y)return x-y;const c=String(x??'').localeCompare(String(y??''),'zh-CN');if(c)return c}return 0};
const parts=['nj-kindergarten.json','nj-comp-central.json','nj-comp-outer.json','nj-high.json'].map(x=>read(x,{schools:[],policies:[]}));
const normalized=new Map(),policies=new Map();
for(const p of parts)for(const r of p.schools){
 if(!districts[r.district]||!stages[r.stage]||!r.name||/潘窑规划学校/.test(r.name)||!safeURL(r.source)||!Number.isInteger(r.year))continue;
 const name=r.name.trim(), district=r.district, stage=r.stage, scope=typeof r.scope==='string'?r.scope.trim():'',address=typeof r.address==='string'?r.address.trim():'';
 const id=crypto.createHash('sha256').update([district,stage,norm(name),norm(address)].join('/')).digest('hex').slice(0,16);
 const kind=stage==='kindergarten'&&r.year===2025?'2025 年民办幼儿园年检名录，不等于 2026 年招生':stage==='kindergarten'&&r.notes?'2026 年托班备案，不代表小班招生':stage==='high'?'普通高中公开招生／投档资料（不等于完整名录）':/区级预算|财政|预算/.test(scope)||/2026\/01\//.test(r.source)?'官方预算单位名录，不代表在招或完成划片':'官方学校名录或招生资料';
 const addressType=r.district==='秦淮区'&&r.stage==='junior'&&r.source.includes('5837231')?'consultation':(address?'campus':'');
 const scopeType=!scope?'':stage==='high'?'high':stage==='kindergarten'?'kindergarten':r.district==='秦淮区'&&stage==='junior'&&scope.includes('小学')?'feeder':/派位计划|电脑派位|随机派位/.test(scope)&&!/(居住小区|号楼|弄|街巷|路东|路西|门牌|施教区范围：)/.test(scope)?'lottery':'geographic';
 const note=[r.note,r.notes].flat().filter(x=>typeof x==='string'&&x.trim()).join(' ');
 const extra=(r.sourcesExtra||[]).map(x=>typeof x==='string'?x:x.url);
 const src=[r.source,r.addressVerificationSource,...extra].filter(x=>safeURL(x));
 const row={id,name,district,stage,year:r.year,ownership:ownerships[r.ownership]?r.ownership:'unknown',source:r.source,sources:[...new Set(src)],kind,...(scope?{scope,scopeType}:{}),...(address?{address,addressType}:{}),...(r.admissionCodes?.length?{codes:r.admissionCodes}:{}),...(note?{note}:{})};
 const old=normalized.get(id);
 if(!old)normalized.set(id,row);
 else {
  const current=row.year>=old.year?row:old, previous=current===row?old:row;
  normalized.set(id,{...previous,...current,sources:[...new Set([...previous.sources,...current.sources])]});
 }
}
for(const p of parts)for(const r of p.policies){
 if(districts[r.district]&&stages[r.stage]&&r.summary&&r.sources?.some(x=>safeURL(x.url)))policies.set(r.district+'/'+r.stage,{...r,sources:r.sources.filter(x=>safeURL(x.url))});
}
const sch=[...normalized.values()].sort(by(r=>Object.keys(districts).indexOf(r.district),r=>Object.keys(stages).indexOf(r.stage),'name','address'));
write('nanjing/data/schools.json',sch);write('nanjing/data/district-policy.json',[...policies.values()].sort(by('district','stage')));
const official=s=>{const u=officialHref(s?.url);if(!u||!s.title)return false;const host=new URL(u).hostname;return /\.(gov|edu)\.cn$/.test(host)||['www.zjzs.net','www.sceea.cn','www.sdzk.cn','cdn.sdzk.cn','www.sneea.cn','www.bjeea.cn'].includes(host);};
const sources=r=>Array.isArray(r.sources)&&r.sources.length>0&&r.sources.every(official);
const ga=[...read('gaokao-national.json'),...read('gaokao-provinces.json'),...read('gaokao-extra.json')].map(r=>r.region==='全国'&&r.year===1977?{...r,sources:[{title:'教育部：新中国70年高等教育改革发展历程',url:'https://www.moe.gov.cn/jyb_xwfb/s5147/201909/t20190924_400593.html'}],note:'教育部历史回顾所列约数，不把这一条与其他年份分母混算。',approx:['examinees','admitted']}:r).filter(x=>Number.isInteger(x.year)&&(x.region==='全国'||provinces.includes(x.region))&&x.scope&&sources(x)).map(r=>{
 const x={...r};
 if(r.region==='全国'&&r.year===2005||r.region==='浙江'&&[2024,2025].includes(r.year)||r.region==='陕西'&&r.year===2025){
  if(score(x.examinees)){x.examAnnouncement=x.examinees;delete x.examinees;}
 }
 if(!x.approx&&/约数|万人数|约|万余|官方.*万人/.test(r.note||''))x.approx=['registrations','examinees','admitted'];
 return x;
}).sort(by(r=>-r.year,'region'));
const universities=read('gaokao-top.json').filter(x=>x.school&&x.region&&Number.isInteger(x.year)&&x.scope&&sources(x)&&(score(x.admitted)||score(x.planned))).sort(by(r=>-r.year,'region','school','scope'));
const universitySources=[
 {title:'清华大学／北京大学招生公开入口',text:'学校公开的全国总数、官方分省计划与实际录取分开核对，不用缺失的数字作省份排名。',sources:[{title:'清华大学本科招生网',url:'https://www.admissions.tsinghua.edu.cn/'},{title:'北京大学本科招生网',url:'https://www.gotopku.cn/'}]},
 {title:'考试院公开录取材料',text:'上海零志愿是特定批次；北京分专业本科批次录取统计另有口径，不能合并为全渠道录取率。',sources:[{title:'上海市教育考试院 2026 年零志愿录取',url:'https://www.shmeea.edu.cn/page/02200/20260709/20412.html'},{title:'北京教育考试院 2025 年在京招生录取分数分布统计入口',url:'https://www.bjeea.cn/html/gkgz/tzgg/2026/0617/88221.html'}]}
];
write('gaokao/data/official.json',{stats:ga,universities,universitySources});
const base=read('sh-zhongkao-city.json'), d=read('sh-zhongkao-district.json'), supplement=JSON.parse(fs.readFileSync('zhongkao/data/history-supplement.json'));
const totals=new Map([[2004,98.4],[2006,98],[2008,97.1],[2012,96.02],[2014,96.92],[2016,98.72]]);
const city=new Map(base.filter(r=>sources(r)&&Number.isInteger(r.year)).map(r=>[r.year,r]));
for(const x of supplement){const p=city.get(x.year)||{};city.set(x.year,{...p,...x,sources:[...new Map([...(p.sources||[]),...x.sources].map(s=>[s.url,s])).values()],note:[p.note,x.note].filter(Boolean).join(' '),approx:[...new Set([...(p.approx||[]),...(x.approx||[])])]})}
const sh=[...city.values()].map(x=>({...x,...(totals.has(x.year)&&typeof x.totalRate!=='number'?{totalRate:totals.get(x.year)}:{}),...(!x.approx?.length&&/公报.*约|约|万余|近/.test(x.note||'')?{approx:['registrations','examinees','admitted']}:{} )})).concat(d.filter(x=>sources(x)&&Number.isInteger(x.year))).sort(by(r=>-r.year,'region'));
write('zhongkao/data/official.json',sh);
const supply=read('sh-zhongkao-supply.json').filter(x=>sources(x)&&score(x.schoolEnrollments));
write('zhongkao/data/school-supply.json',supply);
const cells=new Set(sch.map(r=>r.district+'/'+r.stage));
console.log(JSON.stringify({nj:{schools:sch.length,districts:new Set(sch.map(r=>r.district)).size,cells:cells.size,policies:policies.size,missing:Object.keys(districts).flatMap(d=>Object.keys(stages).filter(st=>!cells.has(d+'/'+st)).map(st=>d+'/'+st))},ga:{stats:ga.length,years:ga.filter(r=>r.region==='全国').length,provinces:new Set(ga.filter(r=>r.region!=='全国').map(r=>r.region)).size,universities:universities.length,uniRegions:new Set(universities.map(r=>r.region)).size},sh:{all:sh.length,city:sh.filter(r=>r.region==='全市').length,districts:new Set(sh.filter(r=>r.region!=='全市').map(r=>r.region)).size}}));
