// Crawler registry. Tiers are official documentation, not a blocklist.
// ai.robots.txt is one list of names that circulate. It is not an authority
// on which user-agents a site must allow.
// Checked 2026-11-29.
// SPDX-License-Identifier: MIT

export const CHECKED = '2026-11-29';

export const AI_ROBOTS_TXT = {
  title: 'ai.robots.txt',
  url: 'https://github.com/ai-robots-txt/ai.robots.txt',
  raw: 'https://raw.githubusercontent.com/ai-robots-txt/ai.robots.txt/main/robots.txt',
  checked: CHECKED,
  note: '社区清单把许多名字放在同一段 Disallow 里。它不是厂商文档，不能用来决定必须放行谁。Bytespider 在该清单里的 function 写成 LLM training，本工具不采用这句，因为头条站长文档写的是搜索抓取和索引。',
};

// Names checked against third-party/ai-robots-txt/checked-names.json.
// The test fails if this copy drifts from that file.
export const AI_ROBOTS_TXT_CHECKED = {
  present: ['DoubaoBot', 'DeepSeekBot', 'QwenBot', 'YiyanBot'],
  absent: ['YuanbaoBot'],
  bytespiderUpstreamFunction: 'LLM training.',
};

// role: search-index | user-fetch | training | dataset
// tier: official
export const CRAWLERS = [
  {
    token: 'Baiduspider',
    role: 'search-index',
    tier: 'official',
    vendor: '百度',
    affects: '百度搜索抓取网页、建立索引。屏蔽它会影响百度搜索看到这些 URL。',
    httpUa: 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)',
    verify: '百度写明 IP 段不公布。日志中的 IP 应反向解析到 *.baidu.com 或 *.baidu.jp，再正向解析回同一 IP。UA 字符串本身不能证明是百度。',
    docs: [{ title: '轻松两步，教你快速识别百度蜘蛛', url: 'https://ziyuan.baidu.com/college/articleinfo?id=3378' }],
  },
  {
    token: 'Baiduspider-render',
    role: 'search-index',
    tier: 'official',
    vendor: '百度',
    affects: '百度搜索用来取 CSS、JavaScript 和图片、以便渲染页面的 UA。它仍是百度搜索的抓取身份，不是训练开关。robots.txt 按最长产品标记匹配，所以要单独写这一组，不能只写 Baiduspider。',
    httpUa: 'Mozilla/5.0 (compatible; Baiduspider-render/2.0; +http://www.baidu.com/search/spider.html)',
    verify: '与 Baiduspider 同一套双向 DNS：*.baidu.com 或 *.baidu.jp。',
    docs: [{ title: '轻松两步，教你快速识别百度蜘蛛（含 Baiduspider-render）', url: 'https://ziyuan.baidu.com/college/articleinfo?id=3378' }],
  },
  {
    token: 'Bytespider',
    role: 'search-index',
    tier: 'official',
    vendor: '字节跳动 / 头条搜索',
    affects: '头条搜索站长平台把 Bytespider 写成搜索爬虫：抓取网页、处理并建索引、提供检索。文档同时给出 UA、10 个 IPv4 /24，以及反向解析到 *.bytedance.com。它不是「只用于训练、屏蔽了也不影响搜索」。',
    httpUa: 'Mozilla/5.0 (compatible; Bytespider; https://zhanzhang.toutiao.com/) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/70.0.0.0 Safari/537.36',
    verify: '官方 IP：110.249.201.0/24、110.249.202.0/24、111.225.148.0/24、111.225.149.0/24、220.243.135.0/24、220.243.136.0/24、220.243.188.0/24、220.243.189.0/24、60.8.123.0/24、60.8.151.0/24。反向主机名应以 .bytedance.com 结尾。本工具访问网站时看不到对方日志里的 IP，不能代替这次核对。',
    docs: [{ title: '关于 Bytespider', url: 'https://zhanzhang.toutiao.com/docs/intro/26899' }],
  },
  {
    token: 'Googlebot',
    role: 'search-index',
    tier: 'official',
    vendor: 'Google',
    affects: 'Google Search 的抓取。生成式 AI 功能（AI Overviews、AI Mode）用的是搜索索引，不是另一份 robots 训练开关。',
    httpUa: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    verify: '用 Google 公布的反向 DNS 核对，不要只看 UA。',
    docs: [{ title: "Google's common crawlers", url: 'https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers' }],
  },
  {
    token: 'Bingbot',
    role: 'search-index',
    tier: 'official',
    vendor: 'Microsoft Bing',
    affects: 'Bing 抓取并索引网页。UA 可以伪造，要用 Bing 的验证方法核对 IP。',
    httpUa: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
    verify: 'Bing 说明 UA 不够，需用 Webmaster 的 Verify Bingbot 或公布的验证方法。',
    docs: [{ title: 'Which crawlers does Bing use?', url: 'https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0' }],
  },
  {
    token: 'OAI-SearchBot',
    role: 'search-index',
    tier: 'official',
    vendor: 'OpenAI',
    affects: 'ChatGPT 搜索结果。OpenAI 写明：退出 OAI-SearchBot 的站点不会出现在 ChatGPT 搜索回答里。这和 GPTBot 的训练开关是分开的。',
    httpUa: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
    verify: 'IP 列表：https://openai.com/searchbot.json',
    docs: [{ title: 'Overview of OpenAI Crawlers', url: 'https://developers.openai.com/api/docs/bots' }],
  },
  {
    token: 'Claude-SearchBot',
    role: 'search-index',
    tier: 'official',
    vendor: 'Anthropic',
    affects: 'Claude 搜索索引。Anthropic 写明禁用它会让站点不被编入搜索索引。',
    httpUa: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; Claude-SearchBot/1.0; +https://www.anthropic.com',
    verify: '以 Anthropic 公布的 IP 为准。只改 UA 不能证明真实爬虫来过。',
    docs: [{ title: 'Does Anthropic crawl data from the web?', url: 'https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler' }],
  },
  {
    token: 'PerplexityBot',
    role: 'search-index',
    tier: 'official',
    vendor: 'Perplexity',
    affects: 'Perplexity 搜索结果里的链接。厂商写明它不用于基础模型训练。',
    httpUa: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot',
    verify: 'IP 列表：https://www.perplexity.ai/perplexitybot.json',
    docs: [{ title: 'Perplexity Crawlers', url: 'https://docs.perplexity.ai/docs/resources/perplexity-crawlers' }],
  },
  {
    token: 'Kimi-SearchBot',
    role: 'search-index',
    tier: 'official',
    vendor: 'Kimi / Moonshot',
    affects: 'Kimi 搜索索引。厂商写明禁用它会使站点不出现在 Kimi 搜索结果里。',
    httpUa: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; Kimi-SearchBot/1.0; +https://www.kimi.com/policies/kimi-crawlers',
    verify: 'IP 见厂商页面上的 kimi-searchbot.json。每个子域要单独一份 robots.txt。',
    docs: [{ title: 'Kimi Crawlers', url: 'https://www.kimi.ai/policies/kimi-crawlers' }],
  },
  {
    token: 'ChatGPT-User',
    role: 'user-fetch',
    tier: 'official',
    vendor: 'OpenAI',
    affects: '用户在 ChatGPT 里触发的访问。OpenAI 写明它不用于自动全网抓取，也不决定内容能否出现在 Search；robots.txt 不一定适用。搜索开关是 OAI-SearchBot。',
    httpUa: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot',
    verify: 'IP 列表：https://openai.com/chatgpt-user.json',
    docs: [{ title: 'Overview of OpenAI Crawlers', url: 'https://developers.openai.com/api/docs/bots' }],
  },
  {
    token: 'Claude-User',
    role: 'user-fetch',
    tier: 'official',
    vendor: 'Anthropic',
    affects: '用户向 Claude 提问时触发的抓取。禁用它可能降低用户发起的检索里的可见性。',
    httpUa: null,
    verify: '以 Anthropic 公布的 IP 为准。',
    docs: [{ title: 'Does Anthropic crawl data from the web?', url: 'https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler' }],
  },
  {
    token: 'Perplexity-User',
    role: 'user-fetch',
    tier: 'official',
    vendor: 'Perplexity',
    affects: '用户提问时的抓取。Perplexity 写明它一般不遵守 robots.txt，也不用于训练。',
    httpUa: null,
    verify: 'IP 列表：https://www.perplexity.ai/perplexity-user.json',
    docs: [{ title: 'Perplexity Crawlers', url: 'https://docs.perplexity.ai/docs/resources/perplexity-crawlers' }],
  },
  {
    token: 'Kimi-User',
    role: 'user-fetch',
    tier: 'official',
    vendor: 'Kimi / Moonshot',
    affects: '用户让 Kimi 摘要某篇文章或做实时检索时的访问。厂商写明它不是批量爬虫，robots.txt 不一定直接适用。',
    httpUa: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; Kimi-User/1.0; +https://www.kimi.com/policies/kimi-crawlers',
    verify: 'IP 见厂商页面上的 kimi-user.json。',
    docs: [{ title: 'Kimi Crawlers', url: 'https://www.kimi.ai/policies/kimi-crawlers' }],
  },
  {
    token: 'GPTBot',
    role: 'training',
    tier: 'official',
    vendor: 'OpenAI',
    affects: '可能用于训练生成式基础模型的抓取。Disallow 表示不用于训练。它不代替 OAI-SearchBot。',
    httpUa: null,
    verify: 'IP 列表：https://openai.com/gptbot.json',
    docs: [{ title: 'Overview of OpenAI Crawlers', url: 'https://developers.openai.com/api/docs/bots' }],
  },
  {
    token: 'ClaudeBot',
    role: 'training',
    tier: 'official',
    vendor: 'Anthropic',
    affects: '可能贡献给模型训练的抓取。Anthropic 写明：点名 ClaudeBot 的规则优先于通用分组。',
    httpUa: null,
    verify: '以 Anthropic 公布的 IP 为准。封 IP 可能让对方读不到最新的 robots.txt。',
    docs: [{ title: 'Does Anthropic crawl data from the web?', url: 'https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler' }],
  },
  {
    token: 'Google-Extended',
    role: 'training',
    tier: 'official',
    vendor: 'Google',
    affects: 'robots.txt 里的产品标记，没有单独的 HTTP User-Agent。Google 用它限制部分生成式 AI 产品的后续训练和非搜索 grounding。它不影响收入 Google Search，也不是搜索排名信号。搜索里的 AI Overviews / AI Mode 用 Search Console 的生成式 AI 控制，不是这个标记。',
    httpUa: null,
    verify: '不要在访问日志里找一个叫 Google-Extended 的 UA。抓取仍由 Googlebot 等完成，系统另行记录这个标记的状态。',
    docs: [{ title: 'How the Google-Extended product token works', url: 'https://developers.google.com/crawling/docs/google-extended' }],
  },
  {
    token: 'KimiBot',
    role: 'training',
    tier: 'official',
    vendor: 'Kimi / Moonshot',
    affects: '可能用于训练 Kimi 基础模型的抓取。Disallow 表示不用于训练。搜索是 Kimi-SearchBot，用户触发是 Kimi-User。',
    httpUa: null,
    verify: 'IP 见厂商页面上的 kimibot.json。',
    docs: [{ title: 'Kimi Crawlers', url: 'https://www.kimi.ai/policies/kimi-crawlers' }],
  },
  {
    token: 'CCBot',
    role: 'dataset',
    tier: 'official',
    vendor: 'Common Crawl',
    affects: 'Common Crawl 的开放网页抓取库爬虫。官方页面说明可以用 User-agent: CCBot / Disallow: / 拒绝抓取，并公布了反向 DNS。该页没有把它写成某家搜索引擎的索引爬虫。',
    httpUa: 'CCBot/2.0 (+https://commoncrawl.org/faq/)',
    verify: '反向主机名 *.crawl.commoncrawl.org，并正向解析回同一 IP。IP 列表：https://index.commoncrawl.org/ccbot.json',
    docs: [{ title: 'CCBot', url: 'https://commoncrawl.org/ccbot' }],
  },
];

// Names that circulate on blocklists. No vendor document fetched for this
// registry defines them as a crawler the site must allow. Optional only.
export const UNVERIFIED = [
  ...AI_ROBOTS_TXT_CHECKED.present.map((token) => ({ token, inAiRobotsTxt: true })),
  ...AI_ROBOTS_TXT_CHECKED.absent.map((token) => ({
    token,
    inAiRobotsTxt: false,
    note: '2026-11-29 的 ai.robots.txt robots.json 里没有这个名字。没有厂商文档，仍然只作未核实可选项。',
  })),
];

export function byRole(role) {
  return CRAWLERS.filter((c) => c.role === role);
}

export function byToken(token) {
  return CRAWLERS.find((c) => c.token.toLowerCase() === String(token).toLowerCase()) || null;
}

export function verifiedTokens() {
  return CRAWLERS.map((c) => c.token);
}

// Training stance applies to training tokens and to the Common Crawl dataset crawler.
export function stanceTokens() {
  return CRAWLERS.filter((c) => c.role === 'training' || c.role === 'dataset');
}

export const TRAINING_STANCES = ['allow', 'search-fetch', 'unchanged'];
