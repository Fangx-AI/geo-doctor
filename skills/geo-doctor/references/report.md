# 报告里每一种状态

- `present-in-body`：句子在去掉 script 和 style 之后的正文里。
- `image-or-pdf-only`：只在图片替代文本或 PDF 链接里。不执行 JavaScript 的爬虫通常读不到图里的字。
- `missing`：操作者给了对照值，页面上没有。
- `conflict`：两个页面的正文不一致，或品牌被写成了法定名称。
- `not-observed`：没抽到，操作者也没给对照值。这不是冲突。

JavaScript 空壳：原始 HTML 正文极少，或只有空的 `#app` / `#root` / `#__next` / `#__nuxt`。关键栏目上这是 critical。

critical 出现时，报告第一段必须写明不能把这次说成「爬虫已经能读到官网」。

复查只对照上次 severity 为 critical 或 fail 的 id。第二次没有这个 id，状态是 `not-observed`，不是修好。
