# 汇川技术（www.inovance.com）

- 纳入理由：工业自动化上市公司官网，是当日确认的空 `#app` JS 壳，代表 JS 重型官方站。
- 抓取日：2026-11-29（Asia/Shanghai）
- 说明：第一次探测因站点仍返回 gzip 正文、脚本未解压，曾误判可见文本；下记以 2026-11-29T21:49:21+08:00 正确解压后的抓取为准。

## 已证实问题

### INOVANCE-P1 原始 HTML 是空的 `#app` 壳

- 最终 URL：`https://www.inovance.com/`
- HTTP 状态：200
- 请求时间：2026-11-29T21:49:21+08:00（Asia/Shanghai）
- 证据：页面含 `<div id="app"></div>`，挂载点内无文本。去掉 script/style 后的可见文本几乎只有标题：`汇川技术(INOVANCE) - 推进工业文明 共创美好生活`（约 30 字）。不执行 JavaScript 的爬虫读不到导航、产品、公司介绍或页脚。

### INOVANCE-P2 原始 HTML 缺少法定名称、备案号、信用代码和联系方式

- 同一 URL、状态与时间见 P1。
- 证据：解压后的 HTML 检索不到「有限公司」「ICP」「统一社会信用代码」、电话或地址。`<meta name="description">` 有一句营销介绍（「汇川技术(INOVANCE)是专注工业自动化控制与驱动技术的上市科技公司…」），但没有主体登记字段。`https://www.inovance.com/robots.txt` 本身是可用的文本规则（200，2026-11-29T21:47:15+08:00），问题在页面壳，不在 robots 文件缺失。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

