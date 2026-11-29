# 爬虫名单（技能内）

核验日 2026-11-29。完整表和引用页以仓库 `docs/crawlers.md` 为准；技能包不能链出目录，所以这里重列标记和来源。

匹配按 RFC 9309：一个爬虫一个分组，最长产品标记，路径最长者优先，平局时 Allow。https://www.rfc-editor.org/rfc/rfc9309

ai.robots.txt 只是社区名单，不是必须放行的依据。https://github.com/ai-robots-txt/ai.robots.txt

## 搜索索引

- Baiduspider、Baiduspider-render：https://ziyuan.baidu.com/college/articleinfo?id=3378
- Bytespider：头条搜索的抓取、索引和检索，含 UA、IP 段和反向 DNS。不是「只用于训练、不影响搜索」。https://zhanzhang.toutiao.com/docs/intro/26899
- Googlebot：https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
- Bingbot：https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0
- OAI-SearchBot：https://developers.openai.com/api/docs/bots
- Claude-SearchBot：https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- PerplexityBot：https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- Kimi-SearchBot：https://www.kimi.ai/policies/kimi-crawlers

## 用户触发

ChatGPT-User、Claude-User、Perplexity-User、Kimi-User。厂商写明 robots.txt 不一定适用。来源与上面同页。

## 训练与开放抓取库

GPTBot、ClaudeBot、Google-Extended（没有单独的 HTTP UA，也不管 Google Search 收不收录）、KimiBot、CCBot（开放抓取库，不是搜索索引）。

https://developers.google.com/crawling/docs/google-extended

https://commoncrawl.org/ccbot

不传 `--training` 时，不新增允许，也不新增禁止。

## 未核实，只作注释

DoubaoBot、DeepSeekBot、QwenBot、YiyanBot 在 2026-11-29 的 ai.robots.txt 快照里。YuanbaoBot 不在那份快照里，同样没有厂商文档。都不是必须放行的身份。
