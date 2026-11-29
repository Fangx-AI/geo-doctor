# 影刀（www.yingdao.com）

- 纳入理由：中型企业服务软件官网。技术栈是 Umi/React，但首页原始 HTML 能读到法定名称、ICP 和联系信息，用来避免「凡是中型站就当成空壳」的偏见。
- 抓取日：2026-11-29（Asia/Shanghai）

## 已证实问题

### YINGDAO-P1 所查页面未见统一社会信用代码

- 首页 `https://www.yingdao.com/`，200，2026-11-29T21:43:00+08:00（Asia/Shanghai）。可见摘录包含：`Copyright © 2026 杭州分叉智能科技有限公司 浙ICP备19047732号`，以及地址「杭州市未来科技城鼎创财富中心B1幢（总部）」和邮箱 `fc@yingdao.com`。
- 关于我们 `https://www.yingdao.com/about_us/`，200，2026-11-29T21:49:09+08:00。
- 联系我们 `https://www.yingdao.com/contactus/`，200，2026-11-29T21:49:15+08:00。
- 证据：三页均有法定名称与 ICP，均无「统一社会信用代码」。不把该站标成 JS 空壳。


## 标注边界

- 只根据本次公开 HTTP/HTML 响应标注；浏览器渲染后才能看见的内容，若原始 HTML 里没有对应文本，可以指出「原始 HTML 缺失」，但不会声称页面在浏览器里也没有。
- 「所查页面未见统一社会信用代码」不等于该公司没有信用代码，只表示本次抓取的这些公开 HTML 里没有出现该字段。
- 未把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等缺少官方厂商文档的 UA 名称，当作必须放行的 robots 缺陷。
- 时间均为 Asia/Shanghai。

