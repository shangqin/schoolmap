const SITE='https://shangqin.github.io';
const LABEL='上海市园南中学（总校）';
const ADDRESS='上海市徐汇区百色路231号';
const PATH='/_AMapService/v3/geocode/geo';
const KEY=/^[A-Za-z0-9_-]{8,128}$/;
let slot=0,count=0;
const cors={'Access-Control-Allow-Origin':SITE,'Vary':'Origin'};
function json(data,status=200,headers={}){
 return new Response(data===null?null:JSON.stringify(data),{status,headers:{
  'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff',...headers
 }});
}
export function resolveCampus(data){
 if(data?.status!=='1'||!Array.isArray(data.geocodes))return null;
 for(const g of data.geocodes){
  const municipality=g.city==='上海市'||(g.province==='上海市'&&(g.city===''||g.city==null||Array.isArray(g.city)&&!g.city.length));
  if(!municipality||g.district!=='徐汇区'||
     !String(g.formatted_address||'').endsWith('百色路231号')||
     !['门牌号','兴趣点'].includes(g.level))continue;
  const coords=String(g.location||'').split(',').map(Number);
  if(coords.length===2&&coords[0]>=121.34&&coords[0]<=121.49&&coords[1]>=31.10&&coords[1]<=31.24)return coords;
 }
 return null;
}
export async function handle(req,env,upstreamFetch=fetch){
 const u=new URL(req.url);
 if(u.pathname==='/health'&&req.method==='GET')return json({service:'schoolmap-amap-pilot',ready:KEY.test(env.SCHOOLMAP_AMAP_WEB_KEY||'')&&KEY.test(env.SCHOOLMAP_AMAP_SECURITY_CODE||'')});
 if(u.pathname!==PATH)return json({error:'NOT_FOUND'},404);
 if(req.headers.get('Origin')!==SITE)return json({error:'ORIGIN_NOT_ALLOWED'},403);
 if(req.method==='OPTIONS')return json(null,204,{...cors,'Access-Control-Allow-Methods':'GET, OPTIONS'});
 if(req.method!=='GET')return json({error:'METHOD_NOT_ALLOWED'},405,{...cors,Allow:'GET, OPTIONS'});
 if(u.search)return json({error:'FIXED_SCHOOL_ONLY'},400,cors);
 if(!KEY.test(env.SCHOOLMAP_AMAP_WEB_KEY||'')||!KEY.test(env.SCHOOLMAP_AMAP_SECURITY_CODE||''))return json({error:'CONFIG_MISSING'},503,cors);
 const now=Math.floor(Date.now()/60000);
 if(slot!==now){slot=now;count=0}
 // Per-isolate cap, not a global quota. Limit the pilot in the AMap account as well.
 if(count>=12)return json({error:'PILOT_RATE_LIMIT'},429,cors);
 count++;
 const endpoint=new URL('https://restapi.amap.com/v3/geocode/geo');
 endpoint.search=new URLSearchParams({key:env.SCHOOLMAP_AMAP_WEB_KEY,jscode:env.SCHOOLMAP_AMAP_SECURITY_CODE,address:ADDRESS,city:'310000',output:'JSON'});
 try{
  const res=await upstreamFetch(endpoint,{headers:{Referer:SITE+'/'},redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!res.ok)return json({error:'AMAP_HTTP',httpStatus:res.status},502,cors);
  const data=await res.json();
  if(data?.status!=='1'){
   const code=String(data?.infocode||'');
   return json({error:'AMAP_REJECTED',code:/^\d{5}$/.test(code)?code:undefined},502,cors);
  }
  const coords=resolveCampus(data);
  return coords?json({label:LABEL,address:ADDRESS,coords},200,cors):json({error:'ADDRESS_NOT_CONFIRMED'},422,cors);
 }catch(e){return json({error:e?.name==='TimeoutError'||e?.name==='AbortError'?'AMAP_TIMEOUT':'UPSTREAM_FAILURE'},502,cors)}
}
export default {fetch(req,env){return handle(req,env)}};
