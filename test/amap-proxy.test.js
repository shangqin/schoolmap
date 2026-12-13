import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {makeHandler} from '../deploy/amap-proxy/server.mjs';
test('Schoolmap proxy pins origin, endpoint and key, injects a private code and caps quota',async()=>{
 const key='test_public_key',secret='test_security_code';
 const app=createServer(makeHandler({key,secret,limit:1,dayLimit:1,now:()=>200000,fetcher:async u=>{
  assert.equal(u.origin,'https://restapi.amap.com');
  assert.equal(u.pathname,'/v3/geocode/geo');
  assert.equal(u.searchParams.get('jscode'),secret);
  return new Response('{"status":"1"}');
 }}));
 await new Promise(r=>app.listen(0,'127.0.0.1',r));
 const endpoint='http://127.0.0.1:'+app.address().port+'/_AMapService/';
 const headers={origin:'https://shangqin.github.io'};
 const query='v3/geocode/geo?key='+key+'&address='+encodeURIComponent('徐汇区罗城路128号')+'&city=上海市';
 try{
  assert.equal((await fetch(endpoint+query)).status,403);
  assert.equal((await fetch(endpoint+'v3/direction/driving',{headers})).status,404);
  assert.equal((await fetch(endpoint+query+'&jscode=attacker',{headers})).status,400);
  assert.equal((await fetch(endpoint+query+'&key=attacker',{headers})).status,400);
  assert.equal((await fetch(endpoint+query,{headers,method:'POST'})).status,405);
  assert.equal((await fetch(endpoint+query,{headers,method:'OPTIONS'})).status,204);
  const ok=await fetch(endpoint+query,{headers});
  assert.equal(ok.status,200);assert.equal(ok.headers.get('Access-Control-Allow-Origin'),headers.origin);
  assert.doesNotMatch(await ok.text(),/test_security_code/);
  assert.equal((await fetch(endpoint+query,{headers})).status,429);
 }finally{app.close()}
});
