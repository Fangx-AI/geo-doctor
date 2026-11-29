# GEO Doctor

For companies that want to optimize their own official website. Give it the site's root domain. It shows what a crawler that does not run JavaScript can actually read, whether the company's facts are missing or inconsistent, then writes a preview-only fix pack and retests against the same evidence.

It does not promise that Doubao, ChatGPT, or any other engine will mention or recommend the company. A readable page is not a mention.

[![test](https://github.com/Fangx-AI/geo-doctor/actions/workflows/test.yml/badge.svg)](https://github.com/Fangx-AI/geo-doctor/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[中文](README.md)

## Usage

[Node.js](https://nodejs.org/) 18 or newer:

```bash
npx github:Fangx-AI/geo-doctor example.com
```

An optional legal name, brand, unified social credit code, product spec, and price term are checks. They are not copied onto the page. Training crawlers are allowed, limited to search plus user-triggered fetch, or left unchanged only when you say so. If you omit `--training`, the tool does not pick allow-all or block-all.

```bash
npx github:Fangx-AI/geo-doctor example.com \
  --legal-name "Example Technology Co., Ltd." \
  --brand "Example" \
  --training unchanged \
  --out geo-run
```

`geo-run/report.md` is the report, in Chinese unless you pass `--lang en`. `geo-run/fix-pack/` is a preview and is not published. The next run can take `--baseline geo-run/evidence.json` and compare each previous failure.

The report looks for the homepage, about, products or solutions, pricing, docs (including docs subdomains), news, contact, and credentials. Each fetched page records the final URL, status, redirects, facts taken from the raw HTML, whether it is a JavaScript shell, and the robots, noindex, canonical, and UA-string blocking evidence. The entity checklist says whether a fact is in the body, only in an image or PDF, or in conflict across pages.

The site can change its own robots.txt and body text. Channels such as Yuanbao or WeChat official accounts usually do not consult that robots.txt. The report keeps those separate.

Notes, in Chinese: [usage](docs/usage.md) · [crawler registry](docs/crawlers.md) · [what was reused](docs/sources.md) · [evaluation harness](evals/site-audit/README.md).

## Out of scope

- Sampling AI answers or counting recommendations
- Posting to social networks, or operating a mini program, map listing, or shop
- Treating unverified user-agents (including DoubaoBot, DeepSeekBot, QwenBot, YiyanBot, and YuanbaoBot) as required allow-list entries
- Using a 0–100 score as the result

The previous six-skill flow, sampling, multi-platform publishing, and the separate "fact site for AI" are in `archive/v1/`. That is not the current usage.

Code is [MIT](LICENSE). Original writing is [CC BY 4.0](LICENSE-docs.md).
