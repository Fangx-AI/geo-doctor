# GEO 医生

帮企业优化自己的官网。给定公司自己的官网根域名，看不执行 JavaScript 的爬虫实际能读到什么，主体事实缺了没有、前后是否一致，再给出一份只预览、不发布的修复包，并用同一批证据再测一次。

它不承诺豆包、ChatGPT 或任何其他引擎会提及或推荐你们。读得到页面，不是被提到。

[![test](https://github.com/Fangx-AI/geo-doctor/actions/workflows/test.yml/badge.svg)](https://github.com/Fangx-AI/geo-doctor/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.en.md)

## 用法

安装 [Node.js](https://nodejs.org/) 18 或以上：

```bash
npx github:Fangx-AI/geo-doctor example.com
```

可选的法定名称、品牌、统一社会信用代码、产品规格和价格口径只用来核对，不会被编进页面。训练爬虫允许、只放行搜索与用户触发、或保持原样，由你选择；不选时工具不替你一律放行或一律禁止。

```bash
npx github:Fangx-AI/geo-doctor example.com \
  --legal-name "例示科技有限公司" \
  --brand "例示" \
  --training unchanged \
  --out geo-run
```

`geo-run/report.md` 是中文报告。`geo-run/fix-pack/` 是未发布的预览。下次用 `--baseline geo-run/evidence.json` 按上次的失败项逐条对照。

报告覆盖首页、关于、产品或解决方案、价格、文档（含文档子域）、新闻公告、联系和资质。每一页记下最终 URL、状态、跳转、原始 HTML 里的事实、是不是 JavaScript 空壳，以及 robots、noindex、canonical 和按 UA 字符串看到的拦截。主体清单分开写：正文里有、只在图片或 PDF 里、还是跨页冲突。

官网改得了 robots.txt 和页面正文。元宝、微信公众号这类渠道通常不经过本站 robots.txt，报告把它们写在改不了的一边。

说明：[用法](docs/usage.md) · [爬虫名单](docs/crawlers.md) · [用了哪些现成部分](docs/sources.md) · [评测夹具](evals/site-audit/README.md)

## 不做什么

- 不采样 AI 回答，不统计推荐次数
- 不发社交媒体，不运营小程序、地图或电商
- 不把未核实的 UA（包括 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot）写进必须放行的规则
- 不用 0–100 分当作结果

以前的六步技能、采样、多平台发布和「给 AI 的事实站」在 `archive/v1/`，不是现在的用法。

代码 [MIT](LICENSE)。原创文字 [CC BY 4.0](LICENSE-docs.md)。
