// 只测不启动浏览器的部分：参数解析与计划输出。
// 真截图依赖本机 Chrome，不适合放进 agent:test（CI 上没有浏览器、也不该在测试里开窗口）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools', 'visual-review.mjs');

function run(args) {
  return spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8', cwd: root });
}

test('--plan 输出本地文件的静态服务地址与截图路径', () => {
  const result = run(['--plan', '--url', 'index.html', '--widths', '1440,390']);
  assert.equal(result.status, 0, result.stderr);
  const plan = JSON.parse(result.stdout);
  assert.equal(plan.plan.length, 2);
  assert.equal(plan.plan[0].width, 1440);
  assert.equal(plan.plan[1].width, 390);
  assert.match(plan.plan[0].url, /^http:\/\/127\.0\.0\.1:<port>\//);
  assert.match(plan.plan[0].screenshot, /\.png$/);
});

test('--plan 保留远程 URL 不再套静态服务', () => {
  const result = run(['--plan', '--url', 'http://example.com/a.html', '--widths', '768']);
  assert.equal(result.status, 0, result.stderr);
  const plan = JSON.parse(result.stdout);
  assert.equal(plan.plan[0].url, 'http://example.com/a.html');
  assert.equal(plan.plan[0].height, 1024);
});

test('缺 --url 时以非零码退出并给出 JSON 错误', () => {
  const result = run(['--plan']);
  assert.equal(result.status, 1);
  const payload = JSON.parse(result.stderr);
  assert.match(payload.error, /--url/);
});

test('超出 --root 的路径被拒绝', () => {
  const result = run(['--plan', '--url', '../outside.html']);
  assert.equal(result.status, 1);
  assert.match(JSON.parse(result.stderr).error, /不在 --root/);
});
