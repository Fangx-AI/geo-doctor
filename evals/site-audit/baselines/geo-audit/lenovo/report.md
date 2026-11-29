# 🩺 GEO 体检

| URL | 得分 | ✅ | ⚠️ | ❌ |
| --- | --- | --- | --- | --- |
| https://www.lenovo.com.cn/ | **98** | 12 | 2 | 0 |

## https://www.lenovo.com.cn/


**① 访问与跳转** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/playbooks/website.md)

- ✅ 最终状态码 200
- ✅ 无跳转

**② robots.txt 与 AI 爬虫** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/toolkit/robots-ai-bots.txt)

- ✅ 9 个搜索类爬虫都可以抓取这个页面

**③ 防火墙 / CDN** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/playbooks/website.md)

- ✅ 用 AI 爬虫的 UA 访问，与浏览器结果一致
- ℹ️ 注：这里只模拟 UA，真实爬虫还要按官方 IP 核对服务器日志

**④ 索引控制** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/playbooks/website.md)

- ✅ 响应头无 noindex
- ✅ HTML 无 noindex meta

**⑤ 规范地址** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/playbooks/website.md)

- ✅ canonical 指向本页：https://www.lenovo.com.cn/

**⑥ 正文与页面信息** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/content-rewrite.md)

- ✅ 原始 HTML 里有约 21639 字正文
- ✅ 原始 HTML 里找到指定正文「联想」
- ✅ 标题：联想_lenovo笔记本电脑_平板电脑_手机_台式机_服务器_外设数码_联想官网A
- ✅ 有 meta description
- ⚠️ 没有 H1：给页面一个说清主题的主标题
- ⚠️ <html> 没有 lang 属性：多语言站点尤其要加

**⑦ 发现与结构化数据** · [docs](https://github.com/Fangx-AI/geo-doctor/blob/master/docs/myths.md)

- ✅ 找到 sitemap：https://www.lenovo.com.cn/sitemap.xml
- ℹ️ 没有 JSON-LD：不是必需项，官方没有“AI 专用 schema”，只在符合页面类型时添加

## 📛 体检徽章

[![GEO 体检 98/100（2026-11-29，AI 能否读到这个页面）](https://img.shields.io/badge/GEO%20%E4%BD%93%E6%A3%80-98%2F100-brightgreen)](https://github.com/Fangx-AI/geo-doctor#badge)

```markdown
[![GEO 体检 98/100（2026-11-29，AI 能否读到这个页面）](https://img.shields.io/badge/GEO%20%E4%BD%93%E6%A3%80-98%2F100-brightgreen)](https://github.com/Fangx-AI/geo-doctor#badge)
```

```html
<a href="https://github.com/Fangx-AI/geo-doctor#badge"><img src="https://img.shields.io/badge/GEO%20%E4%BD%93%E6%A3%80-98%2F100-brightgreen" alt="GEO 体检 98/100（2026-11-29，AI 能否读到这个页面）"></a>
```

> 徽章只代表这次技术体检（AI 爬虫能否读到页面）的分数和日期，不代表 AI 会推荐你。页面改动后请重新体检。

<sub>提醒：能被读到 ≠ 已被收录或引用，后者要用固定题集观察。 · [geo-doctor](https://github.com/Fangx-AI/geo-doctor)</sub>
