import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {districts,stages,scopeStages,selectSchools,safeURL} from '../nanjing/catalog.js';
import {provinces,rankings,computed,officialHref} from '../gaokao/logic.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
test('Nanjing profiles use separate official city data; 11 admin districts + Jiangbei catchment authority',()=>{
 const x=read('nanjing/data/schools.json'), c=read('nanjing/data/district-policy.json');
 assert.equal(Object.keys(districts).length,12);
 assert.equal(new Set(x.map(s=>s.district+'/'+s.stage)).size,48);
 assert.equal(new Set(x.map(s=>s.id)).size,x.length);
 assert.ok(x.every(s=>districts[s.district]&&stages[s.stage]&&s.name&&safeURL(s.source)));
 assert.ok(c.some(x=>x.district==='玄武区'&&x.stage==='primary'&&x.sources.length));
 assert.ok(x.some(s=>s.district==='秦淮区'&&s.addressType==='consultation'));
 assert.equal(selectSchools(x,{stage:'high',scopeOnly:true,q:'全市'}).length,0);
 assert.equal(selectSchools(x,{district:'鼓楼区',stage:'primary',scopeOnly:true,q:'鼓楼区'}).filter(s=>s.scopeType==='lottery').length,0);
 assert.ok(selectSchools(x,{district:'江北新区',stage:'primary',q:'小学'}).length>0);
 assert.ok([...scopeStages].every(x=>x==='primary'||x==='junior'));
});
test('official statistical series and plan/batch descriptions do not magically become rates',()=>{
 const a=read('gaokao/data/official.json'), b=read('zhongkao/data/official.json');
 assert.equal(provinces.length,31);
 assert.ok(a.stats.some(x=>x.region==='全国'&&x.year===1977));
 assert.ok(a.stats.some(x=>x.region==='山东'&&x.undergraduate===343807&&!computed(x,'undergraduate','registrations')));
 assert.ok(a.universities.some(x=>x.region==='上海'&&x.year===2026&&x.school==='清华大学'&&x.admitted===34));
 assert.ok(a.universities.some(x=>x.region==='北京'&&x.year===2025&&x.school==='清华大学'&&x.admitted===201));
 assert.ok([...a.stats,...a.universities,...b].every(x=>x.sources.length&&x.sources.every(s=>officialHref(s.url))));
 assert.equal(a.stats.some(x=>x.sources.some(s=>s.url.includes('thepaper.cn'))),false);
 assert.ok(b.some(x=>x.year===2002&&x.totalRate===98.45&&x.reportedRate===undefined));
 assert.ok(b.some(x=>x.year===2026&&x.region==='全市'&&x.examinees===138000));
});
test('rank only same year, same documented denominator, same comparison group, not duplicate regions',()=>{
 const fixture={year:2026,scope:'示例',undergraduate:6,registrations:10,rankingGroup:'同口径测试数据',compatible:[{numerator:'undergraduate',denominator:'registrations',evidence:'fixture evidence'}]};
 const rows=[{...fixture,region:'上海'},{...fixture,region:'江苏',undergraduate:8},{...fixture,region:'北京',year:2025},{...fixture,region:'天津',rankingGroup:'另一组'}];
 assert.equal(rankings(rows,2026,'examinees').length,0);
 assert.deepEqual(rankings(rows,2026,'registrations')[0].list.map(x=>x.region),['江苏','上海']);
 assert.equal(rankings([...rows,{...fixture,region:'江苏'}],2026,'registrations').length,0);
});
