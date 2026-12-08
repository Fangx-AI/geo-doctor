# geo-doctor（官网 GEO 体检医生）

**一句话搞懂它干嘛的：查一查你的官网，豆包、DeepSeek、ChatGPT 到底能不能看懂。**

很多公司花了不少钱做官网，人打开看着挺漂亮，但 AI 爬虫打开一看却可能是空白、一堆无法识别的图片、或者干脆被防火墙挡在门外——结果 AI 根本不知道**你是谁、卖什么、怎么联系你**。

`geo-doctor` 用 AI 的眼睛帮你把官网扫一遍，**几秒钟生成一份说人话的体检报告**：告诉你哪里被挡住了、AI 漏读了什么，并直接给出**可以复制粘贴的修改文案和代码**。

---

## 装完能干什么？（举个直观例子）

你只需要发给 AI 一个官网域名，它会自动帮你做两件事：

### 1. 现场测一下：如果 AI 只看你的官网，能答出这 5 个问题吗？

| 客户常问的问题 | AI 只看官网能不能答出来 | 常见踩坑例子 |
| :--- | :---: | :--- |
| 1. 这家公司/品牌是谁？ | 部分 | 首页全是口号和故事，没一句话说清主营业务 |
| 2. 主营什么产品或服务？ | 不能 | 产品介绍全做成了 JPG 海报图，AI 一个字都读不到 |
| 3. 怎么收费、加盟或合作？ | 不能 | 全站只有“点击咨询”，没有任何透明说明 |
| 4. 有什么规模或靠谱背书？ | 部分 | 荣誉资质只放了证书照片，正文里没写 |
| 5. 怎么联系到官方？ | 不能 | 邮箱被安全插件加密成乱码，爬虫根本读不到 |

### 2. 直接给你一份按轻重缓急排好的修改清单
* **立刻要改（P0）**：比如防火墙把百度/字节/OpenAI 爬虫挡在门外、整站全是图片没文字、网页需要加载 JS 导致爬虫看到一片空白。
* **本周补齐（P1）**：直接帮你写好**可以直接贴进官网的 60 字品牌介绍**和**结构化名片代码**，哪里缺信息标得明明白白。
* **改完还能复查**：网站改完后再跑一次，自动对比**修好了哪些、还剩哪些**。

> **说清楚边界**：`geo-doctor` 帮你把官网修成 AI 能顺畅读懂的“官方权威资料”，**不打虚构的 0–100 分，也不承诺改完官网就一定会被豆包或 ChatGPT 推荐**。

---

## 30 秒上手（只要 2 步）

适用于 Claude Code、Codex、Antigravity 等支持 Agent Skills 的工具（电脑有 Node.js 18+ 即可，**不需要 `npm install` 装任何依赖**）。

**第 1 步：复制命令一键安装**

```bash
npx -y skills add Fangx-AI/geo-doctor -g --all
```

**第 2 步：直接对你的 AI 助手说一句**

> 用 `geo-doctor` 帮我体检一下官网 `example.com`

几秒钟后，它就会自动抓取官网并给你一份完整的中文体检报告和修改方案。

---

## 附：给技术人员看的底层能力（开箱即用）

<details>
<summary>点击展开查看技术检测项与命令行用法</summary>

* **零外部依赖**：纯 Node.js 18+ 原生 `fetch`，内置 `GBK / GB2312 / UTF-8` 自动解码，老式中文官网不乱码。
* **真实爬虫视角**：不执行 JS 抓原始 HTML，自动检测 SPA 空壳、纯图切图站、根域名回退（`example.com` → `www.`）、TTFB 响应耗时、假 200（Soft 404）、`robots.txt`、`sitemap.xml`、`JSON-LD` 与 `/llms.txt`。
* **5 大爬虫 WAF 实测**：并行用 `Baiduspider`、`Bytespider`、`OAI-SearchBot`、`PerplexityBot`、`GPTBot` 真实 UA 探测首页，查出防火墙暗中拦截（403/429/人机验证）。
* **命令行直跑**：
  ```bash
  node skills/geo-doctor/scripts/inspect-site.mjs example.com --max-pages 8
  ```

</details>

---

本工具已同步收录在合集仓库 [Fangx-AI/fangxin-skills](https://github.com/Fangx-AI/fangxin-skills)，欢迎 Star 或搭配 [`geo-article-writer`](https://github.com/Fangx-AI/geo-article-writer)（高引用 GEO 文章写作 Skill）一起使用。
