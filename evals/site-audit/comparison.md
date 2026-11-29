# 标注问题与基线工具对照

对照日期：2026-11-29（Asia/Shanghai）。  
样本与证据见 `sites.json`、`annotations/`、`evidence/`。  
基线原始输出见 `baselines/geo-audit/` 与 `baselines/geo-optimizer-skill/`。

本表只回答：对已经用公开 HTTP/HTML 证据标注的问题，已发布工具有没有抓到。分数是各工具自己的技术就绪度，不是「会被 AI 推荐」的概率。**不根据本表宣称任何新产品已经领先。**

## 1. 两个基线是否真正跑起来了

| 工具 | 版本 | 是否对样本完成审计 | 说明 |
|---|---|---|---|
| Fangx-AI/geo-doctor `geo-audit` | 1.8.0 | **是**。12 个首页 + 联想「公司介绍」死链页都有 JSON 与 Markdown 报告 | 前两站用 `npx -y -p github:Fangx-AI/geo-doctor geo-audit`；随后 npx 再 clone GitHub 时挂起，其余站点改用此前 npx 缓存中的同一份 1.8.0 CLI（路径记在 `baselines/run.log`）。不是另开调查用工作树。 |
| Auriti-Labs/geo-optimizer-skill `geo audit` | 4.31.0 | **否**。对每个样本 URL 都发出了命令，但都在抓取前以 exit 1 结束 | 标准错误均为：`Unsafe URL: URL points to a non-public address.` 本机 DNS 把这些公网官网解析到 `198.18.0.1`，落在工具反 SSRF 网段 `198.18.0.0/15`（RFC 2544）里。同一环境中 `geo-audit` 与 urllib 仍能访问这些站点。详见 `baselines/geo-optimizer-skill/BLOCKED.md`。**不能把「没跑成」写成「漏检」或「通过」。** |

`geo-audit` 首页得分（0–100，工具自定义口径）：

| 站点 | 得分 | problems | warnings | 与标注相关的一句话 |
|---|---:|---:|---:|---|
| 大疆 www.dji.com/cn | 100 | 0 | 0 | 满分；未触及法定全称与信用代码 |
| 华为 www.huawei.com/cn/ | 99 | 0 | 1 | 未报页脚 `@year`，未查信用代码 |
| 比亚迪 www.byd.com/cn | 99 | 0 | 1 | 未查信用代码 |
| 联想 www.lenovo.com.cn/ | 98 | 0 | 2 | 读出了带「官网A」的标题但未当问题；未查主体字段与跨页问题 |
| 用友、影刀、小米 | 97 | 0 | 3 | 小米薄首页只给「正文较短」提示，仍高分 |
| 畅捷通 | 96 | 0 | 3 | 未指出 `Disallow: /*?*` |
| 宁德时代、汇川、聚水潭、海康威视 | 60 | 2 | 3–6 | 命中了空正文或 robots 5xx；分被关键问题封顶 |
| 联想公司介绍页（500） | 33 | 4 | 6 | 单独审计该 URL 时抓到了 500 |

## 2. 逐条对照

图例：

- **抓到**：输出里明确指出了该问题或其直接等价物（例如空正文、状态码 500、robots.txt 5xx）。
- **部分**：看到了相关信号，但没有定位到标注的那件事，或把它说轻了。
- **未抓到**：对该 URL 的报告里没有这件事。
- **未审计**：工具没有对该页跑出结果。
- **超出单 URL 范围**：问题在别的页面或跨页，首页审计本来就不会直接看到；仍记一笔，避免把工具短板和任务范围混为一谈。

### 联想 www.lenovo.com.cn

| 编号 | 标注问题 | geo-audit 1.8.0 | geo-optimizer-skill 4.31.0 |
|---|---|---|---|
| LENOVO-P1 | 首页 title 以「联想官网A」结尾 | **未抓到**。报告把完整标题（含末尾 A）列为通过项 | 未审计 |
| LENOVO-P2 | 首页「公司介绍」链到的 Introduction.html 返回 500 | 首页审计 **未抓到**（单 URL，不跟页内链接）。对该死链 URL 单独跑时 **抓到**：`最终状态码 500`，得分 33 | 未审计（对该 URL 同样在校验阶段被拒） |
| LENOVO-P3 | 「关于联想」路径误拼为 indroduction.html | **超出单 URL 范围** / 未抓到。误拼地址当日是 200，首页审计不会去请求它 | 未审计 |
| LENOVO-P4 | 首页原始 HTML 无法定名称「联想（北京）有限公司」 | **未抓到**。`--phrase 联想` 命中品牌词即通过 | 未审计 |
| LENOVO-P5 | 首页与关于页 ICP 写法不一致（「号-2」vs 无「号」） | **超出单 URL 范围** / 未抓到 | 未审计 |
| LENOVO-P6 | robots.txt `Disallow: *?*` | **未抓到**。因首页 URL 无查询串，报告写「9 个搜索类爬虫都可以抓取这个页面」，未提示该站对带参 URL 的全盘禁止 | 未审计 |
| LENOVO-P7 | 所查页面无统一社会信用代码 | **未抓到**。工具不检查该字段 | 未审计 |

### 华为 www.huawei.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| HUAWEI-P1 | 页脚版权为未替换的 `1998-@year` | **未抓到**。得分 99，找到了「华为技术有限公司」和 JSON-LD Corporation，未检查版权年份模板 | 未审计 |
| HUAWEI-P2 | 所查页面无统一社会信用代码 | **未抓到** | 未审计 |

页脚备案号写作 `粤A2-20044005号`，本次标注没有把它算成「缺失 ICP」。两个基线都没有针对中国备案号格式的检查。

### 比亚迪 www.byd.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| BYD-P1 | 首页与联系页无统一社会信用代码 | **未抓到**。得分 99 | 未审计 |

### 宁德时代 www.catl.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| CATL-P1 | `https://www.catl.com/robots.txt` 返回 500 并落到 `/404/` | **抓到**。`robots.txt 返回 500：按 RFC 9309，读不到 robots.txt 时爬虫会当作整站禁止抓取`，得分被封到 60 | 未审计。其公开实现同样把 5xx 的 robots.txt 视为可能的全站不可抓（见该包 `models/results.py` 注释），值得在能跑通的环境里复核，而不是另写一套规则 |
| CATL-P2 | 所查页面无统一社会信用代码 | **未抓到** | 未审计 |

附加（非本夹具预先标注，但是工具跑出来的）：geo-audit 认为 `--phrase "宁德时代新能源科技股份有限公司"` 只出现在标签属性或 `<head>`，正文看不见。这与「HTML 某处有法定名称」不矛盾，说明它做了正文/元数据区分。本夹具仍以完整原始 HTML 为准记录该名称存在。

### 大疆 www.dji.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| DJI-P1 | 关于我们页无法定全称（无「有限公司」「深圳市」） | 首页审计 **未抓到**（`--phrase 大疆创新` 命中品牌名，首页得分 100）。关于页未纳入本次 geo-audit URL | 未审计 |
| DJI-P2 | 所查页面无统一社会信用代码 | **未抓到** | 未审计 |

### 用友 www.yonyou.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| YONYOU-P1 | 首页与公司介绍页无统一社会信用代码 | **未抓到**。得分 97，法定名称短语是命中的 | 未审计 |

### 汇川技术 www.inovance.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| INOVANCE-P1 | 空的 `#app` 壳，可见文本几乎只剩标题 | **抓到**。`原始 HTML 未提取到正文`，并指出可能依赖 JavaScript，得分 60 | 未审计 |
| INOVANCE-P2 | 原始 HTML 无法定名称、ICP、信用代码、联系方式 | **部分**。报告指出「汇川技术」只出现在 head/属性、正文看不到，等价于「主体事实不在正文」；但没有检查 ICP 或统一社会信用代码这类中国登记字段 | 未审计 |

### 聚水潭 www.jushuitan.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| JUSHUITAN-P1 | 首页空 `#__next` 壳，可见文本为 0 | **抓到**。未提取到正文，无 title，`--phrase 聚水潭` 被认为只在属性里，得分 60 | 未审计 |
| JUSHUITAN-P2 | `/robots.txt` 200 但 `Content-Type: text/html`，内容与首页同一套空壳 | **未抓到，而且容易造成误导**。报告写「9 个搜索类爬虫都可以抓取这个页面」，又写「没找到 sitemap（robots.txt 未声明…）」。它没有识别「所谓 robots.txt 其实是前端 HTML」。把无法解析的 HTML 壳当成「没有限制」是这次最清楚的一次过轻判断 | 未审计 |

### 影刀 www.yingdao.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| YINGDAO-P1 | 所查页面无统一社会信用代码 | **未抓到**。得分 97；法定名称短语是命中的。该站并非空壳，工具判断与标注一致的部分是「首页能读到主体名称」 | 未审计 |

### 畅捷通 www.chanjet.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| CHANJET-P1 | 所查页面无统一社会信用代码 | **未抓到** | 未审计 |
| CHANJET-P2 | robots.txt `Disallow: /*?*` | **未抓到**。同样给出「9 个搜索类爬虫都可以抓取这个页面」（首页无查询串） | 未审计 |

### 小米 www.mi.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| XIAOMI-P1 | 首页可见文本极薄，无法定名称、无 H1、无 canonical、无产品规格 | **部分 / 明显说轻了**。它统计到约 139 字，给了「正文较短」的 info，也警告没有 H1、没有 canonical；但 `--phrase 小米` 命中后内容检查仍通过，**得分 97**，没有把「关键事实几乎不在原始 HTML」当成问题 | 未审计 |
| XIAOMI-P2 | 首页 ICP 为 `京ICP备10046444号-7`，关于页为 `京ICP备10046444号` | **超出单 URL 范围** / 未抓到 | 未审计 |
| XIAOMI-P3 | 关于页 keywords 同时列出「小米科技有限公司」和「小米科技有限责任公司」 | 关于页未作为审计 URL；首页审计也无法定名称口径检查 | 未审计 |
| XIAOMI-P4 | 所查页面无统一社会信用代码 | **未抓到** | 未审计 |

### 海康威视 www.hikvision.com

| 编号 | 标注问题 | geo-audit | geo-optimizer-skill |
|---|---|---|---|
| HIKVISION-P1 | 首页是腾讯边缘 JS Challenge，无标题无正文 | **部分抓到**。正确报告了无正文、无 title、找不到「海康威视」，得分 60。但防火墙项写「用 AI 爬虫的 UA 访问，与浏览器结果一致」——挑战页对各类 UA 都返回，所以一致性通过并不能说明爬虫读到了官网。报告也没有区分「WAF/JS 挑战页」和「空 SPA 壳」。robots 项写「9 个搜索类爬虫都可以抓取这个页面」，与「robots.txt 本身可读且放行若干 UA」相符，但未提示「规则放行不等于能读到正文」 | 未审计 |

海康 `robots.txt` 显式放行了 OAI-SearchBot、GPTBot、ClaudeBot、PerplexityBot、Bytespider 等，未出现 `Baiduspider`、`Baiduspider-render` 或已文档化的 Kimi 爬虫名称。geo-audit 在本页只给出「9 个搜索类爬虫」的通过句，没有点名这些国产已文档化爬虫，也没有在这次输出里把 Bytespider 单独标成「仅训练用途」。后者是已知登记口径问题，**这次样本没有直接打出那句误分类**，不能借本表夸大，只能记：输出没有覆盖 Baiduspider-render / 官方 Kimi 爬虫。

## 3. 误报、夸大与「非标注但工具提出的」项

- **聚水潭 robots 通过**：见上，这是本次最需要记下的过轻判断。
- **海康防火墙通过**：UA 探测结果一致是事实，但不能读成「AI 爬虫已经读到官网」。
- **大量「没有 H1」「没有 html lang」「没有 JSON-LD」**：其中不少可以从原始 HTML 得到印证（例如联想、用友缺 lang，多个首页缺 H1）。它们是技术提醒，不是假问题；本夹具没有把它们全部升格为「必须标注的主体事实问题」，以免把通用 SEO 项和中国官网主体口径混在一起。
- **联想公司介绍页上的「robots.txt 返回 500」**：geo-audit 在审计 `appserver.lenovo.com.cn` 时另外报了该主机的 robots 5xx。本夹具没有独立请求 `http://appserver.lenovo.com.cn/robots.txt`，因此不把它写入标注；只记录工具如此报告。
- **未核实 UA**：本次 `geo-audit` 输出没有把 DoubaoBot、DeepSeekBot、QwenBot、YiyanBot、YuanbaoBot 当作必放行项。这与夹具规则一致，不是问题。
- **Bytespider 登记**：已知 geo-audit 把 Bytespider 列为训练用途、且名单不含 Baiduspider-render 与官方 Kimi 爬虫。本次各站报告几乎都停在「9 个搜索类爬虫都可以抓取」，没有正面打出「Bytespider 仅训练」的句子。对照时以本次输出为准，把登记缺口留作实现问题，而不是本样本里的一条现成误报。

## 4. 现有方案里该复用什么，中国官网层还缺什么

重写时不要另起一套已经有人做好的轮子。下面按「直接复用 / 借鉴合同 / 必须自建的中国层」分开写。

### 建议直接复用或对接的部分

1. **geo-optimizer-skill 的输出合同**（MIT）：`--format json` 带 `schema_version`（与文档 `json-contract.md` / 网页 API 同一合同），以及已经实现的 **SARIF 2.1.0、JUnit、GitHub annotations、HTML/PDF**。新工具的技术检查结果应能映射到这些格式，而不是再发明平行 schema。CI 的 `--threshold` 也可以沿用同一思想。
2. **robots 5xx 的语义**：geo-audit 本次在宁德时代上证明这条有用；geo-optimizer 的模型注释也按 RFC 9309 把「读不到 robots.txt」与「4xx 视为没有 robots」区分开。应沿用，而不是重写判断。
3. **geo-audit 已做对的单页技术检查**：原始 HTML 正文是否提取得出、关键句 `--phrase`、空壳/依赖 JS 的提示、状态码、noindex、canonical、sitemap、用爬虫 UA 探测防火墙（并保留「只改了 UA、不是官方 IP」这句限定）。这些不必推倒。
4. **geo-optimizer 的工程护栏**：反 SSRF 与 DNS pinning、响应大小上限、sitemap 炸弹限制、`--no-plugins`、官方爬虫 IP 段核对（`crawler_ips.py`，需厂商公开的地址表）。中国站审计也应保留这类护栏；本环境的 `198.18.0.0/15` 误伤要在文档里写清，而不是关掉校验。
5. **若以后做「谁在引用我」**：那是另一条产品线。geo-optimizer 的 `geo citations` 以及 geo-doctor 的抽样工具都已存在，不要在本夹具所属的「官网能否被读到、读准」产品里再做一套可见度监测。

### 现成工具盖不住、需要中国官网层补上的缺口

1. **主体登记字段**：法定名称、统一社会信用代码、ICP/备案号（含 `粤A2-…` 这类非常见写法），以及跨页文本是否打架（联想、小米的备案号后缀；华为未替换的 `@year`）。本次 12 站里，信用代码缺失是最普遍且两个基线都不会查的项。
2. **整站而不是单 URL**：关于我们、联系我们、页脚链接是否可访问（联想公司介绍 500），首页有没有法定名称。geo-audit 必须被单独指向那一页才会报 500。
3. **国产已文档化爬虫登记**：Baiduspider-render、官方 Kimi 爬虫；Bytespider 不应在没有依据时默认写成「只做训练」。不要把未核实的 DoubaoBot 等名称做成必选白名单——这次标注也没有这样做。
4. **把「JS 挑战页 / WAF 中间页」和「空 SPA 壳」分开**：海康是前者，汇川、聚水潭是后者。只说「没有正文、可能依赖 JS」不够修。
5. **robots.txt 不是 robots 文本**：聚水潭把 HTML 空壳当成 robots.txt。需要检查 `Content-Type` 和文件是否真有 `User-agent` 规则，而不是解析失败就当成「没有限制」。
6. **查询串级的 Disallow**（`*?*`、`/*?*`）：即使当前 URL 能抓，也应作为站点级限制报出。
7. **备案号与法定名称的一致性检查**，而不是只做西方 Schema / llms.txt 清单。llms.txt 与 JSON-LD 可以当可选项提示（geo-optimizer 已有，geo-audit 也已说明 JSON-LD 非必须），不要当成中国官网主体事实的替代。

这些缺口说明「做一层中国企业官网审计」有真实差异，但差异要靠公开前后对照来证明，而不是靠口号。本夹具是评测数据集，不是成绩单。

## 5. 简短、偏保守的结论

当前 `geo-audit` 作为单页技术体检是可用的：空正文、关键句是否在原始 HTML、5xx、损坏的 robots.txt，它在汇川、聚水潭首页、海康、宁德时代 robots、联想死链页上都能报出来，并会把关键失败封顶到较低分。它短在整站与中国主体口径：信用代码、法定全称、备案号一致性、版权模板、查询串 robots、以及「robots.txt 其实是 HTML」。大品牌容易拿到 96–100 分，但那只说明这些检查项通过，不能说明主体信息写全了——大疆 100 分仍没有法定全称检查，小米薄首页仍是 97 分。

geo-optimizer-skill 在本环境没有真正审计任何样本页。它的输出格式、CI 合同和若干技术规则仍然值得复用；能否抓住上述中国层问题，要等在正常公网 DNS 下补跑之后才能说。

在这套夹具被重复跑通、并且有真实站点的前后 HTML 对照之前，不要对外说新产品「已经最领先」。
