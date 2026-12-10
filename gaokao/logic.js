export const provinces=['北京','天津','河北','山西','内蒙古','辽宁','吉林','黑龙江','上海','江苏','浙江','安徽','福建','江西','山东','河南','湖北','湖南','广东','广西','海南','重庆','四川','贵州','云南','西藏','陕西','甘肃','青海','宁夏','新疆'];
export const metrics=['registrations','examinees','admitted','undergraduate','first','second'];
export const score=n=>Number.isInteger(n)&&n>=0;
export const pct=(n,d)=>score(n)&&score(d)&&d>0&&n<=d?100*n/d:null;
export const officialHref=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}};
export function computed(r,num,den){
 if(!Array.isArray(r?.compatible)||!r.compatible.some(x=>x.numerator===num&&x.denominator===den&&typeof x.evidence==='string'&&x.evidence.trim()))return null;
 return pct(r[num],r[den]);
}
export function rankings(rows,year,den,regions=provinces){
 const groups=new Map();
 for(const r of rows){
  if(r.year!==year||!regions.includes(r.region)||typeof r.rankingGroup!=='string'||!r.rankingGroup.trim())continue;
  const rate=computed(r,'undergraduate',den);
  if(rate===null)continue;
  const group=groups.get(r.rankingGroup)||[];
  group.push({region:r.region,rate,r});groups.set(r.rankingGroup,group);
 }
 return [...groups].map(([group,list])=>{
  const counts=new Map();for(const x of list)counts.set(x.region,(counts.get(x.region)||0)+1);
  return {group,list:list.filter(x=>counts.get(x.region)===1).sort((a,b)=>b.rate-a.rate||a.region.localeCompare(b.region,'zh-CN'))};
 }).filter(g=>g.list.length>=2);
}
export function rateText(n){return typeof n==='number'&&Number.isFinite(n)?n.toFixed(2).replace(/\.?0+$/,'')+'%':'—'}
