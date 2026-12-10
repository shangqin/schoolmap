export const districts={huangpu:'黄浦区',xuhui:'徐汇区',changning:'长宁区',jingan:'静安区',putuo:'普陀区',hongkou:'虹口区',yangpu:'杨浦区',minhang:'闵行区',baoshan:'宝山区',jiading:'嘉定区',pudong:'浦东新区',jinshan:'金山区',songjiang:'松江区',qingpu:'青浦区',fengxian:'奉贤区',chongming:'崇明区'};
export const stages={kindergarten:'幼儿园',primary:'小学',junior:'初中',high:'高中'};
export const districtLabels={...districts,municipal:'市属学校（所在区待核）'};
export const districtKey=value=>['municipal','上海市','市属'].includes(value)?'municipal':Object.keys(districts).find(id=>id===value||districts[id]===value||districts[id].replace(/(?:新区|区)$/,'')===value);
export function hrefOk(value){try{const u=new URL(value);return typeof value==='string'&&u.protocol==='https:'&&!!u.hostname&&!u.username&&!u.password}catch{return false}}
const nameKey=name=>name.normalize('NFKC').replace(/\s/g,'');
const validSources=list=>Array.isArray(list)?list.filter(x=>hrefOk(x?.url)&&typeof x.title==='string'):[];
const accessRank={pending:0,partial:1,verified:2};
export function buildCatalog(natives,packs){
 const rows=natives.slice(), coverage=new Map(), cells=new Map(), keys=new Map();
 const index=(s)=>[s.district,s.stage,nameKey(s.name)].join('/');
 const cell=(d,stage)=>[d,stage].join('/');
 for(const s of rows)keys.set(index(s),s);
 for(const [stage,pack] of Object.entries(packs)){
  if(!stages[stage]||!pack)continue;
  for(const o of pack.coverage||[]){
   const d=districtKey(o.district),sources=validSources(o.sources);if(!d)continue;
   const k=cell(d,stage), old=coverage.get(k);
   const status=accessRank[o.status]>accessRank[old?.status||'pending']?o.status:(old?.status||'pending');
   coverage.set(k,{status,notes:[...new Set([...(old?.notes||[]),o.notes].filter(x=>typeof x==='string'&&x.trim()))],sources:dedup([...(old?.sources||[]),...sources])});
  }
  for(const r of pack.rows||[]){
   const d=districtKey(r.district), sources=validSources(r.sources);
   if(!d||r.stage!==stage||typeof r.name!=='string'||!r.name.trim()||!sources.length)continue;
   const name=r.name.trim(), key=cell(d,stage)+'/'+nameKey(name), old=keys.get(key);
   if(old&&!old.expansion)continue;
   const addresses=(Array.isArray(r.addresses)?r.addresses:[]).filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim());
   const s=old||{id:'listed-'+nameKey(name), name,district:d,districtName:districtLabels[d],stage,stageName:stages[stage],year:null,ownership:'unknown',expansion:true,campuses:[],citations:[],fields:{},articles:[]};
   if(s.ownership==='unknown'&&['public','private','other'].includes(r.ownership))s.ownership=r.ownership;
   if(!s.website&&hrefOk(r.website))s.website=r.website;
   if(r.fields&&typeof r.fields==='object'&&!Array.isArray(r.fields))s.fields={...r.fields,...s.fields};
   if(Array.isArray(r.articles))s.articles=dedup([...s.articles,...validSources(r.articles)]);
   s.citations=dedup([...s.citations,...sources]);
   const publishedCampusNames=Array.isArray(s.fields.campuses)?new Map(s.fields.campuses.filter(c=>typeof c?.address==='string'&&typeof c.name==='string').map(c=>[c.address.trim(),c.name.trim()])):new Map();
   const all=[...new Set([...s.campuses.map(c=>c.address),...addresses])];
   s.campuses=all.map((address,i)=>({id:'address-'+(i+1),name:publishedCampusNames.get(address)||(all.length===1?'公开校址':'公开校址 '+(i+1)),address,classes:null}));
   if(!old){keys.set(key,s);rows.push(s)}
  }
 }
 for(const s of rows){const k=cell(s.district,s.stage);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s)}
 const k=cell('xuhui','junior');
 if(natives.some(x=>x.district==='xuhui'&&x.stage==='junior'))coverage.set(k,{status:'verified',notes:['2026 年徐汇初中详细公示已录入。'],sources:coverage.get(k)?.sources||[]});
 return {rows,coverage,cells};
}
function dedup(sources){return [...new Map(sources.map(x=>[[x.url,x.page,x.year].join('/'),x])).values()]}
