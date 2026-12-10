import {hrefOk} from './catalog.js';
export const recordKey=s=>[s.district,s.stage,s.id].join('/');
const normalized=s=>String(s??'').trim().normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const entries=(o,k)=>Array.isArray(o?.[k])?o[k]:[];
export function makeAdmissions(data){
 const checked=(rows,kind)=>rows.filter(x=>x&&Number.isInteger(x.year)&&hrefOk(x.source)&&(kind==='catchment'?Array.isArray(x.scopes)&&x.scopes.length&&x.scopes.every(s=>typeof s==='string'&&s.trim()):Array.isArray(x.items)&&x.items.length&&x.items.every(s=>typeof s?.label==='string'&&typeof s?.value==='string')));
 const table=new Map();
 if(data?.schools&&typeof data.schools==='object')for(const [key,school] of Object.entries(data.schools)){
  const catchment=checked(entries(school,'catchment'),'catchment'),fees=checked(entries(school,'fees'),'fees');
  const profile=school?.profile&&typeof school.profile.summary==='string'&&entries(school.profile,'sources').some(x=>hrefOk(x?.url)&&typeof x.title==='string')?{...school.profile,sources:school.profile.sources.filter(x=>hrefOk(x?.url)&&typeof x.title==='string')}:null;
  if(catchment.length||fees.length||profile)table.set(key,{catchment,fees,profile,text:normalized(catchment.filter(x=>x.geographic).flatMap(x=>x.scopes).join('\n'))});
 }
 const rules=entries(data,'feeRules').filter(r=>r&&hrefOk(r.source)&&typeof r.text==='string'&&typeof r.title==='string'&&Array.isArray(r.stages));
 return {table,rules};
}
export function catchmentMatches(record,query){
 const words=String(query??'').trim().split(/\s+/).map(normalized).filter(Boolean);
 return !!words.length&&!!record?.text&&words.every(w=>record.text.includes(w));
}
