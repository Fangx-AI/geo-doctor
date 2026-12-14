---
name: geo-doctor
description: 'Zero-dependency official website GEO audit & AI crawler diagnostics (官网 GEO 体检). Inspects non-JS raw HTML, SPA/image-heavy traps, search vs training bot probes, Sitemap Index, @graph JSON-LD, sameAs entity alignment, freshness signals, and chunk-level citability; runs an adaptive RAG blind-QA stress test and outputs a P0/P1/P2 action report plus geo-report.html. Does not promise AI rankings or handle external posting.'
license: MIT
metadata:
  version: "3.4.0"
---

# geo-doctor：企业官网 GEO 深度体检

把“诊断企业官网的 AI 可读性与可引用性”这一件事做到极致：用零外部依赖的抓站脚本取得**不执行 JavaScript 的真实原始 HTML 与 GEO 信号快照**，再由 Agent 结合语义理解完成 4 维 GEO 体检，交出一份老板和技术都能立刻照着改的 **P0 / P1 / P2 官网整改报告**。

## 核心原则

1. **先抓真实证据，再下诊断结论**：绝不凭印象或浏览器渲染后的画面臆测爬虫能读到什么，必须先运行 `scripts/inspect-site.mjs` 拿到原始抓取快照。
2. **脚本抓硬事实，Agent 做 GEO 语义判断**：脚本负责 HTTP 状态、跳转链、Sitemap Index 展开、均衡选页、JS 空壳、纯图切图、`@graph` JSON-LD、`sameAs`、时效信号与正文/页脚提取；实体消歧、Chunk 级可引用性、适用边界缺失与改写建议由 Agent 读完原文后判断。
3. **只说能验证的话，给能直接用的改法**：每一条问题必须附实测 URL、状态码或正文摘录；绝不编造官网里没有且用户未提供的公司数字或法定信息（缺项用 `[待填入]` 标明）；区分搜索/RAG 爬虫阻断（P0）与训练爬虫策略（不判 P0）；不打虚构的 0–100 分，也不承诺改完官网就能被豆包/DeepSeek 推荐。

## 执行流程

### 第 1 步：运行零依赖抓站脚本（Node 18+ 开箱即跑，无需 npm install）

在当前技能目录下执行：

```bash
node scripts/inspect-site.mjs <官网域名或URL> --max-pages 8 --out <输出路径>/snapshot.json --html <输出路径>/geo-report.html
```

（若只需直接读取，可省略 `--out` 与 `--html` 直接读取标准输出 JSON；加上 `--html` 会同时生成一张可直接浏览器打开、截图分享的单文件体检卡片。）

### 第 2 步：按 4 维 GEO 标准做深度体检

读取 [references/diagnostic-rubric.md](references/diagnostic-rubric.md)，对照 `snapshot.json` 逐项审视以下 4 个维度：
1. **技术可读性与爬虫放行**：HTTPS/状态码/跳转链、首字节耗时（`ttfbMs` > 2500ms 标为慢响应风险）、假 200（`soft404.detected`）、GBK/UTF-8 编码、是否 SPA/JS 空壳或全站切图、`robots.txt` 路径规则与 **搜索/RAG 爬虫（`Baiduspider`、`Bytespider`、`OAI-SearchBot`、`PerplexityBot`）vs 训练爬虫（`GPTBot`）** 分流实测（区分 `blockedByWaf` 与 `networkError`）、`sitemap`、`canonical`、`noindex`。
2. **站点类型自适应与实体对齐消歧**：先判定站点类型（企业/品牌官网、招商加盟站、SaaS/工具站、个人 IP/博客、内容/Wiki 资料站）与目标市场（国内 / 出海），结合 `visibleTextPreview`、`footerTextPreview` 与展开后的 `jsonLd`，核对法定主体/品牌全称与简称（`alternateName`）、跨平台同源绑定（`sameAs`）、核心业务与适用边界、Schema 与正文一致性。
3. **Chunk 级可引用性、时效鲜度与 RAG 盲答压测（核心）**：
   - 检查核心页面切片后是否主语自包含、是否有高密度事实/对比表/FAQ 块，以及 `dates.published` / `dates.modified` 等时效信号；
   - **严格只看 `visibleTextPreview` + `footerTextPreview` + `jsonLd`**（禁止带入外部记忆），按站点类型用 5 个客户高意图问题（含适用边界与差异化）现场盲答，暴露官网原文的真实盲区。
4. **复测对照（可选）与边界声明**：若用户提供了整改前的旧版 `snapshot.json`，先逐项对比并输出「已修复 / 仍存在 / 新增」验收对照表；末尾明确区分“官网改得了的”与“官网改不了的”。

### 第 3 步：交付一页看懂的 P0 / P1 / P2 整改报告

严格按 [references/diagnostic-rubric.md](references/diagnostic-rubric.md) 的报告模板输出中文诊断报告：
- **核心结论（3 句话定性）**：直接说清当前官网对爬虫“能不能读、实体与可引用度够不够、最卡脖子的 1 个问题是什么”；
- **P0 致命阻断（立刻修）**：会直接导致搜索/RAG 爬虫读不到内容或无法索引的问题（附实测 URL、状态码/摘录、明确责任角色[前端/运维]与改法）；
- **P1 核心事实、实体对齐与可引用性补齐（本周改）**：直接提供**可直接复制使用的修复草稿**（60 字自包含实体定义段、2–3 条高意图 FAQ/事实块、含 `alternateName` 与 `sameAs` 的 JSON-LD 草稿、必要时的 `robots.txt` 建议；缺项标 `[待填入]`）；
- **P2 进阶优化（可选）**：如 `dateModified` 时效标注、对比表结构化、`llms.txt`、图片 `alt` 补全；
- **官网改得了 vs 改不了**：客观说明修好官网只是建好官方权威底座，不等于 AI 必然推荐；
- **实测抓取页面与爬虫明细表**：列出抓取页面的类别、状态、TTFB、正文字数、时效信号、JSON-LD 与诊断标记。

### 第 4 步（可选）：本地官网代码一键修复与复测闭环

若当前工作区正是该官网的源代码仓库，交付体检报告后可主动询问用户：**「是否需要我直接把 P0/P1 修复项（如 `robots.txt`、`llms.txt`、含 `sameAs` 的 `JSON-LD` 或首页自包含实体定义段/FAQ 块）写入当前项目代码？」**
- 必须等待用户明确确认后再修改任何本地项目文件；
- 改动上线或本地预览后，再次运行 `inspect-site.mjs` 并对比上次 `snapshot.json`，输出「已修复 / 仍存在 / 新增」验收对照表。

报告中的 `readingStatus` 区分可读取、访问受限、网络异常、错误页及无正文等情况。只把「可读取」计入成功。模拟 User-Agent 无法证明实际抓取或收录；跳过探测时不能推断放行。

## 停止条件

- 用户未提供官网域名或 URL 时，先请用户提供目标域名再执行；
- 目标域名完全无法连通（超时/DNS 失败）时，如实报告网络错误信息并停止，不凭记忆编造诊断结论。
