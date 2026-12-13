# Schoolmap 高德单校试跑 · Cloudflare Worker

这个 Worker 仅查询园南中学（总校）的官方地址，不接受任意地址或上游 URL，不连接 WalkWalk。正式 Schoolmap 配置保持不变。

1. Cloudflare Workers & Pages 新建 Worker，名称为 `schoolmap-amap-pilot`。用 `worker.mjs` 替换默认代码。不要添加计费套餐或另一个自定义域名。
2. 在 Settings → Variables and Secrets 中配置 `SCHOOLMAP_AMAP_WEB_KEY`（Web 端 JS API Key）与 `SCHOOLMAP_AMAP_SECURITY_CODE`（类型 Secret）。不要把 Secret 放在 Worker 代码、Git 或聊天里。高德 Key 的网站白名单是 `shangqin.github.io`。
3. 打开 Worker 的 `/health`，`ready:true` 只表示凭证格式已配置，不代表高德连通。
4. 在 [单校图页](https://shangqin.github.io/schoolmap/amap-pilot/) 手动填写公开网页 Key 和 Worker 根地址。核对道路可见、园南中学标记可点击。若提示 `AMAP_TIMEOUT` 或高德错误码，不启用正式地图、不重复发起大量请求。
5. 仅用于短时验证。完成后可删除试点 Worker；它不适用于其他学校。限额是单运行实例内的基本保护，并非账户总配额，请同时限制高德 Key 的 API 额度。
