export const districts={'玄武区':'xuanwu','秦淮区':'qinhuai','建邺区':'jianye','鼓楼区':'gulou','栖霞区':'qixia','雨花台区':'yuhuatai','浦口区':'pukou','江宁区':'jiangning','六合区':'luhe','溧水区':'lishui','高淳区':'gaochun','江北新区':'jiangbei'};
export const stages={kindergarten:'幼儿园',primary:'小学',junior:'初中',high:'普通高中'};
export const ownerships={public:'公办',private:'民办',other:'其他',unknown:'未核实'};
export const scopeStages=new Set(['primary','junior']);
export const districtLabel=d=>d==='江北新区'?'江北新区直管区':d;
export const key=(d,st)=>d+'/'+st;
export const norm=x=>String(x??'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
export function safeURL(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
export function selectSchools(rows,{district='all',stage='all',ownership='all',q='',scopeOnly=false}={}){
 const term=String(q).trim().split(/\s+/).filter(Boolean).map(norm);
 return rows.filter(r=>{
  if(district!=='all'&&r.district!==district||stage!=='all'&&r.stage!==stage||ownership!=='all'&&r.ownership!==ownership)return false;
  if(scopeOnly&&(!scopeStages.has(r.stage)||r.scopeType!=='geographic'||!r.scope||!term.length))return false;
  const text=norm(scopeOnly?r.scope:[r.name,r.district,r.address,r.scope].filter(Boolean).join(' '));
  return term.every(x=>text.includes(x));
 });
}
export function mapURL(address){return 'https://uri.amap.com/search?'+new URLSearchParams({keyword:address,city:'320100',view:'map',callnative:'0',src:'schoolmap'});}
