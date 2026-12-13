import assert from 'node:assert/strict';
import test from 'node:test';
import {verifiedDoor,exactDoor} from '../nanjing/map.js';
const row={district:'玄武区',source:'https://www.xwzf.gov.cn/xwqrmzf/202610/t20261027_6026478.html',addressType:'campus',address:'梅园新村街道汉府街18号'};
test('Nanjing maps only published campus door numbers; reject consultation, uncertain districts and intersections',()=>{
 const v=verifiedDoor(row);
 assert.equal(v.query,'南京市玄武区梅园新村街道汉府街18号');
 for(const invalid of [{addressType:'consultation'},{district:'江北新区'},{address:'珠江路/黄埔路(路口)'},{address:'中山东路100号；120号'},{source:null}]){
  assert.equal(verifiedDoor({...row,...invalid}),null);
 }
 const hit={formattedAddress:'江苏省南京市玄武区梅园新村街道汉府街18号',level:'门牌号',location:[118,32]};
 assert.equal(exactDoor(v,hit),true);
 for(const invalid of [{level:'市'},{formattedAddress:'江苏省南京市玄武区外汉府街18号'},{formattedAddress:'江苏省南京市秦淮区汉府街18号'},{formattedAddress:'南京市玄武区汉府街18号甲'}]){
  assert.equal(exactDoor(v,{...hit,...invalid}),false);
 }
});
