// Chinese report by default. The internal score is not rendered.
// SPDX-License-Identifier: MIT

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { outlinesMarkdown } from './fixpack.mjs';

function stanceText(stance, lang) {
  if (lang === 'en') {
    if (stance === 'allow') return 'Operator chose to allow training and dataset crawlers on public pages.';
    if (stance === 'search-fetch') return 'Operator chose to allow search-index and user-fetch crawlers, and to disallow training and dataset crawlers.';
    if (stance === 'unchanged') return 'Operator chose to leave training rules unchanged.';
    return 'Operator has not chosen. The draft does not allow-all or block-all training crawlers. Consequences of each choice are written in the robots preview.';
  }
  if (stance === 'allow') return '操作者选择允许训练爬虫和开放抓取库抓取公开页。';
  if (stance === 'search-fetch') return '操作者选择放行搜索索引和用户触发抓取，并禁止训练爬虫与开放抓取库。';
  if (stance === 'unchanged') return '操作者选择训练规则保持原样。';
  return '操作者还没有选择。草稿不会把训练爬虫一律放行或一律禁止。允许、只放行搜索与用户触发、保持原样，各自的后果写在 robots 预览里。';
}

export function formatMarkdown(result, retest = null) {
  const en = result.lang === 'en';
  const lines = [];
  lines.push(en ? `# Crawler-view report: ${result.domain}` : `# 官网爬虫视角报告：${result.domain}`);
  lines.push('');
  lines.push(en ? `Checked at: ${result.ranAt} (Asia/Shanghai)` : `检查时间：${result.ranAt}（Asia/Shanghai）`);
  lines.push(en ? `Final homepage: ${result.finalHome || result.root}` : `首页最终地址：${result.finalHome || result.root}`);
  lines.push('');
  lines.push(result.summary);
  lines.push('');
  lines.push(en ? '## What this site can change' : '## 官网改得了什么');
  lines.push('');
  lines.push(result.boundary.canChange);
  lines.push('');
  lines.push(en ? '## What this site cannot change' : '## 官网改不了什么');
  lines.push('');
  lines.push(result.boundary.cannotChange);
  lines.push('');
  lines.push(en ? '## Training-crawler choice' : '## 训练爬虫立场');
  lines.push('');
  lines.push(stanceText(result.trainingStance, result.lang));
  lines.push('');
  lines.push(en ? '## Which pages were found' : '## 发现了哪些页面');
  lines.push('');
  lines.push(en
    ? `Homepage links in scope: ${result.discovery.homepageLinks}. Sitemap URLs read: ${result.discovery.sitemapUrls}. Pages fetched: ${result.discovery.fetched}. Docs subdomains are in scope. About, contact, and legal links on the same registrable domain are in scope. Other subdomains are not.`
    : `范围内的首页链接：${result.discovery.homepageLinks}。读到的 sitemap URL：${result.discovery.sitemapUrls}。实际抓取：${result.discovery.fetched} 页。文档子域在范围内。同一个可注册域名上的关于、联系、资质链接也在范围内。其他子域不在。`);
  if (result.rolesMissing?.length) {
    lines.push('');
    lines.push(en
      ? `Not discovered: ${result.rolesMissing.join(', ')}.`
      : `没有发现：${result.rolesMissing.join('、')}。`);
  }
  lines.push('');
  lines.push(en ? '## Page by page' : '## 逐页');
  lines.push('');
  for (const page of result.pages) {
    lines.push(en ? `### ${page.roleLabel}: ${page.finalUrl}` : `### ${page.roleLabel}：${page.finalUrl}`);
    lines.push('');
    lines.push(en
      ? `- Status: ${page.status}. Redirects: ${page.redirects.length}. JavaScript shell: ${page.jsShell ? 'yes' : 'no'}. JavaScript challenge: ${page.challenge ? 'yes' : 'no'}. Visible characters: ${page.textChars}. noindex: ${page.noindex ? 'yes' : 'no'}.`
      : `- 状态 ${page.status}。跳转 ${page.redirects.length} 次。JavaScript 空壳：${page.jsShell ? '是' : '否'}。JS 挑战页：${page.challenge ? '是' : '否'}。正文约 ${page.textChars} 字。noindex：${page.noindex ? '有' : '无'}。`);
    if (page.redirects.length) {
      lines.push(en
        ? `- Redirect chain: ${page.redirects.map((r) => `${r.status} ${r.url}`).join(' → ')} → ${page.finalUrl}`
        : `- 跳转链：${page.redirects.map((r) => `${r.status} ${r.url}`).join(' → ')} → ${page.finalUrl}`);
    }
    if (page.canonical) lines.push(en ? `- Canonical: ${page.canonical}` : `- canonical：${page.canonical}`);
    if (page.title) lines.push(en ? `- Title: ${page.title}` : `- 标题：${page.title}`);
    const bit = (page.text || '').slice(0, 160);
    lines.push(en ? `- Text extracted from raw HTML: ${bit || '(none)'}` : `- 从原始 HTML 抽出的正文：${bit || '（没有）'}`);
    lines.push('');
  }

  lines.push(en ? '## Entity and fact checklist' : '## 主体与事实清单');
  lines.push('');
  lines.push(en
    ? 'Operator-supplied names, codes, and prices are used only to check the page. They are not copied into JSON-LD unless the same string is in the visible body.'
    : '操作者提供的名称、代码和价格只用来核对，正文里没有的句子不会写进 JSON-LD。');
  lines.push('');
  for (const row of result.checklist) {
    const places = (row.places || []).map((p) => `${p.where} ${p.pageUrl}${p.value ? `「${p.value}」` : ''}`).join('；');
    lines.push(`- **${row.label}**（${row.status}）${row.summary}${places ? (en ? ` Where: ${places}` : ` 位置：${places}`) : ''}`);
  }
  lines.push('');

  lines.push(en ? '## Evidence' : '## 证据');
  lines.push('');
  const shown = result.findings.filter((f) => f.severity !== 'pass');
  if (!shown.length) lines.push(en ? 'No warnings or failures in the fetched set.' : '抽到的页面没有警告或失败项。');
  for (const f of shown) {
    const ev = f.evidence || {};
    const req = ev.request || ev.requests?.[0];
    lines.push(`- **${f.severity}** ${f.summary}`);
    if (req) {
      lines.push(en
        ? `  - Request: ${req.method || 'GET'} ${req.url} → ${req.status ?? req.error} (final ${req.finalUrl || ''})`
        : `  - 请求：${req.method || 'GET'} ${req.url} → ${req.status ?? req.error}（最终 ${req.finalUrl || ''}）`);
    }
    if (ev.excerpt) lines.push(en ? `  - Excerpt: ${ev.excerpt}` : `  - 摘录：${ev.excerpt}`);
  }
  lines.push('');

  lines.push(en ? '## Fix pack (preview only)' : '## 修复包（仅预览）');
  lines.push('');
  lines.push(en
    ? 'Nothing here has been published. JSON-LD below uses only strings found in visible body text.'
    : '这里没有发布到网站。下面的 JSON-LD 只用正文里已经看得见的字符串。');
  lines.push('');
  if (result.fixpack) {
    lines.push(en ? '### Rewrite outlines' : '### 改写提纲');
    lines.push('');
    lines.push(outlinesMarkdown(result.fixpack.outlines, result.lang));
    lines.push(en ? '### robots.txt draft' : '### robots.txt 草稿');
    lines.push('');
    lines.push('```');
    lines.push(result.fixpack.robotsTxt.trimEnd());
    lines.push('```');
    lines.push('');
    lines.push(en ? '### JSON-LD' : '### JSON-LD');
    lines.push('');
    if (!result.fixpack.jsonld.length) {
      lines.push(en
        ? 'No Organization or Product object: the legal name or product name was not in visible body text, so nothing was invented.'
        : '没有 Organization 或 Product：法定名称或产品名不在可见正文里，所以没有编造。');
    } else {
      lines.push('```json');
      lines.push(JSON.stringify(result.fixpack.jsonld, null, 2));
      lines.push('```');
    }
    lines.push('');
    lines.push(en ? '### llms.txt' : '### llms.txt');
    lines.push('');
    lines.push('```');
    lines.push(result.fixpack.llmsTxt.trimEnd());
    lines.push('```');
    lines.push('');
  }

  if (retest) {
    lines.push(en ? '## Retest against the previous failures' : '## 对照上次的失败项');
    lines.push('');
    lines.push(en
      ? `Baseline: ${retest.baselineRanAt || '(no timestamp)'}. Cleared: ${retest.cleared}. Still failing: ${retest.stillFailing}. Not observed again: ${retest.notObserved}. A missing item is not a fix.`
      : `基线：${retest.baselineRanAt || '（没有时间）'}。已消失：${retest.cleared}。仍失败：${retest.stillFailing}。这次没再抽到：${retest.notObserved}。没抽到不等于修好。`);
    lines.push('');
    for (const item of retest.items) {
      lines.push(`- ${item.status} \`${item.id}\` ${item.summary}`);
    }
    if (retest.added?.length) {
      lines.push('');
      lines.push(en ? 'New failures:' : '新的失败项：');
      for (const item of retest.added) lines.push(`- ${item.severity} \`${item.id}\` ${item.summary}`);
    }
    lines.push('');
  }

  lines.push(en
    ? 'Readable HTML is not a mention, a recommendation, or a citation.'
    : '读得到原文，不是被提及，不是被推荐，也不是被引用。');
  lines.push('');
  return lines.join('\n');
}

export function writeRun(dir, result, retest = null) {
  mkdirSync(dir, { recursive: true });
  const markdown = formatMarkdown(result, retest);
  writeFileSync(join(dir, 'report.md'), markdown);
  const evidence = { ...result, retest: retest || null };
  writeFileSync(join(dir, 'evidence.json'), JSON.stringify(evidence, null, 2));
  if (result.fixpack) {
    const pack = join(dir, 'fix-pack');
    mkdirSync(pack, { recursive: true });
    const note = result.lang === 'en'
      ? 'Preview only. These files were not published to the site.\n'
      : '仅预览。这些文件没有发布到网站。\n';
    const previewNote = result.lang === 'en'
      ? `${note}The loop follows the preview-only step of Auriti-Labs/geo-optimizer-skill \`geo fix\` (dry-run is their default). This pack has no apply switch and is not published.\nCategories: robots.txt, llms.txt, schema/, content/.\n`
      : `${note}修复包只做到预览。做法对照 Auriti-Labs/geo-optimizer-skill 的 \`geo fix\`：对方默认是 dry-run，确认后才写入。这里没有发布开关。\n分四类：robots.txt、llms.txt、schema/、content/。不采用对方的爬虫权重和 0–100 分。\n`;
    writeFileSync(join(pack, 'README.md'), previewNote);
    writeFileSync(join(pack, 'robots.txt'), result.fixpack.robotsTxt);
    writeFileSync(join(pack, 'llms.txt'), result.fixpack.llmsTxt);
    mkdirSync(join(pack, 'content'), { recursive: true });
    mkdirSync(join(pack, 'schema'), { recursive: true });
    writeFileSync(join(pack, 'content', 'outlines.md'), outlinesMarkdown(result.fixpack.outlines, result.lang));
    writeFileSync(join(pack, 'schema', 'jsonld.json'), JSON.stringify(result.fixpack.jsonld, null, 2));
  }
  return { markdown, dir };
}
