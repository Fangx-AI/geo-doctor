// Replays the 2026-11-29 site-audit fixture. Saved HTML only; no live fetch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { auditSite } from '../cli/site-audit.mjs';
import { isRobotsHtmlShell, sitewideQueryDisallows, parseRobots } from '../cli/robots.mjs';
import { emptyMountId, isJsShell, jsChallengeMarker } from '../cli/html.mjs';

const EVIDENCE = 'evals/site-audit/evidence';

function text(path) {
  return readFileSync(path);
}

function replay(entries) {
  const map = new Map(entries);
  return async (url) => {
    const u = new URL(url);
    const path = u.pathname.length > 1 && u.pathname.endsWith('/') ? u.pathname.slice(0, -1) : u.pathname;
    const hit = map.get(u.origin + u.pathname) || map.get(u.origin + path) || map.get(`${u.origin}${path}/`);
    if (!hit) return new Response('not in the saved fixture', { status: 404, headers: { 'content-type': 'text/plain' } });
    if (hit.location) {
      return new Response('', { status: hit.status || 302, headers: { location: hit.location } });
    }
    return new Response(hit.body, { status: hit.status || 200, headers: hit.headers || { 'content-type': 'text/html; charset=utf-8' } });
  };
}

function page(file, extra = {}) {
  return { body: text(file), ...extra };
}

function finding(result, pred) {
  const hit = result.findings.find(pred);
  assert.ok(hit, `missing finding among ${result.findings.filter((f) => f.severity !== 'pass').map((f) => f.id).slice(0, 12).join(', ')}`);
  assert.ok(hit.evidence?.excerpt, hit.id);
  assert.ok(hit.evidence.request || hit.evidence.requests, hit.id);
  return hit;
}

test('query-string Disallow is the *?* shape, not a tracking-parameter rule', () => {
  const lenovo = parseRobots(readFileSync(`${EVIDENCE}/pages/www.lenovo.com.cn__robots.txt.raw`, 'utf8'));
  const chanjet = parseRobots(readFileSync(`${EVIDENCE}/pages/www.chanjet.com__robots.txt.raw`, 'utf8'));
  const dji = parseRobots(readFileSync(`${EVIDENCE}/pages/www.dji.com__robots.txt.raw`, 'utf8'));
  assert.deepEqual(sitewideQueryDisallows(lenovo), ['*?*']);
  assert.deepEqual(sitewideQueryDisallows(chanjet), ['/*?*']);
  assert.deepEqual(sitewideQueryDisallows(dji), []);
});

test('saved shells, challenge page, and HTML robots are classified apart', () => {
  const inovance = readFileSync(`${EVIDENCE}/pages/www.inovance.com__root.raw`, 'utf8');
  const next = readFileSync(`${EVIDENCE}/probes/www.jushuitan.com.html`, 'utf8');
  const challenge = readFileSync(`${EVIDENCE}/probes/www.hikvision.com.html`, 'utf8');
  const robotsHtml = readFileSync(`${EVIDENCE}/pages/www.jushuitan.com__robots.txt.raw`, 'utf8');
  assert.equal(emptyMountId(inovance), 'app');
  assert.equal(isJsShell(inovance), true);
  assert.equal(jsChallengeMarker(inovance), null);
  assert.equal(emptyMountId(next), '__next');
  assert.equal(isJsShell(next), true);
  assert.equal(jsChallengeMarker(challenge), 'EOJsChallengeSDK');
  assert.equal(isRobotsHtmlShell(robotsHtml, 'text/html'), true);
  assert.equal(isRobotsHtmlShell('User-agent: *\nDisallow: /cache/\n', 'text/html'), false);
});

test('inovance #app shell and missing registration fields', async () => {
  const result = await auditSite('www.inovance.com', {
    fetchImpl: replay([
      ['https://www.inovance.com/', page(`${EVIDENCE}/pages/www.inovance.com__root.raw`)],
      ['https://www.inovance.com/robots.txt', page(`${EVIDENCE}/pages/www.inovance.com__robots.txt.raw`, { headers: { 'content-type': 'text/plain' } })],
    ]),
    probe: false,
    now: '2026-11-29T21:49:21+08:00',
  });
  const shell = finding(result, (f) => f.id.startsWith('js-shell:') && f.severity === 'critical');
  assert.match(shell.summary, /#app/);
  assert.equal(result.findings.some((f) => f.id.startsWith('js-challenge:')), false);
  const legal = result.checklist.find((r) => r.field === 'legal-name');
  assert.equal(legal.status, 'absent');
  assert.equal(result.checklist.find((r) => r.field === 'uscc').status, 'absent');
  assert.equal(result.checklist.find((r) => r.field === 'icp').status, 'not-observed');
});

test('jushuitan Next shell and robots.txt that is HTML', async () => {
  const result = await auditSite('www.jushuitan.com', {
    fetchImpl: replay([
      ['https://www.jushuitan.com/', page(`${EVIDENCE}/probes/www.jushuitan.com.html`)],
      ['https://www.jushuitan.com/robots.txt', page(`${EVIDENCE}/pages/www.jushuitan.com__robots.txt.raw`, { headers: { 'content-type': 'text/html' } })],
    ]),
    probe: false,
    now: '2026-11-29T21:47:20+08:00',
  });
  const shell = finding(result, (f) => f.id.startsWith('js-shell:') && f.severity === 'critical');
  assert.match(shell.summary, /#__next/);
  const robots = finding(result, (f) => f.id.startsWith('robots-html:') && f.severity === 'critical');
  assert.match(robots.evidence.excerpt, /<!DOCTYPE html>/);
  assert.equal(result.findings.some((f) => f.severity === 'pass' && f.summary.includes('可以抓取') && f.id.includes('robots:')), false);
});

test('hikvision JS challenge is not reported as an empty SPA shell', async () => {
  const result = await auditSite('www.hikvision.com', {
    fetchImpl: replay([
      ['https://www.hikvision.com/', { status: 302, location: 'https://www.hikvision.com/cn/' }],
      ['https://www.hikvision.com/cn/', page(`${EVIDENCE}/probes/www.hikvision.com.html`)],
      ['https://www.hikvision.com/cn', page(`${EVIDENCE}/probes/www.hikvision.com.html`)],
      ['https://www.hikvision.com/robots.txt', page(`${EVIDENCE}/pages/www.hikvision.com__robots.txt.raw`, { headers: { 'content-type': 'text/plain' } })],
    ]),
    probe: false,
    now: '2026-11-29T21:36:47+08:00',
  });
  const challenge = finding(result, (f) => f.id.startsWith('js-challenge:') && f.severity === 'critical');
  assert.match(challenge.summary, /EOJsChallengeSDK/);
  assert.match(challenge.summary, /robots\.txt/);
  assert.equal(result.findings.some((f) => f.id.startsWith('js-shell:') && f.severity === 'critical'), false);
  assert.equal(result.findings.some((f) => f.id.startsWith('robots-html:')), false);
});

test('catl robots.txt 500 is not treated as allow-all', async () => {
  const result = await auditSite('www.catl.com', {
    fetchImpl: replay([
      ['https://www.catl.com/', page(`${EVIDENCE}/probes/www.catl.com.html`)],
      ['https://www.catl.com/robots.txt', { status: 302, location: 'http://www.catl.com/404/' }],
      ['http://www.catl.com/404/', { status: 500, body: '', headers: { 'content-type': 'text/plain' } }],
    ]),
    probe: false,
    now: '2026-11-29T21:46:57+08:00',
  });
  const robots = finding(result, (f) => f.id.startsWith('robots-unreadable:') && f.severity === 'critical');
  assert.match(robots.summary, /500/);
  assert.equal(robots.evidence.request.status, 500);
  assert.equal(result.checklist.find((r) => r.field === 'uscc').status, 'absent');
  assert.match(result.fixpack.robotsTxt, /不是可用的规则文件/);
});

test('lenovo recorded findings from the saved homepage, about page, and robots.txt', async () => {
  const result = await auditSite('www.lenovo.com.cn', {
    fetchImpl: replay([
      ['https://www.lenovo.com.cn/', page(`${EVIDENCE}/probes/www.lenovo.com.cn.html`)],
      ['https://www.lenovo.com.cn/robots.txt', page(`${EVIDENCE}/pages/www.lenovo.com.cn__robots.txt.raw`, { headers: { 'content-type': 'text/plain' } })],
      ['http://appserver.lenovo.com.cn/About/Introduction.html', { status: 500, body: '', headers: { 'content-type': 'text/plain' } }],
      ['https://brand.lenovo.com.cn/about/indroduction.html', page(`${EVIDENCE}/pages/brand.lenovo.com.cn__about_indroduction.html.raw`)],
    ]),
    probe: false,
    maxPages: 8,
    now: '2026-11-29T21:48:27+08:00',
  });
  const title = finding(result, (f) => f.id.startsWith('title-stray:'));
  assert.match(title.evidence.excerpt, /官网A$/);
  const dead = finding(result, (f) => f.id.includes('Introduction.html') && f.severity === 'fail');
  assert.match(dead.summary, /500/);
  const typo = finding(result, (f) => f.id.startsWith('path-typo:'));
  assert.match(typo.summary, /indroduction/);
  assert.match(typo.summary, /introduction/);
  const legal = result.checklist.find((r) => r.field === 'legal-name');
  assert.equal(legal.status, 'missing-on-home');
  assert.match(legal.summary, /联想（北京）有限公司/);
  const icp = result.checklist.find((r) => r.field === 'icp');
  assert.equal(icp.status, 'conflict');
  assert.match(icp.summary, /京ICP备11035381号-2/);
  assert.match(icp.summary, /京ICP备11035381-2/);
  const query = finding(result, (f) => f.id.startsWith('robots-query:'));
  assert.match(query.summary, /Disallow: \*\?\*/);
  const uscc = result.checklist.find((r) => r.field === 'uscc');
  assert.equal(uscc.status, 'present-in-body');
  assert.match(uscc.summary, /91110108700000458B/);
  const label = result.checklist.find((r) => r.field === 'uscc-label');
  assert.equal(label.status, 'absent');
  assert.match(label.summary, /统一社会信用代码/);
  assert.doesNotMatch(result.summary, /\/100/);
});

test('huawei @year placeholder is reported and 粤A2 is not a missing ICP', async () => {
  const result = await auditSite('www.huawei.com', {
    fetchImpl: replay([
      ['https://www.huawei.com/', { status: 302, location: 'https://www.huawei.com/cn/' }],
      ['https://www.huawei.com/cn/', page(`${EVIDENCE}/probes/www.huawei.com.html`)],
      ['https://www.huawei.com/cn', page(`${EVIDENCE}/probes/www.huawei.com.html`)],
      ['https://www.huawei.com/robots.txt', page(`${EVIDENCE}/pages/www.huawei.com__robots.txt.raw`, { headers: { 'content-type': 'text/plain' } })],
      ['https://www.huawei.com/cn/corporate-information', page(`${EVIDENCE}/pages/www.huawei.com__cn_corporate-information.raw`)],
    ]),
    probe: false,
    now: '2026-11-29T21:36:07+08:00',
  });
  const year = finding(result, (f) => f.id.startsWith('year-placeholder:'));
  assert.match(year.evidence.excerpt, /@year/);
  const icp = result.checklist.find((r) => r.field === 'icp');
  assert.equal(icp.status, 'present-in-body');
  assert.match(icp.summary, /粤A2-20044005号/);
  assert.equal(result.checklist.find((r) => r.field === 'uscc').status, 'absent');
});

test('xiaomi thin homepage, ICP suffix mismatch, and two keyword legal names', async () => {
  const result = await auditSite('www.mi.com', {
    fetchImpl: replay([
      ['https://www.mi.com/', page(`${EVIDENCE}/probes/www.mi.com.html`)],
      ['https://www.mi.com/about', page(`${EVIDENCE}/pages/www.mi.com__about.raw`)],
      ['https://www.mi.com/robots.txt', page(`${EVIDENCE}/pages/www.mi.com__robots.txt.raw`, { headers: { 'content-type': 'text/plain' } })],
    ]),
    probe: false,
    now: '2026-11-29T21:48:54+08:00',
  });
  const thin = finding(result, (f) => f.id.startsWith('thin-home:') && f.severity === 'fail');
  assert.match(thin.summary, /没有法定全称/);
  assert.equal(result.findings.some((f) => f.id.startsWith('js-shell:') && f.severity === 'critical'), false);
  const icp = result.checklist.find((r) => r.field === 'icp');
  assert.equal(icp.status, 'conflict');
  assert.match(icp.summary, /京ICP备10046444号-7/);
  assert.match(icp.summary, /京ICP备10046444号/);
  const form = result.checklist.find((r) => r.field === 'legal-name-form');
  assert.equal(form.status, 'ambiguous');
  assert.match(form.summary, /小米科技有限公司/);
  assert.match(form.summary, /小米科技有限责任公司/);
  assert.match(form.summary, /不是两家公司互相矛盾/);
  assert.equal(result.checklist.find((r) => r.field === 'uscc').status, 'absent');
});

test('dji about page has no legal full name, and utm rules are not a sitewide query block', async () => {
  const result = await auditSite('www.dji.com', {
    fetchImpl: replay([
      ['https://www.dji.com/', { status: 302, location: 'https://www.dji.com/cn' }],
      ['https://www.dji.com/cn', page(`${EVIDENCE}/probes/www.dji.com.html`)],
      ['https://www.dji.com/cn/company', page(`${EVIDENCE}/pages/www.dji.com__cn_company.raw`)],
      ['https://www.dji.com/cn/contact', page(`${EVIDENCE}/pages/www.dji.com__cn_contact.raw`)],
      ['https://www.dji.com/robots.txt', page(`${EVIDENCE}/pages/www.dji.com__robots.txt.raw`, { headers: { 'content-type': 'text/html; charset=utf-8' } })],
    ]),
    probe: false,
    now: '2026-11-29T21:48:36+08:00',
  });
  const legal = result.checklist.find((r) => r.field === 'legal-name');
  assert.equal(legal.status, 'absent');
  assert.match(legal.summary, /关于页原文没有法定全称/);
  assert.equal(result.findings.some((f) => f.id.startsWith('robots-query:')), false);
  assert.equal(result.findings.some((f) => f.id.startsWith('robots-html:')), false);
  assert.equal(result.checklist.find((r) => r.field === 'uscc').status, 'absent');
});

test('chanjet query-string Disallow is reported; yingdao is not called an empty shell', async () => {
  const chanjet = await auditSite('www.chanjet.com', {
    fetchImpl: replay([
      ['https://www.chanjet.com/', page(`${EVIDENCE}/probes/www.chanjet.com.html`)],
      ['https://www.chanjet.com/about', page(`${EVIDENCE}/pages/www.chanjet.com__about.raw`)],
      ['https://www.chanjet.com/robots.txt', page(`${EVIDENCE}/pages/www.chanjet.com__robots.txt.raw`, { headers: { 'content-type': 'text/plain' } })],
    ]),
    probe: false,
    now: '2026-11-29T21:47:33+08:00',
  });
  const query = finding(chanjet, (f) => f.id.startsWith('robots-query:'));
  assert.match(query.summary, /\/\*\?\*/);
  assert.equal(chanjet.findings.some((f) => f.id.startsWith('js-shell:') && f.severity === 'critical'), false);
  assert.equal(chanjet.checklist.find((r) => r.field === 'uscc').status, 'absent');

  const yingdao = await auditSite('www.yingdao.com', {
    fetchImpl: replay([
      ['https://www.yingdao.com/', page(`${EVIDENCE}/probes/www.yingdao.com.html`)],
      ['https://www.yingdao.com/robots.txt', page(`${EVIDENCE}/pages/www.yingdao.com__robots.txt.raw`, { headers: { 'content-type': 'text/plain' } })],
    ]),
    probe: false,
    now: '2026-11-29T21:43:00+08:00',
  });
  assert.equal(yingdao.findings.some((f) => f.id.startsWith('js-shell:') && /critical|fail/.test(f.severity)), false);
  assert.equal(yingdao.findings.some((f) => f.id.startsWith('thin-home:')), false);
  assert.equal(yingdao.checklist.find((r) => r.field === 'legal-name').status, 'present-in-body');
  assert.equal(yingdao.checklist.find((r) => r.field === 'uscc').status, 'absent');
});

test('byd and yonyou homepages keep a legal name and still omit a unified social credit code', async () => {
  for (const [domain, file, robots] of [
    ['www.byd.com', `${EVIDENCE}/probes/www.byd.com.html`, `${EVIDENCE}/pages/www.byd.com__robots.txt.raw`],
    ['www.yonyou.com', `${EVIDENCE}/probes/www.yonyou.com.html`, `${EVIDENCE}/pages/www.yonyou.com__robots.txt.raw`],
  ]) {
    const origin = `https://${domain}`;
    const result = await auditSite(domain, {
      fetchImpl: replay([
        [`${origin}/`, page(file)],
        [`${origin}/robots.txt`, page(robots, { headers: { 'content-type': 'text/plain' } })],
      ]),
      probe: false,
      maxPages: 1,
      now: '2026-11-29T21:37:09+08:00',
    });
    assert.equal(result.findings.some((f) => f.id.startsWith('js-shell:') && f.severity === 'critical'), false, domain);
    assert.equal(result.findings.some((f) => f.id.startsWith('thin-home:')), false, domain);
    assert.equal(result.checklist.find((r) => r.field === 'legal-name').status, 'present-in-body', domain);
    assert.equal(result.checklist.find((r) => r.field === 'uscc').status, 'absent', domain);
  }
});
