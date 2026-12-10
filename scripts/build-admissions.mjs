import fs from 'node:fs';
import {districts,stages,districtKey,hrefOk,buildCatalog} from '../catalog.js';
import {recordKey} from '../admissions.js';
import {schools} from '../data/xuhui-2026-junior.js';

const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const files=process.argv.slice(2);
if(!files.length)throw Error('Pass official-source normalized JSON exports as arguments.');
const pack=buildCatalog(schools,Object.fromEntries(Object.keys(stages).map(stage=>[stage,read('data/expansion/'+stage+'.json')]))).rows;
const norm=s=>String(s??'').normalize('NFKC').replace(/\s+/g,'');
const alt=(s,d,st)=>{
 const n=norm(s),label=districts[d]||'';
 return n.replace(/^上海市?/,'').replace(new RegExp('^'+label),'').replace(st==='primary'?/\(小学部\)$/:st==='junior'?/\(初中部\)$/:/有限公司$/,'');
};
const group=new Map(), output=new Map(), sources=new Map(), unmatched=new Map();
for(const s of pack){const k=s.district+'/'+s.stage;if(!group.has(k))group.set(k,[]);group.get(k).push(s)}
const aliases=fs.existsSync('scripts/admissions-aliases.json')?read('scripts/admissions-aliases.json'):{};
const expanded=files.flatMap(f=>read(f)).flatMap(r=>{
 const joint='上海市青浦区徐泾第一小学、上海市青浦区徐泾第二小学';
 return r.district==='青浦区'&&r.stage==='primary'&&r.name===joint?joint.split('、').map(name=>({...r,name,note:[r.note,'官方原表同列徐泾一小、徐泾二小；不代表确定分配到其中一所。'].filter(Boolean).join(' ')})):[r];
});
for(const r of expanded){
 const d=districtKey(r.district),isCatch=typeof r.scope==='string',g=[d,r.stage].join('/');
 if(!d||!stages[r.stage]||!r.name||(typeof r.summary!=='string'&&(!hrefOk(r.source)||r.year!==2026)))throw Error('Invalid normalized row: '+JSON.stringify(r));
 const name=aliases[[d,r.stage,norm(r.name)].join('/')]||r.name;
 const isProfile=typeof r.summary==='string';
 const eligible=(group.get(g)||[]).filter(s=>!isCatch||s.ownership==='public');
 let found=eligible.filter(s=>norm(s.name)===norm(name));
 if(!found.length)found=eligible.filter(s=>alt(s.name,d,r.stage)===alt(name,d,r.stage));
 if(r.stage==='high'&&found.length>1){
  const match=r.source.match(/\/(\d{6})\.pdf(?:[#?]|$)/)?.[1];
  if(match){const exact=found.filter(s=>String(s.fields.schoolCode||s.fields['学校招生代码'])===match);if(exact.length)found=exact;}
 }
 if(found.length!==1){const u=[isCatch?'catch':isProfile?'profile':'fee',g,r.name].join(' / ');unmatched.set(u,(unmatched.get(u)||0)+1);continue;}
 if(isCatch&&(!r.scope.trim()||!r.type))continue;
 if(!isCatch&&!isProfile&&(!r.items?.length||r.items.some(i=>!i.label||!i.value)))continue;
 const k=recordKey(found[0]), o=output.get(k)||{catchment:[],fees:[]};
 output.set(k,o);
 if(isProfile){
  if(!Array.isArray(r.sources)||!r.sources.some(x=>hrefOk(x?.url)&&typeof x.title==='string'))throw Error('School profile missing valid public sources');
  const {summary,features,outcomes,tier,reputation,sources}=r;o.profile={summary,features,outcomes,tier,reputation,sources};continue;
 }
 const x={year:r.year,source:r.source,...(r.note?{note:r.note}:{})};
 if(isCatch){
  const type=r.type,geographic=/小区|地段|区域|门牌|居委|居住|社区|路牌|街道|户籍地址/.test(type)&&!/小学对口|直升|派位|特殊教育|简章|查阅/.test(type);
  const row=o.catchment.find(c=>c.type===type&&c.year===r.year&&c.source===r.source&&c.note===r.note);
  if(row){if(!row.scopes.includes(r.scope.trim()))row.scopes.push(r.scope.trim())}
  else o.catchment.push({...x,type,geographic,scopes:[r.scope.trim()]});
  const dSource=sources.get(g)||new Set();dSource.add(r.source);sources.set(g,dSource);
 }else{
  const prior=o.fees.find(c=>c.source===r.source&&c.year===r.year&&c.note===r.note&&JSON.stringify(c.items)===JSON.stringify(r.items));
  if(!prior)o.fees.push({...x,items:r.items});
 }
}
const feeRules=read('data/fee-policy.json');
const data={schema:1,year:2026,feeRules,districtCatchmentSources:Object.fromEntries([...sources].map(([k,v])=>[k,[...v]])),schools:Object.fromEntries([...output].sort(([a],[b])=>a.localeCompare(b)))};
fs.writeFileSync('data/admissions-2026.json',JSON.stringify(data)+'\n');
const by={};let geo=0,tuition=0,fees=0,catchment=0;
for(const [key,x] of output){const [d,s]=key.split('/'),cell=by[d]??={}; const c=cell[s]??={catch:0,geo:0,fees:0,tuition:0};
 if(x.catchment.length){c.catch++;catchment++;}if(x.catchment.some(z=>z.geographic)){c.geo++;geo++;}if(x.fees.length){c.fees++;fees++;}if(x.fees.some(f=>f.items.some(i=>/学费|保育教育费|保育费/.test(i.label)))){c.tuition++;tuition++;}
}
console.log(JSON.stringify({catchment,geo,fees,tuition,by},null,2));
console.error('UNMATCHED',unmatched.size);for(const [key,n] of unmatched)console.error(n,key);
