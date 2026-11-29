# 用法

给企业优化自己的官网。一条命令，一个官网根域名。它看不执行 JavaScript 的爬虫能读到什么，主体事实是否缺失或互相矛盾，并给出只预览的修复包。它不承诺豆包、ChatGPT 或任何其他引擎会提及或推荐这家公司。

```bash
npx github:Fangx-AI/geo-doctor example.com
```

需要 Node.js 18 或以上。命令只请求公开页面和该站的 robots.txt、sitemap，不上传页面，不读取密钥。

报告默认中文。它列出不执行 JavaScript 的抓取能读到的原文、缺了什么、哪里互相矛盾。不是 0–100 分。

## 可以附带的核对值

这些值只用来对照页面，工具不会把你没写在正文里的句子编进 JSON-LD 或 llms.txt。

```bash
npx github:Fangx-AI/geo-doctor example.com \
  --legal-name "例示科技有限公司" \
  --brand "例示" \
  --uscc "91310000MA1FL2XW3P" \
  --product "例示协作:支持私有化部署" \
  --price "标准版每年 199 元，不含实施费"
```

`--uscc` 和 `--product`、`--price` 都可以不写。没写的字段如果页面上也抽不到，报告记「没看到」，不记成冲突。

## 训练爬虫

三种立场，必须自己选。省略时不会变成全部允许，也不会变成全部禁止。

| `--training` | 草稿怎么写 |
| --- | --- |
| `allow` | 训练标记和 CCBot 可以抓公开页 |
| `search-fetch` | 搜索索引和用户触发抓取按建议放行；训练标记和 CCBot 为 `Disallow: /` |
| `unchanged` | 训练分组保持线上原样 |
| （不写） | 不新增训练规则；线上已经点名的分组会被抄进预览，避免预览稿把它们删掉 |

用户触发的抓取（ChatGPT-User、Perplexity-User、Kimi-User）厂商写明不一定遵守 robots.txt。搜索索引和训练是不同的标记。Bytespider 按头条搜索的文档归在搜索索引，不归在训练。名单和链接见 [爬虫名单](crawlers.md)。

## 输出

```bash
npx github:Fangx-AI/geo-doctor example.com --out geo-run
```

`geo-run/report.md` 是报告。`geo-run/evidence.json` 是同一份证据，下次对照用。`geo-run/fix-pack/` 是预览：robots.txt 草稿、只含正文事实的 JSON-LD、改写提纲、可选的 llms.txt。目录里的 README 写明没有发布。

llms.txt 会写明三件事：它是给智能体的索引；[Google 2026-07-10 的说明](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) 说 Google Search（含 AI Overviews 与 AI Mode）会忽略它；截至 2026-11-29，没有找到百度、字节跳动、月之暗面、腾讯或阿里的公开文档说他们会读它。

再次检查时：

```bash
npx github:Fangx-AI/geo-doctor example.com --baseline geo-run/evidence.json --out geo-run-2
```

上次的每条失败会标成仍失败、已消失，或这次没再抽到。没抽到不算修好。

CI 可以在有 critical 证据时失败，这不是分数线：

```bash
npx github:Fangx-AI/geo-doctor example.com --fail-on-critical
```

## 检查顺序

顺序沿用本仓库原先的网站检查页（现存在 `archive/v1/docs/playbooks/website.md`）：先看原始 HTML 里有没有正文，再看 robots.txt、noindex、canonical。状态码 200 只说明响应成功。关键事实写在正文句子里，不只放在图片或 PDF 里。

发现页面的范围是首页上的普通链接、sitemap，以及文档子域（`docs.`、`help.` 等）。关于、联系、资质链接如果在同一个可注册域名的其他主机上（例如 `brand.example.com.cn`），也会抽最多两页。其他子域不在范围内。一次默认最多 16 页。元宝、微信公众号等渠道通常不读这份 robots.txt，报告会把这件事分开写。

## 用了哪些现成部分

正文和链接用 cheerio，sitemap 用 fast-xml-parser。robots.txt 的最长匹配和 Allow 平局优先，改编自 [ai-crawler-checker](https://github.com/RyanShojae/ai-crawler-checker)（MIT），并补了 RFC 9309 的路径归一化和 `Baiduspider-render` 这种带连字符的产品标记。llms.txt 的形状按 [llms.txt 提案](https://github.com/AnswerDotAI/llms-txt)（H1、一段引言、H2 下的链接列表）。修复包只预览，对照 [geo-optimizer-skill](https://github.com/Auriti-Labs/geo-optimizer-skill) 的 `geo fix` 默认 dry-run，不采用它的爬虫权重和分数。来源说明见 [sources.md](sources.md)。

## 技能

给已经会装技能的助手时，只装 `skills/geo-doctor`。它做的是同一条命令，不是另一套流程。
