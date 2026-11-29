import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const file of ['README.md', 'README.en.md', 'docs/usage.md', 'docs/crawlers.md', 'docs/sources.md', '_config.yml']) {
  test(`${file} does not sell a score, a mention, or the old suite`, () => {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /行业最领先|industry-leading/);
    assert.doesNotMatch(text, /让 AI 找到你|说对你|为什么不推荐你/);
    assert.doesNotMatch(text, /六个技能|九步完整/);
    assert.doesNotMatch(text, /让豆包、DeepSeek、ChatGPT、Claude 在回答/);
    assert.doesNotMatch(text, /\d+\/100/);
  });
}
