# geo-doctor

English | [简体中文](./README.zh-CN.md)

**See if ChatGPT, Perplexity, DeepSeek, and Doubao can actually read and understand your official website — in 3 seconds, with zero dependencies.**

Most company websites look great to humans, yet appear blank, image-only, or blocked (`403`) to non-JavaScript AI crawlers. As a result, AI search engines cannot tell **who you are, what you sell, or how to contact you**.

`geo-doctor` inspects your website from a real AI crawler's point of view, runs a **RAG Blind-QA Stress Test**, generates a **shareable visual HTML report (`geo-report.html`)**, and delivers a prioritized **P0 / P1 / P2 fix plan** with copy-paste-ready copy and JSON-LD.

---

## What You Get in Seconds

### 1. RAG Blind-QA Stress Test (Can AI answer these 5 questions using ONLY your site?)

| Customer Question | Answerable from Raw HTML? | Common Real-World Traps |
| :--- | :---: | :--- |
| 1. Who is this company / brand? | Partial | Homepage is full of slogans, no clear 1-sentence positioning |
| 2. What core product / service do you sell? | No | Product details are baked into JPG posters — invisible to crawlers |
| 3. Pricing, plans, or how to work with you? | No | Only a "Contact Sales" button with zero transparent facts |
| 4. Verifiable scale, proof, or credentials? | Partial | Awards & certificates exist only as image scans |
| 5. How to reach official channels? | No | Email obfuscated into `[email protected]` by CDN/WAF |

### 2. Shareable Visual Report + Actionable Fix Loop
* **Single-file `geo-report.html`**: Open directly in any browser or screenshot to share with clients, founders, or social media — includes 5-bot WAF status pills (`Baiduspider`, `Bytespider`, `OAI-SearchBot`, `PerplexityBot`, `GPTBot`), TTFB, Soft-404, and page-by-page health tags.
* **Prioritized P0 / P1 / P2 Action Plan**: Separates urgent crawl blockers from quick copy/schema wins, with ready-to-paste entity definitions and `Organization` JSON-LD.
* **Optional Local Fix & Retest**: If your Agent is opened inside your website repo, ask it to apply the approved fixes (`robots.txt`, `llms.txt`, `JSON-LD`) and run a Before/After retest automatically.

> **Honest boundary**: Readable HTML makes your official site an authoritative source for AI crawlers. `geo-doctor` never invents fake 0–100 scores and never promises guaranteed rankings on any AI engine.

---

## 30-Second Quickstart (Zero `npm install`)

Works with Claude Code, Codex, Antigravity, and any Agent supporting the `skills` spec (requires **Node.js 18+** only — zero third-party npm packages).

**Step 1: Install the skill**

```bash
npx -y skills add Fangx-AI/geo-doctor -g --all
```

**Step 2: Ask your AI Agent**

> Run `geo-doctor` to audit `example.com` and generate `geo-report.html`.

---

## Under the Hood (For Developers)

<details>
<summary>Expand technical checks & standalone CLI usage</summary>

* **Zero external dependencies**: Pure Node.js 18+ native `fetch`, built-in `GBK / GB2312 / GB18030 / UTF-8` auto-decoding.
* **Crawler-view diagnostics**: Non-JS raw HTML extraction, SPA/JS-shell detection, image-heavy poster-site detection, apex-to-`www` fallback detection, TTFB latency, Soft-404 probe, `robots.txt`, `sitemap.xml`, `JSON-LD`, and `/llms.txt`.
* **Live 5-Bot WAF Probe**: Sends parallel requests with real `Baiduspider`, `Bytespider`, `OAI-SearchBot`, `PerplexityBot`, and `GPTBot` User-Agents to expose silent WAF/CDN `403` blocks even when `robots.txt` says `Allow: /`.
* **Standalone CLI**:
  ```bash
  node skills/geo-doctor/scripts/inspect-site.mjs example.com --max-pages 8 --html geo-report.html
  ```

</details>

---

Also bundled in [Fangx-AI/fangxin-skills](https://github.com/Fangx-AI/fangxin-skills). Pair it with [`geo-article-writer`](https://github.com/Fangx-AI/geo-article-writer) for full-stack GEO (official site foundation + high-citation external content).
