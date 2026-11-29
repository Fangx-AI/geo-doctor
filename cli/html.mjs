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

export function isJsShell(html) {
  const text = visibleText(html);
  const chars = [...text].length;
  const $ = load(html);
  withoutHidden($);
  let emptyMount = false;
  for (const id of ['app', 'root', '__next', '__nuxt']) {
    const el = $(`#${id}`);
    if (el.length && el.text().trim().length <= 20) emptyMount = true;
  }
  return chars < 50 || (emptyMount && chars < 500);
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
