// HTML and sitemap reading.
// Visible text, links, and tags go through cheerio (MIT, https://github.com/cheeriojs/cheerio).
// Sitemaps go through fast-xml-parser (MIT, https://github.com/NaturalIntelligence/fast-xml-parser).
// Neither executes JavaScript. noscript is kept: a crawler that does not run
// JavaScript can still read it. script, style, and template are not body text.
// SPDX-License-Identifier: MIT

import * as cheerio from 'cheerio';
import { XMLParser } from 'fast-xml-parser';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  removeNSPrefix: true,
  trimValues: true,
});

function load(html) {
  return cheerio.load(String(html || ''), { decodeEntities: true });
}

function withoutHidden($) {
  $('script, style, template').remove();
}

export function visibleText(html) {
  const $ = load(html);
  withoutHidden($);
  const root = $('body').length ? $('body') : $.root();
  return root.text().replace(/\s+/g, ' ').trim();
}

export function pageTitle(html) {
  const $ = load(html);
  return $('title').first().text().replace(/\s+/g, ' ').trim() || null;
}

export function crawlableLinks(html, base) {
  const $ = load(html);
  withoutHidden($);
  const out = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (!href || /^(javascript:|mailto:|tel:|#)/i.test(href.trim())) return;
    let abs;
    try { abs = new URL(href, base); } catch { return; }
    if (!/^https?:$/.test(abs.protocol)) return;
    abs.hash = '';
    out.push({ url: abs.href, text: $(el).text().replace(/\s+/g, ' ').trim() });
  });
  return out;
}

export function imageAlts(html) {
  const $ = load(html);
  const alts = [];
  $('img[alt]').each((_, el) => {
    const alt = $(el).attr('alt');
    if (alt && alt.trim()) alts.push(alt.trim());
  });
  return alts;
}

export function pdfLinks(html) {
  const $ = load(html);
  const out = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') || '';
    if (!/\.pdf(\?|$)/i.test(href)) return;
    out.push({ href, text: $(el).text().replace(/\s+/g, ' ').trim() });
  });
  return out;
}

export function metaRobotsNoindex(html) {
  const $ = load(html);
  let found = false;
  $('meta').each((_, el) => {
    const name = ($(el).attr('name') || '').toLowerCase();
    if (!['robots', 'googlebot', 'bingbot'].includes(name)) return;
    const content = ($(el).attr('content') || '').toLowerCase();
    if (content.split(/[\s,]+/).some((token) => token === 'noindex' || token === 'none')) found = true;
  });
  return found;
}

export function headerNoindex(headers) {
  const xrt = headers?.['x-robots-tag'] || '';
  return String(xrt).split(',').some((part) => /(^|:|\s)(noindex|none)\b/i.test(part.trim()));
}

export function canonicalHref(html) {
  const $ = load(html);
  let href = null;
  $('link').each((_, el) => {
    const rel = ($(el).attr('rel') || '').toLowerCase().split(/\s+/);
    if (rel.includes('canonical') && !href) href = $(el).attr('href') || null;
  });
  return href;
}

const MOUNT_IDS = ['__next', '__nuxt', 'app', 'root'];

export function emptyMountId(html) {
  const $ = load(html);
  withoutHidden($);
  for (const id of MOUNT_IDS) {
    const el = $(`#${id}`);
    if (el.length && el.text().trim().length <= 20) return id;
  }
  return null;
}

export function isJsShell(html) {
  const chars = [...visibleText(html)].length;
  return chars < 50 || (Boolean(emptyMountId(html)) && chars < 500);
}

// Tencent EdgeOne JS Challenge markers recorded in the 2026-11-29 fixture
// (www.hikvision.com). A challenge interstitial is not an empty SPA mount.
const CHALLENGE_MARKERS = ['EOJsChallengeSDK', 'EO-Bot-Js-Token', 'solveChallenge', 'TEOJsChallengeSdk', 'gcaptcha'];

export function jsChallengeMarker(html) {
  const raw = String(html || '');
  return CHALLENGE_MARKERS.find((marker) => raw.includes(marker)) || null;
}

export function hasH1(html) {
  const $ = load(html);
  return $('h1').toArray().some((el) => $(el).text().replace(/\s+/g, '').length > 0);
}

export function metaKeywords(html) {
  const $ = load(html);
  const parts = [];
  $('meta').each((_, el) => {
    const name = ($(el).attr('name') || '').toLowerCase();
    if (name === 'keywords') parts.push($(el).attr('content') || '');
  });
  return parts.join(',');
}

export function yearPlaceholder(text) {
  const match = String(text || '').match(/.{0,28}(?:@year|\{\{\s*year\s*\}\}|\$\{\s*year\s*\}|<%=\s*year\s*%>).{0,28}/i);
  return match ? match[0].replace(/\s+/g, ' ').trim() : null;
}

// A single Latin letter glued to a CJK character at the end of <title>,
// as in the recorded Lenovo title ending "官网A".
export function strayTitleEnding(title) {
  const text = String(title || '').trim();
  if (/[\u4e00-\u9fff][A-Za-z]$/.test(text)) return text;
  return null;
}

function asList(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function locText(loc) {
  if (typeof loc === 'string') return loc.trim();
  if (loc && typeof loc === 'object' && typeof loc['#text'] === 'string') return loc['#text'].trim();
  return '';
}

export function parseSitemap(xml) {
  let doc;
  try { doc = xmlParser.parse(String(xml || '')); } catch { return { kind: 'unknown', locs: [] }; }
  if (!doc || typeof doc !== 'object') return { kind: 'unknown', locs: [] };
  if (doc.sitemapindex) {
    const locs = asList(doc.sitemapindex.sitemap).map((item) => locText(item?.loc)).filter(Boolean);
    return { kind: 'index', locs };
  }
  if (doc.urlset) {
    const locs = asList(doc.urlset.url).map((item) => locText(item?.loc)).filter(Boolean);
    return { kind: 'urlset', locs };
  }
  return { kind: 'unknown', locs: [] };
}

export function excerpt(s, n = 180) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : `${t.slice(0, n)}…`;
}
