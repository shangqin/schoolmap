import {hrefOk} from './catalog.js';
const xuhuiPrimary='https://www.xuhui.gov.cn/egov/uploads/info/d/b/db53090fc583831.pdf#page=1';
const xuhuiJunior='https://www.xuhui.gov.cn/egov/uploads/info/7/6/76b01773d583570.pdf';
const primary=[
 ['上海市徐汇区汇师小学','文定校区',['中城校区','徐虹校区']],
 ['上海市徐汇区高安路第一小学','康平校区',['华展校区','宛平校区']]
];
// Explicitly verified on the district education bureau's school-and-campus roll.
// No suffix/name heuristic, group membership, or admission-code-based merges.
export function resolveStructure(catalog){
 for(const [school,base,children] of primary){
  const home=catalog.rows.find(s=>s.district==='xuhui'&&s.stage==='primary'&&s.name===school);
  const parts=children.map(c=>[c,catalog.rows.find(s=>s.district==='xuhui'&&s.stage==='primary'&&s.name===school+'（'+c+'）')]);
  if(!home||parts.some(([,s])=>!s))continue;
  home.structure={status:'confirmed',note:'区教育局办学公示把这些校址列在同一学校下；划片按具体校区公示，不能合成统一范围。',url:xuhuiPrimary};
  home.campuses=home.campuses.map(c=>({...c,name:base}));
  home.aliases={};home.campusAdmissions=[];
  for(const [label,s] of parts){
   home.citations=[...new Map([...home.citations,...s.citations].map(x=>[x.url+'#'+(x.page||''),x])).values()];
   home.aliases[s.id]=s.campuses[0]?'verified-'+label+'-'+s.campuses[0].id:null;
   home.campuses.push(...s.campuses.map(c=>({...c,id:'verified-'+label+'-'+c.id,name:label})));
   home.campusAdmissions.push({id:s.id,label,original:s.fields?.catchment,source:s.citations?.find(x=>/划片范围/.test(x.title))});
   catalog.rows.splice(catalog.rows.indexOf(s),1);
   const cell=catalog.cells.get('xuhui/primary'),ci=cell?.indexOf(s)??-1;if(ci>=0)cell.splice(ci,1);
  }
 }
 for(const s of catalog.rows){
  if(s.structure)continue;
  if(!s.expansion&&s.campuses.length>1){
   s.structure={status:'confirmed',note:'区教育局办学公示在同一所学校下列出这些校址。具体学段或年级是否在该校区招生，仍以招生文件为准。',url:xuhuiJunior};
  }else if(s.district==='xuhui'&&s.stage==='primary'&&s.name==='上海市徐汇区向阳小学'&&s.campuses.length===2){
   s.structure={status:'confirmed',note:'区教育局小学办学公示在同一行列出向阳校区和永嘉校区。另列的位育小学（向阳小学南部分校）不并入。',url:xuhuiPrimary};
   s.campuses=s.campuses.map(c=>({...c,name:c.address.includes('永嘉')?'永嘉校区':'向阳校区'}));
  }else if(s.district==='xuhui'&&s.stage==='primary'&&s.name==='上海市徐汇区位育小学（向阳小学南部分校）'){
   s.structure={status:'separate',note:'徐汇区教育局小学划片表将向阳小学、位育小学分别列出、单独公布范围。括号中的分校称谓不视为同一招生校区。',url:'https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqjyy/zdgz/zsks/ywijyjdzs/2026/255/8a4c0c069a97abda019d674253711bbe.html'};
  }else if(s.district==='xuhui'&&s.stage==='junior'&&['xujiao','xujiao-south'].includes(s.id)){
   s.structure={status:'separate',note:'区教育局分别列出徐教院附属实验中学和南部分校，校址、招生计划和入学范围分别公示。按两条招生单位保留，不推断其法人关系。',url:xuhuiJunior};
  }else if(s.stage==='junior'&&s.district==='xuhui'&&s.id==='xinan-affiliated'){
   s.structure={status:'separate',note:'区教育局初中办学公示将本校与「上海市西南位育中学」分别列名；本校不是西南位育中学的校区。',url:xuhuiJunior};
  }else if(s.stage==='kindergarten'&&s.campuses.length>1&&s.fields?.campuses?.length&&hrefOk(s.citations?.[0]?.url)){
   s.structure={status:'directory',note:'这些地址在市学前教育机构名录中归在同一机构下，具体园区及招生类别分别以当年公示为准。',url:s.citations[0].url};
  }
 }
 return catalog;
}
