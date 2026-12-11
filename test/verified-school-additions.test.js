import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildCatalog} from '../catalog.js';
import {makeAdmissions,catchmentMatches} from '../admissions.js';
import {fiveYearEntries,pudongFiveYearRows,withVerifiedAdditions} from '../data/verified-school-additions.js';
const fixture=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const packs=Object.fromEntries(['primary','junior'].map(stage=>[stage,fixture('../data/expansion/'+stage+'.json')]));
test('Pudong five-year list matches exactly 28 published campus/stage entries',()=>{
 const catalog=buildCatalog([],packs);
 assert.equal(catalog.rows.flatMap(fiveYearEntries).length,28);
 assert.equal(pudongFiveYearRows.length,28);
 const q=catalog.rows.find(s=>s.name==='上海市浦东新区明珠小学');
 assert.deepEqual(fiveYearEntries(q).map(r=>r.campus),['B区','C区','A区']);
 assert.deepEqual(fiveYearEntries({...q,stage:'junior'}),[]);
 assert.deepEqual(fiveYearEntries({...q,ownership:'private'}),[]);
});
test('new profiles preserve old sources, fees and geographic scope',()=>{
 const old=fixture('../data/admissions-2026.json'), extra=withVerifiedAdditions(old);
 const p=makeAdmissions(extra);
 const ny=p.table.get('xuhui/junior/nanyang');
 assert.match(ny.profile.features,/人工智能/);
 for(const [key,value] of Object.entries(old.schools)){
  assert.deepEqual(extra.schools[key]?.catchment,value.catchment);
  for(const fee of value.fees||[]) assert.ok(extra.schools[key].fees.some(x=>JSON.stringify(fee)===JSON.stringify(x)));
 }
 const zh=buildCatalog([],packs).rows.find(s=>s.name==='上海市张江集团中学');
 assert.equal(fiveYearEntries(zh)[0].starts,2025);
 assert.equal(catchmentMatches(p.table.get('pudong/junior/'+zh.id),'张江镇'),false);
});
