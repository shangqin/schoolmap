import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {districts,districtKey,stages,hrefOk} from '../catalog.js';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
test('four city stages with separate 2027 notice and 2026 base',()=>{
 const x=read('../data/policy-city.json');
 assert.equal(x.baseline,2026);
 assert.deepEqual(x.city.map(r=>r.stage),Object.keys(stages));
 assert.match(x.updates[0].title,/2027/);
 assert.match(x.city.find(r=>r.stage==='high').summary,/不按小区对口/);
});
test('all sixty-four district policy summaries are individually sourced',()=>{
 const rows=read('../data/policy-districts-2026.json');
 assert.equal(rows.length,64);
 const seen=new Set();
 for(const x of rows){
  const k=districtKey(x.district)+'/'+x.stage;
  assert.ok(districts[districtKey(x.district)]&&stages[x.stage]);assert.equal(seen.has(k),false);seen.add(k);
  assert.ok(x.basis.length&&x.summary&&x.difference&&x.sources.length);
  assert.ok(x.sources.every(s=>hrefOk(s.url)&&s.title)&&x.sources.some(s=>/\.(gov\.cn|edu\.cn)$/.test(new URL(s.url).hostname)));
 }
 const x=rows.find(r=>r.district==='徐汇区'&&r.stage==='junior');
 assert.match(x.summary+' '+x.difference,/统筹/);assert.match(x.summary+' '+x.difference,/三年|3年/);
});
