// 2026 区级公示明确列名校区；不是招生地段，不能用于按地址对口查询。
export const pudongFiveYearSource = 'https://www.shanghai.gov.cn/pdxqywjy/20260427/822fd19a1b0f475699217d40a40f39f6.html';
export const pudongFiveYearRows = [
 {
  "name": "上海市浦东新区福山外国语小学",
  "campus": "",
  "locality": "陆家嘴街道",
  "stage": "primary",
  "starts": 2016
 },
 {
  "name": "上海市浦东新区福山花园外国语小学",
  "campus": "",
  "locality": "洋泾街道",
  "stage": "primary",
  "starts": 2016
 },
 {
  "name": "上海市浦东新区昌邑小学",
  "campus": "大华校区",
  "locality": "北蔡镇",
  "stage": "primary",
  "starts": 2016
 },
 {
  "name": "上海市浦东新区第二中心小学",
  "campus": "巨野校区",
  "locality": "洋泾街道",
  "stage": "primary",
  "starts": 2016
 },
 {
  "name": "上海市实验学校东校",
  "campus": "小学部",
  "locality": "花木街道",
  "stage": "primary",
  "starts": 2016
 },
 {
  "name": "上海市第六师范学校附属小学",
  "campus": "羽山校区",
  "locality": "洋泾街道",
  "stage": "primary",
  "starts": 2017
 },
 {
  "name": "上海市浦东新区明珠小学",
  "campus": "B区",
  "locality": "潍坊新村街道",
  "stage": "primary",
  "starts": 2018
 },
 {
  "name": "上海市浦东新区明珠小学",
  "campus": "C区",
  "locality": "三林镇",
  "stage": "primary",
  "starts": 2019
 },
 {
  "name": "上海市浦东新区海桐小学",
  "campus": "樱花校区",
  "locality": "花木街道",
  "stage": "primary",
  "starts": 2019
 },
 {
  "name": "上海市浦东新区建平实验小学",
  "campus": "枣庄校区",
  "locality": "金杨新村街道",
  "stage": "primary",
  "starts": 2019
 },
 {
  "name": "上海市浦东新区进才实验小学",
  "campus": "联洋校区",
  "locality": "花木街道",
  "stage": "primary",
  "starts": 2019
 },
 {
  "name": "上海市浦明师范学校附属小学",
  "campus": "潍坊校区",
  "locality": "潍坊新村街道",
  "stage": "primary",
  "starts": 2019
 },
 {
  "name": "上海市浦东新区第二中心小学",
  "campus": "张江校区",
  "locality": "张江镇",
  "stage": "primary",
  "starts": 2020
 },
 {
  "name": "上海市浦东新区明珠小学",
  "campus": "A区",
  "locality": "潍坊新村街道",
  "stage": "primary",
  "starts": 2020
 },
 {
  "name": "上海市川沙中学南校",
  "campus": "小学部",
  "locality": "川沙新镇",
  "stage": "primary",
  "starts": 2020
 },
 {
  "name": "华东师范大学第二附属中学前滩学校",
  "campus": "小学部",
  "locality": "三林镇",
  "stage": "primary",
  "starts": 2020
 },
 {
  "name": "上海市浦东新区南汇外国语小学",
  "campus": "共川校区",
  "locality": "惠南镇",
  "stage": "primary",
  "starts": 2021
 },
 {
  "name": "上海市浦东新区明珠临港小学",
  "campus": "茉莉校区",
  "locality": "南汇新城镇",
  "stage": "primary",
  "starts": 2021
 },
 {
  "name": "上海市建平中学西校",
  "campus": "华城校区",
  "locality": "洋泾街道",
  "stage": "junior",
  "starts": 2021
 },
 {
  "name": "上海市建平实验地杰中学",
  "campus": "御桥路校区",
  "locality": "北蔡镇",
  "stage": "junior",
  "starts": 2021
 },
 {
  "name": "上海市建平实验中学",
  "campus": "枣庄校区",
  "locality": "金杨新村街道",
  "stage": "junior",
  "starts": 2021
 },
 {
  "name": "上海市进才中学北校",
  "campus": "",
  "locality": "洋泾街道",
  "stage": "junior",
  "starts": 2021
 },
 {
  "name": "上海市川沙中学南校",
  "campus": "初中部",
  "locality": "川沙新镇",
  "stage": "junior",
  "starts": 2021
 },
 {
  "name": "上海市浦东新区御桥小学",
  "campus": "御山校区",
  "locality": "北蔡镇",
  "stage": "primary",
  "starts": 2023
 },
 {
  "name": "上海市浦东新区明珠临港小学",
  "campus": "夏栎校区",
  "locality": "南汇新城镇",
  "stage": "primary",
  "starts": 2023
 },
 {
  "name": "上海市南汇第二中学",
  "campus": "东校区",
  "locality": "惠南镇",
  "stage": "junior",
  "starts": 2024
 },
 {
  "name": "上海市张江集团中学",
  "campus": "",
  "locality": "张江镇",
  "stage": "junior",
  "starts": 2025
 },
 {
  "name": "上海市澧溪中学",
  "campus": "康沈校区",
  "locality": "周浦镇",
  "stage": "junior",
  "starts": 2026
 }
];
export function fiveYearEntries(s) {
  if(s?.district!=='pudong'||s.ownership!=='public')return [];
  return pudongFiveYearRows.filter(row=>row.name===s.name&&row.stage===s.stage);
}
const ny='https://www.nygz.xhedu.sh.cn/site/site3/detail/30100_43f84fda-5e2c-4a36-bbe6-33e2cbe7fb1e.html';
const yn='https://ynzx.xhedu.sh.cn/site/site1/list/2_category_1.html';
const ync='https://ynzx.xhedu.sh.cn/site/site1/detail/11_3f6e2a16-1772-4e19-a369-3f044e13f3b2.html';
const zy='https://zyzx.xhedu.sh.cn/cms/app/info/doc/index.php/33438';
const kj='https://kflems.xhedu.sh.cn/cms/app/info/doc/index.php/302';
const additions={
 'xuhui/junior/nanyang':{summary:'徐汇公办初中。2026年校方简章记载，自2012年起由南洋中学实施一体化管理、共用校区；一体化并不等于初中毕业可直升高中。',features:'校方列明的校本课程包括人工智能与编程、3D 打印与建模、航模等。体育项目包括足球、桥牌和攀岩。',sources:[{url:ny,title:'校方｜2026年招生简章',year:2026}]},
 'xuhui/junior/yuannan':{summary:'徐汇公办初中，招生资料分总校和罗城校区。',features:'校方公开项目包括非遗传承、生命教育、学校少年宫，并列有读书、科技及英语等主题活动。',sources:[{url:ync,title:'校方｜学校章程'},{url:yn,title:'校方｜校本特色栏目与2026年招生公告索引'}]},
 'xuhui/junior/ziyang':{summary:'徐汇公办初中，创办于1998年。以下托管信息为历史公开资料，不推断目前托管关系。',features:'2019年发布的校方章程回顾了曾引入华育中学理念和课程结构的托管实践；紫阳中学仍为公办学校，并非华育中学招生校区。',sources:[{url:zy,title:'校方｜学校章程（历史）',year:2019}]},
 'xuhui/junior/kangjian':{features:'校方章程列出外语教育实践、与上海师范大学影视传媒学院合作建设的戏剧课程，以及与核工程研究机构合作的社会实践；不等于世外中学招生或共享学位。',sources:[{url:kj,title:'校方｜学校章程'}]}
};
const ynFee={year:2026,source:'https://ynzx.xhedu.sh.cn/site/site1/detail/11ca_115534c1-6e92-4197-a75c-9d4c40a887a5.html',
  note:'园南中学 2026 年 9 月公开的收费一览表。外籍就读收费与自愿参加的代办项目不能相加作为普通学生学费。',
  items:[
    {label:'外籍初中生就读收费',value:'6,000 元／生·学期，仅适用该类别'},
    {label:'城镇居民基本医疗保险（自愿）',value:'400 元／生·学年，按政府批准标准'},
    {label:'课外教育活动、校服、餐费',value:'自愿；学校制定，具体以当期明白交费卡为准'}
  ]
};
const pudongFeeApprovals=[
 [
  "primary",
  "上海浦东新区民办向未来外国语小学",
  "18,700",
  "https://www.pudong.gov.cn/zwgk/zwgk_zfxxgkml_atc_pf/2026/184/357680.html"
 ],
 [
  "junior",
  "上海浦东新区民办进德外国语中学",
  "27,000",
  "https://www.pudong.gov.cn/zwgk/14486.gkml_ywl_jggl_jgspxx/2026/184/357676.html"
 ],
 [
  "junior",
  "上海浦东新区民办远翔实验学校",
  "27,000",
  "https://www.pudong.gov.cn/zwgk/zwgk_zfxxgkml_atc_pf/2026/184/357637.html"
 ],
 [
  "junior",
  "上海民办华曜浦东实验学校",
  "40,500",
  "https://www.pudong.gov.cn/zwgk/14486.gkml_ywl_jggl_jgspxx/2026/184/357674.html"
 ],
 [
  "primary",
  "上海市民办尚德实验学校",
  "43,000",
  "https://www.pudong.gov.cn/zwgk/zwgk_zfxxgkml_atc_pf/2026/184/357639.html"
 ],
 [
  "junior",
  "上海市民办尚德实验学校",
  "45,000",
  "https://www.pudong.gov.cn/zwgk/zwgk_zfxxgkml_atc_pf/2026/184/357639.html"
 ]
];
export function withVerifiedAdditions(data){
  const schools={...data.schools};
  for(const [key,profile] of Object.entries(additions)){
    const old=schools[key]||{}, prev=old.profile||{};
    schools[key]={...old,profile:{...prev,...profile,sources:[...new Map([...(prev.sources||[]),...profile.sources].map(x=>[x.url,x])).values()]}};
  }
  const yn=schools["xuhui/junior/yuannan"];
  if(!yn.fees?.some(x=>x.source===ynFee.source))schools["xuhui/junior/yuannan"]={...yn,fees:[...(yn.fees||[]),ynFee]};
  for(const [stage,name,value,source] of pudongFeeApprovals){
    const key='pudong/'+stage+'/listed-'+name;
    const old=schools[key]||{};
    const approval={year:2026,source,
      note:'自 2026 年 9 月起，新生按核准新标准、老生按原办法。此处是核准标准，不是政府购买学位后的家庭实付；请以对应招生类别和学校公示为准。',
      items:[{label:'新生核准学费（'+(stage==='primary'?'小学':'初中')+'）',value:value+' 元／生·学期'}]};
    if(!old.fees?.some(x=>x.source===source&&x.year===2026))schools[key]={...old,fees:[...(old.fees||[]),approval]};
  }
  return {...data,schools};
}
