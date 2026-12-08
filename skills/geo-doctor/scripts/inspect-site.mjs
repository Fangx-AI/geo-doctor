#!/usr/bin/env node
// geo-doctor v3.0 · Zero-dependency official website crawler-view inspector (Node 18+)
// SPDX-License-Identifier: MIT

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const VERSION = '3.3.0';
const DEFAULT_UA = 'Mozilla/5.0 (compatible; GeoDoctor/3.3; +https://github.com/Fangx-AI/geo-doctor)';
const TIMEOUT_MS = 12000;

const UA_PROBES = [
  ['Baiduspider', 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)'],
  ['Bytespider', 'Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)'],
  ['OAI-SearchBot', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot'],
  ['PerplexityBot', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)'],
  ['GPTBot', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot'],
];

const TRACKED_BOTS = [
  'Baiduspider', 'Bytespider', 'Googlebot', 'Bingbot',
  'OAI-SearchBot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Kimi-SearchBot',
];

const KEY_PAGE_RE = /\/(about|company|intro|brand|product|products|service|services|solution|price|pricing|join|franchise|contact|help|faq|docs|news|guanyu|chanpin|jiameng|lianxi)/i;
const KEY_TEXT_RE = /(关于|简介|品牌|产品|服务|方案|价格|报价|加盟|合作|联系|帮助|文档|常见问题)/;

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

async function fetchWithRedirects(startUrl, maxRedirects = 6, ua = DEFAULT_UA) {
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
      clearTimeout(timer);
      const status = res.status;
      const loc = res.headers.get('location');
      if (status >= 300 && status < 400 && loc) {
        const nextUrl = new URL(loc, url).href;
        redirects.push({ status, from: url, to: nextUrl });
        url = nextUrl;
        continue;
      }
      const contentType = res.headers.get('content-type') || '';
      const xRobotsTag = res.headers.get('x-robots-tag') || '';
      const buf = await res.arrayBuffer();
      const { text: body, charset } = decodeBody(buf, contentType);
      return { ok: true, status, ttfbMs, charset, finalUrl: url, redirects, contentType, xRobotsTag, body };
    } catch (err) {
      clearTimeout(timer);
      return { ok: false, status: 0, ttfbMs: Date.now() - t0, charset: '', finalUrl: url, redirects, error: err?.name === 'AbortError' ? 'timeout' : String(err?.message || err), body: '' };
    }
  }
  return { ok: false, status: 0, ttfbMs: 0, charset: '', finalUrl: url, redirects, error: 'too-many-redirects', body: '' };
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
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${nameOrProp}["'][^>]*>`, 'i');
  const m = html.match(re);
  if (!m) return '';
  const c = m[0].match(/content=["']([^"']*)["']/i);
  return c ? decodeEntities(c[1]).trim() : '';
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
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1].trim());
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const it of items) {
        jsonLd.push({ type: it['@type'] || 'Unknown', name: it.name || '', rawPreview: JSON.stringify(it).slice(0, 300) });
      }
    } catch {
      jsonLd.push({ type: 'InvalidJSON', rawPreview: m[1].trim().slice(0, 120) });
    }
  }

  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1])).filter(Boolean).slice(0, 5);
  const h2 = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1])).filter(Boolean).slice(0, 12);

  const imgMatches = [...html.matchAll(/<img\b[^>]*>/gi)];
  const imgCount = imgMatches.length;
  const imgWithAlt = imgMatches.filter((m) => /alt=["'][^"']+["']/i.test(m[0])).length;
  const scriptCount = (html.match(/<script\b/gi) || []).length;

  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ');
  const visibleText = stripTags(cleaned);
  const visibleChars = visibleText.replace(/\s+/g, '').length;

  const hasEmptyMount = /<div[^>]+id=["'](app|root|__next|__nuxt)["'][^>]*>\s*<\/div>/i.test(html);
  const jsShell = res.status >= 200 && res.status < 300 && (hasEmptyMount || (visibleChars < 120 && scriptCount >= 3));
  const jsChallenge = /cf-browser-verification|Just a moment|Checking your browser|安全验证|人机验证/i.test(html) && visibleChars < 300;
  const imageHeavy = res.status >= 200 && res.status < 300 && !jsShell && imgCount >= 6 && visibleChars < 250;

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
    jsonLd,
    visibleTextPreview: visibleText.slice(0, 2200),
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

  const checkBot = (bot) => {
    const lower = bot.toLowerCase();
    const matched = groups.filter((g) => g.agents.includes(lower));
    const active = matched.length ? matched : groups.filter((g) => g.agents.includes('*'));
    if (!active.length) return 'allowed (no matching rule)';
    const rules = active.flatMap((g) => g.rules);
    if (rules.some((r) => !r.allow && r.path === '/')) {
      if (rules.some((r) => r.allow && r.path === '/')) return 'mixed (Disallow:/ + Allow:/)';
      return 'blocked (Disallow: /)';
    }
    return 'allowed';
  };

  const botStatus = {};
  for (const b of ['*', ...TRACKED_BOTS]) botStatus[b] = checkBot(b);
  return { sitemaps, botStatus, rawPreview: String(text || '').slice(0, 1200) };
}

function sameSiteHost(a, b) {
  const stripWww = (h) => h.toLowerCase().replace(/^www\./, '');
  return stripWww(a) === stripWww(b);
}

function selectKeyUrls(homePage, sitemapUrls, maxPages) {
  const homeHost = new URL(homePage.finalUrl).hostname;
  const seen = new Set([homePage.finalUrl.replace(/\/$/, '')]);
  const candidates = [];

  for (const l of homePage.links || []) {
    try {
      const u = new URL(l.url);
      if (!sameSiteHost(u.hostname, homeHost)) continue;
      if (/\.(jpg|jpeg|png|gif|webp|svg|pdf|zip|mp4|css|js)$/i.test(u.pathname)) continue;
      const norm = (u.origin + u.pathname).replace(/\/$/, '');
      if (seen.has(norm)) continue;
      seen.add(norm);
      const score = (KEY_PAGE_RE.test(u.pathname) ? 3 : 0) + (KEY_TEXT_RE.test(l.text) ? 3 : 0) + (u.pathname.split('/').filter(Boolean).length <= 2 ? 1 : 0);
      candidates.push({ url: u.origin + u.pathname, text: l.text, score });
    } catch {}
  }

  for (const su of sitemapUrls) {
    try {
      const u = new URL(su);
      if (!sameSiteHost(u.hostname, homeHost)) continue;
      const norm = (u.origin + u.pathname).replace(/\/$/, '');
      if (seen.has(norm)) continue;
      seen.add(norm);
      const score = KEY_PAGE_RE.test(u.pathname) ? 4 : 1;
      candidates.push({ url: u.origin + u.pathname, text: '(sitemap)', score });
    } catch {}
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, Math.max(0, maxPages - 1));
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  let startUrl = normalizeStartUrl(opts.target);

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

  const homeParsed = parseHtmlPage(homeRes);
  const origin = new URL(homeParsed.finalUrl).origin;

  const [robotsRes, llmsRes, soft404Res, uaProbes] = await Promise.all([
    fetchWithRedirects(`${origin}/robots.txt`),
    fetchWithRedirects(`${origin}/llms.txt`),
    fetchWithRedirects(`${origin}/__geo_doctor_not_found_404__`),
    opts.probe && homeRes.ok
      ? Promise.all(UA_PROBES.map(async ([bot, ua]) => {
          const r = await fetchWithRedirects(homeParsed.finalUrl, 4, ua);
          const challenge = /cf-browser-verification|Just a moment|Checking your browser|安全验证|人机验证/i.test(r.body || '') && (r.body || '').length < 8000;
          const blocked = !r.ok || [401, 403, 406, 429, 444, 451].includes(r.status) || challenge;
          return {
            bot,
            status: r.status,
            blockedByWaf: blocked,
            challenge,
            error: r.error || null,
          };
        }))
      : Promise.resolve([]),
  ]);

  const robotsValid = robotsRes.ok && robotsRes.status === 200 && /user-agent:/i.test(robotsRes.body);
  const robots = robotsValid
    ? { found: true, status: robotsRes.status, ...parseRobots(robotsRes.body) }
    : { found: false, status: robotsRes.status, error: robotsRes.error || 'missing-or-invalid', sitemaps: [], botStatus: {} };

  const sitemapTarget = robots.sitemaps[0] || `${origin}/sitemap.xml`;
  const sitemapRes = await fetchWithRedirects(sitemapTarget);
  const sitemapUrls = [];
  if (sitemapRes.ok && sitemapRes.status === 200 && /<loc>/i.test(sitemapRes.body)) {
    for (const m of sitemapRes.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
      sitemapUrls.push(decodeEntities(m[1].trim()));
      if (sitemapUrls.length >= 50) break;
    }
  }

  const nextTargets = homeRes.ok ? selectKeyUrls(homeParsed, sitemapUrls, opts.maxPages) : [];
  const subPages = await Promise.all(nextTargets.map(async (t) => {
    const r = await fetchWithRedirects(t.url);
    const p = parseHtmlPage(r);
    delete p.links;
    return { discoveredFrom: t.text, ...p };
  }));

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
    sitemap: { url: sitemapTarget, found: sitemapUrls.length > 0, urlCount: sitemapUrls.length, sampleUrls: sitemapUrls.slice(0, 10) },
    llmsTxt: {
      found: llmsRes.ok && llmsRes.status === 200 && !/<html/i.test(llmsRes.body) && llmsRes.body.trim().length > 20,
      status: llmsRes.status,
      preview: llmsRes.ok && llmsRes.status === 200 && !/<html/i.test(llmsRes.body) ? llmsRes.body.slice(0, 600) : '',
    },
    pages: [{ discoveredFrom: '(homepage)', ...homeSummary }, ...subPages],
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
  const okPages = s.pages.filter((p) => p.status >= 200 && p.status < 300);
  const avgTtfb = okPages.length ? Math.round(okPages.reduce((a, b) => a + (b.ttfbMs || 0), 0) / okPages.length) : 0;
  const wafPassed = (s.uaProbes || []).filter((u) => !u.blockedByWaf).length;
  const wafTotal = (s.uaProbes || []).length;
  const jsonLdPages = s.pages.filter((p) => (p.jsonLd || []).length > 0).length;

  const alerts = [];
  if (s.pages[0]?.jsShell) alerts.push({ level: 'P0', text: `首页疑似 SPA / JS 空壳（原始可见字数仅 ${s.pages[0].visibleChars} 字），不执行 JS 的 AI 爬虫几乎读不到内容。` });
  if (s.pages[0]?.imageHeavy) alerts.push({ level: 'P0', text: `首页为纯图切图站（${s.pages[0].imgCount} 张图，仅 ${s.pages[0].visibleChars} 字），AI 无法直接读取海报图片内的文字。` });
  for (const u of s.uaProbes || []) {
    if (u.blockedByWaf) alerts.push({ level: 'P0', text: `${u.bot} 被服务器/WAF 拦截（HTTP ${u.status || 'timeout'}），AI 爬虫无法抓取首页。` });
  }
  for (const n of s.fallbackNotes || []) alerts.push({ level: 'P1', text: n });
  if (s.soft404?.detected) alerts.push({ level: 'P1', text: `存在假 200（Soft-404）：不存在路径返回 HTTP 200 HTML，容易导致爬虫抓取大量重复页面。` });
  if (avgTtfb > 2500) alerts.push({ level: 'P1', text: `平均首字节耗时（TTFB）偏高（${avgTtfb}ms），AI 联网爬虫超时风险较高。` });
  if (!s.robots?.found) alerts.push({ level: 'P1', text: `未检测到有效 robots.txt 文件。` });
  if (!s.sitemap?.found) alerts.push({ level: 'P1', text: `未检测到有效 sitemap.xml，影响核心业务页发现效率。` });
  if (jsonLdPages === 0) alerts.push({ level: 'P1', text: `抓取页面均未配置 JSON-LD 结构化数据（Organization / Product / FAQPage）。` });
  if (!s.llmsTxt?.found) alerts.push({ level: 'P2', text: `未配置 /llms.txt（推荐为 AI/科技/B2B 站点补充）。` });

  const botPills = (s.uaProbes || []).map((u) => {
    const cls = u.blockedByWaf ? 'pill-bad' : 'pill-ok';
    const icon = u.blockedByWaf ? '✕' : '✓';
    return `<span class="pill ${cls}">${icon} ${escHtml(u.bot)} · ${u.status || 'ERR'}</span>`;
  }).join('');

  const alertHtml = alerts.length
    ? alerts.map((a) => `<div class="alert alert-${a.level.toLowerCase()}"><span class="badge badge-${a.level.toLowerCase()}">${a.level}</span><span>${escHtml(a.text)}</span></div>`).join('')
    : `<div class="alert alert-ok"><span class="badge badge-ok">PASS</span><span>未发现明显技术阻断，爬虫可顺畅读取原始 HTML。</span></div>`;

  const rowsHtml = s.pages.map((p) => {
    const stCls = p.status >= 200 && p.status < 300 ? 'pill-ok' : 'pill-bad';
    const flags = [];
    if (p.jsShell) flags.push('<span class="tag tag-red">JS空壳</span>');
    if (p.imageHeavy) flags.push('<span class="tag tag-red">纯图切图</span>');
    if (p.noindex) flags.push('<span class="tag tag-red">noindex</span>');
    if ((p.jsonLd || []).length) flags.push(`<span class="tag tag-green">JSON-LD (${p.jsonLd.length})</span>`);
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
  .hero h1{margin:0 0 6px;font-size:24px;letter-spacing:-0.01em}
  .hero .meta{color:#94a3b8;font-size:13px}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px}
  .kpi{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px}
  .kpi .label{color:var(--muted);font-size:12px;margin-bottom:4px}
  .kpi .val{font-size:22px;font-weight:700}
  .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 24px;margin-bottom:16px}
  .card h2{margin:0 0 14px;font-size:16px}
  .pills{display:flex;flex-wrap:wrap;gap:8px}
  .pill{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600}
  .pill-ok{background:var(--ok-bg);color:var(--ok)} .pill-bad{background:var(--bad-bg);color:var(--bad)}
  .alert{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:10px;margin-bottom:8px;font-size:13px}
  .alert-p0{background:var(--bad-bg);color:#7f1d1d} .alert-p1{background:var(--warn-bg);color:#78350f} .alert-p2{background:var(--blue-bg);color:#1e3a8a} .alert-ok{background:var(--ok-bg);color:#14532d}
  .badge{padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;flex-shrink:0}
  .badge-p0{background:#dc2626;color:#fff} .badge-p1{background:#d97706;color:#fff} .badge-p2{background:#2563eb;color:#fff} .badge-ok{background:#16a34a;color:#fff}
  table{width:100%;border-collapse:collapse;font-size:13px} th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:top}
  th{color:var(--muted);font-weight:600;font-size:12px} .url{font-weight:600;word-break:break-all} .sub{color:var(--muted);font-size:12px}
  .tag{display:inline-block;padding:2px 6px;border-radius:5px;font-size:11px;font-weight:600;margin-right:4px}
  .tag-red{background:var(--bad-bg);color:var(--bad)} .tag-green{background:var(--ok-bg);color:var(--ok)} .tag-muted{background:#f1f5f9;color:var(--muted)}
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
    <div class="kpi"><div class="label">成功抓取页面</div><div class="val">${okPages.length} / ${s.pages.length}</div></div>
    <div class="kpi"><div class="label">5 大爬虫 WAF 放行</div><div class="val">${wafPassed} / ${wafTotal}</div></div>
    <div class="kpi"><div class="label">平均响应 TTFB</div><div class="val">${avgTtfb} ms</div></div>
    <div class="kpi"><div class="label">结构化 JSON-LD 页</div><div class="val">${jsonLdPages} / ${s.pages.length}</div></div>
  </div>
  <div class="card">
    <h2>5 大搜索 / AI 爬虫首页 WAF 实测</h2>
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
  <div class="foot">Generated by <strong>geo-doctor</strong> · github.com/Fangx-AI/geo-doctor · 读得到原文不等于必然被 AI 推荐</div>
</div>
</body>
</html>`;
}

run().catch((e) => {
  console.error(String(e?.message || e));
  process.exit(1);
});
