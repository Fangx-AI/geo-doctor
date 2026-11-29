# 海康威视（www.hikvision.com）

- 纳入理由：知名安防制造商官网。当日首页不是空 Vue 壳，而是边缘 JS 挑战页；robots.txt 反而可以正常读取。
- 抓取日：2026-11-29（Asia/Shanghai）

## 已证实问题

### HIKVISION-P1 首页对非渲染客户端返回 JS Challenge，没有站点正文

- 最终 URL：`https://www.hikvision.com/cn/`
- HTTP 状态：200
- 请求时间：2026-11-29T21:36:47+08:00（Asia/Shanghai）
- 证据：响应约 25357 字节，可见文本为 0，无 `<title>`。开头为 `<!DOCTYPE html><html><head><script src='https://gcaptcha.eo.gtimg.com/TEOJsChallengeSdk-global.js'></script></head><body><script>…`，文中出现 `EOJsChallengeSDK`、`EO-Bot-Js-Token`、`solveChallenge`。这是腾讯边缘安全校验页，不是海康产品或公司介绍。不执行 JS、不完成挑战的爬虫读不到官网事实。

## 观察（不作为「必须放行某 UA」的缺陷）

- `https://www.hikvision.com/robots.txt`，200，2026-11-29T21:47:47+08:00（Asia/Shanghai），是真正的规则文本（不是挑战页）。其中显式 `Allow: /` 的 UA 包括：`OAI-SearchBot`、`Google-Extended`、`GPTBot`、`ClaudeBot`、`PerplexityBot`、`Bytespider`、`Amazonbot`；另有 `Googlebot` 与 `YisouSpider` 的专项规则，以及 `User-agent: *` 的 `Crawl-delay: 1`。
- 该文件没有出现 `Baiduspider`、`Baiduspider-render`，也没有已公开文档的 Kimi 爬虫名称。这只是文件事实，供对照基线工具的爬虫登记是否覆盖国产已文档化爬虫；**不**把缺少官方文档的 DoubaoBot 等名称标成必须放行项。
- 即使 robots 放行了若干 AI 爬虫，P1 的 JS 挑战仍可能让只做 HTTP、不执行挑战脚本的客户端拿不到正文。两项要分开看。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

