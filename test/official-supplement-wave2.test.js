import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mergeKindergartens,kindergartenAdditions} from '../nanjing/data/verified-20261211.js';
import {selectSchools} from '../nanjing/catalog.js';
import {provinceSupplement} from '../gaokao/data/verified-20261211.js';
import {districtContextSupplement} from '../zhongkao/data/verified-20261211.js';
import {computed,rankings} from '../gaokao/logic.js';
import {withVerifiedAdditions} from '../data/verified-school-additions.js';
const read=file=>JSON.parse(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'));

test('建邺补充资料不抹掉旧记录，教师注册不推断招生或对口',()=>{
 const old=read('nanjing/data/schools.json'),rows=mergeKindergartens(old);
 assert.ok(kindergartenAdditions.length>=25);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.ok(old.every(o=>rows.some(r=>r.id===o.id&&o.ownership===r.ownership)));
 const known=selectSchools(rows,{district:'建邺区',stage:'kindergarten',q:'河西幼儿园'});
 assert.equal(known[0].address,'崇安路7号');
 assert.deepEqual(selectSchools(rows,{district:'建邺区',stage:'kindergarten',q:'崇安路',scopeOnly:true}),[]);
});

test('历史数据与招生预估不混入区或省排位',()=>{
 const gd=provinceSupplement.find(v=>v.region==='广东');
 assert.equal(gd.registrations,987000);assert.equal(gd.admitted,814000);
 assert.ok(Math.abs(computed(gd,'undergraduate','registrations')-33.414)<0.01);
 assert.equal(computed(gd,'undergraduate','examinees'),null);
 assert.deepEqual(rankings(provinceSupplement,2023,'registrations'),[]);
 assert.equal(districtContextSupplement[0].reportedRate,undefined);
 assert.equal(districtContextSupplement[0].undergraduate,undefined);
});

test('浦东学费批复逐学段核准，同源不叠加',()=>{
 const add=withVerifiedAdditions(read('data/admissions-2026.json')).schools;
 const k=(stage,school)=>add['pudong/'+stage+'/listed-'+school].fees;
 const s='上海市民办尚德实验学校';
 const q=k('junior','上海浦东新区民办进德外国语中学')[0];
 assert.match(q.items[0].value,/27,000/);assert.match(q.note,/家庭实付/);
 assert.match(JSON.stringify(k('primary',s)),/43,000|43000/);
 assert.match(JSON.stringify(k('junior',s)),/45,000|45000/);
});
