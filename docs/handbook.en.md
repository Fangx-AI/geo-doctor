> [GEO Doctor](../README.en.md) › GEO handbook
>
> **中文:** [GEO 实战手册](handbook.md)

# 📚 GEO handbook

The method behind GEO Doctor is written up as a public handbook: every conclusion is attached to the official text or a research source, and you can follow it without installing the skill.

<a id="routes"></a>

## 🗺 Pick a route for your project

You do not have to read it from the top. Find your project, open it, and follow it. Each route states the time, the deliverable and the acceptance check.

| I am… | Route | What you have when you finish | Time |
| --- | --- | --- | --- |
| 🌐 An official site, blog or company website | [Website playbook](playbooks/website.en.md) | An access diagnosis · one revised page · a baseline table | 7 days |
| 💬 A WeChat Mini Program (微信小程序, an app that runs inside WeChat) | [Mini program playbook](playbooks/mini-program.en.md) | A public service description · a path map · entry tests in four environments | 7 days |
| 🧩 SaaS / an app / desktop software / an extension | [Standalone product playbook](playbooks/product.en.md) | A product fact table · key pages · acceptance checks on three question types | 7 days |
| 📍 Food and drink, beauty, fitness, a homestay or home services | [Local business playbook](playbooks/local-business.en.md) | A store fact card · map corrections · visit tracking | 1–2 weeks |
| 🛒 E-commerce or a branded product | [E-commerce playbook](playbooks/ecommerce.en.md) | A SKU fact ledger · a consistency check across the four places | Half a day and up |
| 🤝 Consulting, an agency, implementation or another B2B service | [B2B services playbook](playbooks/b2b.en.md) | A service delivery card · a process case | 1 day and up |
| 🎙 Video, a podcast or another media creator | [Creator playbook](playbooks/creator.en.md) | Proofread captions · chapters · an evidence table | Half a day |
| 🌏 Going global, or a multilingual site | [Multilingual playbook](playbooks/multilingual.en.md) | Per-market fact cards · an hreflang check | 1 day and up |

Routes can be combined. A coffee shop can start on the local-business route, then add mini-program booking.

## 🔍 Find an answer from the problem: the 24 most common GEO questions

Where a link below is not a playbook, the lesson is still in Chinese.

| The problem I have | Where to look |
| --- | --- |
| I already have a site of dozens of pages. Which page do I change first? | [Website: choose an entry point from the current state](playbooks/website.en.md) |
| The page can be searched, but AI never cites it. What do I check first? | [Website: diagnosis and troubleshooting](playbooks/website.en.md) |
| The body depends on JavaScript or a login. What now? | [Website: raw HTML and rendering](playbooks/website.en.md) |
| What should the product page, the FAQ and the help docs each answer? | [Rewrite lesson: how to group 16 buying questions](content-rewrite.md) (Chinese) |
| robots, sitemap, structured data, llms.txt: which do I choose? | [Myth-busting](myths.md) (Chinese) · [robots template](../toolkit/robots-ai-bots.txt) |
| I only have a mini program, and no website. Where do I start? | [Mini program: pick a plan from the entry points you already have](playbooks/mini-program.en.md) |
| Can a QR code and a mini-program path let AI read the content? | [Mini program: four layers of objects, and the evidence](playbooks/mini-program.en.md) |
| Where do the price, the booking rules and the description go? | [Mini program: the public page and the path map](playbooks/mini-program.en.md) |
| The mini program, the WeChat Official Account (微信公众号) and the business listing contradict each other. What now? | [Store fact card](playbooks/local-business.en.md) · [Prompt P10](../toolkit/prompts.md#p10) |
| After AI recommends us, how do we get the user to finish a mini-program booking? | [Mini program: entry tests in four environments](playbooks/mini-program.en.md) |
| The product is new, with no cases and no press. What do I write first? | [Standalone product: the fact table and the first pages](playbooks/product.en.md) |
| Users do not know my name. How do I study the questions? | [Prompt P1](../toolkit/prompts.md#p1) · [Rewrite lesson](content-rewrite.md) (Chinese) |
| The price changes often, and AI keeps stating the old price. What now? | [Prompt P10](../toolkit/prompts.md#p10) · [Website troubleshooting table](playbooks/website.en.md) |
| Should I write an alternatives or competitor comparison page? | [Standalone product: seven kinds of information](playbooks/product.en.md) · [Prompt P8](../toolkit/prompts.md#p8) |
| How do the site, the docs, the changelog and the store listings divide the work? | [Standalone product: the page-task list](playbooks/product.en.md) |
| How do I maintain a store's address, opening hours and service area? | [Local business playbook](playbooks/local-business.en.md) |
| I have hundreds of SKUs. Where do I organise price and stock? | [E-commerce: finish the fact ledger for one variant first](playbooks/ecommerce.en.md) |
| How does B2B software state deployment, permissions and migration? | [Rewrite lesson](content-rewrite.md) (Chinese) |
| A services firm has no growth numbers. How does it write a true case? | [B2B: process and delivery evidence](playbooks/b2b.en.md) |
| For different countries, what can be translated and what has to be rewritten? | [Multilingual playbook](playbooks/multilingual.en.md) |
| For a first measurement, which questions do I pick, and how do I keep the raw records? | [Measurement lesson](measurement.md) (Chinese) · [Prompt P9](../toolkit/prompts.md#p9) |
| I changed it and still have zero citations. What do I check next? | [Website troubleshooting](playbooks/website.en.md) · [Measurement conditions](measurement.md) (Chinese) |
| I was recommended once. Can I call that a result? | [The Webflow case, and how to read a control](cases.md#webflow) (Chinese) |
| How do I separate a mention, a citation, a visit and a qualified enquiry? | [Measurement: the five-layer funnel](measurement.md) (Chinese) |


## 🧰 Toolkit: prompts, checklists, templates, and a CI audit

<a id="toolkit"></a>

| Tool | The problem it solves |
| --- | --- |
| [🩺 The geo-audit command-line tool](../cli/geo-audit.mjs) | Can AI crawlers read your page? One `npx` line, 7 checks, a score from 0 to 100, and a Markdown report. There are also [bash](../toolkit/geo-audit.sh) and [PowerShell](../toolkit/geo-audit.ps1) versions |
| [⚙️ GitHub Action](#ci) | Audit on every release, and turn CI red when the score drops |
| [🤖 AI-crawler robots template](../toolkit/robots-ai-bots.txt) | Grouped as "search / training / user-triggered", so which to allow and which to block is visible at a glance |
| [💬 10 GEO prompts](../toolkit/prompts.md) | Dig out user questions → organise a fact card → revise → review → write an FAQ → check citations → diagnose errors |
| [✅ 3 checklists](../toolkit/checklists.md) | A 15-minute audit · a pre-publish review · a weekly observation |
| [📋 Fact-card template](../toolkit/templates/fact-card.yaml) · [question-set template](../toolkit/templates/question-set.csv) | The single data source for every channel; a fixed question set you can measure again |
| [📊 Observation log and summary script](measurement.md) (Chinese) | Record AI answers and citations, and compute mention rate, citation rate and accuracy |

<a id="ci"></a>

### ⚙️ For developers: audit automatically in CI

The most common accident before launch is a staging `noindex` or `Disallow: /` carried into production. Put the block below in `.github/workflows/geo.yml`. It checks after each deployment, fails when the score is under the threshold, and shows the report in the Actions run summary:

```yaml
name: geo-audit
on:
  deployment_status:
  workflow_dispatch:
jobs:
  geo:
    if: github.event_name == 'workflow_dispatch' || github.event.deployment_status.state == 'success'
    runs-on: ubuntu-latest
    steps:
      - uses: Fangx-AI/geo-doctor@master
        with:
          urls: |
            https://example.com/
            https://example.com/pricing
          fail-under: 80
          lang: zh
```

You can also call it directly: `npx github:Fangx-AI/geo-doctor <url> --json` prints JSON, and `--fail-under 80` exits with code 1 when the score is under 80. Adding `badge: .github/geo-badge.svg` to the Action also generates a score badge. See [audit badges](badge.md) (Chinese).

`--fail-under` only accepts a number from 0 to 100. If an argument is missing its value, the threshold is invalid, or `--lang` is not `zh` or `en`, the exit code is 2, and it errors before requesting the page, so a misspelled CI config does not silently pass.


## 🧠 GEO principles, short

1. **First locate which gate you are stuck at**: fetch → index → retrieve → generate → cite → act. If you do not know where it is stuck, writing more content will not help. ([5-minute introduction](basics.md), Chinese)
2. **Check the technical three first**: a mistaken robots block, a leftover noindex, a canonical that points at the wrong page, plus an empty shell page from JS rendering.
3. **Manage search, training and user-access crawlers separately**: blocking training does not make you disappear from AI search.
4. **One fact card governs every channel**: if the site, the store listing, the map and the WeChat Official Account disagree, the AI will say it wrong.
5. **Write facts, not adjectives**: headcount, the price formula, system requirements and opening hours are a hundred times more useful than "leading" and "powerful".
6. **Write down who it is not for**: helping the AI exclude you correctly matters as much as being recommended.
7. **Start from the user's own words, not from keywords**: especially real questions that do not contain the brand name.
8. **A mention ≠ a citation ≠ accuracy ≠ a visit ≠ a sale**: record the five layers separately, and report the layer that actually improved.
9. **Do not mix up percentage points and percent**: 8.48% → 56.35% is +47.87 percentage points, not +47.87%.
10. **There is no public "ranking formula"**: anyone who promises a guaranteed recommendation should first produce the denominator and the raw records.


## 📈 Cases and research: the key numbers

<a id="cases"></a>

| Source | The key number | What to see through | Detail |
| --- | --- | --- | --- |
| Pew Research Center (2025) | With an AI summary, clicks on traditional results are 8% (15% with no summary); links inside the summary are clicked about 1% of the time | Being cited ≠ getting traffic | [Research briefing](studies.md) (Chinese) |
| Tow Center (2025) | 8 AI search products looked for the original news story; more than 60% of answers contained an error | Having a source ≠ the source being right | [Research briefing](studies.md) (Chinese) |
| Ahrefs (2025) | Brand mentions on the web / YouTube correlate strongly with AI visibility; page count correlates weakly | Correlation ≠ causation | [Research briefing](studies.md) (Chinese) |
| Webflow × Graphite | After adding a table of contents, they reported +60% | The raw mean is only 119 → 127 | [Case close-read](cases.md#webflow) (Chinese) |
| Omnius | Self-reported AI clicks +138%, SQL (sales-qualified leads) +414% | 106% in the title and 138% in the body are two different numbers | [Case close-read](cases.md#omnius) (Chinese) |
| AirOps | Self-reported clicks +15%, AI citations +20% | A bundle of changes; it cannot be attributed to one item | [Case close-read](cases.md#airops) (Chinese) |


## 📚 Full course catalogue

![GEO three-stage learning map: understand the answer, do the work by project, review it with data](../assets/learning-map.png)

**🟢 Getting started** (Chinese)
- [GEO in 5 minutes: how AI decides whom to mention and whom to cite](basics.md)
- [12 popular GEO myths](myths.md)

**🔵 Core skills**
- [Rewrite lesson: turn advertising copy into a page AI will cite](content-rewrite.md) (Chinese)
- 8 project routes: [website](playbooks/website.en.md) · [mini program](playbooks/mini-program.en.md) · [standalone product](playbooks/product.en.md) · [local business](playbooks/local-business.en.md) · [e-commerce](playbooks/ecommerce.en.md) · [B2B](playbooks/b2b.en.md) · [creator](playbooks/creator.en.md) · [multilingual](playbooks/multilingual.en.md)

**🟣 Platform rules** (Chinese)
- [International platforms: Google, Bing/Copilot, ChatGPT, Perplexity, Claude](platforms/international.md)
- [Chinese platforms: Doubao (豆包, ByteDance's consumer AI assistant), DeepSeek, Baidu (百度), Yuanbao (元宝, Tencent's AI assistant), Kimi (Moonshot's AI assistant), Qwen (千问, Alibaba's AI assistant)](platforms/china.md)

**🟠 Measurement and research** (Chinese)
- [Measurement: how to tell whether it worked](measurement.md)
- [Close-reads of real cases](cases.md) · [Briefings on industry research](studies.md) · [Papers and open-source code](research.md)
- [Choosing tools](tools.md) · [🎓 Capstone project](capstone.md)


## 🏷 Evidence labels: how to tell official, research, self-reported and teaching data apart

<a id="evidence"></a>

Every source is marked with an evidence level, so an advertisement is not treated as a fact:

| Label | Meaning |
| --- | --- |
| 🟢 Official | The platform's official documentation states it explicitly, with a link to the original |
| 📊 Research | An independent organisation or an academic study, with the sample and the limits |
| 🟡 Self-reported | A case result reported by the implementer or the vendor, not independently verified |
| 🧪 Teaching | A fictional product or simulated data designed by this project for practice, not a real result |

All sources were checked on **2026-10-14**. Platform rules change quickly; the current version of the linked original is what counts. If you find something out of date, please open an issue.


---

[🏠 Home](../README.en.md) · [Install GEO Doctor](../README.en.md#install)

<sub>If this helped, go back to the [home page](../README.en.md) and give it a ⭐ Star; if you spot an error or outdated information, feel free to [open an issue](https://github.com/Fangx-AI/geo-doctor/issues/new/choose).</sub>
