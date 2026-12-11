const gd={title:'广东省教育考试院｜2023 年度部门决算，第 22 页',url:'https://eea.gd.gov.cn/attachment/0/558/558615/4485494.pdf#page=24'};
const hn={title:'河南牧业经济学院招生网刊载河南招生考试信息网原发布',url:'https://zhaosheng.hnuahe.edu.cn/info/1010/1731.htm'};
export const provinceSupplement=[
 {region:'广东',year:2023,registrations:987000,admitted:814000,undergraduate:329800,
  approx:['registrations','admitted','undergraduate'],
  scope:'广东普通高考春、夏合计。官方以万人公布，报名不等于夏季实考。',
  note:'春季实际录取约31.39万，夏季约50.01万。本科约32.98万；不是设有一本、二本的口径，不能与只统计夏季统考的地区排榜。',
  compatible:[{numerator:'admitted',denominator:'registrations',evidence:'同一份决算普通高考段落，报名与春夏录取总数。'},{numerator:'undergraduate',denominator:'registrations',evidence:'同一份决算普通高考段落的报名与本科实际录取。'}],sources:[gd]},
 {region:'河南',year:2017,admitted:728500,undergraduate:366700,first:77100,
  approx:['admitted','undergraduate','first'],scope:'河南 2017 年普通高校集中录取的官方历史口径，含本专科，公布为万人。',
  note:'本科一批约7.71万；不是重点高校在现行制度下的录取数。未用统考人数去除含非统考录取的总数；二本不估算。',sources:[hn]}
];
