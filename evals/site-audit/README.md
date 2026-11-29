# 官网爬虫视角评测

记录一次运行的目录是 `runs/<域名或 fixture>/<evidence.json>`。`ranAt` 用 Asia/Shanghai（`+08:00`）。

还没有被授权的公开前后对比站点。不要在这里写编造的问题或前后数据。`sites.json` 里的域名只是以后可以采集的候选，`findings` 都是 null。

## 再跑一次

对一个真实域名（会访问该站）：

```bash
node evals/site-audit/run.mjs --domain example.com --out evals/site-audit/runs/example.com
```

可选 `--legal-name`、`--brand`、`--training`，与 `geo-audit` 相同。训练立场省略时不替对方选择。

本地夹具（不访问外网，不是公开演示站）：

```bash
node evals/site-audit/run.mjs --fixture --out evals/site-audit/runs/fixture-local
```

夹具页和 `test/geo-audit.test.mjs` 用的是同一组页面。CI 用那组测试卡住关键证据：JavaScript 空壳、Baiduspider 被 robots 挡住产品页、Bytespider 的 UA 字符串返回 403、信用代码只在图片替代文本、价格和电话冲突。失败的是这些证据消失，不是分数低于某条线。

## 以后要补的对照

至少 10 个真实中国企业官网。每个站点留一份本工具的 `evidence.json`，并记下：

- 对照 `archive/v1/cli/geo-audit.mjs`（上一版单页体检）时，同一 URL 上两边各自报了什么
- 对照 [Auriti-Labs/geo-optimizer-skill](https://github.com/Auriti-Labs/geo-optimizer-skill) 时，只比较证据是否重合，不比较 0–100 分

这两格在 `sites.json` 的 `laterComparisons` 里，结果仍是 null。
