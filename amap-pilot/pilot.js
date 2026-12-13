const $=id=>document.getElementById(id);
const set=(id,t)=>{$(id).textContent=t};
let started=false;
$('test').addEventListener('submit',async e=>{
 e.preventDefault();if(started)return;
 const key=$('key').value.trim();let url;
 try{url=new URL($('worker').value.trim())}catch{}
 if(!/^[A-Za-z0-9_-]{8,128}$/.test(key)||!url||url.protocol!=='https:'||!/^schoolmap-amap-pilot\.[a-z0-9-]+\.workers\.dev$/.test(url.hostname)||url.port||url.username||url.password||url.search||url.hash||url.pathname!=='/'){
  set('sdk','底图：请填 Schoolmap 网页 Key 和 schoolmap-amap-pilot 的 workers.dev 根地址。');return;
 }
 started=true;$('test').querySelector('button').disabled=true;
 set('sdk','底图：加载中…');set('pin','校址：正在查询百色路 231 号…');
 const serviceHost=url.origin+'/_AMapService';
 window._AMapSecurityConfig={serviceHost};
 const geocode=fetch(serviceHost+'/v3/geocode/geo',{signal:AbortSignal.timeout(11000)}).then(async res=>{
  const obj=await res.json();
  if(!res.ok)throw Error(obj.error+(obj.code?' '+obj.code:''));
  if(obj.address!=='上海市徐汇区百色路231号'||obj.coords?.length!==2||!obj.coords.every(Number.isFinite))throw Error('地址或坐标无效');
  set('pin','校址：高德已返回百色路 231 号的精确匹配；等待地图放置标记。');return obj;
 }).catch(err=>{set('pin','校址：未通过（'+err.message+'）。');return null});
 try{
  await new Promise((ok,no)=>{
   const timer=setTimeout(()=>no(Error('地图 SDK 加载超时')),14000);
   const tag=document.createElement('script');tag.src='https://webapi.amap.com/maps?v=2.0&key='+encodeURIComponent(key);
   tag.onload=()=>{clearTimeout(timer);window.AMap?.Map?ok():no(Error('地图 SDK 未就绪'))};
   tag.onerror=()=>{clearTimeout(timer);no(Error('无法加载高德 SDK'))};document.head.append(tag);
  });
  const api=window.AMap,map=new api.Map('map',{viewMode:'2D',center:[121.44,31.15],zoom:14});
  let finished=false;
  map.on('complete',()=>{finished=true;set('sdk','底图：高德报告加载完成，请目视确认道路和建筑可见。')});
  setTimeout(()=>{if(!finished)set('sdk','底图：未收到加载完成事件，请检查页面显示及控制台错误。')},12000);
  const result=await geocode;if(!result)return;
  const marker=new api.Marker({position:result.coords,title:result.label,anchor:'bottom-center'});
  map.add(marker);map.setZoomAndCenter(17,result.coords);
  marker.on('click',()=>set('pin','校址：已点中园南中学（总校） · 上海市徐汇区百色路 231 号。'));
  set('pin','校址：已放置园南中学标记，请点击验证。');
 }catch(err){set('sdk','底图：未通过（'+err.message+'）。')}
},{once:false});
