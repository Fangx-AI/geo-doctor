# 本地合成夹具

`runs/fixture-local/` 和 `run.mjs --fixture` 只在本机起一个短页面，用来确认报告能写出来。

它不是 `sites.json` 里的 12 个官网，也不包含那 27 条已证实问题。`evidence/probes/` 里的 HTML 是落选候选的探测记录，同样不属于这 12 站。

```bash
node evals/site-audit/run.mjs --fixture --out evals/site-audit/runs/fixture-local
```
