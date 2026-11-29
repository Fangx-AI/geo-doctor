# 畅捷通（www.chanjet.com）

- 纳入理由：面向中小企业的独立软件官网，Nuxt 页面含部分服务端正文、法定名称与 ICP。
- 抓取日：2026-11-29（Asia/Shanghai）

## 已证实问题

### CHANJET-P1 所查页面未见统一社会信用代码

- 首页 `https://www.chanjet.com/`，200，2026-11-29T21:42:14+08:00（Asia/Shanghai），可见「畅捷通信息技术股份有限公司」和 `京ICP备10212974号`。
- 关于页 `https://www.chanjet.com/about/`，200，2026-11-29T21:49:01+08:00，同样有该法定名称与 ICP。
- 证据：两页均无「统一社会信用代码」。

### CHANJET-P2 robots.txt 禁止所有带查询串的路径

- 最终 URL：`https://www.chanjet.com/robots.txt`
- HTTP 状态：200
- 请求时间：2026-11-29T21:47:33+08:00（Asia/Shanghai）
- 证据全文：

```
User-agent:*
Disallow: tt=*
Disallow: /*?*
```

`Disallow: /*?*` 会阻挡带查询参数的 URL。这是文件原文，不是推测。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

