import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {seatInfo,seatMatches} from '../government-seats.js';
const data=JSON.parse(fs.readFileSync(new URL('../data/government-seats-2026.json',import.meta.url)));
const s={district:'xuhui',stage:'primary',ownership:'private',name:'上海市徐汇区爱菊小学'};
test('official purchase status can differ by school and does not leak to high or public',()=>{
 assert.equal(seatInfo(s,data).status,'yes');
 assert.equal(seatInfo({...s,name:'上海市民办盛大花园小学'},data).status,'no');
 assert.equal(seatInfo({...s,stage:'high'},data).status,'na');
 assert.equal(seatMatches({...s,ownership:'public'},'yes',data),false);
 assert.equal(seatMatches({...s,name:'无公示'},'no',data),false);
 assert.equal(seatMatches({...s,name:'无公示'},'unknown',data),true);
});
test('explicit conditional labels stay plan-level and one excluded plan is not a school-wide no',()=>{
 const site='https://www.shanghai.gov.cn/example',plan={year:2026,source:site,scope:'plan',label:'走读统招'};
 const a={'xuhui/primary/上海市徐汇区爱菊小学':[{...plan,status:'yes'},{...plan,status:'no',label:'另一计划'}]};
 assert.equal(seatInfo(s,a).label,'部分计划有标注');
 assert.equal(seatInfo(s,{'xuhui/primary/上海市徐汇区爱菊小学':[a['xuhui/primary/上海市徐汇区爱菊小学'][1]]}).status,'unknown');
});
