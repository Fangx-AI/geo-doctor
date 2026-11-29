# 聚水潭（www.jushuitan.com）

- 纳入理由：中型电商 ERP 企业官网，当日确认为 Next.js 空壳，且 robots.txt 也不是规则文本。
- 抓取日：2026-11-29（Asia/Shanghai）

## 已证实问题

### JUSHUITAN-P1 首页是空的 Next.js 壳，可见文本为 0

- 最终 URL：`https://www.jushuitan.com/`
- HTTP 状态：200
- 请求时间：2026-11-29T21:42:53+08:00（Asia/Shanghai）
- 证据：
  - 无 `<title>` 文本；仅有隐藏标题 `<h1 style="display:none"><img alt="聚水潭官网" …></h1>`，法定事实不在可提取正文里。
  - `<div id="__next"></div>` 为空。
  - `__NEXT_DATA__` 为 `{"props":{"pageProps":{}},"page":"/index","query":{},"buildId":"Dx92_o_KGB166e7fDywwj","nextExport":true,"autoExport":true,...}`，`pageProps` 为空，属导出后的客户端渲染壳。
  - 可见文本字符数为 0。没有法定名称、ICP、信用代码、产品规格或价格条款。

### JUSHUITAN-P2 `/robots.txt` 返回的是同一套 HTML 空壳

- 最终 URL：`https://www.jushuitan.com/robots.txt`
- HTTP 状态：200
- 请求时间：2026-11-29T21:47:20+08:00（Asia/Shanghai）
- 证据：`Content-Type: text/html`（不是 `text/plain`），正文以 `<!DOCTYPE html>` 开头，同样是 Next.js 资源与空的 `#__next`，可见文本为 0，没有 `User-agent` 规则。爬虫以为在拉 robots.txt，实际拿到的是前端壳。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

