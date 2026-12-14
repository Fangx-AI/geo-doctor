#!/usr/bin/env node
// geo-doctor v3.4 · Zero-dependency official website GEO & crawler-view inspector (Node 18+)
// SPDX-License-Identifier: MIT

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const VERSION = '3.4.0';
const DEFAULT_UA = 'Mozilla/5.0 (compatible; GeoDoctor/3.4; +https://github.com/Fangx-AI/fangxin-skills/tree/main/skills/geo-doctor)';
const TIMEOUT_MS = 12000;
const CONCURRENCY = 3;

const UA_PROBES = [
  ['Baiduspider', 'search', 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)'],
  ['Bytespider', 'search', 'Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)'],
  ['OAI-SearchBot', 'search', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot'],
  ['PerplexityBot', 'search', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)'],
  ['GPTBot', 'training', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot'],
];

const TRACKED_BOTS = [
  'Baiduspider', 'Bytespider', 'Googlebot', 'Bingbot',
  'OAI-SearchBot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Kimi-SearchBot',
];

const SKIP_EXT_RE = /\.(jpg|jpeg|png|gif|webp|avif|ico|svg|pdf|zip|rar|7z|mp4|mp3|wav|webm|css|js|mjs|json|xml|gz|rss|atom|woff2?|ttf|eot)$/i;
const TRACKING_PARAMS = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'spm', 'from', 'ref']);

const BUCKET_RULES = [
  { name: 'about', pathRe: /\/(about|company|intro|brand|team|story|guanyu|jianjie)/i, textRe: /(关于|简介|品牌|团队|我们)/ },
  { name: 'product', pathRe: /\/(product|products|service|services|solution|solutions|feature|features|skills|database|atlas|map|wiki|guides|chanpin|fuwu|fangan)/i, textRe: /(产品|服务|方案|功能|资料库|地图|攻略|百科|Skill)/i },
  { name: 'pricing', pathRe: /\/(price|pricing|plan|plans|join|franchise|buy|jiameng|baojia)/i, textRe: /(价格|定价|报价|套餐|加盟|合作|招商)/ },
  { name: 'contact', pathRe: /\/(contact|support|lianxi)/i, textRe: /(联系|客服|咨询|地址)/ },
  { name: 'docs_faq', pathRe: /\/(faq|help|docs|doc|guide|manual|question|wenti|bangzhu)/i, textRe: /(常见问题|FAQ|帮助|文档|指南)/i },
  { name: 'news', pathRe: /\/(news|blog|journal|article|articles|post|posts|press|xinwen|dongtai|zixun)/i, textRe: /(新闻|动态|博客|日志|资讯|文章)/ },
];

function parseArgs(argv) {
  const opts = { target: null, maxPages: 8, out: null, html: null, probe: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--max-pages') opts.maxPages = Math.min(20, Math.max(1, Number(argv[++i]) || 8));
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--html') opts.html = argv[++i];
    else if (a === '--no-probe') opts.probe = false;
    else if (a === '-v' || a === '--version') { console.log(VERSION); process.exit(0); }
    else if (a === '-h' || a === '--help') {
      console.log('Usage: node scripts/inspect-site.mjs <domain-or-url> [--max-pages 8] [--no-probe] [--out snapshot.json] [--html geo-report.html]');
      process.exit(0);
    } else if (!a.startsWith('-') && !opts.target) {
      opts.target = a;
    }
  }
  return opts;
}

function normalizeStartUrl(input) {
  const s = String(input || '').trim();
  if (!s) throw new Error('请提供官网域名或 URL，例如：node scripts/inspect-site.mjs example.com');
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s.replace(/^\/+/, '')}`;
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let idx = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const cur = idx++;
      results[cur] = await fn(items[cur], cur);
    }
  });
  await Promise.all(workers);
  return results;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function decodeBody(buf, contentType) {
  const bytes = new Uint8Array(buf);
  const ctMatch = String(contentType || '').match(/charset=([^\s;]+)/i);
  let charset = ctMatch ? ctMatch[1].replace(/["']/g, '').toLowerCase() : '';
  if (!charset) {
    const headAscii = new TextDecoder('latin1').decode(bytes.subarray(0, 1500));
    const metaMatch = headAscii.match(/charset=["']?\s*([a-z0-9_-]+)/i);
    if (metaMatch) charset = metaMatch[1].toLowerCase();
  }
  const useGb = /^gb(k|2312|18030)$/i.test(charset);
  try {
    return {
      text: new TextDecoder(useGb ? 'gb18030' : 'utf-8', { fatal: false }).decode(bytes),
      charset: useGb ? charset : (charset || 'utf-8'),
    };
  } catch {
    return { text: new TextDecoder('utf-8', { fatal: false }).decode(bytes), charset: 'utf-8' };
  }
}

async function fetchWithRedirectsOnce(startUrl, maxRedirects = 6, ua = DEFAULT_UA) {
  let url = startUrl;
  const redirects = [];
  for (let i = 0; i <= maxRedirects; i++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    const t0 = Date.now();
    try {
      const res = await fetch(url, {
        method: 'GET',
        redirect: 'manual',
        signal: ctrl.signal,
        headers: {
          'User-Agent': ua,
          'Accept': 'text/html,application/xhtml+xml,text/plain,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        },
      });
      const ttfbMs = Date.now() - t0;
      const status = res.status;
      const loc = res.headers.get('location');
      if (status >= 300 && status < 400 && loc) {
        try { await res.body?.cancel(); } catch {}
        clearTimeout(timer);
        const nextUrl = new URL(loc, url).href;
        redirects.push({ status, from: url, to: nextUrl });
        url = nextUrl;
        continue;
      }
      const contentType = res.headers.get('content-type') || '';
      const xRobotsTag = res.headers.get('x-robots-tag') || '';
      const buf = await res.arrayBuffer();
      clearTimeout(timer);
      const { text: body, charset } = decodeBody(buf, contentType);
      return { ok: true, status, ttfbMs, charset, finalUrl: url, redirects, contentType, xRobotsTag, body };
    } catch (err) {
      clearTimeout(timer);
      return {
        ok: false,
        status: 0,
        ttfbMs: Date.now() - t0,
        charset: '',
        finalUrl: url,
        redirects,
        error: err?.name === 'AbortError' ? 'timeout' : String(err?.message || err),
        body: '',
      };
    }
  }
  return { ok: false, status: 0, ttfbMs: 0, charset: '', finalUrl: url, redirects, error: 'too-many-redirects', body: '' };
}

async function fetchWithRedirects(startUrl, maxRedirects = 6, ua = DEFAULT_UA, retries = 1) {
  let res = await fetchWithRedirectsOnce(startUrl, maxRedirects, ua);
  for (let attempt = 0; attempt < retries && !res.ok; attempt++) {
    await sleep(400);
    res = await fetchWithRedirectsOnce(startUrl, maxRedirects, ua);
  }
  return res;
}

function decodeEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(Number(n)); } catch { return ''; } })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return ''; } });
}

function stripTags(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function extractMeta(html, nameOrProp) {
  const escaped = nameOrProp.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${escaped}["'][^>]*>`, 'i');
  const m = html.match(re);
  if (!m) return '';
  const c = m[0].match(/content=["']([^"']*)["']/i);
  return c ? decodeEntities(c[1]).trim() : '';
}

function flattenJsonLdItems(parsed) {
  const out = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const x of node) walk(x);
      return;
    }
    if (Array.isArray(node['@graph'])) {
      for (const g of node['@graph']) walk(g);
      if (node['@type']) {
        const clone = { ...node };
        delete clone['@graph'];
        out.push(clone);
      }
      return;
    }
    out.push(node);
  };
  walk(parsed);
  return out;
}

function toStringArray(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v.map((x) => String(x || '').trim()).filter(Boolean);
  const s = String(v).trim();
  return s ? [s] : [];
}

// A completed HTTP request can still return an error or a page without readable text.
function readingStatus(res, { visibleChars, jsChallenge, jsShell }) {
  if (!res.ok) return '网络错误';
  if ([401, 403, 406, 429, 444, 451].includes(res.status)) return '访问受限';
  if (res.status >= 500) return '服务异常';
  if (res.status === 404 || res.status === 410) return '链接失效';
  if (res.status < 200 || res.status >= 300) return 'HTTP 异常';
  if (jsChallenge) return '需要验证';
  if (jsShell) return 'JS 空壳';
  if (!visibleChars) return '无可读正文';
  return '可读取';
}

function parseHtmlPage(res) {
  const html = res.body || '';
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : '';
  const metaDescription = extractMeta(html, 'description');
  const metaRobots = extractMeta(html, 'robots');
  const noindex = /noindex/i.test(metaRobots) || /noindex/i.test(res.xRobotsTag || '');

  const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i);
  const canonical = canonMatch ? ((canonMatch[0].match(/href=["']([^"']+)["']/i) || [])[1] || '') : '';

  const jsonLd = [];
  const sameAsSet = new Set();
  let ldPublished = '';
  let ldModified = '';

  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1].trim());
      const items = flattenJsonLdItems(parsed);
      for (const it of items) {
        const rawType = it['@type'];
        const type = Array.isArray(rawType) ? rawType.join(',') : (rawType || 'Unknown');
        const sameAs = toStringArray(it.sameAs).slice(0, 8);
        for (const s of sameAs) sameAsSet.add(s);
        if (!ldPublished && it.datePublished) ldPublished = String(it.datePublished).trim();
        if (!ldModified && it.dateModified) ldModified = String(it.dateModified).trim();
        const entry = {
          type,
          name: typeof it.name === 'string' ? decodeEntities(it.name).trim() : '',
        };
        const altNames = toStringArray(it.alternateName).slice(0, 4);
        if (altNames.length) entry.alternateName = altNames;
        if (sameAs.length) entry.sameAs = sameAs;
        if (it.dateModified) entry.dateModified = String(it.dateModified).trim();
        else if (it.datePublished) entry.datePublished = String(it.datePublished).trim();
        entry.rawPreview = JSON.stringify(it).slice(0, 300);
        jsonLd.push(entry);
      }
    } catch {
      jsonLd.push({ type: 'InvalidJSON', name: '', rawPreview: m[1].trim().slice(0, 120) });
    }
  }

  const timeTagMatch = html.match(/<time[^>]+datetime=["']([^"']+)["']/i);
  const dates = {
    published: ldPublished || extractMeta(html, 'article:published_time') || (timeTagMatch ? timeTagMatch[1].trim() : '') || '',
    modified: ldModified || extractMeta(html, 'article:modified_time') || extractMeta(html, 'og:updated_time') || '',
  };

  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1])).filter(Boolean).slice(0, 5);
  const h2 = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1])).filter(Boolean).slice(0, 12);

  const imgMatches = [...html.matchAll(/<img\b[^>]*>/gi)];
  const imgCount = imgMatches.length;
  const imgWithAlt = imgMatches.filter((m) => /alt=["'][^"']+["']/i.test(m[0])).length;
  const scriptCount = (html.match(/<script\b/gi) || []).length;

  const baseCleaned = html
    .replace(/<head\b[\s\S]*?<\/head>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ');

  const footerMatches = [...baseCleaned.matchAll(/<footer\b[\s\S]*?<\/footer>/gi)];
  const footerExtracted = footerMatches.map((m) => stripTags(m[0])).filter(Boolean).join(' | ');

  const fullVisibleText = stripTags(baseCleaned);
  const visibleChars = fullVisibleText.replace(/\s+/g, '').length;

  // Prefer main body without <nav> noise when enough body content remains
  const noNavHtml = baseCleaned
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ');
  const noNavText = stripTags(noNavHtml);
  const primaryText = noNavText.replace(/\s+/g, '').length >= 120 ? noNavText : fullVisibleText;
  const visibleTextPreview = primaryText.slice(0, 2400);

  let footerTextPreview = footerExtracted.slice(0, 600);
  if (!footerTextPreview && fullVisibleText.length > 2400) {
    footerTextPreview = fullVisibleText.slice(-500);
  }

  const hasEmptyMount = /<div[^>]+id=["'](app|root|__next|__nuxt)["'][^>]*>\s*<\/div>/i.test(html);
  const jsShell = res.status >= 200 && res.status < 300 && visibleChars < 120 && (hasEmptyMount || scriptCount >= 3);
  const jsChallenge = /cf-browser-verification|Just a moment|Checking your browser|安全验证|人机验证/i.test(html) && visibleChars < 300;
  const imageHeavy = res.status >= 200 && res.status < 300 && !jsShell && imgCount >= 6 && visibleChars < 250;

  const citability = {
    h2Count: h2.length,
    hasTable: /<table\b/i.test(baseCleaned),
    hasList: /<(ul|ol)\b/i.test(noNavHtml),
    hasFaqSchema: jsonLd.some((j) => /FAQPage/i.test(j.type)),
    hasSameAs: sameAsSet.size > 0,
    hasDateSignal: Boolean(dates.published || dates.modified),
  };

  const links = [];
  for (const m of html.matchAll(/<a\b[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = decodeEntities(m[1]).trim();
    const text = stripTags(m[2]).slice(0, 40);
    if (!href || /^(javascript:|mailto:|tel:|data:)/i.test(href)) continue;
    try {
      const abs = new URL(href, res.finalUrl).href;
      links.push({ url: abs, text });
    } catch {}
  }

  return {
    status: res.status,
    readingStatus: readingStatus(res, { visibleChars, jsChallenge, jsShell }),
    ttfbMs: res.ttfbMs || 0,
    charset: res.charset || 'utf-8',
    finalUrl: res.finalUrl,
    redirects: res.redirects,
    error: res.error || null,
    contentType: res.contentType || '',
    htmlBytes: html.length,
    title,
    metaDescription,
    canonical,
    noindex,
    jsShell,
    jsChallenge,
    imageHeavy,
    imgCount,
    imgWithAlt,
    scriptCount,
    visibleChars,
    h1,
    h2,
    dates,
    citability,
    jsonLd,
    visibleTextPreview,
    footerTextPreview,
    links,
  };
}

function parseRobots(text) {
  const groups = [];
  let current = null;
  const sitemaps = [];
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key === 'sitemap' && val) { sitemaps.push(val); continue; }
    if (key === 'user-agent') {
      if (!current || current.rules.length > 0) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(val.toLowerCase());
    } else if ((key === 'allow' || key === 'disallow') && current) {
      current.rules.push({ allow: key === 'allow', path: val });
    }
  }

  const getActiveRules = (bot) => {
    const lower = bot.toLowerCase();
    const matched = groups.filter((g) => g.agents.includes(lower));
    const active = matched.length ? matched : groups.filter((g) => g.agents.includes('*'));
    return active.flatMap((g) => g.rules);
  };

  const checkBot = (bot) => {
    const rules = getActiveRules(bot);
    if (!rules.length) return 'allowed (no matching rule)';
    const disallowsAll = rules.some((r) => !r.allow && (r.path === '/' || r.path === '/*'));
    const allowsRoot = rules.some((r) => r.allow && (r.path === '/' || r.path === '/*'));
    if (disallowsAll) {
      if (allowsRoot) return 'mixed (Disallow:/ + Allow:/)';
      if (rules.some((r) => r.allow && r.path)) return 'mixed (path exceptions)';
      return 'blocked (Disallow: /)';
    }
    const partialDisallows = rules.filter((r) => !r.allow && r.path && r.path !== '/');
    if (partialDisallows.length) return `allowed (${partialDisallows.length} path rules)`;
    return 'allowed';
  };

  const botStatus = {};
  for (const b of ['*', ...TRACKED_BOTS]) botStatus[b] = checkBot(b);

  const disallowedPaths = [...new Set(
    getActiveRules('*')
      .filter((r) => !r.allow && r.path)
      .map((r) => r.path)
  )].slice(0, 12);

  return { sitemaps, botStatus, disallowedPaths, rawPreview: String(text || '').slice(0, 1200) };
}

function sameSiteHost(a, b) {
  const stripWww = (h) => h.toLowerCase().replace(/^www\./, '');
  return stripWww(a) === stripWww(b);
}

function normalizeCandidateUrl(rawUrl) {
  const u = new URL(rawUrl);
  u.hash = '';
  for (const key of [...u.searchParams.keys()]) {
    if (TRACKING_PARAMS.has(key.toLowerCase())) u.searchParams.delete(key);
  }
  const cleanSearch = u.searchParams.toString();
  const full = u.origin + u.pathname + (cleanSearch ? `?${cleanSearch}` : '');
  const norm = full.replace(/\/$/, '');
  return { url: full, norm, pathname: u.pathname, hostname: u.hostname };
}

function classifyBucket(pathname, text) {
  for (const b of BUCKET_RULES) {
    if (b.pathRe.test(pathname) || (text && b.textRe.test(text))) return b.name;
  }
  return 'other';
}

function selectKeyUrls(homePage, sitemapUrls, maxPages) {
  const limit = Math.max(0, maxPages - 1);
  if (limit === 0) return [];
  const homeHost = new URL(homePage.finalUrl).hostname;
  const seen = new Set([normalizeCandidateUrl(homePage.finalUrl).norm]);
  const candidates = [];

  const addCandidate = (rawUrl, text, fromSitemap) => {
    try {
      const c = normalizeCandidateUrl(rawUrl);
      if (!sameSiteHost(c.hostname, homeHost)) return;
      if (SKIP_EXT_RE.test(c.pathname)) return;
      if (seen.has(c.norm)) return;
      seen.add(c.norm);
      const bucket = classifyBucket(c.pathname, fromSitemap ? '' : text);
      const depth = c.pathname.split('/').filter(Boolean).length;
      const isCore = bucket !== 'other' && bucket !== 'news';
      const score = (isCore ? 5 : bucket === 'news' ? 2 : 1)
        + (!fromSitemap && text ? 1 : 0)
        + (depth <= 2 ? 1 : 0);
      candidates.push({ url: c.url, text, bucket, score });
    } catch {}
  };

  for (const l of homePage.links || []) addCandidate(l.url, l.text, false);
  for (const su of sitemapUrls) addCandidate(su, '(sitemap)', true);

  // Group by bucket and sort within each bucket
  const byBucket = new Map();
  for (const c of candidates) {
    if (!byBucket.has(c.bucket)) byBucket.set(c.bucket, []);
    byBucket.get(c.bucket).push(c);
  }
  for (const arr of byBucket.values()) arr.sort((a, b) => b.score - a.score);

  const selected = [];
  const coreOrder = ['about', 'product', 'pricing', 'contact', 'docs_faq'];

  // Pass 1: take 1 top page from each core bucket first for balanced GEO coverage
  for (const b of coreOrder) {
    const arr = byBucket.get(b);
    if (arr?.length && selected.length < limit) selected.push(arr.shift());
  }
  // Pass 2: take up to 1 more from each core bucket
  for (const b of coreOrder) {
    const arr = byBucket.get(b);
    if (arr?.length && selected.length < limit) selected.push(arr.shift());
  }
  // Pass 3: allow up to 2 news/article pages + other pages
  const newsArr = byBucket.get('news') || [];
  let newsTaken = 0;
  while (newsArr.length && newsTaken < 2 && selected.length < limit) {
    selected.push(newsArr.shift());
    newsTaken++;
  }
  // Pass 4: fill remaining slots from other -> core -> news
  const leftovers = [
    ...(byBucket.get('other') || []),
    ...coreOrder.flatMap((b) => byBucket.get(b) || []),
    ...newsArr,
  ];
  for (const c of leftovers) {
    if (selected.length >= limit) break;
    selected.push(c);
  }
  return selected;
}

async function fetchSitemapUrls(sitemapTarget) {
  const sitemapRes = await fetchWithRedirects(sitemapTarget);
  if (!sitemapRes.ok || sitemapRes.status !== 200 || !/<loc>/i.test(sitemapRes.body)) {
    return { url: sitemapTarget, found: false, isIndex: false, childSitemaps: [], urlCount: 0, sampleUrls: [] };
  }
  const locs = [];
  for (const m of sitemapRes.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    locs.push(decodeEntities(m[1].trim()));
    if (locs.length >= 60) break;
  }

  const isIndex = /<sitemapindex\b/i.test(sitemapRes.body) || (locs.length > 0 && locs.every((u) => /\.xml(\.gz)?(\?|$)/i.test(u)));
  if (!isIndex) {
    const pageUrls = locs.filter((u) => !SKIP_EXT_RE.test(new URL(u).pathname)).slice(0, 50);
    return { url: sitemapTarget, found: pageUrls.length > 0, isIndex: false, childSitemaps: [], urlCount: pageUrls.length, sampleUrls: pageUrls.slice(0, 10), allUrls: pageUrls };
  }

  // Prioritize default/page/Chinese child sitemaps and expand up to 3
  const childCandidates = locs
    .filter((u) => /\.xml(\?|$)/i.test(u))
    .sort((a, b) => {
      const score = (u) => (/(page|zh|cn|sitemap[-_]?0|sitemap1)/i.test(u) ? 2 : 0) + (/(post|news)/i.test(u) ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 3);

  const expandedUrls = [];
  await mapLimit(childCandidates, CONCURRENCY, async (childUrl) => {
    const r = await fetchWithRedirects(childUrl);
    if (!r.ok || r.status !== 200 || !/<loc>/i.test(r.body)) return;
    for (const m of r.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
      const u = decodeEntities(m[1].trim());
      try {
        if (!SKIP_EXT_RE.test(new URL(u).pathname)) expandedUrls.push(u);
      } catch {}
      if (expandedUrls.length >= 80) break;
    }
  });

  const uniqueUrls = [...new Set(expandedUrls)].slice(0, 50);
  return {
    url: sitemapTarget,
    found: uniqueUrls.length > 0 || childCandidates.length > 0,
    isIndex: true,
    childSitemaps: locs.slice(0, 8),
    urlCount: uniqueUrls.length,
    sampleUrls: uniqueUrls.slice(0, 10),
    allUrls: uniqueUrls,
  };
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  const startUrl = normalizeStartUrl(opts.target);

  let homeRes = await fetchWithRedirects(startUrl);
  const fallbackNotes = [];
  if (!homeRes.ok) {
    const u = new URL(startUrl);
    const candidates = [];
    if (!u.hostname.startsWith('www.')) {
      candidates.push(`https://www.${u.hostname}${u.pathname}`);
      candidates.push(`http://www.${u.hostname}${u.pathname}`);
    }
    if (u.protocol === 'https:') {
      candidates.push(`http://${u.hostname}${u.pathname}`);
    }
    for (const cand of candidates) {
      const fb = await fetchWithRedirects(cand);
      if (fb.ok) {
        fallbackNotes.push(`原始地址 ${startUrl} 无法连通（${homeRes.error}），自动回退至 ${cand} 成功`);
        homeRes = fb;
        break;
      }
    }
  }

  if (!homeRes.ok) throw new Error(homeRes.error || "无法连接官网，请检查网址和网络。");
  const homeParsed = parseHtmlPage(homeRes);
  const origin = new URL(homeParsed.finalUrl).origin;

  const [robotsRes, llmsRes, soft404Res] = await Promise.all([
    fetchWithRedirects(`${origin}/robots.txt`),
    fetchWithRedirects(`${origin}/llms.txt`),
    fetchWithRedirects(`${origin}/__geo_doctor_not_found_404__`),
  ]);

  const uaProbes = opts.probe && homeRes.ok
    ? await mapLimit(UA_PROBES, CONCURRENCY, async ([bot, botType, ua]) => {
        const r = await fetchWithRedirects(homeParsed.finalUrl, 4, ua);
        const page = parseHtmlPage(r);
        return {
          bot,
          botType,
          status: r.status,
          readingStatus: page.readingStatus,
          blockedByWaf: ['访问受限', '需要验证'].includes(page.readingStatus),
          networkError: !r.ok,
          challenge: page.jsChallenge,
          error: r.error || null,
        };
      })
    : [];

  const robotsValid = robotsRes.ok && robotsRes.status === 200 && /user-agent:/i.test(robotsRes.body);
  const robots = robotsValid
    ? { found: true, status: robotsRes.status, ...parseRobots(robotsRes.body) }
    : { found: false, status: robotsRes.status, error: robotsRes.error || 'missing-or-invalid', sitemaps: [], botStatus: {}, disallowedPaths: [] };

  const xmlSitemap = robots.sitemaps.find((u) => !/llms\.txt$/i.test(u)) || `${origin}/sitemap.xml`;
  const sitemapData = await fetchSitemapUrls(xmlSitemap);
  const sitemapUrls = sitemapData.allUrls || [];
  delete sitemapData.allUrls;

  const nextTargets = homeRes.ok ? selectKeyUrls(homeParsed, sitemapUrls, opts.maxPages) : [];
  const subPages = await mapLimit(nextTargets, CONCURRENCY, async (t) => {
    const r = await fetchWithRedirects(t.url);
    const p = parseHtmlPage(r);
    delete p.links;
    return { discoveredFrom: t.text, bucket: t.bucket, ...p };
  });

  const homeSummary = { ...homeParsed, internalLinkCount: homeParsed.links.length };
  delete homeSummary.links;

  const snapshot = {
    tool: `geo-doctor/${VERSION}`,
    checkedAt: new Date().toISOString(),
    input: opts.target,
    origin,
    fallbackNotes,
    soft404: {
      detected: soft404Res.ok && soft404Res.status === 200 && /<html/i.test(soft404Res.body || ''),
      status: soft404Res.status,
      testUrl: `${origin}/__geo_doctor_not_found_404__`,
    },
    uaProbes,
    robots,
    sitemap: sitemapData,
    llmsTxt: {
      found: llmsRes.ok && llmsRes.status === 200 && !/<html/i.test(llmsRes.body) && llmsRes.body.trim().length > 20,
      status: llmsRes.status,
      error: llmsRes.ok ? null : (llmsRes.error || 'network-error'),
      preview: llmsRes.ok && llmsRes.status === 200 && !/<html/i.test(llmsRes.body) ? llmsRes.body.slice(0, 600) : '',
    },
    pages: [{ discoveredFrom: '(homepage)', bucket: 'homepage', ...homeSummary }, ...subPages],
  };

  const json = JSON.stringify(snapshot, null, 2);
  if (opts.out) {
    mkdirSync(dirname(resolve(opts.out)), { recursive: true });
    writeFileSync(resolve(opts.out), json, 'utf8');
    console.error(`Snapshot written to ${resolve(opts.out)} (${snapshot.pages.length} pages)`);
  } else if (!opts.html) {
    console.log(json);
  }
  if (opts.html) {
    mkdirSync(dirname(resolve(opts.html)), { recursive: true });
    writeFileSync(resolve(opts.html), renderHtmlReport(snapshot), 'utf8');
    console.error(`Visual HTML report written to ${resolve(opts.html)}`);
    if (!opts.out) console.log(json);
  }
}

function escHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderHtmlReport(s) {
  const okPages = s.pages.filter((p) => p.readingStatus === '可读取');
  const avgTtfb = okPages.length ? Math.round(okPages.reduce((a, b) => a + (b.ttfbMs || 0), 0) / okPages.length) : 0;
  const searchProbes = (s.uaProbes || []).filter((u) => u.botType !== 'training');
  const wafPassed = searchProbes.filter((u) => u.readingStatus === '可读取').length;
  const wafTotal = searchProbes.length;
  const jsonLdPages = okPages.filter((p) => (p.jsonLd || []).some((j) => j.type !== 'InvalidJSON')).length;

  const alerts = [];
  for (const p of s.pages) {
    const label = p.bucket === 'homepage' ? '首页' : `内页 ${p.finalUrl}`;
    if (!['可读取', 'JS 空壳', '需要验证'].includes(p.readingStatus)) {
      alerts.push({ level: p.bucket === 'homepage' ? 'P0' : 'P1', text: `${label} ${p.readingStatus}（${p.status || 'NET_ERR'}），请核对页面地址与返回正文。` });
      continue;
    }
    if (p.jsShell) alerts.push({ level: 'P0', text: `${label} 疑似 SPA / JS 空壳（原始可见字数仅 ${p.visibleChars} 字），不执行 JS 的 AI 爬虫几乎读不到内容。` });
    if (p.imageHeavy) alerts.push({ level: 'P0', text: `${label} 为纯图切图页（${p.imgCount} 张图，仅 ${p.visibleChars} 字），AI 无法直接读取海报图片内的文字。` });
    if (p.noindex) alerts.push({ level: 'P0', text: `${label} 存在 noindex 标记，搜索与 AI 索引爬虫会跳过收录。` });
    if (p.jsChallenge) alerts.push({ level: 'P0', text: `${label} 触发了 JS 人机验证拦截，爬虫无法获取正文。` });
  }
  for (const u of s.uaProbes || []) {
    if (u.readingStatus === '可读取') continue;
    const level = u.botType === 'training' ? 'P2' : u.blockedByWaf ? 'P0' : 'P1';
    alerts.push({ level, text: `${u.bot} 模拟请求：${u.readingStatus}（${u.status || 'NET_ERR'}）。请核对响应，不据此推断实际收录。` });
  }
  for (const n of s.fallbackNotes || []) alerts.push({ level: 'P1', text: n });
  if (s.soft404?.detected) alerts.push({ level: 'P1', text: `存在假 200（Soft-404）：不存在路径返回 HTTP 200 HTML，容易导致爬虫抓取大量重复页面。` });
  if (avgTtfb > 2500) alerts.push({ level: 'P1', text: `平均首字节耗时（TTFB）偏高（${avgTtfb}ms），AI 联网爬虫超时风险较高。` });
  if (!s.robots?.found) {
    alerts.push({ level: 'P1', text: '未检测到有效 robots.txt 文件，抓取规则未知。' });
  } else {
    const statuses = Object.entries(s.robots.botStatus);
    const blocked = statuses.filter(([, status]) => status.startsWith('blocked')).map(([bot]) => bot);
    const limited = statuses.filter(([, status]) => status.includes('path rules') || status.startsWith('mixed')).map(([bot]) => bot);
    if (blocked.length) {
      const all = blocked.length === statuses.length;
      alerts.push({ level: 'P0', text: `robots.txt 声明禁止抓取：${all ? '全部受检爬虫' : blocked.join('、')}。HTTP 可读取不代表允许抓取，请按站点意图核对。` });
    }
    if (limited.length) alerts.push({ level: 'P1', text: `robots.txt 含路径限制或例外规则：${limited.join('、')}。请逐项核对目标路径。` });
  }
  if (!s.sitemap?.found) alerts.push({ level: 'P1', text: `未检测到有效 sitemap.xml，影响核心业务页发现效率。` });
  if (okPages.length && jsonLdPages === 0) alerts.push({ level: 'P1', text: `抓取页面均未配置 JSON-LD 结构化数据（Organization / Product / FAQPage）。` });
  const anySameAs = s.pages.some((p) => p.citability?.hasSameAs);
  if (jsonLdPages > 0 && !anySameAs) alerts.push({ level: 'P1', text: `已配置 JSON-LD，但未声明 sameAs 跨平台官方账号绑定，建议补全以增强 AI 实体消歧。` });
  const anyDate = s.pages.some((p) => p.citability?.hasDateSignal);
  if (okPages.length && !anyDate) alerts.push({ level: 'P2', text: `未检测到 datePublished / dateModified 时效信号，价格/产品/攻略页建议补充明确更新时间。` });
  if (!s.llmsTxt?.found && !s.llmsTxt?.error) alerts.push({ level: 'P2', text: `未配置 /llms.txt（推荐为 AI/科技/B2B/资料站补充）。` });

  const botPills = (s.uaProbes || []).map((u) => {
    const passed = u.readingStatus === '可读取';
    const cls = passed ? 'pill-ok' : u.blockedByWaf && u.botType !== 'training' ? 'pill-bad' : 'pill-warn';
    const icon = passed ? '✓' : '!';
    const tag = u.botType === 'training' ? ' [训练]' : '';
    return `<span class="pill ${cls}">${icon} ${escHtml(u.bot)}${tag} · ${u.status || 'NET_ERR'} · ${u.readingStatus}</span>`;
  }).join('');

  const alertHtml = alerts.length
    ? alerts.map((a) => `<div class="alert alert-${a.level.toLowerCase()}"><span class="badge badge-${a.level.toLowerCase()}">${a.level}</span><span>${escHtml(a.text)}</span></div>`).join('')
    : `<div class="alert alert-ok"><span class="badge badge-ok">PASS</span><span>本次抽查未发现明显技术阻断，实际收录仍需另行核对。</span></div>`;

  const rowsHtml = s.pages.map((p) => {
    const stCls = p.readingStatus === '可读取' ? 'pill-ok' : 'pill-bad';
    const flags = [];
    if (p.readingStatus !== '可读取') flags.push(`<span class="tag tag-red">${p.readingStatus}</span>`);
    if (p.jsShell) flags.push('<span class="tag tag-red">JS空壳</span>');
    if (p.imageHeavy) flags.push('<span class="tag tag-red">纯图切图</span>');
    if (p.noindex) flags.push('<span class="tag tag-red">noindex</span>');
    if (p.jsChallenge) flags.push('<span class="tag tag-red">人机拦截</span>');
    if ((p.jsonLd || []).length) flags.push(`<span class="tag tag-green">JSON-LD (${p.jsonLd.length})</span>`);
    if (p.citability?.hasDateSignal) flags.push('<span class="tag tag-blue">含时效</span>');
    if (!flags.length) flags.push('<span class="tag tag-muted">标准HTML</span>');
    return `<tr>
      <td><div class="url">${escHtml(p.finalUrl)}</div><div class="sub">${escHtml(p.title || '(无标题)')}</div></td>
      <td><span class="pill ${stCls}">${p.status || 'ERR'}</span></td>
      <td>${p.ttfbMs || 0} ms</td>
      <td>${p.visibleChars} 字</td>
      <td>${p.imgCount}</td>
      <td>${flags.join(' ')}</td>
    </tr>`;
  }).join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>GEO 官网体检报告 · ${escHtml(s.input)}</title>
<style>
  :root{--bg:#f8fafc;--card:#ffffff;--ink:#0f172a;--muted:#64748b;--line:#e2e8f0;--ok:#15803d;--ok-bg:#dcfce7;--bad:#b91c1c;--bad-bg:#fee2e2;--warn:#b45309;--warn-bg:#fef3c7;--blue:#1d4ed8;--blue-bg:#dbeafe;}
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;padding:28px 16px}
  .wrap{max-width:960px;margin:0 auto}
  .hero{background:linear-gradient(135deg,#0f172a,#1e293b);color:#fff;border-radius:16px;padding:28px 32px;margin-bottom:20px}
  .hero h1{overflow-wrap:anywhere;margin:0 0 6px;font-size:24px;letter-spacing:-0.01em}
  .hero .meta{color:#94a3b8;font-size:13px}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px}
  .kpi{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px}
  .kpi .label{color:var(--muted);font-size:12px;margin-bottom:4px}
  .kpi .val{font-size:22px;font-weight:700}
  .card{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 24px;margin-bottom:16px}
  .card h2{margin:0 0 14px;font-size:16px}
  .pills{display:flex;flex-wrap:wrap;gap:8px}
  .pill{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600}
  .pill-ok{background:var(--ok-bg);color:var(--ok)} .pill-bad{background:var(--bad-bg);color:var(--bad)} .pill-warn{background:var(--warn-bg);color:var(--warn)}
  .alert{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:10px;margin-bottom:8px;font-size:13px}
  .alert-p0{background:var(--bad-bg);color:#7f1d1d} .alert-p1{background:var(--warn-bg);color:#78350f} .alert-p2{background:var(--blue-bg);color:#1e3a8a} .alert-ok{background:var(--ok-bg);color:#14532d}
  .badge{padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;flex-shrink:0}
  .badge-p0{background:#dc2626;color:#fff} .badge-p1{background:#d97706;color:#fff} .badge-p2{background:#2563eb;color:#fff} .badge-ok{background:#16a34a;color:#fff}
  table{width:100%;border-collapse:collapse;font-size:13px} th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:top}
  th{color:var(--muted);font-weight:600;font-size:12px} .url{font-weight:600;word-break:break-all} .sub{color:var(--muted);font-size:12px}
  .tag{display:inline-block;padding:2px 6px;border-radius:5px;font-size:11px;font-weight:600;margin-right:4px}
  .tag-red{background:var(--bad-bg);color:var(--bad)} .tag-green{background:var(--ok-bg);color:var(--ok)} .tag-blue{background:var(--blue-bg);color:var(--blue)} .tag-muted{background:#f1f5f9;color:var(--muted)}
  .foot{text-align:center;color:var(--muted);font-size:12px;margin-top:20px}
  @media(max-width:720px){.grid{grid-template-columns:repeat(2,1fr)}}
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <h1>官网 GEO 体检报告 · ${escHtml(s.origin)}</h1>
    <div class="meta">检测时间：${escHtml(s.checkedAt)} ｜ 工具版本：${escHtml(s.tool)} ｜ 抓取页数：${s.pages.length} 页</div>
  </div>
  <div class="grid">
    <div class="kpi"><div class="label">可读取页面</div><div class="val">${okPages.length} / ${s.pages.length}</div></div>
    <div class="kpi"><div class="label">搜索 UA 可读取</div><div class="val">${wafTotal ? wafPassed + ' / ' + wafTotal : '未检测'}</div></div>
    <div class="kpi"><div class="label">平均响应 TTFB</div><div class="val">${avgTtfb} ms</div></div>
    <div class="kpi"><div class="label">结构化 JSON-LD 页</div><div class="val">${jsonLdPages} / ${s.pages.length}</div></div>
  </div>
  <div class="card">
    <h2>首页响应模拟（更换 User-Agent）</h2>
    <div class="pills">${botPills || '<span class="tag tag-muted">已跳过探针</span>'}</div>
  </div>
  <div class="card">
    <h2>自动检出的关键发现（P0 / P1 / P2）</h2>
    ${alertHtml}
  </div>
  <div class="card">
    <h2>逐页原始 HTML 抓取明细</h2>
    <table>
      <thead><tr><th>页面地址与标题</th><th>状态</th><th>TTFB</th><th>可见正文</th><th>图片</th><th>诊断标签</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </div>
  <div class="foot">Generated by <strong>geo-doctor</strong> · github.com/Fangx-AI/fangxin-skills/tree/main/skills/geo-doctor · 读得到原文不等于必然被 AI 推荐</div>
</div>
</body>
</html>`;
}

run().catch((e) => {
  console.error(String(e?.message || e));
  process.exit(1);
});
