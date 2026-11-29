# AGENTS.md

给在这个仓库里干活的 AI 与人的约定。规则来自用户明确要求，不是建议。

## 1. 先找现成方法，不要自己埋头做

**用户 2026-11-18 定的规矩：市面上有成熟方法就直接用，不要自己发明一套。**

落地成三个动作，缺一不可：

1. **先看这个仓库已有什么**：`skills/*/references/`、`docs/`、`toolkit/`。很多"新功能"只是把已有的一步换个说法。
2. **再查行业标准怎么定义**：搜索、官方文档、主流工具的做法。判断标准是"别人已经在用、有名字、能被引用"，不是"听起来合理"。
3. **采用时写清来源**。文档里点名用了哪套方法，别把别人的分类法写成自己的发明。

已经这么做过的例子（照这个格式写）：

- robots.txt 最长匹配、Allow 平局优先——改编 RyanShojae/ai-crawler-checker（MIT），见 `docs/sources.md` 和 `cli/robots.mjs`
- 只预览的修复包——对照 Auriti-Labs/geo-optimizer-skill 的 `geo fix` dry-run，不采用它的分数和爬虫权重，同上
- llms.txt 的 H1 / blockquote / H2 链接列表——AnswerDotAI/llms-txt 提案的文件形状，同上
- 未核实 UA 只作名单——ai.robots.txt 的 `robots.json` 摘录，不是允许清单，见 `third-party/ai-robots-txt/`
- HTML 与 sitemap——cheerio 与 fast-xml-parser，不自写解析器

当前产品只做中国企业官网的爬虫视角和主体事实。采样、发布、六技能流程在 `archive/v1/`，不要把它装回默认 README。

自己发明的部分要**标明是发明**，并给出为什么现成方法不够用。

## 2. 证据纪律

- 发布成功 / AI 提到品牌 / AI 推荐品牌 / AI 引用文章是**不同证据**，不能混称。
- 没有回答不等于"未提及"；API 结果不等于消费端网页结果。
- 不编数字。搜索量、热度、排名这类字段查不到就留空或写"待实测"，不要用估算冒充实测。
- 构造的题集要在报告里写明"假设题集"。

## 3. 作业顺序

- 开分支前先 `git fetch origin`，否则会把已合并的改动改回去。
- PR 用 squash，标题跟仓库现状一致（`feat(scope): …` / `fix(scope): …` / `docs(scope): …`）。
- 改 `cli/*.mjs` 后必须同步 `skills/<name>/scripts/` 里的副本（测试逐字节比对）。
- 提交前跑 `npm test`；改了技能描述再跑 `node scripts/trigger-eval.mjs`。
- 版本只改 `package.json`，其余由 `node scripts/sync-version.mjs` 同步。

## 4. 不要提交的东西

账号、密钥、浏览器会话、真实文章记录、`geo/runs/` 里的原始回答，都留在本机。
