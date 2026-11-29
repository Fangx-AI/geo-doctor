// robots.txt per RFC 9309.
// https://www.rfc-editor.org/rfc/rfc9309
//
// The group selection, longest-match, and Allow-wins-ties behavior is adapted
// from Ryan Shojae, ai-crawler-checker (MIT):
// https://github.com/RyanShojae/ai-crawler-checker
// Copyright (c) 2026 Ryan Shojae
//
// Two additions, because that parser's exact user-agent match and un-normalized
// paths are not enough here:
// - Path comparison uses RFC 9309 percent-encoding normalization.
// - The longest product token wins, including a hyphen prefix
//   (Baiduspider matches Baiduspider-render). Exact equality alone would send
//   Baiduspider-render to "*".
//
// This is not Python's urllib.robotparser. Empty Disallow does not block.
// One crawler uses one group and does not inherit rules from "*".
// SPDX-License-Identifier: MIT

export function parseRobots(text) {
  const groups = [];
  const sitemaps = [];
  let current = null;
  let lastWasAgent = false;
  for (const rawLine of String(text || '').replace(/^\uFEFF/, '').split(/\r?\n|\r/)) {
    const line = rawLine.split('#', 1)[0].trim();
    if (!line || !line.includes(':')) continue;
    const splitAt = line.indexOf(':');
    const key = line.slice(0, splitAt).trim().toLowerCase();
    const value = line.slice(splitAt + 1).trim();
    if (key === 'user-agent') {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if (key === 'allow' || key === 'disallow') {
      lastWasAgent = false;
      if (current) current.rules.push({ allow: key === 'allow', path: value });
    } else if (key === 'sitemap') {
      sitemaps.push(value);
      lastWasAgent = false;
    } else {
      lastWasAgent = false;
    }
  }
  return { groups, sitemaps };
}

// RFC 9309 §2.2.2. Not in ai-crawler-checker; required so "/私有/" and "/%7Euser/" match.
export function normPath(s) {
  return String(s).replace(/[^\x00-\x7f]+/gu, (m) => {
    try { return encodeURIComponent(m); } catch { return m; }
  }).replace(/%[0-9a-f]{2}/gi, (m) => {
    const c = String.fromCharCode(parseInt(m.slice(1), 16));
    return /[A-Za-z0-9\-._~]/.test(c) ? c : m.toUpperCase();
  });
}

export function ruleMatches(pattern, path) {
  if (pattern === '') return false;
  const anchored = pattern.endsWith('$');
  const body = anchored ? pattern.slice(0, -1) : pattern;
  let re = '';
  for (const ch of body) {
    if (ch === '*') re += '.*';
    else re += ch.replace(/[.+?^{}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + re + (anchored ? '$' : '')).test(path);
}

function tokenMatches(agent, token) {
  return agent === token || token.startsWith(`${agent}-`);
}

export function matchingGroups(robots, bot) {
  const token = String(bot || '').toLowerCase();
  let bestLen = -1;
  const chosen = [];
  for (const group of robots.groups || []) {
    let len = -1;
    for (const agent of group.agents) {
      if (agent === '*') continue;
      if (tokenMatches(agent, token)) len = Math.max(len, agent.length);
    }
    if (len < 0) continue;
    if (len > bestLen) {
      bestLen = len;
      chosen.length = 0;
      chosen.push(group);
    } else if (len === bestLen) chosen.push(group);
  }
  if (chosen.length) return chosen;
  return (robots.groups || []).filter((group) => group.agents.includes('*'));
}

export function hasNamedGroup(robots, bot) {
  const token = String(bot || '').toLowerCase();
  return (robots.groups || []).some((group) => group.agents.some((agent) => agent !== '*' && tokenMatches(agent, token)));
}

// Returns whether `bot` may fetch `path` (path includes the query string).
export function isAllowed(robots, bot, path) {
  return explainAllow(robots, bot, path).allowed;
}

// A Disallow that matches every query-string URL and does not match the same
// path without a query. Lenovo's `*?*` and Chanjet's `/*?*` are this shape.
// A tracking-parameter rule such as `/*?utm` is not: it does not match `/?x=1`.
const QUERY_SAMPLES = ['/?x=1', '/page?x=1', '/index.html?a=b'];
const PLAIN_SAMPLES = ['/', '/page', '/index.html'];

export function sitewideQueryDisallows(robots) {
  const hits = [];
  for (const group of robots?.groups || []) {
    for (const rule of group.rules || []) {
      if (rule.allow || !rule.path) continue;
      const pattern = normPath(rule.path);
      const blocksQueries = QUERY_SAMPLES.every((sample) => ruleMatches(pattern, normPath(sample)));
      const blocksPlain = PLAIN_SAMPLES.some((sample) => ruleMatches(pattern, normPath(sample)));
      if (blocksQueries && !blocksPlain) hits.push(rule.path);
    }
  }
  return [...new Set(hits)];
}

// RFC 9309 robots.txt is a text rule file. An HTML document with no
// User-agent line is not "no restrictions" (the jushuitan fixture).
export function isRobotsHtmlShell(body, contentType = '') {
  const text = String(body || '');
  if (/^\s*user-agent\s*:/im.test(text)) return false;
  const type = String(contentType || '').toLowerCase();
  if (type.includes('text/html') || type.includes('application/xhtml')) return true;
  return /^\s*<!doctype\s+html/i.test(text) || /^\s*<html[\s>]/i.test(text);
}

export function explainAllow(robots, bot, path) {
  const groups = matchingGroups(robots, bot);
  const how = groups.some((group) => group.agents.includes('*') && !group.agents.some((agent) => agent !== '*' && tokenMatches(agent, String(bot).toLowerCase())))
    && !hasNamedGroup(robots, bot)
    ? 'wildcard'
    : (groups.length ? 'specific' : 'none');
  if (!groups.length) return { allowed: true, rule: 'no matching group', how };
  const target = normPath(path);
  let best = null;
  for (const rule of groups.flatMap((group) => group.rules)) {
    const pattern = normPath(rule.path);
    if (!ruleMatches(pattern, target)) continue;
    const len = pattern.length;
    if (!best || len > best.len || (len === best.len && rule.allow && !best.allow)) {
      best = { len, allow: rule.allow, path: rule.path };
    }
  }
  if (!best) return { allowed: true, rule: 'no rule matched', how };
  return { allowed: best.allow, rule: `${best.allow ? 'Allow' : 'Disallow'}: ${best.path}`, how };
}
