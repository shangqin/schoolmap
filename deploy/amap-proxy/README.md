# Schoolmap 独立高德代理
在你管理的 HTTPS 主机上运行需要支持原生 fetch 的 Node.js（22 或更高版本）；GitHub Pages 不能运行代理。
先登录[高德控制台](https://console.amap.com/dev/key/app)，为 Schoolmap 新建 Web 端（JS API）Key，允许域名 `shangqin.github.io`。不能使用其他项目的 Web 服务 API Key。
- 只在代理主机的受保护环境中设 `SCHOOLMAP_AMAP_WEB_KEY` 与匹配的 `SCHOOLMAP_AMAP_SECURITY_CODE`；不要把安全密钥发给聊天、提交到 Git 或写进前端。
- 启动 `node deploy/amap-proxy/server.mjs`。默认只监听 `127.0.0.1:8787`。配置你的 HTTPS 反向代理将该主机下 `/_AMapService/v3/geocode/geo` 原路径转给服务；其他路径无需转发。启用边缘网络限流；不要记录带查询字符串的请求或上游 URL。
- 设置 `SCHOOLMAP_AMAP_PER_MINUTE` 和 `SCHOOLMAP_AMAP_PER_DAY` 小于账户可接受额度（默认每分钟 60、每天 1200，单实例）。Origin/Referer 与公开 Key 并不是身份认证；在边缘限制流量，设置高德产品配额和告警。如果多副本运行，额度必须在边缘共享控制。
- 本代理只允许当前学校地址解析接口，不提供逆地理、路径规划、任意 URL 或自定义地图样式。
- 在 GitHub Pages 的 `map-config.js` 只配置公开 JS Key 和 `https://你的代理域名/_AMapService`。上线后，在徐汇初中找园南中学，分别检查底图、地址解析、筛选和标记点击；不要仅以底图出现为成功。
  
依据：[高德 JS API 2.0 安全密钥与代理](https://lbs.amap.com/api/javascript-api-v2/guide/abc/jscode)、[地理编码接口](https://lbs.amap.com/api/webservice/guide/api/georegeo)。
