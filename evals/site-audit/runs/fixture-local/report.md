# 官网爬虫视角报告：127.0.0.1

检查时间：2026-11-29T21:50:53+08:00（Asia/Shanghai）
首页最终地址：http://127.0.0.1:39463/

抽到的页面里，没有发现会挡住不执行 JavaScript 的爬虫的关键问题，也没有发现事实互相冲突。这只说明这些原始 HTML 里有正文，不表示任何引擎会提及或引用。

## 官网改得了什么

官网和文档子域上的 robots.txt、HTML 正文、noindex、canonical、与正文一致的 JSON-LD、站内普通链接。

## 官网改不了什么

元宝、微信公众号等生态渠道通常不经过本站 robots.txt。改官网不能当成那些渠道的开关。本工具不采样任何 AI 的回答，也不承诺提及、推荐或引用。

## 训练爬虫立场

操作者还没有选择。草稿不会把训练爬虫一律放行或一律禁止。允许、只放行搜索与用户触发、保持原样，各自的后果写在 robots 预览里。

## 发现了哪些页面

范围内的首页链接：1。读到的 sitemap URL：0。实际抓取：2 页。首页或 sitemap 链到的文档子域在范围内，其他子域不在。

没有发现：product、pricing、docs、news、contact、legal。

## 逐页

### 首页：http://127.0.0.1:39463/

- 状态 200。跳转 0 次。JavaScript 空壳：否。正文约 80 字。noindex：无。
- 标题：夹具公司
- 从原始 HTML 抽出的正文：关于 这是本地评测夹具，用来确认报告能写出来。它不是任何公司的官网，也不是前后对比案例。页面正文放在 HTML 里，供不执行 JavaScript 的读取使用。

### 关于 / 公司：http://127.0.0.1:39463/about

- 状态 200。跳转 0 次。JavaScript 空壳：否。正文约 56 字。noindex：无。
- 从原始 HTML 抽出的正文：法定名称：夹具科技有限公司。这是本地夹具页的关于正文，用来让原始 HTML 里有一段可读的说明，而不是一个空壳。

## 主体与事实清单

操作者提供的名称、代码和价格只用来核对，正文里没有的句子不会写进 JSON-LD。

- **法定名称**（present-in-body）法定名称出现在正文。 位置：body http://127.0.0.1:39463/about「夹具科技有限公司」
- **品牌**（present-in-body）品牌出现在正文，且没有被当成法定名称。 位置：body http://127.0.0.1:39463/「夹具」；body http://127.0.0.1:39463/about「夹具」
- **统一社会信用代码**（not-observed）没有抽出统一社会信用代码。操作者没有给出对照值，所以这不是冲突，只是没看到。
- **ICP 备案号**（not-observed）没有抽出ICP 备案号。操作者没有给出对照值，所以这不是冲突，只是没看到。
- **电话**（not-observed）没有抽出电话。操作者没有给出对照值，所以这不是冲突，只是没看到。
- **地址**（not-observed）没有抽出地址。操作者没有给出对照值。
- **产品规格**（not-observed）操作者没有给出产品规格。工具不从记忆里补规格。
- **价格口径**（not-observed）没有抽出价格，操作者也没有给出价格口径。
- **价格限制**（not-observed）没有价格，也就没有可核对的限制。
- **资质与有效期**（not-observed）没有抽出资质名称或有效期。

## 证据

- **info** 这次没有做按 UA 的防火墙检查（--no-probe）。不能据此说没有拦截。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：--no-probe
- **warn** 没有从首页链接、sitemap 或可抓取链接里发现「产品或解决方案」页面。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：发现来源只有首页链接和 sitemap。
- **info** 没有从首页链接、sitemap 或可抓取链接里发现「价格」页面。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：发现来源只有首页链接和 sitemap。
- **info** 没有从首页链接、sitemap 或可抓取链接里发现「文档 / 帮助」页面。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：发现来源只有首页链接和 sitemap。
- **info** 没有从首页链接、sitemap 或可抓取链接里发现「新闻 / 公告」页面。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：发现来源只有首页链接和 sitemap。
- **warn** 没有从首页链接、sitemap 或可抓取链接里发现「联系」页面。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：发现来源只有首页链接和 sitemap。
- **warn** 没有从首页链接、sitemap 或可抓取链接里发现「资质 / 法律」页面。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：发现来源只有首页链接和 sitemap。
- **info** 没有抽出统一社会信用代码。操作者没有给出对照值，所以这不是冲突，只是没看到。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：没有抽出统一社会信用代码。操作者没有给出对照值，所以这不是冲突，只是没看到。
- **info** 没有抽出ICP 备案号。操作者没有给出对照值，所以这不是冲突，只是没看到。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：没有抽出ICP 备案号。操作者没有给出对照值，所以这不是冲突，只是没看到。
- **info** 没有抽出电话。操作者没有给出对照值，所以这不是冲突，只是没看到。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：没有抽出电话。操作者没有给出对照值，所以这不是冲突，只是没看到。
- **info** 没有抽出地址。操作者没有给出对照值。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：没有抽出地址。操作者没有给出对照值。
- **info** 操作者没有给出产品规格。工具不从记忆里补规格。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：操作者没有给出产品规格。工具不从记忆里补规格。
- **info** 没有抽出价格，操作者也没有给出价格口径。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：没有抽出价格，操作者也没有给出价格口径。
- **info** 没有价格，也就没有可核对的限制。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：没有价格，也就没有可核对的限制。
- **info** 没有抽出资质名称或有效期。
  - 请求：GET http://127.0.0.1:39463/ → 200（最终 http://127.0.0.1:39463/）
  - 摘录：没有抽出资质名称或有效期。

## 修复包（仅预览）

这里没有发布到网站。下面的 JSON-LD 只用正文里已经看得见的字符串。

### 改写提纲

抽到的页面里没有待补的句子，也没有跨页冲突。

### robots.txt 草稿

```
# 仅预览。这个文件没有发布。操作者确认之前，不要覆盖线上 robots.txt。
# 按 RFC 9309 分组书写。一个爬虫只用一个分组，不从 * 继承规则。
# https://www.rfc-editor.org/rfc/rfc9309

# 线上 * 分组，原样抄下。
User-agent: *
Allow: /

# 已核实的搜索索引爬虫。依据是厂商文档，核验日 2026-11-29。见 docs/crawlers.md。

User-agent: Baiduspider
Allow: /

# 和 Baiduspider 分开。RFC 9309 用最长的产品标记，渲染 UA 需要自己的一组。
User-agent: Baiduspider-render
Allow: /

# 头条站长文档把 Bytespider 写成搜索爬虫（UA、IP 段、反向 DNS）。它不是「只训练、不影响搜索」的开关。
User-agent: Bytespider
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Kimi-SearchBot
Allow: /

# 已核实的用户触发抓取。厂商页面写明其中几个不一定遵守 robots.txt（ChatGPT-User、Perplexity-User、Kimi-User）。下面只记录意图，不证明对方会遵守。

User-agent: ChatGPT-User
Allow: /

User-agent: Claude-User
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Kimi-User
Allow: /

# 训练爬虫与开放抓取库。
# 操作者还没有选择。这份草稿不把训练爬虫一律放行，也不一律禁止。线上已经点名的分组被抄下来，避免预览稿把它们删掉。抄下来的是现状，不是建议。
# 若允许：厂商文档里的训练或抓取库用途可以抓公开页。搜索收录是另一个标记。
# 若禁止：按该厂商文档，这是该用途的退出。它本身不会把使用另一个标记的搜索索引从结果里去掉。
# 若保持原样：不新写规则。点名分组会取代 *，所以无论新写 Allow 还是 Disallow，都是一次选择。

# 线上文件没有点名训练或抓取库分组。这里没有新增。

# 未核实，可选。这些名字不是必须放行的清单。ai.robots.txt（https://github.com/ai-robots-txt/ai.robots.txt）是它们出现过的一份名单，2026-11-29 核对。它不是厂商文档。下面保持为注释，所以不是规则。
# DoubaoBot: 在该 ai.robots.txt 快照里。
# User-agent: DoubaoBot
# Disallow:
# DeepSeekBot: 在该 ai.robots.txt 快照里。
# User-agent: DeepSeekBot
# Disallow:
# QwenBot: 在该 ai.robots.txt 快照里。
# User-agent: QwenBot
# Disallow:
# YiyanBot: 在该 ai.robots.txt 快照里。
# User-agent: YiyanBot
# Disallow:
# YuanbaoBot: 不在该 ai.robots.txt 快照里。仍然未核实。 2026-11-29 的 ai.robots.txt robots.json 里没有这个名字。没有厂商文档，仍然只作未核实可选项。
# User-agent: YuanbaoBot
# Disallow:
```

### JSON-LD

```json
[
  {
    "url": "http://127.0.0.1:39463/",
    "data": {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "夹具科技有限公司",
      "url": "http://127.0.0.1:39463/"
    }
  }
]
```

### llms.txt

```
# 夹具科技有限公司

> 这是给智能体看的站点索引，不是搜索排名文件。

Google 面向 Search 生成式 AI 功能的说明，最后更新 2026-07-10 UTC，写明 Google Search（含 AI Overviews 与 AI Mode）不使用 llms.txt。保留这个文件对 Google Search 的可见性或排名没有帮助，也没有伤害，因为 Google Search 会忽略它。
https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

截至 2026-11-29，本工具没有找到百度、字节跳动、月之暗面（Kimi）、腾讯或阿里的公开文档写明它们会读取 llms.txt。没有公开说明，不等于已经证明它们不读。

## Pages

- [夹具公司](http://127.0.0.1:39463/): 关于 这是本地评测夹具，用来确认报告能写出来。它不是任何公司的官网，也不是前后对比案例。页面正文放在 HTML 里，供不执行 JavaScript 的读取使用。
- [关于](http://127.0.0.1:39463/about): 法定名称：夹具科技有限公司。这是本地夹具页的关于正文，用来让原始 HTML 里有一段可读的说明，而不是一个空壳。
```

读得到原文，不是被提及，不是被推荐，也不是被引用。
