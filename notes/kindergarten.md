# 上海幼儿园数据核验

- 采集日期：2026-12-10。在线名录无统一编制年，不标作当年招生清单。
- [上海市学前教育机构一览](https://age06.edu.sh.cn/age06web/SearchList.html)：覆盖 16 区，1363 所机构（公办 993、民办 354、其他办别 16），2089 条园区记录，其中 2089 条有地址。
- [长宁区教育局门户](https://www.shcn.gov.cn/cnjy/) 将此名录列作“学前一览”服务；记录来源指向名录对应区视图。
- 校验：名录同源公开列表接口每区请求幼儿园全部等级和办别，逐区验证结果成功、机构名称唯一、所属区匹配；接口总数是园区条数（非机构数），每区均与返回的机构嵌套园区条数一致。
- 官方办别中的事业单位、部队、中外合作归为“其他”，保留原办别。不复制电话、联系人等非必要信息。多园区记录保留，地址按机构去重；名录不提供已核验坐标。
- [上海市教委 2026 年学前教育阶段适龄幼儿入园工作通知](https://edu.sh.gov.cn/xxgk2_zdgz_rxgkyzs_01/20260409/9a3caeed9a0e41c898149e46af9d9203.html) 提供年度政策口径；机构名录不提供各园招生简章、人数、地段，缺失字段不作推断。各区招生信息需按年度逐园核对。

| 区 | 机构数 | 园区条数 | 有地址园区条数 | 无地址机构数 |
|---|---:|---:|---:|---:|
| 黄浦区 | 33 | 47 | 47 | 0 |
| 徐汇区 | 72 | 110 | 110 | 0 |
| 长宁区 | 40 | 58 | 58 | 0 |
| 静安区 | 68 | 96 | 96 | 0 |
| 普陀区 | 72 | 112 | 112 | 0 |
| 虹口区 | 42 | 63 | 63 | 0 |
| 杨浦区 | 71 | 113 | 113 | 0 |
| 闵行区 | 146 | 228 | 228 | 0 |
| 宝山区 | 131 | 176 | 176 | 0 |
| 嘉定区 | 99 | 126 | 126 | 0 |
| 浦东新区 | 241 | 522 | 522 | 0 |
| 金山区 | 40 | 55 | 55 | 0 |
| 松江区 | 112 | 152 | 152 | 0 |
| 青浦区 | 88 | 98 | 98 | 0 |
| 奉贤区 | 71 | 85 | 85 | 0 |
| 崇明区 | 37 | 48 | 48 | 0 |
| 全市 | 1363 | 2089 | 2089 | 0 |

## 2026 年各区官方招生资料入口

以下是区级口径的入口，不代表其条款适用于区内每所幼儿园。用于逐园录入时需另核对园区、计划与居住地范围；班级数也不能换算为官方人数。

- 黄浦：[实施意见](https://www.shanghai.gov.cn/hpqxqjy/20260420/32fe4193d679456f94194479ba4372a4.html)
- 徐汇：[招生工作方案](https://www.shanghai.gov.cn/xhqxqjy/20260421/c83b6efb6b4c43cb9071399f40215383.html)、[徐汇教育招生考试专栏](https://www.xuhui.gov.cn/egov/info/view/1192)
- 长宁：[入园工作通知](https://zwgk.shcn.gov.cn/xxgk/zsrx-jyxx/2026/105/81305.html)
- 静安：[实施意见](https://www.jingan.gov.cn/govxxgk/JA4/2026-04-15/e50b5210-82e2-4628-959d-5033442ca455.html)、[招生通告](https://www.jingan.gov.cn/sy/004009/004009010/004009010008/004009010008003/004009010008003001/20260422/0af8b068-54cb-4069-94e2-89f2d48c7a30.html)
- 普陀：[实施意见](https://www.shpt.gov.cn/zhengwu/xqjy-jyjjcjy/2026/105/203198.html)、[幼儿园招生范围](https://shpt.gov.cn/zhengwu/xqjyslyezs-jyjrxbkyzs/2026/105/203206.html)
- 虹口：[实施意见](https://www.shanghai.gov.cn/hkqxqjy/20260617/7614de05cac949f5b0311f4928f5e180.html)、[公办幼儿园招生计划和范围](https://www.shhk.gov.cn/hkjy/zfxx/001007/001007004/20260415/ddac54f0-ffcd-4a10-baca-fb5a90db3122.html)
- 杨浦：[实施方案](https://www.shyp.gov.cn/zhengwu/jyj-bmgw/2026/106/2651.html)、[学前招生专栏](https://www.shyp.gov.cn/shypq/yqyw-wb-jyjzl-ypzs-xqzs/index.html)
- 闵行：[实施意见](https://www.shanghai.gov.cn/mhqxqjy/20260626/6bad04c40d2d4d7ebfd719144d3b9710.html)
- 宝山：[实施方案](https://xxgk.shbsq.gov.cn/ztzl/zqhzzt/policydetail.html?policyguid=015dd1f8-44ce-4f56-a6e4-7ea52a629812)
- 嘉定：[实施意见](https://www.shanghai.gov.cn/jdqxqjy/20260420/cd42fc0681904ba2969deeff8d5309e5.html)
- 浦东：[实施方案](https://www.pudong.gov.cn/zwgk/xqjy-jyjzdgz/2026/105/354450.html)
- 金山：[实施意见及招生范围](https://www.shanghai.gov.cn/jsqxqjy/20260421/c30696a6055d49acbccb215c09150c17.html)
- 松江：[实施方案](https://www.songjiang.gov.cn/govxxgk/SHSJ15/2026-04-15/e6b552f3-793e-49b0-b35f-8c7b858c488d.html)
- 青浦：[入园工作通知](https://www.shqp.gov.cn/edu/eduzwgk/jcjy/xqjy/20260428/1369963.html)、[公办计划](https://www.shanghai.gov.cn/qpqxqjy/20260509/041e78895dad4c51a65702064ca71c6b.html)、[民办计划](https://www.shanghai.gov.cn/qpqxqjy/20260509/fc76ad0de0e540e99a57299318a98936.html)
- 奉贤：[入园工作通知](https://www.fengxian.gov.cn/jiaoyu/20260415/a1e8691eb7474a9c8335f30c1782f4ee.html)、[招生入学汇总](https://www.fengxian.gov.cn/jyj/gsgg/20260401/105017.html)
- 崇明：[实施方案](https://www.shanghai.gov.cn/cmqxqjy/20260421/a28a15aedf7740f68ec6be1dfd4e79d9.html)

站点补充：按徐汇区教育局《2026年徐汇区公办幼儿园对口居委一览表及计划班级数》匹配 41 所原名录幼儿园，并新增该招生表单列的华建幼儿园（未核实校址）。本站共 1,364 条幼儿园条目，其中新增校址为空；班级数保持原单位，和区级招生政策分开。
