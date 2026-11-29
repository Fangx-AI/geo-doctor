// The no-Node audit scripts must not tell people that blocking a search crawler
// is a training-only choice. cli/geo-audit.mjs already separates the two.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const canRunShell = spawnSync('bash', ['-c', 'command -v curl >/dev/null && command -v perl >/dev/null && command -v awk >/dev/null'], { encoding: 'utf8' }).status === 0;

const SEARCH = '被整站 Disallow：它对应的搜索产品可能无法引用你';
const TRAIN = '被整站 Disallow：不影响搜索可见性，如果是有意为之可忽略';
const OLD = '被整站 Disallow（如果是有意屏蔽训练用途可忽略）';

for (const file of ['toolkit/geo-audit.sh', 'toolkit/geo-audit.ps1']) {
  test(`${file} separates search crawlers from training crawlers`, () => {
    const src = readFileSync(file, 'utf8');
    assert.match(src, /OAI-SearchBot/);
    assert.match(src, /GPTBot/);
    assert.match(src, new RegExp(SEARCH.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(src, new RegExp(TRAIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.doesNotMatch(src, new RegExp(OLD.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    const searchAt = src.indexOf('OAI-SearchBot');
    const trainAt = src.indexOf('训练用途的');
    assert.ok(searchAt !== -1 && trainAt !== -1 && searchAt < trainAt, 'search bots are reported before the training note');
  });
}

test('geo-audit.sh warns that a blocked search bot can drop citations, and a blocked training bot does not', { skip: canRunShell ? false : 'needs bash, curl, perl and awk' }, async () => {
  const robots = 'User-agent: OAI-SearchBot\nDisallow: /\n\nUser-agent: GPTBot\nDisallow: /\n';
  const html = `<!doctype html><html lang="zh"><head><title>测试页</title></head><body><h1>测试</h1><p>${'正文 '.repeat(40)}</p></body></html>`;
  const srv = createServer((req, res) => {
    const path = req.url.split('?')[0];
    if (path === '/robots.txt') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end(robots); }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const port = srv.address().port;
  const cwd = mkdtempSync(join(tmpdir(), 'geo-audit-sh-'));
  try {
    // spawnSync would block the HTTP server in this process, so curl would hang.
    const res = await new Promise((resolve) => {
      const child = spawn('bash', [join(ROOT, 'toolkit/geo-audit.sh'), `http://127.0.0.1:${port}/page`], { cwd });
      let stdout = ''; let stderr = '';
      child.stdout.on('data', (d) => { stdout += d; });
      child.stderr.on('data', (d) => { stderr += d; });
      const timer = setTimeout(() => child.kill('SIGKILL'), 15000);
      child.on('close', (status) => { clearTimeout(timer); resolve({ status, stdout, stderr }); });
    });
    assert.equal(res.status, 0, res.stderr || res.stdout);
    const out = res.stdout;
    const search = out.split('\n').find((l) => l.includes('OAI-SearchBot'));
    const train = out.split('\n').find((l) => l.includes('GPTBot'));
    assert.ok(search, out);
    assert.ok(train, out);
    assert.match(search, /搜索产品可能无法引用你/);
    assert.doesNotMatch(search, /训练用途/);
    assert.match(train, /训练用途/);
    assert.match(train, /不影响搜索可见性/);
  } finally {
    srv.close();
    rmSync(cwd, { recursive: true, force: true });
  }
});
