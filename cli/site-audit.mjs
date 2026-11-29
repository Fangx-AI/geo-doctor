// Site-wide crawler view for one official-site domain.
// Fetches HTML only. Does not run JavaScript and does not sample any AI answer.
// SPDX-License-Identifier: MIT

import { CRAWLERS, byRole, byToken } from './crawlers.mjs';
import { buildChecklist } from './facts.mjs';
import { buildFixPack } from './fixpack.mjs';
import { hasLegalEntityName } from './facts.mjs';
import {
  canonicalHref, crawlableLinks, emptyMountId, excerpt, hasH1, headerNoindex, imageAlts,
  isJsShell, jsChallengeMarker, metaKeywords, metaRobotsNoindex, pageTitle, parseSitemap,
  pdfLinks, strayTitleEnding, visibleText, yearPlaceholder,
} from './html.mjs';
import { AUDIT_UA, evidenceRequest, request } from './http.mjs';
import { isAllowed, isRobotsHtmlShell, parseRobots, sitewideQueryDisallows } from './robots.mjs';

export const ROLES = [
  ['home', '首页', 'Home'],
  ['about', '关于 / 公司', 'About / company'],
  ['product', '产品或解决方案', 'Products or solutions'],
  ['pricing', '价格', 'Pricing'],
  ['docs', '文档 / 帮助', 'Docs / help'],
  ['news', '新闻 / 公告', 'News / announcements'],
  ['contact', '联系', 'Contact'],
  ['legal', '资质 / 法律', 'Credentials / legal'],
];

const DOC_SUBS = new Set(['docs', 'doc', 'help', 'support', 'developer', 'developers', 'open', 'kb', 'document', 'documents']);
const CN_SUFFIX = new Set(['com.cn', 'net.cn', 'org.cn', 'gov.cn', 'ac.cn', 'edu.cn']);
const KEY_ROLES = new Set(['home', 'about', 'product', 'pricing', 'docs']);
const PROBE_HOME = ['Baiduspider', 'Baiduspider-render', 'Bytespider'];
const PROBE_OTHER = ['Baiduspider'];
const COMPANY_ROLES = new Set(['about', 'contact', 'legal']);
const THIN_HOME_CHARS = 300;
const PATH_WORDS = ['introduction', 'company', 'contact', 'corporate', 'profile'];

export function shanghaiNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}:${get('second')}+08:00`;
}

export function registrableDomain(host) {
  const h = String(host || '').toLowerCase().replace(/\.$/, '');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(':')) return h;
  const labels = h.split('.');
  const two = labels.slice(-2).join('.');
  if (CN_SUFFIX.has(two) && labels.length >= 3) return labels.slice(-3).join('.');
  return labels.length >= 2 ? two : labels.join('.');
}

export function hostInScope(host, rootHost, role) {
  const reg = registrableDomain(rootHost);
  const h = String(host || '').toLowerCase();
  if (h === reg || h === `www.${reg}`) return true;
  if (!h.endsWith(`.${reg}`)) return false;
  const sub = h.slice(0, -(reg.length + 1));
  if (DOC_SUBS.has(sub.split('.')[0])) return true;
  // About / contact / legal pages often live on a sibling host of the same
  // registrable domain (brand.example.com.cn, appserver.example.com.cn).
  return Boolean(role && COMPANY_ROLES.has(role));
}

export function idUrl(url) {
  const u = new URL(url);
  let path = u.pathname || '/';
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return u.origin + path;
}

export function parseTarget(raw) {
  let s = String(raw || '').trim();
  if (!s) throw new Error('需要官网根域名');
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  const u = new URL(s);
  if (!u.hostname || !u.hostname.includes('.')) throw new Error('需要官网根域名，例如 example.com');
  return {
    input: raw,
    root: `${u.protocol}//${u.host}/`,
    host: u.hostname,
    hintPath: u.pathname && u.pathname !== '/' ? u.pathname : null,
  };
}

export function classifyUrl(url, anchor = '') {
  const u = new URL(url);
  const path = `${u.hostname} ${decodeURIComponent(u.pathname)}`.toLowerCase();
  const nav = String(anchor || '').replace(/\s+/g, ' ').trim();
  const navOk = nav.length > 0 && [...nav].length <= 16;
  const pathRules = [
    ['pricing', /pric|价格|报价|资费|套餐/],
    ['docs', /(^|\.)(?:docs|help|support|developer|kb)\.|\/docs|\/help|\/support|文档|帮助|手册|指南/],
    ['news', /\/news|\/press|\/blog|新闻|公告|资讯|动态/],
    ['contact', /contact|联系/],
    ['legal', /legal|privacy|terms|备案|隐私|资质|证照|执照|版权/],
    ['about', /about|company|corporate|关于|简介/],
    ['product', /product|solution|产品|方案|服务/],
  ];
  const navRules = [
    ['pricing', /价格|报价|资费|套餐/],
    ['contact', /联系/],
    ['legal', /隐私|资质|备案/],
    ['about', /关于|公司介绍|公司简介|企业简介|企业介绍/],
  ];
  const match = (rules, blob) => {
    for (const [role, re] of rules) if (re.test(blob)) return role;
    return null;
  };
  const rootish = u.pathname === '/' || /^\/index\.html?$/i.test(u.pathname);
  if (rootish && DOC_SUBS.has(u.hostname.split('.')[0])) return 'docs';
  if (!rootish) {
    const hit = match(pathRules, path) || (navOk ? match(navRules, nav) : null);
    if (hit) return hit;
  }
  if (DOC_SUBS.has(u.hostname.split('.')[0])) return 'docs';
  if (rootish) return 'home';
  return match(pathRules, path) || (navOk ? match(navRules, nav) : null) || 'other';
}

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

// Edit distance 1 from a short list of about-page path words.
// `indroduction` is one substitution from `introduction`. A token that
// merely extends the dictionary word (introductions) is not flagged.
export function misspelledPathToken(url) {
  let pathname = '';
  try { pathname = new URL(url).pathname; } catch { return null; }
  const tokens = pathname.split(/[^A-Za-z]+/).filter((token) => token.length >= 8);
  for (const token of tokens) {
    const low = token.toLowerCase();
    for (const word of PATH_WORDS) {
      if (low === word || low.startsWith(word) || word.startsWith(low)) continue;
      if (editDistance(low, word) === 1) return { token, word };
    }
  }
  return null;
}

function roleLabel(role, lang) {
  const row = ROLES.find((r) => r[0] === role);
  if (!row) return role;
  return lang === 'en' ? row[2] : row[1];
}

function say(lang, zh, en) {
  return lang === 'en' ? en : zh;
}

function add(findings, item) {
  findings.push({ weight: item.severity === 'info' ? 0 : 1, siteControlled: item.siteControlled !== false, ...item });
}

function pagePath(url) {
  const u = new URL(url);
  return u.pathname + u.search;
}

async function loadRobots(origin, fetchImpl, lang, findings) {
  const res = await request(`${origin}/robots.txt`, { fetchImpl });
  if (!res.ok) {
    add(findings, {
      id: `robots-unreadable:${origin}`,
      severity: 'critical',
      summary: say(lang, `读不到 ${origin}/robots.txt（${res.error}）。RFC 9309 把不可用的 robots.txt 视为不能当成整站允许，抓取方应先重试。`,
        `Could not read ${origin}/robots.txt (${res.error}). Under RFC 9309 an unavailable robots.txt is not an allow-all; a crawler should retry.`),
      pageUrl: `${origin}/robots.txt`,
      evidence: { request: evidenceRequest(res), excerpt: res.error },
    });
    return { origin, res, robots: { groups: [], sitemaps: [] }, readable: false, text: '' };
  }
  if (res.status >= 500) {
    add(findings, {
      id: `robots-unreadable:${origin}`,
      severity: 'critical',
      summary: say(lang, `robots.txt 返回 ${res.status}。RFC 9309 下这不是「没有限制」。`,
        `robots.txt returned ${res.status}. Under RFC 9309 that is not "no restrictions".`),
      pageUrl: res.url,
      evidence: { request: evidenceRequest(res), excerpt: excerpt(res.body) || `status ${res.status}` },
    });
    return { origin, res, robots: { groups: [], sitemaps: [] }, readable: false, text: res.body };
  }
  if (res.status === 404 || res.status === 410) {
    add(findings, {
      id: `robots-absent:${origin}`,
      severity: 'info',
      summary: say(lang, '没有 robots.txt（404 或 410 表示不限制抓取）。',
        'No robots.txt (404 or 410 means no crawl restrictions).'),
      pageUrl: res.url,
      evidence: { request: evidenceRequest(res), excerpt: String(res.status) },
    });
    return { origin, res, robots: { groups: [], sitemaps: [] }, readable: true, text: '' };
  }
  if (res.status < 200 || res.status >= 300) {
    add(findings, {
      id: `robots-unreadable:${origin}`,
      severity: 'critical',
      summary: say(lang, `robots.txt 返回 ${res.status}，不能把它当成允许抓取。`,
        `robots.txt returned ${res.status}; do not treat that as permission to crawl.`),
      pageUrl: res.url,
      evidence: { request: evidenceRequest(res), excerpt: excerpt(res.body) },
    });
    return { origin, res, robots: { groups: [], sitemaps: [] }, readable: false, text: res.body };
  }
  if (isRobotsHtmlShell(res.body, res.headers?.['content-type'])) {
    add(findings, {
      id: `robots-html:${origin}`,
      severity: 'critical',
      summary: say(lang, 'robots.txt 返回的是 HTML，没有 User-agent 规则。这不是「没有限制」。',
        'robots.txt returned HTML and has no User-agent rules. That is not "no restrictions".'),
      pageUrl: res.url,
      evidence: {
        request: evidenceRequest(res),
        excerpt: excerpt(res.body),
      },
    });
    return { origin, res, robots: { groups: [], sitemaps: [] }, readable: false, text: '' };
  }
  const robots = parseRobots(res.body);
  const queryRules = sitewideQueryDisallows(robots);
  if (queryRules.length) {
    add(findings, {
      id: `robots-query:${origin}`,
      severity: 'warn',
      summary: say(lang, `robots.txt 禁止带查询串的 URL：${queryRules.map((rule) => `Disallow: ${rule}`).join('；')}。抽到的页面本身可以没有查询串，这仍是文件里写明的限制。`,
        `robots.txt disallows query-string URLs: ${queryRules.map((rule) => `Disallow: ${rule}`).join('; ')}. A fetched URL without a query does not remove that rule.`),
      pageUrl: res.url,
      evidence: { request: evidenceRequest(res), excerpt: queryRules.map((rule) => `Disallow: ${rule}`).join('\n') },
    });
  }
  return { origin, res, robots, readable: true, text: res.body };
}

async function loadSitemapUrls(robots, origin, fetchImpl) {
  const seeds = [...(robots.sitemaps || [])];
  const found = [];
  const seen = new Set();
  async function pull(url, depth) {
    if (!url || seen.has(url) || found.length > 400 || depth > 2) return;
    seen.add(url);
    const res = await request(url, { fetchImpl });
    if (!res.ok || res.status < 200 || res.status >= 300) return;
    if (!/<(urlset|sitemapindex)\b/i.test(res.body)) return;
    const parsed = parseSitemap(res.body);
    if (parsed.kind === 'index') {
      for (const loc of parsed.locs.slice(0, 5)) await pull(loc, depth + 1);
      return;
    }
    for (const loc of parsed.locs) {
      if (found.length >= 400) break;
      found.push(loc);
    }
  }
  for (const seed of seeds) await pull(seed, 0);
  if (!found.length) await pull(`${origin}/sitemap.xml`, 0);
  return found;
}

function dedupeCandidates(list) {
  const map = new Map();
  for (const item of list) {
    let key;
    try { key = idUrl(item.url); } catch { continue; }
    const prev = map.get(key);
    if (!prev || (prev.source !== 'home-link' && item.source === 'home-link')) map.set(key, { ...item, url: key });
  }
  return [...map.values()];
}

function selectUrls(candidates, homeUrl, hintUrl, maxPages) {
  const chosen = [];
  const used = new Set();
  const push = (url) => {
    if (!url || chosen.length >= maxPages) return;
    const key = idUrl(url);
    if (used.has(key)) return;
    used.add(key);
    chosen.push(url);
  };
  push(homeUrl);
  if (hintUrl) push(hintUrl);
  for (const role of ['about', 'product', 'pricing', 'docs', 'news', 'contact', 'legal']) {
    const pool = candidates.filter((c) => c.role === role);
    for (const c of pool.slice(0, 2)) push(c.url);
  }
  return chosen;
}

function toPage(res, role) {
  const raw = res.body || '';
  const text = visibleText(raw);
  return {
    requestedUrl: res.requestedUrl,
    finalUrl: res.url,
    status: res.status,
    redirects: res.redirects || [],
    role,
    title: pageTitle(raw),
    text,
    textChars: [...text].length,
    jsShell: res.status >= 200 && res.status < 300 && !jsChallengeMarker(raw) && isJsShell(raw),
    challenge: res.status >= 200 && res.status < 300 ? jsChallengeMarker(raw) : null,
    mountId: emptyMountId(raw),
    h1: hasH1(raw),
    keywords: metaKeywords(raw),
    alts: imageAlts(raw),
    pdfs: pdfLinks(raw),
    noindex: headerNoindex(res.headers) || metaRobotsNoindex(raw),
    canonical: canonicalHref(raw),
    headers: res.headers || {},
    response: res,
  };
}

function internalScore(findings) {
  const rows = findings.filter((f) => f.weight > 0 && f.severity !== 'info');
  const weight = { pass: 1, warn: 0.5, fail: 0, critical: 0 };
  const total = rows.reduce((s, f) => s + f.weight, 0);
  const got = rows.reduce((s, f) => s + f.weight * (weight[f.severity] ?? 0), 0);
  let score = total ? Math.round((got / total) * 100) : 0;
  if (findings.some((f) => f.severity === 'critical')) score = Math.min(score, 60);
  return score;
}

export async function auditSite(raw, opts = {}) {
  const lang = opts.lang === 'en' ? 'en' : 'zh';
  const fetchImpl = opts.fetchImpl || globalThis.fetch;
  const target = parseTarget(raw);
  const maxPages = opts.maxPages || 16;
  const findings = [];
  const homeRes = await request(target.root, { fetchImpl });
  if (!homeRes.ok || homeRes.status < 200 || homeRes.status >= 400) {
    add(findings, {
      id: `access:${target.root}`,
      severity: 'critical',
      summary: say(lang, `首页没有取到：${homeRes.error || homeRes.status}。后面的栏目没有发现依据。`,
        `The homepage was not fetched: ${homeRes.error || homeRes.status}. Later sections have nothing to discover.`),
      pageUrl: target.root,
      evidence: { request: evidenceRequest(homeRes), excerpt: homeRes.error || excerpt(homeRes.body) },
    });
    return {
      schema: 'geo-doctor.site-audit/1',
      domain: target.host,
      host: target.host,
      registrableDomain: registrableDomain(target.host),
      root: target.root,
      finalHome: target.root,
      ranAt: opts.now || shanghaiNow(),
      lang,
      trainingStance: opts.training || null,
      discovery: { homepageLinks: 0, sitemapUrls: 0, fetched: 0 },
      pages: [],
      rolesMissing: ROLES.filter((r) => r[0] !== 'home').map((r) => r[0]),
      findings,
      checklist: [],
      blockingCount: findings.length,
      summary: findings[0].summary,
      boundary: {
        canChange: say(lang, '这次没有取到首页，没有可以改的页面证据。', 'The homepage was not fetched, so there is no page evidence to change.'),
        cannotChange: say(lang, '元宝、微信公众号等渠道通常不经过本站 robots.txt。', 'Channels such as Yuanbao or WeChat official accounts usually do not consult this site\'s robots.txt.'),
      },
      fixpack: null,
      internal: { score: internalScore(findings), note: say(lang, '内部数字，不是产品结论。', 'Internal number, not the product result.') },
    };
  }

  const homeFinal = homeRes.url;
  const homeRole = 'home';
  const homePage = toPage(homeRes, homeRole);
  const rootHost = new URL(homeFinal).hostname;
  const origin = new URL(homeFinal).origin;
  const robotsByOrigin = new Map();
  const homeRobots = await loadRobots(origin, fetchImpl, lang, findings);
  robotsByOrigin.set(origin, homeRobots);

  const links = crawlableLinks(homeRes.body, homeFinal).flatMap((l) => {
    let host = '';
    try { host = new URL(l.url).hostname; } catch { return []; }
    const role = classifyUrl(l.url, l.text);
    if (!hostInScope(host, rootHost, role)) return [];
    return [{ ...l, role }];
  });
  const sitemapUrls = await loadSitemapUrls(homeRobots.robots, origin, fetchImpl);
  const candidates = [];
  for (const link of links) {
    candidates.push({ url: link.url, role: link.role, source: 'home-link', anchor: link.text });
  }
  for (const loc of sitemapUrls) {
    try {
      if (!hostInScope(new URL(loc).hostname, rootHost)) continue;
    } catch { continue; }
    candidates.push({ url: loc, role: classifyUrl(loc, ''), source: 'sitemap', anchor: '' });
  }
  if (target.hintPath) {
    const hint = new URL(target.hintPath, homeFinal).href;
    if (hostInScope(new URL(hint).hostname, rootHost)) {
      candidates.push({ url: hint, role: classifyUrl(hint, ''), source: 'hint', anchor: '' });
    }
  }
  const picked = dedupeCandidates(candidates);
  const urls = selectUrls(picked, homeFinal, target.hintPath ? new URL(target.hintPath, homeFinal).href : null, maxPages);

  const pages = [homePage];
  for (const url of urls) {
    if (idUrl(url) === idUrl(homeFinal)) continue;
    const res = await request(url, { fetchImpl });
    let role = picked.find((c) => {
      try { return idUrl(c.url) === idUrl(url); } catch { return false; }
    })?.role || classifyUrl(url, '');
    if (!res.ok) {
      add(findings, {
        id: `access:${idUrl(url)}`,
        severity: 'fail',
        summary: say(lang, `页面没有取到：${url}（${res.error}）。`, `Page not fetched: ${url} (${res.error}).`),
        pageUrl: url,
        evidence: { request: evidenceRequest(res), excerpt: res.error },
      });
      continue;
    }
    if (role === 'other') role = classifyUrl(res.url, pageTitle(res.body) || '');
    if (role === 'home' && idUrl(res.url) !== idUrl(homeFinal)) role = 'other';
    pages.push(toPage(res, role));
    const pageOrigin = new URL(res.url).origin;
    if (!robotsByOrigin.has(pageOrigin)) {
      robotsByOrigin.set(pageOrigin, await loadRobots(pageOrigin, fetchImpl, lang, findings));
    }
  }

  for (const page of pages) {
    const res = page.response;
    const bad = !(page.status >= 200 && page.status < 300);
    add(findings, {
      id: `access:${idUrl(page.finalUrl)}`,
      severity: bad ? (page.role === 'home' ? 'critical' : 'fail') : 'pass',
      summary: say(lang, bad ? `最终状态 ${page.status}，读不到正文。` : `最终状态 ${page.status}。`,
        bad ? `Final status ${page.status}; no page body to read.` : `Final status ${page.status}.`),
      pageUrl: page.finalUrl,
      evidence: { request: evidenceRequest(res), excerpt: `status ${page.status}` },
    });
    if (page.redirects.length) {
      add(findings, {
        id: `redirect:${idUrl(page.requestedUrl)}`,
        severity: page.redirects.length >= 3 ? 'warn' : 'info',
        summary: say(lang, `经过 ${page.redirects.length} 次跳转到 ${page.finalUrl}。`,
          `${page.redirects.length} redirect(s) to ${page.finalUrl}.`),
        pageUrl: page.finalUrl,
        evidence: { request: evidenceRequest(res), excerpt: page.redirects.map((r) => `${r.status} ${r.url}`).join(' → ') },
      });
    }
    if (!bad && page.challenge) {
      add(findings, {
        id: `js-challenge:${idUrl(page.finalUrl)}`,
        severity: 'critical',
        summary: say(lang, `这是 JS 挑战页（见到 ${page.challenge}），不是空的 #app / #__next 壳。不执行挑战脚本就读不到官网正文。robots.txt 放行也不等于能读到正文。`,
          `This is a JavaScript challenge page (saw ${page.challenge}), not an empty #app / #__next shell. A client that does not run the challenge cannot read the site. A robots.txt allow is not the same as readable HTML.`),
        pageUrl: page.finalUrl,
        evidence: { request: evidenceRequest(res), excerpt: page.challenge },
      });
    } else if (!bad) {
      const mount = page.mountId ? ` #${page.mountId}` : '';
      add(findings, {
        id: `js-shell:${idUrl(page.finalUrl)}`,
        severity: page.jsShell ? (KEY_ROLES.has(page.role) ? 'critical' : 'fail') : 'pass',
        summary: page.jsShell
          ? say(lang, `原始 HTML 只有约 ${page.textChars} 字${mount ? `，空挂载点是${mount}` : ''}。不执行 JavaScript 就没有正文。`,
            `Raw HTML has about ${page.textChars} characters${mount ? `, with empty mount${mount}` : ''}. There is no body text without JavaScript.`)
          : say(lang, `原始 HTML 里有约 ${page.textChars} 字正文。`,
            `Raw HTML has about ${page.textChars} characters of body text.`),
        pageUrl: page.finalUrl,
        evidence: { request: evidenceRequest(res), excerpt: excerpt(page.text || page.title || 'empty shell') },
      });
      if (page.role === 'home' && !page.jsShell && page.textChars < THIN_HOME_CHARS && !hasLegalEntityName(page.text)) {
        add(findings, {
          id: `thin-home:${idUrl(page.finalUrl)}`,
          severity: 'fail',
          summary: say(lang, `首页原文大约 ${page.textChars} 字，没有法定全称${page.h1 ? '' : '，也没有 h1'}。有一段页脚文字不等于主体和产品事实已经写在原始 HTML 里。`,
            `The homepage raw HTML is about ${page.textChars} characters and has no legal-entity name${page.h1 ? '' : ' and no h1'}. A short footer is not the same as the facts being in the HTML.`),
          pageUrl: page.finalUrl,
          evidence: { request: evidenceRequest(res), excerpt: excerpt(page.text || page.title || '') },
        });
      }
    }
    if (!bad) {
      const year = yearPlaceholder(page.text);
      if (year) {
        add(findings, {
          id: `year-placeholder:${idUrl(page.finalUrl)}`,
          severity: 'warn',
          summary: say(lang, '页脚版权年份仍是未替换的模板（@year 或同类占位符）。不执行 JavaScript 的客户端会把占位符当成原文。',
            'The copyright year is still an unreplaced template (@year or a similar placeholder). A client that does not run JavaScript will read the placeholder as the year.'),
          pageUrl: page.finalUrl,
          evidence: { request: evidenceRequest(res), excerpt: year },
        });
      }
      const stray = strayTitleEnding(page.title);
      if (stray) {
        add(findings, {
          id: `title-stray:${idUrl(page.finalUrl)}`,
          severity: 'warn',
          summary: say(lang, '标题以汉字紧贴一个拉丁字母结尾，像多出来的字符。',
            'The title ends with a CJK character glued to a single Latin letter.'),
          pageUrl: page.finalUrl,
          evidence: { request: evidenceRequest(res), excerpt: stray },
        });
      }
      const typo = misspelledPathToken(page.finalUrl);
      if (typo) {
        add(findings, {
          id: `path-typo:${idUrl(page.finalUrl)}`,
          severity: 'warn',
          summary: say(lang, `路径里的「${typo.token}」和常见词「${typo.word}」只差一个字母。这一页返回了 ${page.status}，所以它还不是死链。`,
            `Path token "${typo.token}" is one edit from "${typo.word}". This URL returned ${page.status}, so it is not a dead link.`),
          pageUrl: page.finalUrl,
          evidence: { request: evidenceRequest(res), excerpt: page.finalUrl },
        });
      }
      add(findings, {
        id: `noindex:${idUrl(page.finalUrl)}`,
        severity: page.noindex ? (KEY_ROLES.has(page.role) ? 'critical' : 'fail') : 'pass',
        summary: page.noindex
          ? say(lang, '页面带 noindex（meta 或 X-Robots-Tag）。', 'The page sends noindex (meta or X-Robots-Tag).')
          : say(lang, '没有 noindex。', 'No noindex.'),
        pageUrl: page.finalUrl,
        evidence: { request: evidenceRequest(res), excerpt: page.headers['x-robots-tag'] || 'meta robots' },
      });
      if (page.canonical) {
        let abs = null;
        try { abs = new URL(page.canonical, page.finalUrl).href; } catch { abs = null; }
        const self = abs && idUrl(abs) === idUrl(page.finalUrl);
        add(findings, {
          id: `canonical:${idUrl(page.finalUrl)}`,
          severity: self ? 'pass' : 'warn',
          summary: self
            ? say(lang, `canonical 指向本页。`, 'Canonical points at this page.')
            : say(lang, `canonical 指向别处：${abs || page.canonical}。`, `Canonical points elsewhere: ${abs || page.canonical}.`),
          pageUrl: page.finalUrl,
          evidence: { request: evidenceRequest(res), excerpt: page.canonical },
        });
      }
    }

    const bucket = robotsByOrigin.get(new URL(page.finalUrl).origin);
    if (bucket?.readable) {
      const path = pagePath(page.finalUrl);
      for (const crawler of byRole('search-index')) {
        const allowed = isAllowed(bucket.robots, crawler.token, path);
        const sitewide = !isAllowed(bucket.robots, crawler.token, '/');
        add(findings, {
          id: `robots:${new URL(page.finalUrl).origin}:${crawler.token}:${path}`,
          severity: allowed ? 'pass' : (sitewide || page.role === 'home' ? 'critical' : 'fail'),
          summary: allowed
            ? say(lang, `${crawler.token} 可以抓取 ${path}。`, `${crawler.token} may fetch ${path}.`)
            : say(lang, `${crawler.token} 被 robots.txt 挡住 ${path}。${crawler.affects}`,
              `${crawler.token} is disallowed from ${path}. ${crawler.affects}`),
          pageUrl: page.finalUrl,
          evidence: { request: evidenceRequest(bucket.res), excerpt: excerpt(bucket.text || String(bucket.res?.status || '')) },
        });
      }
      for (const crawler of [...byRole('user-fetch'), ...byRole('training'), ...byRole('dataset')]) {
        const allowed = isAllowed(bucket.robots, crawler.token, path);
        if (allowed) {
          add(findings, {
            id: `robots:${new URL(page.finalUrl).origin}:${crawler.token}:${path}`,
            severity: 'pass',
            summary: say(lang, `${crawler.token} 没有被 robots.txt 挡住 ${path}。`, `${crawler.token} is not disallowed from ${path}.`),
            pageUrl: page.finalUrl,
            evidence: { request: evidenceRequest(bucket.res), excerpt: crawler.token },
          });
        } else {
          add(findings, {
            id: `robots:${new URL(page.finalUrl).origin}:${crawler.token}:${path}`,
            severity: 'info',
            summary: say(lang, `${crawler.token} 被 robots.txt 挡住 ${path}。${crawler.affects} 这不是搜索索引开关，工具不替你改成允许或禁止。`,
              `${crawler.token} is disallowed from ${path}. ${crawler.affects} This is not a search-index switch, and the tool does not flip it for you.`),
            pageUrl: page.finalUrl,
            evidence: { request: evidenceRequest(bucket.res), excerpt: excerpt(bucket.text) },
          });
        }
      }
    }
  }

  if (opts.probe !== false) {
    const probes = [];
    for (const page of pages) {
      if (!(page.status >= 200 && page.status < 300)) continue;
      const tokens = page.role === 'home' ? PROBE_HOME : PROBE_OTHER;
      for (const token of tokens) {
        const crawler = byToken(token);
        if (!crawler?.httpUa) continue;
        probes.push([page, crawler]);
      }
    }
    for (const [page, crawler] of probes) {
      const res = await request(page.finalUrl, { ua: crawler.httpUa, fetchImpl });
      const blocked = !res.ok || res.status >= 400;
      const probeText = res.ok ? visibleText(res.body || '') : '';
      const thin = !blocked && page.textChars > 400 && [...probeText].length < page.textChars * 0.3;
      add(findings, {
        id: `waf:${idUrl(page.finalUrl)}:${crawler.token}`,
        severity: blocked ? 'critical' : thin ? 'warn' : 'pass',
        summary: blocked
          ? say(lang, `用 ${crawler.token} 的 UA 字符串访问返回 ${res.status || res.error}，普通审计 UA 是 ${page.status}。这只说明字符串规则或防火墙，不能证明厂商的 IP 来过。`,
            `Fetching with the ${crawler.token} UA string returned ${res.status || res.error}; the audit UA got ${page.status}. This is a string or firewall check, not proof that the vendor's IP visited.`)
          : thin
            ? say(lang, `用 ${crawler.token} 的 UA 字符串拿到的正文明显更短。可能是验证页。`,
              `The ${crawler.token} UA string received much less text. It may be a challenge page.`)
            : say(lang, `用 ${crawler.token} 的 UA 字符串访问，状态与正文长度和审计 UA 接近。`,
              `The ${crawler.token} UA string got a similar status and text length to the audit UA.`),
        pageUrl: page.finalUrl,
        evidence: {
          requests: [evidenceRequest(page.response), evidenceRequest(res)],
          excerpt: blocked ? `${crawler.token} ${res.status || res.error}` : excerpt(probeText || res.body),
        },
      });
    }
  } else {
    add(findings, {
      id: 'waf:skipped',
      severity: 'info',
      summary: say(lang, '这次没有做按 UA 的防火墙检查（--no-probe）。不能据此说没有拦截。',
        'UA firewall checks were skipped (--no-probe). That is not evidence of no blocking.'),
      pageUrl: homeFinal,
      evidence: { request: evidenceRequest(homeRes), excerpt: '--no-probe' },
    });
  }

  const presentRoles = new Set(pages.filter((p) => p.status >= 200 && p.status < 300).map((p) => p.role));
  const rolesMissing = [];
  for (const [role] of ROLES) {
    if (role === 'home') continue;
    if (presentRoles.has(role)) continue;
    rolesMissing.push(role);
    const soft = role === 'pricing' || role === 'docs' || role === 'news';
    add(findings, {
      id: `role-missing:${role}`,
      severity: soft ? 'info' : 'warn',
      summary: say(lang, `没有从首页链接、sitemap 或可抓取链接里发现「${roleLabel(role, lang)}」页面。`,
        `No "${roleLabel(role, lang)}" page was found from homepage links, the sitemap, or other crawlable links.`),
      pageUrl: homeFinal,
      evidence: { request: evidenceRequest(homeRes), excerpt: say(lang, '发现来源只有首页链接和 sitemap。', 'Discovery used homepage links and sitemaps only.') },
    });
  }

  const operator = opts.operator || {};
  const checklist = buildChecklist(pages, operator, lang);
  for (const row of checklist) {
    const place = row.places?.[0];
    const page = pages.find((p) => p.finalUrl === place?.pageUrl) || pages[0];
    const excerpts = (row.places || []).slice(0, 3).map((p) => `${p.value || ''} @ ${p.pageUrl}`);
    add(findings, {
      id: `fact:${row.field}`,
      severity: row.severity,
      summary: row.summary,
      pageUrl: page?.finalUrl || homeFinal,
      evidence: {
        request: evidenceRequest(page?.response || homeRes),
        requests: (row.places || []).slice(0, 3).map((p) => {
          const match = pages.find((page) => page.finalUrl === p.pageUrl);
          return evidenceRequest(match?.response || homeRes);
        }),
        excerpt: excerpts.join(' | ') || row.summary,
      },
    });
  }

  const stance = opts.training || null;
  const fixpack = buildFixPack({
    pages,
    robotsText: homeRobots.text,
    robots: homeRobots.robots,
    robotsReadable: homeRobots.readable,
    stance,
    operator,
    checklist,
    lang,
  });

  for (const page of pages) {
    delete page.response;
    delete page.headers;
  }

  const blocking = findings.filter((f) => f.severity === 'critical' || f.severity === 'fail');
  return {
    schema: 'geo-doctor.site-audit/1',
    domain: registrableDomain(rootHost),
    host: rootHost,
    root: target.root,
    finalHome: homeFinal,
    ranAt: opts.now || shanghaiNow(),
    lang,
    trainingStance: stance,
    auditUa: AUDIT_UA,
    discovery: {
      homepageLinks: links.length,
      sitemapUrls: sitemapUrls.length,
      fetched: pages.length,
    },
    pages: pages.map((p) => ({
      ...p,
      text: excerpt(p.text, 400),
      roleLabel: roleLabel(p.role, lang),
    })),
    rolesMissing,
    findings,
    checklist,
    blockingCount: blocking.length,
    summary: blocking.length
      ? say(lang, `这次不能写成「不执行 JavaScript 的爬虫已经能读到官网」。下面 ${blocking.length} 条有请求证据的问题会挡住读取，或让各页事实对不上。`,
        `This run cannot be summarised as "non-JavaScript crawlers can already read the site." ${blocking.length} evidenced items block reading or disagree across pages.`)
      : say(lang, '抽到的页面里，没有发现会挡住不执行 JavaScript 的爬虫的关键问题，也没有发现事实互相冲突。这只说明这些原始 HTML 里有正文，不表示任何引擎会提及或引用。',
        'Among the fetched pages, nothing critical blocks a non-JavaScript crawler, and no fact conflict was found. That only means those raw HTML responses contain text. It does not mean any engine will mention or cite the site.'),
    boundary: {
      canChange: say(lang, '官网和文档子域上的 robots.txt、HTML 正文、noindex、canonical、与正文一致的 JSON-LD、站内普通链接。',
        'robots.txt, HTML body text, noindex, canonical, JSON-LD that repeats visible text, and ordinary links on the official site and its docs subdomains.'),
      cannotChange: say(lang, '元宝、微信公众号等生态渠道通常不经过本站 robots.txt。改官网不能当成那些渠道的开关。本工具不采样任何 AI 的回答，也不承诺提及、推荐或引用。',
        'Channels such as Yuanbao or WeChat official accounts usually do not consult this site\'s robots.txt. Changing the site does not switch those channels. This tool does not sample AI answers and does not promise mentions, recommendations, or citations.'),
    },
    fixpack,
    internal: {
      score: internalScore(findings),
      note: say(lang, '内部数字，不是产品结论，报告正文不展示。', 'Internal number, not the product result, and not shown in the report.'),
    },
  };
}
