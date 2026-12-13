import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';

const origin='https://shangqin.github.io';
const path='/_AMapService/v3/geocode/geo';
const params=new Set(['address','city','extensions','output','callback','key','platform','appname','sdkversion','logversion','s','type','language']);
const credential=/^[A-Za-z0-9_-]{8,128}$/;
export function makeHandler({key,secret,limit=60,dayLimit=1200,fetcher=fetch,now=Date.now}={}){
 if(!credential.test(key||'')||!credential.test(secret||''))throw Error('Both Schoolmap AMap server credentials are required');
 if(!Number.isSafeInteger(limit)||limit<1||!Number.isSafeInteger(dayLimit)||dayLimit<limit)throw Error('Invalid quota ceilings');
 let minute=-1, quota=0, day=-1, dailyQuota=0;
 return async function handler(req,res){
  let u;try{u=new URL(req.url,'http://localhost')}catch{res.writeHead(400).end();return}
  const reply=(code,body,headers={})=>res.writeHead(code,{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}).end(body);
  if(u.pathname!==path)return reply(404);
  const site=req.headers.origin===origin||(!req.headers.origin&&(()=>{try{return new URL(req.headers.referer).origin===origin}catch{return false}})());
  if(!site)return reply(403);
  const cors={'Access-Control-Allow-Origin':origin,'Vary':'Origin'};
  if(req.method==='OPTIONS')return reply(204,null,{...cors,'Access-Control-Allow-Methods':'GET, OPTIONS'});
  if(req.method!=='GET')return reply(405,null,{...cors,Allow:'GET, OPTIONS'});
  const q=u.searchParams,address=q.get('address'),city=q.get('city'),callback=q.get('callback');
  if(req.url.length>3200||q.getAll('key').length!==1||q.get('key')!==key||!address||address.length>140||q.getAll('address').length!==1||address.includes('|')||(city&&city.length>24)||(callback&&!/^[A-Za-z_$][\w$.]{0,127}$/.test(callback))||
      [...q.keys()].some(k=>!params.has(k)||q.getAll(k).length!==1)){
   return reply(400,null,cors);
  }
  const tick=now(), slot=Math.floor(tick/60000), date=Math.floor(tick/86400000);
  if(slot!==minute){minute=slot;quota=0}
  if(date!==day){day=date;dailyQuota=0}
  if(quota>=limit||dailyQuota>=dayLimit)return reply(429,null,cors);
  quota++;dailyQuota++;
  const upstream=new URL('https://restapi.amap.com/v3/geocode/geo');
  upstream.search=q.toString();upstream.searchParams.set('jscode',secret);
  try{
   const r=await fetcher(upstream,{headers:{Referer:origin+'/'},redirect:'error',signal:AbortSignal.timeout(5000)});
   if(!r.ok)return reply(502,null,cors);
   // Do not forward provider headers or redirects. The security code stays server-side.
   const body=await r.text();
   if(body.length>1048576||body.includes(secret))return reply(502,null,cors);
   return reply(200,body,{...cors,'Content-Type':callback?'application/javascript; charset=utf-8':'application/json; charset=utf-8'});
  }catch{return reply(502,null,cors)}
 };
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const server=createServer(makeHandler({
  key:process.env.SCHOOLMAP_AMAP_WEB_KEY,
  secret:process.env.SCHOOLMAP_AMAP_SECURITY_CODE,
  limit:Number(process.env.SCHOOLMAP_AMAP_PER_MINUTE||60),
  dayLimit:Number(process.env.SCHOOLMAP_AMAP_PER_DAY||1200),
 }));
 server.listen(Number(process.env.PORT||8787),'127.0.0.1');
}
