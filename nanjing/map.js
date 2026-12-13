import {geocode,openAmap} from '../amap-client.js';

const norm=value=>String(value??'').normalize('NFKC').replace(/\s/g,'');
const districtNames=new Set(['玄武区','秦淮区','建邺区','鼓楼区','栖霞区','雨花台区','浦口区','江宁区','六合区','溧水区','高淳区']);
// Limit the first release to official campus strings with an unambiguous single street/door number.
export function verifiedDoor(s){
 if(s?.addressType!=='campus'||!districtNames.has(s.district)||!s.source?.startsWith('https://'))return null;
 const raw=norm(s.address), addr=raw.replace(/^江苏省/,'').replace(/^南京市/,'').replace(new RegExp('^'+s.district),'');
 const m=addr.match(/^([\p{Script=Han}]{2,22}(?:街道|大道|路|街|巷))([0-9]{1,5}号(?:[甲乙丙丁])?)$/u);
 if(!m)return null;
 const street=m[1].replace(/^.+?街道(?=.+)/,'');
 return {query:'南京市'+s.district+addr,street,door:m[2],district:s.district};
}
export function exactDoor(v,result){
 if(!v||!result?.location||!/^(?:门牌号|兴趣点)$/.test(result.level||''))return false;
 const full=norm(result.formattedAddress).replace(/^江苏省/,'');
 const prefix='南京市'+v.district;
 if(!full.startsWith(prefix))return false;
 const address=full.slice(prefix.length).replace(/^.+?街道(?=.+)/,'');
 return new RegExp('^'+v.street+v.door+'(?![0-9甲乙丙丁])').test(address);
}
const ownership={public:'公',private:'民',other:'其',unknown:'未'};
export function attachNanjingMap(onSelect){
 const node=document.querySelector('#nj-map'), message=document.querySelector('#nj-map-message'), title=document.querySelector('#nj-map-title'), status=document.querySelector('#nj-map-status');
 let live=null, visible=[], queue=[], running=false, fit=true, errors=false;
 const attempted=new Set(), markers=new Map();
 function draw(){
  if(!live)return;
  const show=new Set(visible.map(s=>s.id)), drawn=[];
  for(const [id,m] of markers){m.setMap(show.has(id)?live.map:null);if(show.has(id))drawn.push(m)}
  if(fit&&drawn.length)live.map.setFitView(drawn,false,[35,35,35,35],15);
  status.textContent='本页标出 '+drawn.length+' / '+visible.length+' 条。只标注官方校址中可核对的具体门牌，不显示施教区。'+(errors?' 部分查询暂时失败，可点学校详情用高德查询。':'');
 }
 async function refresh(){
  if(!live)return;
  queue=visible.map(s=>[s,verifiedDoor(s)]).filter(([s,v])=>v&&!attempted.has(s.id));
  fit=true;draw();
  if(running)return;
  running=true;
  try{
   while(queue.length){
    const [s,v]=queue.shift();attempted.add(s.id);
    const results=await geocode(live.geocoder,v.query);
    if(results===null)errors=true;
    const item=results?.find(r=>exactDoor(v,r));
    if(item){
     const pin=document.createElement('span'), own=ownership[s.ownership]?s.ownership:'unknown';
     pin.className='pin '+own;pin.textContent=ownership[own];
     const m=new live.api.Marker({position:item.location,title:s.name,content:pin,anchor:'center'});
     m.on('click',()=>onSelect(s));markers.set(s.id,m);
    }
    draw();
    await new Promise(r=>setTimeout(r,180));
   }
  }finally{running=false;fit=false}
 }
 openAmap(node,{city:'南京市',center:[118.7969,32.0603],onLoading:()=>{title.textContent='正在连接高德地图…'}}).then(result=>{
  live=result;
  if(live){message.hidden=true;return refresh()}
 }).catch(()=>{title.textContent='暂时无法加载高德地图';message.hidden=false;node.hidden=true});
 return {setVisible(rows){visible=rows;void refresh()}};
}
