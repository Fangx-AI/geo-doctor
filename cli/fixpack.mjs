// Preview-only fix pack. Nothing here is published to the site.
// JSON-LD is limited to strings that already appear in visible body text.
// SPDX-License-Identifier: MIT

import { byRole, stanceTokens, UNVERIFIED, AI_ROBOTS_TXT, CHECKED } from './crawlers.mjs';
import { isAllowed, matchingGroups, normPath, ruleMatches } from './robots.mjs';
import { visibleValue } from './facts.mjs';

const PRIVATE = /^\/(admin|login|wp-admin|wp-login|account|cart|checkout|api|user|private)(\/|$)/i;

function comment(lines, text) {
  for (const line of String(text).split('\n')) lines.push(`# ${line}`);
}

function starRules(robots) {
  const groups = (robots.groups || []).filter((g) => g.agents.includes('*'));
  return groups.flatMap((g) => g.rules);
}

function keepPrivate(rules) {
  return rules.filter((r) => !r.allow && r.path && r.path !== '/' && PRIVATE.test(r.path.startsWith('/') ? r.path : `/${r.path}`));
}

function proposePublic(robots, token, keyPaths) {
  const applied = matchingGroups(robots, token).flatMap((g) => g.rules);
  const blocked = keyPaths.filter((p) => !isAllowed(robots, token, p));
  const priv = keepPrivate([...applied, ...starRules(robots)]);
  const lines = ['Allow: /'];
  const seen = new Set();
  for (const r of priv) {
    const path = r.path.startsWith('/') ? r.path : `/${r.path}`;
    if (seen.has(path)) continue;
    if (keyPaths.some((p) => ruleMatches(normPath(path), normPath(p)))) continue;
    seen.add(path);
    lines.push(`Disallow: ${path}`);
  }
  return { lines, blocked };
}

export function draftRobots({ robotsText, robots, stance, keyPaths, lang = 'zh', readable = true }) {
  const en = lang === 'en';
  const lines = [];
  comment(lines, en
    ? 'PREVIEW ONLY. This file has not been published. Do not replace the live robots.txt until a person chooses.'
    : '仅预览。这个文件没有发布。操作者确认之前，不要覆盖线上 robots.txt。');
  comment(lines, en
    ? 'Parsed and written as RFC 9309 groups. One crawler uses one group and does not inherit rules from "*".'
    : '按 RFC 9309 分组书写。一个爬虫只用一个分组，不从 * 继承规则。');
  comment(lines, 'https://www.rfc-editor.org/rfc/rfc9309');
  lines.push('');
  if (!readable) {
    comment(lines, en
      ? 'The live robots.txt was not a usable rule file (5xx, or an HTML document with no User-agent line). This draft does not treat that response as allow-all.'
      : '线上 robots.txt 这次不是可用的规则文件（5xx，或没有 User-agent 的 HTML）。草稿不把那次响应当成「没有限制」。');
  } else {
    comment(lines, en ? 'Current "*" group, copied.' : '线上 * 分组，原样抄下。');
  }
  lines.push('User-agent: *');
  const star = readable ? starRules(robots) : [];
  if (!star.length) lines.push('Disallow:');
  for (const r of star) lines.push(`${r.allow ? 'Allow' : 'Disallow'}: ${r.path}`);
  if (readable) for (const map of robots.sitemaps || []) lines.push(`Sitemap: ${map}`);
  lines.push('');

  comment(lines, en
    ? 'Verified search-index crawlers. Sources are vendor documents, checked 2026-11-29. See docs/crawlers.md.'
    : '已核实的搜索索引爬虫。依据是厂商文档，核验日 2026-11-29。见 docs/crawlers.md。');
  for (const c of byRole('search-index')) {
    lines.push('');
    const proposed = proposePublic(robots, c.token, keyPaths);
    if (proposed.blocked.length) {
      comment(lines, en
        ? `${c.token} is currently blocked from: ${proposed.blocked.join(', ')}. The group below is a proposal to let it read those public URLs. It is not the live file.`
        : `${c.token} 当前读不到：${proposed.blocked.join('、')}。下面这组是建议，让它能读这些公开 URL，不是线上文件。`);
    }
    if (c.token === 'Bytespider') {
      comment(lines, en
        ? 'Toutiao webmaster docs describe Bytespider as the search crawler (UA, IP ranges, reverse DNS). It is not a training-only switch.'
        : '头条站长文档把 Bytespider 写成搜索爬虫（UA、IP 段、反向 DNS）。它不是「只训练、不影响搜索」的开关。');
    }
    if (c.token === 'Baiduspider-render') {
      comment(lines, en
        ? 'Separate from Baiduspider. RFC 9309 keeps the longest product token, so the render UA needs its own group.'
        : '和 Baiduspider 分开。RFC 9309 用最长的产品标记，渲染 UA 需要自己的一组。');
    }
    lines.push(`User-agent: ${c.token}`);
    lines.push(...proposed.lines);
  }

  lines.push('');
  comment(lines, en
    ? 'Verified user-triggered fetchers. Vendor pages say robots.txt may not apply to some of them (ChatGPT-User, Perplexity-User, Kimi-User). The lines record intent; they do not prove the fetcher will obey.'
    : '已核实的用户触发抓取。厂商页面写明其中几个不一定遵守 robots.txt（ChatGPT-User、Perplexity-User、Kimi-User）。下面只记录意图，不证明对方会遵守。');
  for (const c of byRole('user-fetch')) {
    lines.push('');
    lines.push(`User-agent: ${c.token}`);
    lines.push(...proposePublic(robots, c.token, keyPaths).lines);
  }

  lines.push('');
  const stanceNote = {
    allow: en
      ? 'Operator chose allow. Training and dataset crawlers may fetch public pages. This is not a search switch.'
      : '操作者选择了允许训练。训练爬虫和开放抓取库可以抓公开页。这不是搜索收录开关。',
    'search-fetch': en
      ? 'Operator chose search and user-fetch only. Training tokens and CCBot are Disallow: /. Search-index groups above stay allowed. User-triggered fetchers may ignore robots.txt anyway.'
      : '操作者选择只放行搜索和用户触发抓取。训练标记和 CCBot 写为 Disallow: /。上面的搜索索引分组仍然放行。用户触发抓取仍可能不遵守 robots.txt。',
    unchanged: en
      ? 'Operator chose to leave training rules unchanged. Groups below are copied from the live file. Tokens the live file does not name are not given a new group, because a new group would replace "*".'
      : '操作者选择训练规则保持原样。下面只抄线上已经点名的分组。线上没点名的标记不新写一组，因为新组会取代 *。',
    omitted: en
      ? 'The operator has not chosen. This draft does not allow-all or block-all training crawlers. Existing named groups are copied so the preview does not silently delete them. That copy is the live file, not a recommendation.'
      : '操作者还没有选择。这份草稿不把训练爬虫一律放行，也不一律禁止。线上已经点名的分组被抄下来，避免预览稿把它们删掉。抄下来的是现状，不是建议。',
  };
  comment(lines, en ? 'Training and dataset crawlers.' : '训练爬虫与开放抓取库。');
  comment(lines, stanceNote[stance || 'omitted']);
  comment(lines, en
    ? 'Allow: the vendor may use the content for the training or dataset purpose they document. Search inclusion is a different token.'
    : '若允许：厂商文档里的训练或抓取库用途可以抓公开页。搜索收录是另一个标记。');
  comment(lines, en
    ? 'Disallow: the vendor documents this as the opt-out for that purpose. It does not by itself remove the site from a search index that uses a different token.'
    : '若禁止：按该厂商文档，这是该用途的退出。它本身不会把使用另一个标记的搜索索引从结果里去掉。');
  comment(lines, en
    ? 'Leave unchanged: say nothing new. Because a named group replaces "*", adding either Allow or Disallow would be a decision.'
    : '若保持原样：不新写规则。点名分组会取代 *，所以无论新写 Allow 还是 Disallow，都是一次选择。');

  const named = (robots.groups || []).filter((g) => g.agents.some((a) => stanceTokens().some((c) => c.token.toLowerCase() === a)));
  if (stance === 'allow' || stance === 'search-fetch') {
    for (const c of stanceTokens()) {
      lines.push('');
      if (c.token === 'Google-Extended') {
        comment(lines, en
          ? 'Google-Extended is a robots.txt product token. Google does not send it as an HTTP User-Agent. It does not control inclusion in Google Search.'
          : 'Google-Extended 是 robots.txt 产品标记。Google 不会把它当成 HTTP User-Agent 发出。它不管 Google Search 收不收录。');
      }
      if (c.token === 'CCBot') {
        comment(lines, en
          ? 'Common Crawl describes CCBot as the crawler for its open repository, not as a search-index crawler.'
          : 'Common Crawl 把 CCBot 写成开放抓取库的爬虫，不是某家搜索引擎的索引爬虫。');
      }
      lines.push(`User-agent: ${c.token}`);
      if (stance === 'allow') {
        lines.push('Allow: /');
        for (const r of keepPrivate(starRules(robots))) lines.push(`Disallow: ${r.path}`);
      } else lines.push('Disallow: /');
    }
  } else if (!named.length) {
    lines.push('');
    comment(lines, en
      ? 'The live file has no named training or dataset group. None was added.'
      : '线上文件没有点名训练或抓取库分组。这里没有新增。');
  } else {
    for (const g of named) {
      lines.push('');
      comment(lines, en ? 'Copied from the live file.' : '从线上文件抄下。');
      for (const agent of g.agents) lines.push(`User-agent: ${agent}`);
      for (const r of g.rules) lines.push(`${r.allow ? 'Allow' : 'Disallow'}: ${r.path}`);
    }
  }

  lines.push('');
  comment(lines, en
    ? `Unverified, optional. These names are not mandatory allow-list entries. ${AI_ROBOTS_TXT.title} (${AI_ROBOTS_TXT.url}) is one list they appear on, checked ${CHECKED}. It is not a vendor document. The lines stay comments, so they are not rules.`
    : `未核实，可选。这些名字不是必须放行的清单。${AI_ROBOTS_TXT.title}（${AI_ROBOTS_TXT.url}）是它们出现过的一份名单，${CHECKED} 核对。它不是厂商文档。下面保持为注释，所以不是规则。`);
  for (const u of UNVERIFIED) {
    const extra = u.inAiRobotsTxt
      ? (en ? 'Present in that ai.robots.txt snapshot.' : '在该 ai.robots.txt 快照里。')
      : (en ? 'Not in that ai.robots.txt snapshot. Still unverified.' : '不在该 ai.robots.txt 快照里。仍然未核实。');
    comment(lines, `${u.token}: ${extra}${u.note ? ' ' + u.note : ''}`);
    comment(lines, `User-agent: ${u.token}`);
    comment(lines, 'Disallow:');
  }
  if (robotsText && /crawl-delay/i.test(robotsText)) {
    lines.push('');
    comment(lines, en
      ? 'The live file uses Crawl-delay. That directive is not part of RFC 9309. Kimi documents it as an extension. This draft does not invent a delay.'
      : '线上文件用了 Crawl-delay。它不是 RFC 9309 的规则。Kimi 把它写成扩展。这份草稿不另造延迟。');
  }
  lines.push('');
  return lines.join('\n');
}

function orgJsonLd(pages, operator) {
  const home = pages.find((p) => p.role === 'home') || pages[0];
  if (!home) return null;
  const legal = operator.legalName && visibleValue(pages, operator.legalName) ? operator.legalName : null;
  const data = { '@context': 'https://schema.org', '@type': 'Organization' };
  if (legal) data.name = legal;
  else return null;
  data.url = home.finalUrl;
  const phone = pages.map((p) => p.text.match(/400[- ]?\d{3}[- ]?\d{4}|0\d{2,3}[- ]?\d{7,8}/)).find(Boolean);
  if (phone && visibleValue(pages, phone[0])) data.telephone = phone[0];
  const address = pages.map((p) => p.text.match(/地址\s*[:：]\s*([^\n。]{6,80})/)).find((m) => m);
  if (address) data.address = address[1].trim();
  return { url: home.finalUrl, data };
}

function productJsonLd(pages, operator) {
  const out = [];
  for (const product of operator.products || []) {
    if (!product.name || !visibleValue(pages, product.name)) continue;
    const page = pages.find((p) => p.text.includes(product.name) && (!product.spec || p.text.includes(product.spec)));
    if (!page) continue;
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
    };
    if (product.spec && page.text.includes(product.spec)) data.description = product.spec;
    out.push({ url: page.finalUrl, data });
  }
  return out;
}

export function buildFixPack({ pages, robotsText, robots, stance, operator, checklist, lang = 'zh', robotsReadable = true }) {
  const keyPaths = [...new Set(pages.map((p) => {
    const u = new URL(p.finalUrl);
    return u.pathname + u.search;
  }))];
  if (!keyPaths.includes('/')) keyPaths.push('/');
  const robotsTxt = draftRobots({ robotsText, robots, stance, keyPaths, lang, readable: robotsReadable });
  const jsonld = [orgJsonLd(pages, operator), ...productJsonLd(pages, operator)].filter(Boolean);
  const outlines = checklist
    .filter((row) => ['missing', 'conflict', 'image-or-pdf-only', 'absent', 'missing-on-home', 'ambiguous'].includes(row.status))
    .map((row) => ({
      field: row.field,
      status: row.status,
      missingOrConflict: row.summary,
      where: row.places?.length
        ? row.places.map((p) => `${p.pageUrl} (${p.where}${p.value ? ': ' + p.value : ''})`).join('; ')
        : (lang === 'en' ? 'No fetched page contains it in body text.' : '抽到的页面正文里没有。'),
      addOn: suggestPage(row.field, pages, lang),
    }));
  const llmsTxt = buildLlms(pages, operator, lang);
  return { robotsTxt, jsonld, outlines, llmsTxt, preview: true };
}

function suggestPage(field, pages, lang) {
  const prefer = {
    'legal-name': 'about', brand: 'about', uscc: 'about', icp: 'about',
    phone: 'contact', address: 'contact', 'product-spec': 'product',
    price: 'pricing', 'price-limits': 'pricing', credential: 'legal',
  }[field] || 'home';
  const page = pages.find((p) => p.role === prefer);
  const en = lang === 'en';
  if (!page) {
    return en
      ? `No ${prefer} page was discovered. Add the sentence on a crawlable HTML page of that type, in the body, not only in an image.`
      : `没有发现「${prefer}」这一类页面。把这句话写进该类页面的正文，不要只放在图片里，并用普通链接从首页指向它。`;
  }
  return en
    ? `Add or correct the sentence in the body of ${page.finalUrl}. Do not put it only in an image, a PDF, or JSON-LD.`
    : `写在 ${page.finalUrl} 的正文里，或改正该页已有的那一句。不要只放在图片、PDF 或 JSON-LD 里。`;
}

export function buildLlms(pages, operator, lang = 'zh') {
  const en = lang === 'en';
  const name = (operator.legalName && visibleValue(pages, operator.legalName) && operator.legalName)
    || pages.find((p) => p.title)?.title
    || pages[0]?.finalUrl
    || 'site';
  const lines = [
    `# ${name}`,
    '',
    en
      ? '> This is an index for agents. It is not a search-ranking file.'
      : '> 这是给智能体看的站点索引，不是搜索排名文件。',
    '',
    en
      ? 'Google\'s guide to generative AI features in Search, last updated 2026-07-10 UTC, says Google Search (including AI Overviews and AI Mode) does not use llms.txt. Keeping the file neither helps nor hurts visibility or rankings in Google Search, because Google Search ignores it.'
      : 'Google 面向 Search 生成式 AI 功能的说明，最后更新 2026-07-10 UTC，写明 Google Search（含 AI Overviews 与 AI Mode）不使用 llms.txt。保留这个文件对 Google Search 的可见性或排名没有帮助，也没有伤害，因为 Google Search 会忽略它。',
    'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide',
    '',
    en
      ? `As of ${CHECKED}, this tool has not found a public document from Baidu, ByteDance, Moonshot (Kimi), Tencent, or Alibaba saying they read llms.txt. No public statement is not proof they ignore it.`
      : `截至 ${CHECKED}，本工具没有找到百度、字节跳动、月之暗面（Kimi）、腾讯或阿里的公开文档写明它们会读取 llms.txt。没有公开说明，不等于已经证明它们不读。`,
    '',
    '## Pages',
    '',
  ];
  const labels = {
    home: en ? 'Home' : '首页',
    about: en ? 'About' : '关于',
    product: en ? 'Products' : '产品',
    pricing: en ? 'Pricing' : '价格',
    docs: en ? 'Docs' : '文档',
    news: en ? 'News' : '新闻',
    contact: en ? 'Contact' : '联系',
    legal: en ? 'Credentials' : '资质',
  };
  for (const page of pages) {
    const snippet = (page.text || '').slice(0, 80).replace(/\s+/g, ' ').trim();
    const bit = snippet || (en ? 'No body text in the raw HTML.' : '原始 HTML 没有抽出正文。');
    const name = page.title || labels[page.role] || page.role;
    lines.push(`- [${name}](${page.finalUrl}): ${bit}`);
  }
  lines.push('');
  return lines.join('\n');
}

export function outlinesMarkdown(outlines, lang = 'zh') {
  const en = lang === 'en';
  if (!outlines.length) {
    return en
      ? 'No missing sentence or cross-page conflict was found in the fetched pages.\n'
      : '抽到的页面里没有待补的句子，也没有跨页冲突。\n';
  }
  const lines = [en ? '# Rewrite outlines' : '# 逐页改写提纲', '',
    en ? 'Each item is a gap. It is not a draft article.' : '每一条是缺口，不是代写的文章。', ''];
  for (const item of outlines) {
    lines.push(`## ${item.field}`);
    lines.push('');
    lines.push(en ? `- What is missing or in conflict: ${item.missingOrConflict}` : `- 缺的句子或冲突：${item.missingOrConflict}`);
    lines.push(en ? `- Where it shows up now: ${item.where}` : `- 现在出现在：${item.where}`);
    lines.push(en ? `- Where to put the correction: ${item.addOn}` : `- 补在哪：${item.addOn}`);
    lines.push('');
  }
  return lines.join('\n');
}
