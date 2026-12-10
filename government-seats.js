import {hrefOk} from './catalog.js';

export const seatPolicy={url:'https://edu.sh.gov.cn/zcjd_2026nshsywjyjdxxzsrxzcjd/20260626/3bfdcd093f8f4bbfab302b5e24a7af7d.html',title:'上海市教委 2026 年义务教育招生政策问答'};
export const seatFilters={all:'不限',yes:'含已纳入购买的学位',no:'官方明确未纳入',unknown:'尚未核实'};
const normalize = name => String(name).normalize('NFKC').replace(/\s+/g,'');
const statuses=new Set(['yes','no']);
export function seatMatches(s,filter,index){return filter==='all'||seatInfo(s,index).status===filter}
export function seatInfo(s,index){
 if(s.ownership!=='private'||!['primary','junior'].includes(s.stage))return {status:'na',label:'不适用',entries:[]};
 const entries=index?.[s.district+'/'+s.stage+'/'+normalize(s.name)];
 if(Array.isArray(entries)){
  const valid=entries.filter(e=>e?.year===2026&&hrefOk(e.source)&&statuses.has(e.status)&&['school','plan'].includes(e.scope)&&(e.scope==='school'||typeof e.label==='string'));
  if(valid.length){
   // A negative marked on one plan is not evidence that no plan can qualify.
   const yes=valid.filter(e=>e.status==='yes'), no=valid.filter(e=>e.status==='no');
   if(yes.length&&no.some(e=>e.scope==='school'))return {status:'unknown',label:'公示口径需核对',entries:valid};
   if(yes.length){
    const specific=yes.every(e=>e.scope==='plan')||no.length;
    return {status:'yes',label:specific?'部分计划有标注':'纳入购买范围',entries:valid};
   }
   if(no.some(e=>e.scope==='school'))return {status:'no',label:'明确未纳入',entries:valid};
   if(no.length)return {status:'unknown',label:'仅部分计划有不纳入标注',entries:valid};
  }
 }
 if(s.year===2026&&typeof s.plan?.purchased==='boolean'){
  const status=s.plan.purchased?'yes':'no';
  return {status,label:s.plan.purchased?'纳入购买范围':'明确未纳入',entries:[{scope:'school',status,source:'https://www.xuhui.gov.cn/egov/uploads/info/6/3/636830a8fb53051.pdf#page='+s.plan.page,year:2026}]};
 }
 const flag=s.fields?.['2026年政府购买学位'];
 const source=s.citations?.find(x=>x.year===2026&&hrefOk(x.url)&&/民办.*招生/.test(x.title));
 if(source&&['是','否'].includes(flag)){
  const status=flag==='是'?'yes':'no';
  return {status,label:flag==='是'?'纳入购买范围':'明确未纳入',entries:[{scope:'school',status,source:source.url,year:2026}]};
 }
 return {status:'unknown',label:'尚未核实',entries:[]};
}
