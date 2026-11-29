---
name: geo-doctor
description: 'Audit one China enterprise official-site domain (官网根域名) for what non-JavaScript crawlers can read, which facts are missing or inconsistent (法定名称、统一社会信用代码、ICP、价格口径), and a preview-only fix pack. Use when the user gives an official-site domain, asks whether crawlers see a JavaScript shell, asks for robots.txt, or wants a same-evidence retest. Do not use it for AI-answer sampling, social posting, mini programs, or a promise that any model will mention the brand.'
license: MIT
metadata:
  version: "2.0.0"
---

# 官网爬虫视角

给一个官网根域名。看不执行 JavaScript 的爬虫能读到什么，主体事实缺在哪、哪里互相矛盾。可以给出未发布的修复预览，并用同一次的失败证据再测。

不采样任何 AI 的回答。不承诺被提及、推荐或引用。

## 怎么跑

在本技能目录：

```bash
node scripts/geo-audit.mjs example.com --out geo-run
```

已确认的值只用于核对：

```bash
node scripts/geo-audit.mjs example.com \
  --legal-name "例示科技有限公司" \
  --brand "例示" \
  --uscc "91310000XXXXXXXX" \
  --product "产品名:规格写在正文里的那句" \
  --price "价格口径，含限制"
```

训练爬虫不要替用户选。问清楚再用 `--training allow`、`--training search-fetch` 或 `--training unchanged`。用户没选时不要加这个参数。

再次检查：

```bash
node scripts/geo-audit.mjs example.com --baseline geo-run/evidence.json --out geo-run-2
```

## 交付

- `report.md`：中文。逐页的最终 URL、状态、跳转、原始 HTML 事实、是否 JavaScript 空壳、robots / noindex / canonical / UA 字符串拦截。然后是主体清单。
- `fix-pack/`：预览。不要说已经发布。JSON-LD 只用正文里看得到的句子。
- 对照时，没再抽到的失败项写成「没抽到」，不写成「已修好」。

官网能改的是 robots.txt 和页面正文。元宝、微信公众号等渠道通常不经过这份 robots.txt，写进报告的「改不了」一节，不要当成这次能修的项。

## 规则

- 每条问题都要带这次请求的证据：URL、状态、摘录。
- 有 critical 时，开头不能写成「爬虫已经能读到」。
- 未核实的 UA（DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 等）只出现在 robots 草稿的注释里。
- Bytespider 按头条搜索文档归搜索索引，不是「只训练、不影响搜索」。Baiduspider-render 单独一组。Kimi 的三个标记分开：KimiBot、Kimi-SearchBot、Kimi-User。
- 不打 0–100 分作为结论。

名单和来源在 [references/crawlers.md](references/crawlers.md)。字段怎么读在 [references/report.md](references/report.md)。
