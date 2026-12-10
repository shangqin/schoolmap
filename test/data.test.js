import {test} from 'node:test';
import assert from 'node:assert/strict';
import {schools,sources} from '../data/xuhui-2026-junior.js';

test('district official registry rows have valid, uniquely addressable records',()=>{
 assert.equal(schools.length,33);
 assert.equal(new Set(schools.map(s=>s.id)).size,33);
 assert.deepEqual(Object.fromEntries(['public','private','special'].map(k=>[k,schools.filter(s=>s.ownership===k).length])),{public:26,private:6,special:1});
 for(const s of schools){
  assert.equal(s.year,2026);assert.equal(s.district,'xuhui'); assert.equal(s.stage,'junior');assert.match(s.website,/^https?:\/\//);
  assert.ok(s.campuses.every(c=>c.address.startsWith('上海市徐汇区') && (c.classes===null||c.classes>0)));
  assert.equal(s.campuses.length,new Set(s.campuses.map(x=>x.id)).size);
 }
 for(const s of Object.values(sources))assert.equal(new URL(s.url).hostname,'www.xuhui.gov.cn');
});

test('every public feeder row is represented exactly once and is not converted into a territorial polygon',()=>{
 const result=schools.flatMap(s=>[s.feeder,...s.campuses.map(c=>c.feeder)]).filter(Boolean);
 assert.deepEqual(result.map(r=>r.number).sort((a,b)=>a-b),Array.from({length:28},(_,i)=>i+1));
 const xuhui=schools.find(s=>s.id==='xuhui'); assert.equal(xuhui.campuses.find(c=>c.id==='south').feeder.number,24);assert.equal(xuhui.campuses.find(c=>c.id==='main').feeder,null);
 assert.equal(schools.find(s=>s.id==='tianlin-3').feeder.number,10);
});

test('private plan subtotals reconcile and cases differ from public class totals',()=>{
 for(const school of schools){
  if(school.ownership!=='private'){assert.equal(school.plan,null);continue}
  assert.equal(school.plan.total,school.plan.categories.reduce((acc,[,through,day,board])=>acc+through+day+board,0));
 }
 const h=schools.find(s=>s.id==='huayu');assert.equal(h.plan.total,310);assert.equal(h.plan.categories[0][2]+h.plan.categories[0][3],265);assert.equal(h.campuses[0].classes,8);
});
