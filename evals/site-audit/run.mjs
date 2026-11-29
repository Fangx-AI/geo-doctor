#!/usr/bin/env node
// Record one crawler-view run. Live domains are fetched. --fixture stays on localhost.
// SPDX-License-Identifier: MIT

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { auditSite, shanghaiNow } from '../../cli/site-audit.mjs';
import { writeRun } from '../../cli/report.mjs';

const pages = {
  '/': `<!doctype html><html lang="zh"><head><title>夹具公司</title></head><body>
    <a href="/about">关于</a>
    <p>这是本地评测夹具，用来确认报告能写出来。它不是任何公司的官网，也不是前后对比案例。页面正文放在 HTML 里，供不执行 JavaScript 的读取使用。</p>
    </body></html>`,
  '/about': `<!doctype html><html lang="zh"><body><p>法定名称：夹具科技有限公司。这是本地夹具页的关于正文，用来让原始 HTML 里有一段可读的说明，而不是一个空壳。</p></body></html>`,
  '/robots.txt': 'User-agent: *\nAllow: /\n',
  '/sitemap.xml': '',
};

function args(argv) {
  const out = { fixture: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--fixture') out.fixture = true;
    else if (a === '--domain') out.domain = argv[++i];
    else if (a === '--out') out.out = argv[++i];
    else if (a === '--legal-name') out.legalName = argv[++i];
    else if (a === '--brand') out.brand = argv[++i];
    else if (a === '--training') out.training = argv[++i];
    else throw new Error(`未知参数 ${a}`);
  }
  return out;
}

function listen(handler) {
  return new Promise((resolve) => {
    const server = createServer(handler);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

const o = args(process.argv.slice(2));
if (!o.out || (!o.fixture && !o.domain)) {
  console.error('用法：node evals/site-audit/run.mjs (--domain 域名 | --fixture) --out 目录');
  process.exit(2);
}

let result;
let kind;
if (o.fixture) {
  const server = await listen((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const body = pages[url.pathname];
    if (body == null) {
      res.writeHead(404);
      res.end('missing');
      return;
    }
    res.writeHead(200, { 'content-type': url.pathname.endsWith('.txt') || url.pathname.endsWith('.xml') ? 'text/plain' : 'text/html' });
    res.end(body);
  });
  const { port } = server.address();
  try {
    result = await auditSite(`http://127.0.0.1:${port}/`, {
      lang: 'zh',
      probe: false,
      training: o.training || null,
      operator: { legalName: '夹具科技有限公司', brand: '夹具', products: [], prices: [] },
      now: shanghaiNow(),
    });
  } finally {
    server.close();
  }
  kind = 'fixture';
} else {
  result = await auditSite(o.domain, {
    lang: 'zh',
    probe: true,
    training: o.training || null,
    operator: { legalName: o.legalName || '', brand: o.brand || '', products: [], prices: [] },
    now: shanghaiNow(),
  });
  kind = 'live';
}

result.kind = kind;
mkdirSync(o.out, { recursive: true });
writeRun(o.out, result);
writeFileSync(join(o.out, 'kind.txt'), `${kind}\n${result.ranAt}\n`);
console.log(`${kind} ${result.domain} ${result.ranAt} -> ${o.out}`);
