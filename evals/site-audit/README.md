# 中国企业官网爬虫可读性评测夹具（数据集与基线）

本目录是一套可被后续检入仓库的公开评测夹具，用于比较「面向中国企业官网的整站爬虫审计」与两份已发表基线：

- 当前已发布的 `geo-audit`（Fangx-AI/geo-doctor，本次记录版本 1.8.0）
- Auriti-Labs/geo-optimizer-skill（PyPI `geo-optimizer-skill`，本次记录版本 4.31.0；产品站 https://geoready.dev）

**本包只包含样本、人工标注和基线原始输出。它不证明任何新产品已经领先行业。**

## 运行日期与时区

- 抓取、标注与基线命令均在 **2026-11-29（Asia/Shanghai）** 完成。
- 文中时间一律按该时区记录。

## 样本如何选定

规则写在 `sites.json` 的 `selection_policy` 里。简要如下：

- 至少 10 家真实、当日可访问、拥有独立域名的中国内地企业官网。
- 行业搭配制造、B2B、软件与企业服务，不只覆盖一个行业。
- 必须同时包含：知名品牌（技术 GEO / 可读性分数预期较高），以及中型或 JS 重型营销站（Vue/React/Next 壳、薄介绍页、事实可能不在原始 HTML 里）。
- 不纳入纯微信公众号或仅有小程序的主体，不纳入虚构演示站。
- 先对候选域名做礼貌的公开 GET，再决定去留。遇 403、证书错误、重定向死循环、持续 500 或超时的站点，记入 `sites.json` 的 `dropped_candidates` 并剔除。

最终纳入 12 个站点，理由见 `sites.json` 与下方一览。人工标注只写能被公开 HTTP/HTML 证据证明的问题，见 `annotations/`。

## 目录

```
README.md
sites.json
annotations/           每站已证实问题与证据（中文）
evidence/              原始 HTML、robots.txt、探测记录（复现与核验用）
baselines/
  tool_meta.json
  versions.txt
  run.log
  geo-audit/<site>/    命令、stdout JSON、stderr、Markdown 报告
  geo-optimizer-skill/ 命令与错误输出；见 BLOCKED.md
scripts/               礼貌探测与基线复跑脚本
```

机器可读的基线输出优先沿用各工具自己的格式：`geo-audit --json`，以及 geo-optimizer-skill 的 `--format json`（含 `schema_version`；该工具另提供 SARIF 2.1.0 / JUnit / GitHub annotations）。本夹具没有再发明一套平行的审计结果 schema。说明见 `comparison.md`。

## 如何复跑

在 Node.js 18+ 与 Python 3.10+ 的环境中，对 `sites.json` 列出的同一批 URL 运行：

```bash
# 已发布 geo-audit（黑盒，不要为此再留一份调查用的 git 工作树）
npx -y -p github:Fangx-AI/geo-doctor geo-audit --lang zh --json --report report.md --phrase "页面里的关键事实" https://example.com/

# 若 npx 从 GitHub 再 clone 很慢或卡住，可用已经缓存的同一份 1.8.0 CLI：
# node $HOME/.npm/_npx/<hash>/node_modules/geo-doctor/cli/geo-audit.mjs --version
# 本次缓存路径记在 baselines/run.log。

# geo-optimizer-skill（单 URL，不要开 sitemap / --check-links）
uvx --from geo-optimizer-skill geo audit --url https://example.com/ --format json --no-plugins --output audit.json
```

礼貌要求：一次只打一个站点，站点之间留间隔；只请求公开页面；不登录、不提交表单。`geo-audit` 默认会用多种 AI 爬虫 UA 做防火墙探测，不要对同一主机并发跑两套工具。

**关于本环境中的 geo-optimizer-skill：** 在本次执行机器上，官方域名被 DNS 解析到 `198.18.0.1`（RFC 2544 / 常见 fake-IP 网段）。工具在发请求前会做反 SSRF 校验并拒绝该网段，因此 CLI 对全部样本都在抓取前退出。原始错误与 DNS 记录见 `baselines/geo-optimizer-skill/BLOCKED.md`。这不表示这些官网不是公网站点。若要补跑，请在会把这些域名解析到公网地址的普通 DNS 环境重跑同一 CLI，不要关闭其安全校验来「绕过」。

探测脚本：

- `scripts/probe_homepage.py`、`scripts/probe_homepage2.py`：候选首页
- `scripts/fetch_inner.py`：已入样站点的 robots.txt 与首页原始 HTML 里出现的关于/联系页
- `scripts/run_baselines.sh`、`scripts/run_baselines_remaining.py`：基线命令

## 诚实边界

- 标注不是 0–100 分，也不承诺某页会被豆包、ChatGPT 或其他引擎引用。
- 只根据本次公开响应标注。不能从原始 HTML 证明的问题，不会写入 `annotations/`。
- 「所查页面未见统一社会信用代码」只描述这些 HTML 里没有该字段，不表示公司未取得代码。
- 不把缺少官方文档的 UA 名称（如 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot）当作必须放行的 robots 缺陷。
- `geo-audit` 是单 URL 工具：某条「内页死链」或「跨页备案号不一致」，只有在把那一页也作为审计 URL 时，才期望它直接报出。
- 基线工具的分数是各自定义的技术就绪度，不是可见度或推荐概率。
- 在公开对照与真实前后对比完成之前，不对外宣称新产品「已经最领先」。

## 许可与抓取

公开只读抓取不需要逐站取得站方书面许可，但必须克制：公开页、低并发、间隔等待，遇明确拒绝或限流即停。本夹具保存的是公开响应摘录与完整原始文件，便于复核，不是对这些站点的攻击描述。
