import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCatalog,stages} from '../catalog.js';
import {schools} from '../data/xuhui-2026-junior.js';
import {recordKey,makeAdmissions,catchmentMatches} from '../admissions.js';
import {resolveStructure} from '../structure.js';
const get=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const newCatalog=()=>buildCatalog(schools,Object.fromEntries(Object.keys(stages).map(st=>[st,get('../data/expansion/'+st+'.json')])));
test('official geographic scopes are searchable; paired schools and school addresses do not imply a catchment',()=>{
 const c=newCatalog(),p=makeAdmissions(get('../data/admissions-2026.json'));
 const target=c.rows.find(r=>r.name==='上海市徐汇区龙华小学');
 assert.ok(catchmentMatches(p.table.get(recordKey(target)),'盛大花园'));
 const fictional={schools:{'id':{catchment:[{year:2026,type:'小学对口',geographic:false,scopes:['某小学'],source:'https://edu.sh.gov.cn/'}]}}};
 assert.equal(catchmentMatches(makeAdmissions(fictional).table.get('id'),'某小学'),false);
});
test('only sourced campus groupings merge; public admissions rows and legacy links survive',()=>{
 const c=resolveStructure(newCatalog());
 const hub=c.rows.find(r=>r.district==='xuhui'&&r.name==='上海市徐汇区汇师小学');
 assert.equal(hub.campuses.length,3);
 assert.equal(hub.campusAdmissions.length,2);
 assert.ok(hub.aliases['listed-上海市徐汇区汇师小学(中城校区)']);
 assert.equal(c.rows.filter(r=>r.district==='xuhui'&&r.name.includes('汇师小学')).length,1);
 assert.equal(c.rows.find(r=>r.id==='xujiao-south').structure.status,'separate');
 assert.equal(c.rows.find(r=>r.id==='xinan-affiliated').structure.status,'separate');
 assert.equal(c.rows.find(r=>r.id==='yuannan').structure.status,'confirmed');
 assert.ok(c.rows.some(r=>r.name==='上海市徐汇区位育小学（向阳小学南部分校）'));
});
test('profiles and fees require public HTTPS sources; fee types stay separate',()=>{
 const c=newCatalog(),p=makeAdmissions(get('../data/admissions-2026.json'));
 assert.ok(p.rules.some(r=>r.ownership==='public'&&r.stages.includes('primary')));
 const data=p.table.get(recordKey(c.rows.find(x=>x.district==='huangpu'&&x.stage==='high'&&x.name==='上海市大同中学')));
 assert.ok(data.fees.some(f=>f.items.some(x=>x.value==='1500元/学期')));
 assert.ok(data.fees.some(f=>f.items.some(x=>x.label==='住宿费')));
 assert.ok([...p.table.values()].some(x=>x.profile?.sources.length));
});
