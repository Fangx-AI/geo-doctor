# 宁德时代（www.catl.com）

- 纳入理由：知名动力电池制造商官网；首页能读到法定名称与 ICP。
- 抓取日：2026-11-29（Asia/Shanghai）

## 已证实问题

### CATL-P1 robots.txt 不可用（500，落到 404 页）

- 请求 URL：`https://www.catl.com/robots.txt`
- 最终 URL：`http://www.catl.com/404/`
- HTTP 状态：500
- 请求时间：2026-11-29T21:46:57+08:00（Asia/Shanghai）
- 证据：响应体 0 字节，错误为 `HTTPError 500 Internal Server Error`，`Server: Pingora`。遵守 robots 的爬虫在规则文件本身取不到可用文本；按常见约定，5xx 的 robots.txt 可能被当作全站不可抓，而不是「没有限制」。

### CATL-P2 所查页面未见统一社会信用代码

- 首页 `https://www.catl.com/`，200，2026-11-29T21:36:17+08:00（Asia/Shanghai），有「宁德时代新能源科技股份有限公司」和 `闽ICP备14008486号-3`。
- 企业简介 `https://www.catl.com/about/profile/`，200，2026-11-29T21:48:10+08:00。
- 联系我们 `https://www.catl.com/contactus/`，200，2026-11-29T21:48:16+08:00。
- 证据：这些页面均无「统一社会信用代码」。首页 `<meta name="author" content="上海雍熙信息技术有限公司提供技术支持,http://www.yongsy.com" />` 是建站技术支持署名，不把它标成主体身份矛盾。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

