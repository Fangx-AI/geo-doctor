# 联想（www.lenovo.com.cn）

- 纳入理由：知名电脑品牌官网，首页原始 HTML 正文充实，作为大品牌对照。
- 抓取日：2026-11-29（Asia/Shanghai）

## 已证实问题

### LENOVO-P1 首页 `<title>` 末尾多出一个字母「A」

- 最终 URL：`https://www.lenovo.com.cn/`
- HTTP 状态：200
- 请求时间：2026-11-29T21:36:21+08:00（Asia/Shanghai）
- 证据：原始 HTML 的 title 为（保留原文换行与制表符）：`联想_lenovo笔记本电脑_平板电脑_手机_台式机_服务器_外设数码_联想官网A`

### LENOVO-P2 首页「公司介绍」链接返回 500

- 首页原始 HTML 将「公司介绍」指向 `http://appserver.lenovo.com.cn/About/Introduction.html`。
- 最终 URL：`http://appserver.lenovo.com.cn/About/Introduction.html`
- HTTP 状态：500
- 请求时间：2026-11-29T21:48:22+08:00（Asia/Shanghai）
- 证据：本次 GET 得到 `HTTPError 500 Internal Server Error`，响应体 0 字节。不执行脚本的客户端跟随该公开链接会失败。

### LENOVO-P3 「关于联想」路径拼写为 indroduction

- 首页原始 HTML 另有链接 `https://brand.lenovo.com.cn/about/indroduction.html`（introduction 误拼为 indroduction）。
- 最终 URL：`https://brand.lenovo.com.cn/about/indroduction.html`
- HTTP 状态：200
- 请求时间：2026-11-29T21:48:27+08:00（Asia/Shanghai）
- 证据：该误拼 URL 当日可以打开，标题为「联想集团简介-联想官网」。这是路径拼写错误，但还不是死链。

### LENOVO-P4 首页原始 HTML 未见自身法定名称

- 最终 URL：`https://www.lenovo.com.cn/`
- HTTP 状态：200
- 请求时间：2026-11-29T21:36:21+08:00（Asia/Shanghai）
- 证据：首页可见「有限公司」字样主要出现在客户案例（如「宁波吉利汽车研发有限公司」「迪瑞医疗科技股份有限公司」），全文检索不到「联想（北京）有限公司」。该法定名称出现在关于页 `https://brand.lenovo.com.cn/about/indroduction.html` 的 `<div class="company-info">联想（北京）有限公司</div>`。对只抓首页的无 JS 爬虫，法定主体不在首页正文里。

### LENOVO-P5 备案号在首页与关于页写法不一致

- 页面 A：`https://www.lenovo.com.cn/`，200，2026-11-29T21:36:21+08:00（Asia/Shanghai），摘录：`京ICP备11035381号-2`
- 页面 B：`https://brand.lenovo.com.cn/about/indroduction.html`，200，2026-11-29T21:48:27+08:00（Asia/Shanghai），摘录：`京ICP备11035381-2`（缺少「号」）。
- 证据：同一备案主体的公开文本不一致。

### LENOVO-P6 robots.txt 对所有查询串路径 Disallow

- 最终 URL：`https://www.lenovo.com.cn/robots.txt`
- HTTP 状态：200
- 请求时间：2026-11-29T21:46:35+08:00（Asia/Shanghai）
- 证据摘录：

```
User-agent: *
Disallow: /addons/
Disallow: /admin/
Disallow: /data/
Disallow: /series/
Disallow: *?*
Sitemap: https://www.lenovo.com.cn/sitemap.xml
```

`Disallow: *?*` 会让遵守 robots 的爬虫无法抓取带查询参数的 URL。这是文件里写明的规则，不是推测。

### LENOVO-P7 所查页面未见统一社会信用代码

- 已查：首页、上述关于页（200 的那一页）、robots.txt。
- 证据：这些响应当中没有「统一社会信用代码」或紧跟的 18 位代码。500 的公司介绍页没有正文可查。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

