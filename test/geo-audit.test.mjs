import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { isAllowed, parseRobots } from '../cli/robots.mjs';
import { AI_ROBOTS_TXT_CHECKED, CRAWLERS, UNVERIFIED, byToken } from '../cli/crawlers.mjs';
import { auditSite, registrableDomain } from '../cli/site-audit.mjs';
import { formatMarkdown } from '../cli/report.mjs';
import { compareRuns } from '../cli/retest.mjs';
import { main } from '../cli/geo-audit.mjs';

test('registrable domain keeps multi-part suffixes and IP hosts', () => {
  assert.equal(registrableDomain('www.example.com.cn'), 'example.com.cn');
  assert.equal(registrableDomain('docs.example.com'), 'example.com');
  assert.equal(registrableDomain('127.0.0.1'), '127.0.0.1');
});

test('RFC 9309 groups, longest path, and Allow on a tie', () => {
  const r = parseRobots('User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nUser-agent: OAI-SearchBot\nDisallow: /private/\nAllow: /private/public\n\nSitemap: https://x/s.xml');
  assert.equal(isAllowed(r, 'Googlebot', '/a'), false);
  assert.equal(isAllowed(r, 'OAI-SearchBot', '/a'), true);
  assert.equal(isAllowed(r, 'GPTBot', '/private/x'), false);
  assert.equal(isAllowed(r, 'GPTBot', '/private/public/y'), true);
  assert.equal(r.sitemaps[0], 'https://x/s.xml');
});

test('RFC 9309 * and $ and percent-encoding', () => {
  const r = parseRobots('User-agent: *\nDisallow: /*.pdf$\nDisallow: /search?\n');
  assert.equal(isAllowed(r, 'Bingbot', '/a.pdf'), false);
  assert.equal(isAllowed(r, 'Bingbot', '/a.pdf?x=1'), true);
  assert.equal(isAllowed(r, 'Bingbot', '/search?q=1'), false);
  assert.equal(isAllowed(r, 'Bingbot', '/searching'), true);
  const encoded = parseRobots('User-agent: *\nDisallow: /私有/\nDisallow: /%7Euser/\n');
  assert.equal(isAllowed(encoded, 'Googlebot', new URL('https://x/私有/a').pathname), false);
  assert.equal(isAllowed(encoded, 'Googlebot', '/~user/page'), false);
  assert.equal(isAllowed(encoded, 'Googlebot', '/公开/a'), true);
});

test('ai-crawler-checker cases: tie, empty disallow, grouped agents', () => {
  const tie = parseRobots('User-agent: *\nDisallow: /page\nAllow: /page\n');
  assert.equal(isAllowed(tie, 'ClaudeBot', '/page'), true);
  const empty = parseRobots('User-agent: *\nDisallow:\n');
  assert.equal(isAllowed(empty, 'CCBot', '/anything'), true);
  const grouped = parseRobots('User-agent: GPTBot\nUser-agent: CCBot\nDisallow: /\n');
  assert.equal(isAllowed(grouped, 'GPTBot', '/'), false);
  assert.equal(isAllowed(grouped, 'CCBot', '/'), false);
  assert.equal(isAllowed(grouped, 'ClaudeBot', '/'), true);
  const comments = parseRobots('# hello\nUser-agent: * # all\nDisallow: /tmp # temp\nSitemap: https://x.com/sitemap.xml\n');
  assert.equal(isAllowed(comments, 'GPTBot', '/tmp/a'), false);
  assert.equal(comments.sitemaps[0], 'https://x.com/sitemap.xml');
});

test('ai.robots.txt extract matches the registry and is not an allow list', () => {
  const file = JSON.parse(readFileSync('third-party/ai-robots-txt/checked-names.json', 'utf8'));
  assert.deepEqual(AI_ROBOTS_TXT_CHECKED.present, file.present);
  assert.deepEqual(AI_ROBOTS_TXT_CHECKED.absent, file.absent);
  assert.equal(AI_ROBOTS_TXT_CHECKED.bytespiderUpstreamFunction, file.upstreamFunction.Bytespider);
  assert.equal(byToken('Bytespider').role, 'search-index');
});

test('llms.txt preview follows the H1, blockquote, and link-list shape', async () => {
  const shell = '<!doctype html><html><body><div id="root"></div></body></html>';
  const result = await auditSite('acme.example', {
    fetchImpl: fixtureFetch(siteMap(shell)),
    operator,
    probe: false,
    now: '2026-11-29T21:40:00+08:00',
  });
  const text = result.fixpack.llmsTxt;
  assert.match(text, /^# /);
  assert.match(text, /^> /m);
  assert.match(text, /^## /m);
  assert.match(text, /^- \[[^\]]+\]\(https?:\/\/[^)]+\): /m);
  assert.match(text, /2026-07-10/);
  assert.doesNotMatch(text, /^## .*排名/m);
});

test('Baiduspider-render uses its own group, not Baiduspider', () => {
  const r = parseRobots('User-agent: Baiduspider\nDisallow: /\n\nUser-agent: Baiduspider-render\nAllow: /\n');
  assert.equal(isAllowed(r, 'Baiduspider', '/'), false);
  assert.equal(isAllowed(r, 'Baiduspider-render', '/'), true);
  const prefix = parseRobots('User-agent: Baiduspider\nDisallow: /\n');
  assert.equal(isAllowed(prefix, 'Baiduspider-render', '/'), false);
});

test('registry keeps unverified names out of the verified list', () => {
  const tokens = new Set(CRAWLERS.map((c) => c.token));
  assert.equal(byToken('Bytespider').role, 'search-index');
  assert.ok(tokens.has('Baiduspider-render'));
  assert.equal(byToken('KimiBot').role, 'training');
  assert.equal(byToken('Kimi-SearchBot').role, 'search-index');
  assert.equal(byToken('Kimi-User').role, 'user-fetch');
  assert.equal(byToken('Google-Extended').httpUa, null);
  for (const name of ['DoubaoBot', 'DeepSeekBot', 'QwenBot', 'YiyanBot', 'YuanbaoBot']) {
    assert.equal(tokens.has(name), false, name);
    assert.ok(UNVERIFIED.some((u) => u.token === name));
  }
  assert.equal(UNVERIFIED.find((u) => u.token === 'YuanbaoBot').inAiRobotsTxt, false);
  assert.equal(UNVERIFIED.find((u) => u.token === 'DoubaoBot').inAiRobotsTxt, true);
});

function page(body, extra = {}) {
  return { status: extra.status || 200, body, headers: { 'content-type': 'text/html; charset=utf-8' }, ...extra };
}

function siteMap(productBody) {
  const home = `<!doctype html><html lang="zh"><head><title>启明科技</title></head><body>
    <a href="/about">关于我们</a>
    <a href="/product">产品</a>
    <a href="/pricing">价格</a>
    <a href="/contact">联系</a>
    <a href="/legal">资质</a>
    <a href="https://docs.acme.example/guide">帮助文档</a>
    <a href="javascript:void(0)">点我</a>
    <p>公司名称：启明有限公司。客服电话 400-800-1234。标准版 99 元/年。</p>
  </body></html>`;
  const about = `<!doctype html><html lang="zh"><head><title>关于启明</title></head><body>
    <p>法定名称：启明科技（上海）有限公司。品牌启明。</p>
    <p>地址：上海市浦东新区张江路 100 号。</p>
    <p>沪ICP备12345678号-1</p>
    <img alt="统一社会信用代码 91310000MA1FL2XW3P" src="/license.png">
  </body></html>`;
  const pricing = `<!doctype html><html lang="zh"><body><h1>价格</h1>
    <p>标准版 199 元/年，不含实施费，最少购买 1 年。</p></body></html>`;
  const contact = `<!doctype html><html lang="zh"><body><p>电话：400-800-1234</p></body></html>`;
  const legal = `<!doctype html><html lang="zh"><body>
    <p>增值电信业务经营许可证 沪B2-20240001，有效期至 2027-12-31。</p>
    <p>销售热线 021-55556666。</p>
    <a href="/license.pdf">营业执照扫描件</a>
  </body></html>`;
  const docs = `<!doctype html><html lang="zh"><body><h1>接入文档</h1>
    <p>启明协作支持私有化部署，规格以合同为准。</p></body></html>`;
  const news = `<!doctype html><html lang="zh"><body><h1>公告</h1><p>2026 年产品更新说明。</p></body></html>`;
  const robots = `User-agent: *\nAllow: /\n\nUser-agent: Baiduspider\nDisallow: /product\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: https://acme.example/sitemap.xml\n`;
  const sitemap = `<?xml version="1.0"?><urlset>
    <url><loc>https://acme.example/</loc></url>
    <url><loc>https://acme.example/about</loc></url>
    <url><loc>https://acme.example/news/notice</loc></url>
    <url><loc>https://docs.acme.example/guide</loc></url>
  </urlset>`;
  return {
    'https://acme.example/': page(home, {
      uaStatus: { Bytespider: 403 },
    }),
    'https://acme.example/about': page(about),
    'https://acme.example/product': page(productBody),
    'https://acme.example/pricing': page(pricing),
    'https://acme.example/contact': page(contact),
    'https://acme.example/legal': page(legal),
    'https://acme.example/news/notice': page(news),
    'https://acme.example/robots.txt': page(robots, { headers: { 'content-type': 'text/plain' } }),
    'https://acme.example/sitemap.xml': page(sitemap, { headers: { 'content-type': 'application/xml' } }),
    'https://docs.acme.example/guide': page(docs),
  };
}

function fixtureFetch(map) {
  return async (url, init) => {
    const u = new URL(url);
    const path = u.pathname === '/' ? '/' : u.pathname.replace(/\/$/, '');
    const hit = map[u.origin + path];
    const ua = init?.headers?.['user-agent'] || '';
    if (!hit) return new Response('missing', { status: 404, headers: { 'content-type': 'text/plain' } });
    if (hit.uaStatus) {
      for (const [needle, status] of Object.entries(hit.uaStatus)) {
        if (ua.includes(needle)) return new Response('blocked', { status, headers: { 'content-type': 'text/html' } });
      }
    }
    return new Response(hit.body, { status: hit.status || 200, headers: hit.headers });
  };
}

const operator = {
  legalName: '启明科技（上海）有限公司',
  brand: '启明',
  uscc: '91310000MA1FL2XW3P',
  products: [{ name: '启明协作', spec: '支持私有化部署' }],
  prices: ['不含实施费'],
};

test('site audit records crawler-view evidence and does not lead with a score', async () => {
  const shell = '<!doctype html><html><body><div id="root"></div></body></html>';
  const result = await auditSite('acme.example', {
    fetchImpl: fixtureFetch(siteMap(shell)),
    operator,
    now: '2026-11-29T21:40:00+08:00',
    probe: true,
  });
  assert.equal(result.trainingStance, null);
  assert.ok(result.pages.some((p) => p.role === 'docs' && p.finalUrl.includes('docs.acme.example')));
  assert.ok(result.pages.some((p) => p.role === 'news'));
  assert.ok(result.findings.some((f) => f.id.startsWith('js-shell:') && f.severity === 'critical' && f.evidence.request));
  assert.ok(result.findings.some((f) => f.id.includes('Baiduspider') && f.id.includes('/product') && f.severity === 'fail'));
  assert.ok(result.findings.some((f) => f.id.includes('waf:') && f.id.includes('Bytespider') && f.severity === 'critical'));
  const uscc = result.checklist.find((r) => r.field === 'uscc');
  assert.equal(uscc.status, 'image-or-pdf-only');
  assert.equal(result.checklist.find((r) => r.field === 'price').status, 'conflict');
  assert.equal(result.checklist.find((r) => r.field === 'phone').status, 'conflict');
  assert.equal(result.checklist.find((r) => r.field === 'legal-name').status, 'conflict');
  assert.equal(result.checklist.find((r) => r.field === 'product-spec').status, 'present-in-body');
  assert.match(result.summary, /不能写成/);
  const md = formatMarkdown(result);
  assert.match(md, /不能写成/);
  assert.doesNotMatch(md, /得分|\/100|internal/);
  assert.match(md, /元宝/);
  assert.match(md, /2026-07-10/);
  const active = result.fixpack.robotsTxt.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
  assert.equal(active.some((l) => /DoubaoBot|DeepSeekBot|QwenBot|YiyanBot|YuanbaoBot/.test(l)), false);
  assert.match(result.fixpack.robotsTxt, /User-agent: Bytespider/);
  assert.match(result.fixpack.robotsTxt, /User-agent: Baiduspider-render/);
  const trainingAt = result.fixpack.robotsTxt.indexOf('训练爬虫');
  const byteAt = result.fixpack.robotsTxt.indexOf('User-agent: Bytespider');
  assert.ok(byteAt > -1 && byteAt < trainingAt);
  assert.equal(active.some((l) => l.includes('KimiBot')), false);
  assert.ok(active.some((l) => l.toLowerCase().includes('user-agent: gptbot')));
  assert.equal(JSON.stringify(result.fixpack.jsonld).includes('91310000MA1FL2XW3P'), false);
  assert.match(JSON.stringify(result.fixpack.jsonld), /启明科技（上海）有限公司/);
  assert.ok(result.findings.filter((f) => f.severity === 'critical' || f.severity === 'fail').every((f) => f.evidence?.excerpt && (f.evidence.request || f.evidence.requests)));
});

test('omitted training stance does not become allow-all or block-all', async () => {
  const open = '<!doctype html><html><body><p>启明协作支持私有化部署。产品说明超过五十字，所以不是空壳页面，这里补上足够的正文给爬虫读。</p></body></html>';
  const allowed = await auditSite('acme.example', {
    fetchImpl: fixtureFetch(siteMap(open)),
    operator,
    training: 'search-fetch',
    probe: false,
    now: '2026-11-29T21:41:00+08:00',
  });
  const lines = allowed.fixpack.robotsTxt.split('\n').filter((l) => !l.trim().startsWith('#'));
  const kimi = lines.findIndex((l) => l === 'User-agent: KimiBot');
  assert.ok(kimi > -1);
  assert.equal(lines[kimi + 1], 'Disallow: /');
  const bytes = lines.findIndex((l) => l === 'User-agent: Bytespider');
  assert.ok(bytes > -1 && bytes < kimi);
  assert.match(lines[bytes + 1], /Allow: \//);
});

test('a second run compares previous failures item by item', async () => {
  const shell = '<!doctype html><html><body><div id="root"></div></body></html>';
  const open = '<!doctype html><html><body><p>启明协作支持私有化部署。产品说明写在原始 HTML 里，超过五十字，爬虫不用执行 JavaScript 也能读到这一段产品介绍。</p></body></html>';
  const before = await auditSite('acme.example', { fetchImpl: fixtureFetch(siteMap(shell)), operator, probe: false, now: '2026-11-29T21:40:00+08:00' });
  const after = await auditSite('acme.example', { fetchImpl: fixtureFetch(siteMap(open)), operator, probe: false, now: '2026-11-29T22:00:00+08:00' });
  const diff = compareRuns(before, after);
  const shellItem = diff.items.find((i) => i.id.includes('js-shell:') && i.id.includes('/product'));
  assert.equal(shellItem.status, 'cleared');
  const price = diff.items.find((i) => i.id === 'fact:price');
  assert.equal(price.status, 'still-failing');
  const missing = compareRuns(before, { findings: [] });
  assert.equal(missing.items.find((i) => i.id === shellItem.id).status, 'not-observed');
});

test('CLI writes a preview pack and fails only on critical evidence', async () => {
  const shell = '<!doctype html><html><body><div id="root"></div></body></html>';
  const dir = mkdtempSync(join(tmpdir(), 'geo-audit-'));
  let out = '';
  const code = await main(['acme.example', '--out', dir, '--fail-on-critical', '--legal-name', '启明科技（上海）有限公司', '--brand', '启明', '--no-probe'], {
    fetchImpl: fixtureFetch(siteMap(shell)),
    now: '2026-11-29T21:45:00+08:00',
    stdout: (s) => { out += s; },
    stderr: () => {},
  });
  assert.equal(code, 1);
  assert.match(out, /不能写成/);
  assert.match(readFileSync(join(dir, 'fix-pack', 'README.md'), 'utf8'), /仅预览/);
  assert.match(readFileSync(join(dir, 'fix-pack', 'llms.txt'), 'utf8'), /不是搜索排名文件/);
  const saved = JSON.parse(readFileSync(join(dir, 'evidence.json'), 'utf8'));
  assert.equal(saved.schema, 'geo-doctor.site-audit/1');
  const again = await main(['acme.example', '--baseline', join(dir, 'evidence.json'), '--json', '--no-probe'], {
    fetchImpl: fixtureFetch(siteMap(shell)),
    now: '2026-11-29T21:50:00+08:00',
    stdout: (s) => { out = s; },
    stderr: () => {},
  });
  assert.equal(again, 0);
  const parsed = JSON.parse(out);
  assert.ok(parsed.retest.items.some((i) => i.status === 'still-failing'));
});
