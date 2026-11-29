# 🩺 GEO 体检

| URL | 得分 | ✅ | ⚠️ | ❌ |
| --- | --- | --- | --- | --- |
| http://appserver.lenovo.com.cn/About/Introduction.html | **33** | 3 | 6 | 4 |

## http://appserver.lenovo.com.cn/About/Introduction.html


**① 访问与跳转** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/playbooks/website.md)

- ❌ 最终状态码 500：4xx/5xx 时 AI 读不到正文
- ✅ 无跳转

**② robots.txt 与 AI 爬虫** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/toolkit/robots-ai-bots.txt)

- ❌ robots.txt 返回 500：按 RFC 9309，读不到 robots.txt 时爬虫会当作整站禁止抓取，先修好它

**④ 索引控制** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/playbooks/website.md)

- ✅ 响应头无 noindex
- ✅ HTML 无 noindex meta

**⑤ 规范地址** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/playbooks/website.md)

- ⚠️ 没有 canonical：不是错误，但重要页面建议加上

**⑥ 正文与页面信息** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/content-rewrite.md)

- ❌ 原始 HTML 未提取到正文：检查页面是否为空、依赖 JavaScript 或需要登录
- ❌ 原始 HTML 里找不到「联想」：可能依赖 JavaScript 渲染
- ⚠️ 没有 <title>
- ⚠️ 没有 meta description：搜索结果和部分 AI 摘要会自己截一段
- ⚠️ 没有 H1：给页面一个说清主题的主标题
- ⚠️ <html> 没有 lang 属性：多语言站点尤其要加

**⑦ 发现与结构化数据** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/myths.md)

- ⚠️ 没找到 sitemap（robots.txt 未声明，/sitemap.xml 也不存在）
- ℹ️ 没有 JSON-LD：不是必需项，官方没有“AI 专用 schema”，只在符合页面类型时添加

> 📛 修到 80 分以上，就能生成 GEO 体检徽章挂在你的 README 或官网上

<sub>提醒：能被读到 ≠ 已被收录或引用，后者要用固定题集观察。 · [geo-doctor](https://github.com/Fangx-AI/geo-doctor)</sub>
