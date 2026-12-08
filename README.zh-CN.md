# geo-doctor（官网 GEO 体检医生）

[English](./README.md) | 简体中文

**一句话搞懂它干嘛的：查一查你的官网，豆包、DeepSeek、ChatGPT 到底能不能看懂。**

很多公司花了不少钱做官网，人打开看着挺漂亮，但 AI 爬虫打开一看却可能是空白、一堆无法识别的图片、或者干脆被防火墙挡在门外——结果 AI 根本不知道**你是谁、卖什么、怎么联系你**。

`geo-doctor` 用 AI 的眼睛帮你把官网扫一遍，**几秒钟生成一份说人话的体检报告 + 一张可直接浏览器打开/截图分享的高颜值 `geo-report.html` 体检卡片**，并直接给出可以复制粘贴的修改文案和代码。

---

## 装完能干什么？（举个直观例子）

### 1. 现场测一下：如果 AI 只看你的官网，能答出这 5 个问题吗？

| 客户常问的问题 | AI 只看官网能不能答出来 | 常见踩坑例子 |
| :--- | :---: | :--- |
| 1. 这家公司/品牌是谁？ | 部分 | 首页全是口号和故事，没一句话说清主营业务 |
| 2. 主营什么产品或服务？ | 不能 | 产品介绍全做成了 JPG 海报图，AI 一个字都读不到 |
| 3. 怎么收费、加盟或合作？ | 不能 | 全站只有“点击咨询”，没有任何透明说明 |
| 4. 有什么规模或靠谱背书？ | 部分 | 荣誉资质只放了证书照片，正文里没写 |
| 5. 怎么联系到官方？ | 不能 | 邮箱被安全插件加密成 `[email protected]`，爬虫读不到 |

### 2. 一张能直接发给老板/甲方的 `geo-report.html` + 整改闭环
* **高颜值可视化体检卡片**：直接浏览器打开即可截图发群、发小红书或发甲方，清晰展示 5 大爬虫放行状态（`Baiduspider` / `Bytespider` / `OAI-SearchBot` / `PerplexityBot` / `GPTBot`）、响应速度与 P0/P1/P2 问题清单。
* **本地项目一键修复 + 复测验收**：如果你的 AI 助手正好开在官网源码目录里，确认后可以直接帮你把 `robots.txt`、`llms.txt`、`JSON-LD` 写进代码，再跑一遍前后对比验收。

> **说清楚边界**：`geo-doctor` 帮你把官网修成 AI 能顺畅读懂的“官方权威资料”，**不打虚构的 0–100 分，也不承诺改完官网就一定会被豆包或 ChatGPT 推荐**。

---

## 30 秒上手（只要 2 步）

适用于 Claude Code、Codex、Antigravity 等支持 Agent Skills 的工具（电脑有 Node.js 18+ 即可，**不需要 `npm install` 装任何依赖**）。

**第 1 步：复制命令一键安装**

```bash
npx -y skills add Fangx-AI/geo-doctor -g --all
```

**第 2 步：直接对你的 AI 助手说一句**

> 用 `geo-doctor` 帮我体检一下官网 `example.com`，顺便生成 `geo-report.html`

---

## 附：给技术人员看的底层能力（开箱即用）

<details>
<summary>点击展开查看技术检测项与命令行用法</summary>

* **零外部依赖**：纯 Node.js 18+ 原生 `fetch`，内置 `GBK / GB2312 / UTF-8` 自动解码，老式中文官网不乱码。
* **真实爬虫视角**：不执行 JS 抓原始 HTML，自动检测 SPA 空壳、纯图切图站、根域名回退（`example.com` → `www.`）、TTFB 响应耗时、假 200（Soft 404）、`robots.txt`、`sitemap.xml`、`JSON-LD` 与 `/llms.txt`。
* **5 大爬虫 WAF 实测**：并行用 `Baiduspider`、`Bytespider`、`OAI-SearchBot`、`PerplexityBot`、`GPTBot` 真实 UA 探测首页，查出防火墙暗中拦截（403/429/人机验证）。
* **命令行直跑**：
  ```bash
  node skills/geo-doctor/scripts/inspect-site.mjs example.com --max-pages 8 --html geo-report.html
  ```

</details>

---

本工具已同步收录在合集仓库 [Fangx-AI/fangxin-skills](https://github.com/Fangx-AI/fangxin-skills)，推荐搭配 [`geo-article-writer`](https://github.com/Fangx-AI/geo-article-writer)（高引用 GEO 文章写作 Skill）组成“官网体检 + 外部内容矩阵”完整闭环。
