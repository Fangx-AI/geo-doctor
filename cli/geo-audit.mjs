#!/usr/bin/env node
// geo-audit · what a non-JavaScript crawler can read on one official-site domain.
// 给定一个官网根域名，看不执行 JavaScript 的爬虫实际能读到什么。
//
//   npx github:Fangx-AI/geo-doctor example.com
//
// SPDX-License-Identifier: MIT

import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TRAINING_STANCES } from './crawlers.mjs';
import { useEnvProxy } from './proxy.mjs';
import { formatMarkdown, writeRun } from './report.mjs';
import { compareRuns } from './retest.mjs';
import { auditSite } from './site-audit.mjs';

export const VERSION = '2.0.0';

const USAGE = `用法：geo-audit <官网根域名> [选项]

看不执行 JavaScript 的爬虫，在这个官网（含文档子域，以及同域名上的关于、联系、资质页）上实际能读到什么，
哪些主体事实缺失或互相矛盾。结果是证据清单，不是分数。

选项：
  --legal-name 文字   已确认的法定名称，只用于核对
  --brand 文字        已确认的品牌，只用于核对
  --uscc 代码         统一社会信用代码，只用于核对
  --icp 备案号        ICP 备案号，只用于核对
  --address 文字      已确认的地址，只用于核对
  --phone 电话        已确认的电话，只用于核对
  --product 名称:规格 可重复。只用于核对，不会编进页面
  --price 文字        可重复。已确认的价格口径
  --training allow|search-fetch|unchanged
                     训练爬虫立场。不写则不替你选择允许或禁止
  --out 目录          写入 report.md、evidence.json 和 fix-pack/
  --baseline 文件     用上一次 evidence.json 逐条对照失败项
  --json              向标准输出打印 JSON
  --lang zh|en        报告语言，默认中文
  --max-pages 数字    最多抓取的页面，默认 16
  --no-probe          不做按 UA 字符串的防火墙检查
  --fail-on-critical  有 critical 时退出码 1（给 CI，不是分数线）
  -h, --help
  -v, --version

例子：
  npx github:Fangx-AI/geo-doctor example.com --legal-name "例示科技有限公司" --brand "例示"
`;

function valueFor(flag, value) {
  if (value === undefined || !String(value).trim() || String(value).startsWith('--')) {
    throw new Error(`${flag} 需要一个值`);
  }
  return value;
}

export function parseArgs(argv) {
  const o = {
    domain: null,
    json: false,
    probe: true,
    lang: 'zh',
    products: [],
    prices: [],
    failOnCritical: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--legal-name') o.legalName = valueFor(a, argv[++i]);
    else if (a === '--brand') o.brand = valueFor(a, argv[++i]);
    else if (a === '--uscc') o.uscc = valueFor(a, argv[++i]);
    else if (a === '--icp') o.icp = valueFor(a, argv[++i]);
    else if (a === '--address') o.address = valueFor(a, argv[++i]);
    else if (a === '--phone') o.phone = valueFor(a, argv[++i]);
    else if (a === '--product') o.products.push(valueFor(a, argv[++i]));
    else if (a === '--price') o.prices.push(valueFor(a, argv[++i]));
    else if (a === '--training') {
      o.training = valueFor(a, argv[++i]);
      if (!TRAINING_STANCES.includes(o.training)) throw new Error('--training 只能是 allow、search-fetch 或 unchanged');
    } else if (a === '--out') o.out = valueFor(a, argv[++i]);
    else if (a === '--baseline') o.baseline = valueFor(a, argv[++i]);
    else if (a === '--json') o.json = true;
    else if (a === '--lang') {
      o.lang = valueFor(a, argv[++i]);
      if (!['zh', 'en'].includes(o.lang)) throw new Error('--lang 只能是 zh 或 en');
    } else if (a === '--max-pages') {
      o.maxPages = Number(valueFor(a, argv[++i]));
      if (!Number.isInteger(o.maxPages) || o.maxPages < 1 || o.maxPages > 40) throw new Error('--max-pages 须为 1 到 40 的整数');
    } else if (a === '--no-probe') o.probe = false;
    else if (a === '--fail-on-critical') o.failOnCritical = true;
    else if (a === '-h' || a === '--help') o.help = true;
    else if (a === '-v' || a === '--version') o.version = true;
    else if (a.startsWith('-')) throw new Error(`未知选项 ${a}`);
    else if (o.domain) throw new Error('一次只审计一个官网根域名');
    else o.domain = a;
  }
  return o;
}

function operatorFrom(o) {
  return {
    legalName: o.legalName || '',
    brand: o.brand || '',
    uscc: o.uscc || '',
    icp: o.icp || '',
    address: o.address || '',
    phone: o.phone || '',
    products: o.products.map((raw) => {
      const i = raw.indexOf(':');
      if (i === -1) return { name: raw.trim(), spec: '' };
      return { name: raw.slice(0, i).trim(), spec: raw.slice(i + 1).trim() };
    }).filter((p) => p.name),
    prices: o.prices,
  };
}

export async function main(argv, io = {}) {
  const stdout = io.stdout || ((s) => console.log(s));
  const stderr = io.stderr || ((s) => console.error(s));
  let o;
  try { o = parseArgs(argv); }
  catch (e) { stderr(e.message); return 2; }
  if (o.version) { stdout(VERSION); return 0; }
  if (o.help || !o.domain) { stdout(USAGE); return o.help ? 0 : 2; }

  let baseline = null;
  if (o.baseline) {
    if (!existsSync(o.baseline)) { stderr(`找不到基线 ${o.baseline}`); return 2; }
    baseline = JSON.parse(readFileSync(o.baseline, 'utf8'));
  }

  const result = await auditSite(o.domain, {
    lang: o.lang,
    probe: o.probe,
    training: o.training || null,
    operator: operatorFrom(o),
    maxPages: o.maxPages,
    fetchImpl: io.fetchImpl,
    now: io.now,
  });
  let retest = null;
  if (baseline) {
    try { retest = compareRuns(baseline, result); }
    catch (e) { stderr(e.message); return 2; }
    result.retest = retest;
  }
  const markdown = formatMarkdown(result, retest);
  if (o.json) stdout(JSON.stringify(result, null, 2));
  else stdout(markdown);
  if (o.out) {
    mkdirSync(dirname(resolve(o.out, 'report.md')), { recursive: true });
    writeRun(o.out, result, retest);
    stderr(o.lang === 'en' ? `Wrote ${o.out}` : `已写入 ${o.out}`);
  }
  if (o.failOnCritical && result.findings.some((f) => f.severity === 'critical')) return 1;
  return 0;
}

const isDirect = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirect) {
  useEnvProxy();
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => {
    console.error(e);
    process.exitCode = 2;
  });
}
