# 华为（www.huawei.com）

- 纳入理由：知名 ICT 品牌中文官网，首页有导航、版权主体与 JSON-LD `legalName`，作为大品牌对照。
- 抓取日：2026-11-29（Asia/Shanghai）

## 已证实问题

### HUAWEI-P1 页脚版权年份是未替换的模板变量 `@year`

- 最终 URL：`https://www.huawei.com/cn/`
- HTTP 状态：200
- 请求时间：2026-11-29T21:36:07+08:00（Asia/Shanghai）
- 证据摘录：`版权所有 © 1998-@year 华为技术有限公司`
- 同一占位符也出现在 `https://www.huawei.com/cn/corporate-information`（200，2026-11-29T21:47:53+08:00）和 `https://www.huawei.com/cn/contact-us`（200，2026-11-29T21:47:58+08:00）。不执行 JS 的客户端会把 `@year` 当成版权年份原文读走。

### HUAWEI-P2 所查页面未见统一社会信用代码

- 已查首页、公司简介、联系我们。状态均为 200，时间见上。
- 证据：这些原始 HTML 中有法定名称「华为技术有限公司」，页脚有链至 beian.miit.gov.cn 的 `粤A2-20044005号` 以及 `粤公网安备44030702002388`，但没有「统一社会信用代码」或 18 位代码。
- 说明：本次**不**把 `粤A2-20044005号` 计成「缺失 ICP」。它出现在版权区、点击名称是 `icpbei`，只是写法不是常见的「粤ICP备…号」。若产品要判断备案，需要能识别这类号码，而不是只做 `ICP备` 正则。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

