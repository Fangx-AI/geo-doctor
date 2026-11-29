# 用友（www.yonyou.com）

- 纳入理由：知名企业软件官网，首页与公司介绍页正文较完整，有法定名称和 ICP。
- 抓取日：2026-11-29（Asia/Shanghai）

## 已证实问题

### YONYOU-P1 所查页面未见统一社会信用代码

- 首页 `https://www.yonyou.com/`，200，2026-11-29T21:37:09+08:00（Asia/Shanghai），可见「用友网络科技股份有限公司」和 `京ICP备05007539号-7`。
- 公司介绍 `https://www.yonyou.com/about/company.html`，200，2026-11-29T21:48:46+08:00（Asia/Shanghai），同样有上述法定名称与 ICP。
- 证据：两页原始 HTML 均无「统一社会信用代码」。这是大品牌软件站上仍然存在的主体字段缺口，不是空壳问题。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

