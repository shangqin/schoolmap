import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCatalog,districts,stages} from '../catalog.js';
import {schools} from '../data/xuhui-2026-junior.js';
const source={title:'区教育局学校目录',url:'https://edu.example.org/schools',year:2026};
const generic={name:'测试学校',stage:'junior',district:'静安区',ownership:'unknown',addresses:[],sources:[source]};
test('sixteen district / four stage filters are not dependent on recorded coverage',()=>{
 assert.equal(Object.keys(districts).length,16);assert.equal(Object.keys(stages).length,4);
 const catalog=buildCatalog(schools,{junior:{rows:[],coverage:[{district:'jingan',status:'partial',sources:[source]}]}});
 assert.equal(catalog.rows.length,schools.length);
 assert.equal(catalog.coverage.get('jingan/junior').status,'partial');
 assert.equal(catalog.cells.has('jingan/junior'),false);
});
test('district aliases, deduplication, explicit missing data, and admission-year distinction',()=>{
 const sum=buildCatalog(schools,{junior:{rows:[
  generic,{...generic,district:'jingan',ownership:'public',addresses:['某路13号','某路13号']},
  {...generic,name:'带假引用',sources:[{title:'bad',url:'javascript:alert(1)'}]},
  {...generic,name:'错误学段',stage:'high'}, {...generic,name:schools[0].name,district:'xuhui'}
 ],coverage:[]}});
 const extra=sum.cells.get('jingan/junior');
 assert.equal(extra.length,1);
 assert.equal(extra[0].ownership,'public');assert.equal(extra[0].year,null);
 assert.equal(extra[0].campuses.length,1);assert.equal(extra[0].citations[0].year,2026);
 assert.equal(sum.rows.length,schools.length+1);assert.equal(sum.rows[0],schools[0]);
});
