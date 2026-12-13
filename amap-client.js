import mapConfig from './map-config.js';
export const hasMapConfig=()=>Boolean(mapConfig.webKey&&mapConfig.serviceHost);
export async function openAmap(container,{city,center,zoom=12,onLoading=()=>{}}){
 if(!hasMapConfig())return null;
 const u=new URL(mapConfig.serviceHost);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!u.pathname.endsWith('/_AMapService'))throw Error('Invalid AMap security proxy');
 window._AMapSecurityConfig={serviceHost:u.href};
 onLoading();
 await new Promise((resolve,reject)=>{
  const callback='schoolMapAmapReady',script=document.createElement('script');
  const done=error=>{clearTimeout(timer);delete window[callback];if(error){script.remove();reject(error)}else resolve()};
  const timer=setTimeout(()=>done(Error('AMap SDK timeout')),12000);
  window[callback]=()=>done();
  script.onerror=()=>done(Error('AMap SDK unavailable'));
  const query=new URLSearchParams({v:'2.0',key:mapConfig.webKey,callback,plugin:'AMap.Geocoder'});
  script.src='https://webapi.amap.com/maps?'+query;document.head.append(script);
 });
 const api=window.AMap;
 if(!api?.Map||!api?.Geocoder||!api?.Marker)throw Error('AMap API unavailable');
 container.hidden=false;
 let map;
 try{
  map=new api.Map(container.id,{zoom,center,viewMode:'2D'});
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('AMap basemap timeout')),10000);
   map.on('complete',()=>{clearTimeout(timer);resolve()});
  });
  return {api,map,geocoder:new api.Geocoder({city})};
 }catch(error){map?.destroy?.();container.hidden=true;throw error}
}
export function geocode(g,address){
 return new Promise(resolve=>{
  const timer=setTimeout(()=>resolve(null),6000);
  g.getLocation(address,(status,result)=>{
   clearTimeout(timer);
   resolve(status==='complete'&&Array.isArray(result?.geocodes)?result.geocodes:status==='no_data'?[]:null);
  });
 });
}
