# 如何贡献

当前产品是：给定一个中国企业官网根域名，报告不执行 JavaScript 的爬虫能读到什么，以及主体事实是否缺失或互相矛盾。

| 位置 | 放什么 |
| --- | --- |
| `README.md` | 做什么、不承诺什么、一条命令 |
| `docs/` | 用法、爬虫名单、来源 |
| `cli/` | 审计命令。改完要同步 `skills/geo-doctor/scripts/` |
| `skills/geo-doctor/` | 唯一的默认技能 |
| `evals/site-audit/` | 评测夹具。没有授权的公开对比站，不要写编造结果 |
| `archive/v1/` | 以前的六技能流程，不是当前用法 |

## 证据

- 发布成功、被提到、被推荐、被引用是不同的事，不要混称。
- 每条问题要能指回一次请求：URL、状态、摘录。
- 不编数字。查不到的搜索量、热度、排名留空。
- 不把 0–100 分写成产品结论。
- 不写「已经行业最领先」这类话。

## 改技能描述

`node scripts/trigger-eval.mjs` 做结构检查。它不联网。改 description 时看开发集，不要对着 `heldout.json` 调。

## 改爬虫名单

新增标记要有厂商文档链接和核验日期。社区名单（包括 ai.robots.txt）只能当名单来源，不能当成必须放行。Bytespider 以头条站长文档为准，不标成「只用于训练」。

提交的代码使用 MIT（见 [LICENSE](LICENSE)）。改编他人代码时保留对方版权声明，见 [NOTICE](NOTICE)。原创文字使用 CC BY 4.0（见 [LICENSE-docs.md](LICENSE-docs.md)）。安全问题按 [SECURITY.md](SECURITY.md) 私下报告。
