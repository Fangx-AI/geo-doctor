# 爬虫名单

核验日：2026-11-29。身份分三档：厂商公开文档、可复核的日志（本工具访问网站时看不到对方日志，所以名单里不把「可复核」写成已经核对过你的日志）、未核实。

robots.txt 的匹配按 [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309)：一个爬虫只用一个分组，不从 `*` 继承；产品标记取最长匹配；路径最长者优先，一样长时 Allow 优先。

[ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt) 只是一份社区名单。2026-11-29 的快照把很多名字放在同一段 `Disallow` 里。它不能用来决定必须放行谁。

## 搜索索引

屏蔽这些标记，影响的是对应产品的抓取或索引。Bytespider 在这一列，不在训练列。

| 标记 | 厂商文档怎么写 | 来源 |
| --- | --- | --- |
| Baiduspider | 百度搜索抓取网页、建立索引。IP 段不公布。日志里的 IP 应反向解析到 `*.baidu.com` 或 `*.baidu.jp`，再正向解析回同一 IP。 | [识别百度蜘蛛](https://ziyuan.baidu.com/college/articleinfo?id=3378) |
| Baiduspider-render | 同一页列出的渲染 UA（PC、移动、小程序）。仍是百度搜索的抓取身份。最长匹配要求单独写这一组。 | [识别百度蜘蛛](https://ziyuan.baidu.com/college/articleinfo?id=3378) |
| Bytespider | 头条搜索站长平台：抓取网页、处理并建索引、提供检索。公布了 UA、10 个 IPv4 `/24`，以及反向主机名以 `.bytedance.com` 结尾。文档没有把它写成「只用于训练、不影响搜索」。 | [关于 Bytespider](https://zhanzhang.toutiao.com/docs/intro/26899) |
| Googlebot | Google Search 的抓取。搜索里的生成式功能使用搜索索引。 | [Google 常见爬虫](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) |
| Bingbot | Bing 的抓取与索引。UA 可以伪造，要用 Bing 的验证方法核对 IP。 | [Which crawlers does Bing use?](https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0) |
| OAI-SearchBot | ChatGPT 搜索。退出后，站点不会出现在 ChatGPT 搜索回答里。和 GPTBot 分开。 | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| Claude-SearchBot | Claude 的搜索索引。 | [Anthropic crawlers](https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| PerplexityBot | Perplexity 搜索结果中的链接。厂商写明不用于基础模型训练。 | [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| Kimi-SearchBot | Kimi 搜索索引。禁用后站点不出现在 Kimi 搜索结果里。 | [Kimi crawlers](https://www.kimi.ai/policies/kimi-crawlers) |

## 用户触发的抓取

这些不是全站爬虫。厂商写明 robots.txt 不一定适用。草稿里会写出分组，只表示操作者的意图。

| 标记 | 厂商文档怎么写 | 来源 |
| --- | --- | --- |
| ChatGPT-User | 用户在 ChatGPT 里触发的访问。不决定能否出现在 Search。搜索开关是 OAI-SearchBot。 | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| Claude-User | 用户向 Claude 提问时的访问。 | [Anthropic crawlers](https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| Perplexity-User | 用户提问时的访问。厂商写明一般不遵守 robots.txt。 | [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| Kimi-User | 用户让 Kimi 摘要某页或做实时检索。不是批量爬虫，robots.txt 不一定直接适用。 | [Kimi crawlers](https://www.kimi.ai/policies/kimi-crawlers) |

## 训练，以及开放抓取库

允许或禁止是操作者的选择。不写 `--training` 时，工具不新增 Allow，也不新增 Disallow。

| 标记 | 厂商文档怎么写 | 来源 |
| --- | --- | --- |
| GPTBot | 可能用于训练生成式基础模型。 | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| ClaudeBot | 可能用于模型训练。点名它的规则优先于通用分组。 | [Anthropic crawlers](https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| Google-Extended | robots.txt 产品标记，没有单独的 HTTP User-Agent。限制部分生成式产品的后续训练和非搜索 grounding。不影响收入 Google Search，也不是排名信号。搜索里的 AI Overviews / AI Mode 用 Search Console 的控制。 | [Google-Extended](https://developers.google.com/crawling/docs/google-extended) |
| KimiBot | 可能用于训练 Kimi 基础模型。 | [Kimi crawlers](https://www.kimi.ai/policies/kimi-crawlers) |
| CCBot | Common Crawl 的开放网页抓取库。官方说明可以用 `Disallow: /` 拒绝，并公布反向 DNS。该页没有把它写成某家搜索引擎的索引爬虫。 | [CCBot](https://commoncrawl.org/ccbot) |

## 未核实，可选

下面这些名字出现在拦截名单里。没有纳入上面表格的厂商文档把它们定义为必须放行的身份。草稿里只以注释出现，不成为规则。

| 标记 | 2026-11-29 的 ai.robots.txt 快照 |
| --- | --- |
| DoubaoBot | 有 |
| DeepSeekBot | 有 |
| QwenBot | 有 |
| YiyanBot | 有 |
| YuanbaoBot | 没有。仍然未核实，不因为缺席就升级成已核实 |

同一份快照里还有 Bytespider、KimiBot 等已经有厂商文档的名字。分组以厂商文档为准，不以这份清单的 `Disallow` 为准。该清单把 Bytespider 的 function 写成 “LLM training.”。头条站长文档写的是抓取、建索引和检索，所以这里把它放在搜索索引，不放在训练。核对过的名字记在 `third-party/ai-robots-txt/checked-names.json`，不是整份名单的拷贝。

用 UA 字符串再请求一次，只能发现防火墙或 CDN 按字符串拦截。不能证明百度、头条或 OpenAI 的 IP 来过。核对真实访问要用各家文档里的反向 DNS 或 IP 列表，查的是你自己的访问日志。
