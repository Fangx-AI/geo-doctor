# 用了哪些现成部分

2026-11-29 起，能用现成实现的子系统就改编，不并行再写一套。下面每条都写明用了什么、许可证，以及我们自己留下的部分。

## 改编

| 子系统 | 来源 | 许可证 | 这里怎么用 |
| --- | --- | --- | --- |
| robots.txt 最长匹配、Allow 平局优先、`*` 与 `$`、空的 Disallow 不拦截 | [RyanShojae/ai-crawler-checker](https://github.com/RyanShojae/ai-crawler-checker) | MIT，Copyright (c) 2026 Ryan Shojae | `cli/robots.mjs`。没有用 Python `urllib.robotparser`。另外按 RFC 9309 做了路径归一化，并让 `Baiduspider` 能匹配 `Baiduspider-render`。原实现只做全等匹配，渲染 UA 会掉进 `*`。 |
| 证据 → 只预览的修复包 → 用同一次证据再测 | [Auriti-Labs/geo-optimizer-skill](https://github.com/Auriti-Labs/geo-optimizer-skill) 的 `geo fix`（默认 dry-run） | MIT，Copyright (c) 2026 Juan Camilo Auriti | 目录分成 robots、llms、schema、content。没有 `--apply`。再测按失败项的 id 对照，不按对方的分数回归，也不采用对方的西方爬虫权重。 |
| llms.txt 的文件形状 | [AnswerDotAI/llms-txt](https://github.com/AnswerDotAI/llms-txt) 提案 v2.1 | 提案文档；仓库代码是 Apache-2.0，这里没有拷贝它的 Python 包 | H1、一行 blockquote、说明段落、H2 下的 `[名称](url): 备注`。另外写上 Google 2026-07-10 的说明，以及没有找到中国厂商公开说会读这个文件。 |
| 未核实 UA 的名单核对 | [ai-robots-txt/ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt) 的 `robots.json` | MIT，Copyright (c) 2024 ai.robots.txt | 只留下 2026-11-29 核对过的几个名字，见 `third-party/ai-robots-txt/`。不是必须放行的清单。该名单把 Bytespider 写成 LLM training，本工具不采用。 |

## 直接依赖

| 包 | 用途 | 许可证 |
| --- | --- | --- |
| [cheerio](https://github.com/cheeriojs/cheerio) 1.0.0 | 从原始 HTML 取正文、链接、alt、canonical、noindex。不执行 JavaScript。锁定 1.0.0：1.1 起要求 Node 20.18，而本仓库仍在 Node 18 上测。 | MIT |
| [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser) | 读 sitemap 和 sitemap index。 | MIT |

没有再写一套 HTML 或 XML 解析器。

## 自己做的部分

这些没有找到可以照搬、又符合「中国企业官网」这一件事的实现，所以留在本仓库：

- 栏目按官网常见信息架构列：首页、关于、产品或解决方案、价格、文档（含文档子域）、新闻公告、联系、资质。
- 法定名称和品牌是否混用、统一社会信用代码、ICP 备案号、电话、地址、产品规格、价格口径和限制、资质名称与有效期。正文、图片替代文本、PDF 链接分开记。ICP 除了「省简称 + ICP备/ICP证 + 数字 + 号」以外，也认出页脚里另一种备案写法（夹具里的 `粤A2-20044005号`）。没有找到把这种写法和「号」缺失、后缀不一致放在一起的现成库，所以这段对比写在 `cli/facts.mjs`，并标明是对照公开页脚，不是新发明的备案分类。
- 空的 `#app` / `#__next` 壳，和腾讯边缘 JS 挑战页（夹具里的 `EOJsChallengeSDK`）分开记。robots.txt 若是 HTML 且没有 `User-agent`，不把它当成没有限制。`*?*`、`/*?*` 这种查询串级 Disallow 单独记一条，即使用当前 URL 没有查询串。这些判断用的仍是上面的 robots 解析器，没有另写一套匹配。
- 中国爬虫的归类以厂商文档为准：Baiduspider-render、Kimi 的三个标记、Bytespider 作为头条搜索而不是「只训练」。
- 中文报告，以及把元宝、微信公众号这类不经过本站 robots.txt 的渠道写在「改不了」的一边。
- JSON-LD 只填正文里已经有的字符串。没有用一个会自己补全公司资料的 schema 库，因为那种补全会把未出现的事实写进去。

统一社会信用代码的 18 位形状来自 GB 32100-2015。这里只按形状抽取，不校验校验位。
