# geo-doctor

零外部依赖的企业官网 GEO 深度体检 Skill（Node 18+ 开箱即跑，无需 `npm install`）。

## 解决什么问题

用不执行 JavaScript 的爬虫真实视角抓取企业官网原始 HTML，定位官网在 AI 搜索时代的真实可读性短板，由 Agent 结合语义理解输出一份老板和技术都能立刻照着改的 **P0 / P1 / P2 官网整改清单**：

- **技术可读性与 WAF 实测**：HTTPS/状态码、根域名回退、SPA/JS 空壳、纯图切图站、`robots.txt`、`sitemap.xml`，以及 **5 大爬虫 UA（`Baiduspider`、`Bytespider`、`OAI-SearchBot`、`PerplexityBot`、`GPTBot`）WAF 实际放行探针**；
- **RAG 盲答压力测试**：仅看抓到的官网原始正文现场试答 5 个客户核心提问（是谁、卖什么、怎么收费/合作、有什么背书、怎么联系），直观暴露 AI 回答盲区；
- **品牌实体与核心事实**：由 Agent 读原始正文语义核对品牌名、法定主体、一句话定位、核心产品、联系方式与跨页一致性（不依赖易漏检的死板正则）；
- **AI 抽取友好度**：首屏实体定义力、H1/H2 语义层级、`JSON-LD`、`llms.txt`，并提供可直接复制使用的修复草稿；
- **能力边界透明**：只说实测能验证的话，不打虚构的 0–100 分，也不承诺改完官网就能被豆包/DeepSeek 推荐。

## 一键安装

```bash
npx -y skills add Fangx-AI/geo-doctor -g --all
```

本 Skill 也已同步收录在合集主仓 [Fangx-AI/fangxin-skills](https://github.com/Fangx-AI/fangxin-skills)。

## 仓库结构

```text
geo-doctor/
├── LICENSE
├── README.md
└── skills/
    └── geo-doctor/
        ├── LICENSE
        ├── SKILL.md
        ├── scripts/inspect-site.mjs
        └── references/diagnostic-rubric.md
```

## 最短使用示例

> 使用 `geo-doctor` 帮我体检一下官网 `example.com`，输出 P0/P1/P2 整改清单。

也可以直接运行底层零依赖抓站脚本查看原始证据 JSON：

```bash
node skills/geo-doctor/scripts/inspect-site.mjs example.com --max-pages 8
```

## 运行依赖

仅需 **Node.js 18+**（纯原生 `fetch`，零第三方 npm 包依赖）。
