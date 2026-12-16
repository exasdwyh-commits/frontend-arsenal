#!/usr/bin/env node
// 截图评审回路：起真实 Chrome，按目标视口逐页截图 + 采可测信号，产出一份能被人逐张回看的报告。
//
// 零依赖：只用本机已装的 Chrome，走它自带的 DevTools 协议（Node 22+ 内置 WebSocket）。
//
// 为什么不是"无头浏览器库 + 截图"：这个脚本的产出是「让人去看图」，不是「让机器判定好看」。
// 可测信号只负责把明显坏掉、且一眼看不出的东西挑出来：
//   横向溢出、缺 title/lang/viewport、图缺 alt、占位链接、console 报错、正文为空。
// 审美判断必须由人做（清单见 skills/dense-admin-baseline.md §4）。
//
// 为什么必须起本地静态服务：页面用 ES module，file:// 下模块被 CORS 拦掉，
// 截出来是"有骨架没内容"的假页面——这是最容易骗过评审的一种失败。
//
// 为什么必须走 CDP 而不是 --window-size + --dump-dom：
// Chrome 会把窗口宽度夹到约 500px（Windows 最小值），390 视口量出来其实是 504。
// 只有 Emulation.setDeviceMetricsOverride 才能拿到真实的移动视口。
//
// 用法：
//   node tools/visual-review.mjs --url effects.html --url index.html
//   node tools/visual-review.mjs --url effects.html --widths 1440,768,390
//   node tools/visual-review.mjs --url http://127.0.0.1:8088/effects.html
//   node tools/visual-review.mjs --plan --url effects.html          # 只打印计划，不启动浏览器
//   node tools/visual-review.mjs --url a.html --chrome "C:\...\chrome.exe" --out tools/review
//
// 退出码：0 = 报告已生成（不代表页面合格）；1 = 参数/环境错误；2 = 有页面加载失败或没截到图。

import { spawn } from 'node:child_process';
import { mkdir, writeFile, readFile, rm, stat } from 'node:fs/promises';
import { existsSync, statSync, createReadStream, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import os from 'node:os';

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  path.join(os.homedir(), 'AppData\\Local\\Google\\Chrome\\Application\\chrome.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

// 常见断点的真实视口高度，不是随意的 900。
const HEIGHT_BY_WIDTH = { 390: 844, 414: 896, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080 };

function fail(message) {
  console.error(JSON.stringify({ error: message }));
  process.exit(1);
}

const sleep = ms => new Promise(done => setTimeout(done, ms));

function parseArgs(argv) {
  const options = {
    urls: [], widths: [1440, 390], out: 'tools/review',
    chrome: null, plan: false, timeout: 30000, settle: 700, root: process.cwd(),
  };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    const value = argv[i + 1];
    switch (key) {
      case '--url': if (!value) fail('--url 缺少值'); options.urls.push(value); i++; break;
      case '--widths':
        if (!value) fail('--widths 缺少值');
        options.widths = value.split(',').map(w => Number(w.trim())).filter(w => Number.isInteger(w) && w >= 320);
        if (!options.widths.length) fail('--widths 至少需要一个 >= 320 的整数宽度');
        i++; break;
      case '--out': if (!value) fail('--out 缺少值'); options.out = value; i++; break;
      case '--chrome': if (!value) fail('--chrome 缺少值'); options.chrome = value; i++; break;
      case '--root': if (!value) fail('--root 缺少值'); options.root = path.resolve(value); i++; break;
      case '--settle': if (!value) fail('--settle 缺少值'); options.settle = Number(value); i++; break;
      case '--timeout': if (!value) fail('--timeout 缺少值'); options.timeout = Number(value); i++; break;
      case '--plan': options.plan = true; break;
      case '--help': case '-h':
        console.log([
          'node tools/visual-review.mjs --url <页面> [--url ...] [--widths 1440,390]',
          '  [--out tools/review] [--root .] [--chrome <路径>] [--settle 700] [--timeout 30000] [--plan]',
        ].join('\n'));
        process.exit(0);
        break;
      default: fail(`未知参数: ${key}`);
    }
  }
  if (!options.urls.length) fail('至少需要一个 --url');
  return options;
}

function resolveChrome(explicit) {
  if (explicit) {
    if (!existsSync(explicit)) fail(`指定的 Chrome 不存在: ${explicit}`);
    return explicit;
  }
  const found = CHROME_CANDIDATES.find(candidate => existsSync(candidate));
  if (!found) fail('未找到 Chrome，请用 --chrome 指定路径，或设置 CHROME_PATH');
  return found;
}

function slugFor(target) {
  // 查询串必须进 slug：同一页面的 ?state=empty / ?state=error 是两张不同的截图，
  // 共用一个文件名会互相覆盖，报告里的图就成了最后一张的副本。
  const [clean, search = ''] = target.replace(/^file:\/\//i, '').split(/(?=[?#])/);
  const base = path.basename(clean.replace(/[?#].*$/, '')) || 'page';
  const dir = path.dirname(clean.replace(/[?#].*$/, '')).split(/[\\/]/).filter(part => part && part !== '.').pop() || 'root';
  const suffix = search ? '-' + search.replace(/^[?#]/, '') : '';
  return `${dir}-${base}${suffix}`.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
}

// 把 "a.html?x=1" 拆成路径和查询串：查询串不能进 path.resolve，否则会变成文件名的一部分。
function splitTarget(raw) {
  const match = raw.match(/^([^?#]*)([?#].*)?$/);
  return { filePart: match?.[1] || raw, search: match?.[2] || '' };
}

// ── 静态服务 ───────────────────────────────────────────────────────────────
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.map': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.txt': 'text/plain; charset=utf-8',
};

function startServer(root) {
  return new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      } catch {
        res.writeHead(400).end('bad request');
        return;
      }
      let abs = path.resolve(root, pathname.replace(/^\/+/, '') || 'index.html');
      if (abs !== root && !abs.startsWith(root + path.sep)) {
        res.writeHead(403).end('forbidden');
        return;
      }
      try {
        if (statSync(abs).isDirectory()) abs = path.join(abs, 'index.html');
        const ext = path.extname(abs).toLowerCase();
        if (ext === '.html' || ext === '.htm') {
          const buf = Buffer.from(readFileSync(abs, 'utf8'), 'utf8');
          res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-length': buf.length, 'cache-control': 'no-store' });
          res.end(buf);
          return;
        }
        const info = statSync(abs);
        res.writeHead(200, {
          'content-type': MIME[ext] || 'application/octet-stream',
          'content-length': info.size,
          'cache-control': 'no-store',
        });
        createReadStream(abs).pipe(res);
      } catch {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end(`404 ${pathname}`);
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ origin: `http://127.0.0.1:${port}`, close: () => new Promise(done => server.close(done)) });
    });
  });
}

// ── DevTools 协议小客户端 ──────────────────────────────────────────────────
// 只实现这个脚本要用的部分：一发一收 + 事件订阅。不引第三方库是刻意的，
// 免得为了截图再给仓库添一个 devDependency。
class Cdp {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Set();
    socket.addEventListener('message', event => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(`${message.error.message}${message.error.data ? ` (${message.error.data})` : ''}`));
        else resolve(message.result);
        return;
      }
      for (const listener of this.listeners) listener(message);
    });
  }

  static async connect(url) {
    const socket = new WebSocket(url);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', () => reject(new Error(`WebSocket 连接失败: ${url}`)), { once: true });
    });
    return new Cdp(socket);
  }

  send(method, params = {}, sessionId) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify(payload));
    });
  }

  on(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  close() {
    try {
      this.socket.close();
    } catch {
      /* 已经关了就算了 */
    }
  }
}

async function launchBrowser(chromePath) {
  const profile = path.join(os.tmpdir(), `visual-review-${process.pid}-${Date.now()}`);
  await mkdir(profile, { recursive: true });
  const child = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { windowsHide: true, stdio: 'ignore' });

  const portFile = path.join(profile, 'DevToolsActivePort');
  const deadline = Date.now() + 20000;
  let content = null;
  while (Date.now() < deadline) {
    try {
      content = await readFile(portFile, 'utf8');
      if (content.trim()) break;
    } catch {
      /* 还没写出来，继续等 */
    }
    await sleep(120);
  }
  if (!content) {
    child.kill();
    throw new Error('Chrome 没能在 20s 内打开调试端口');
  }
  const [port, browserPath] = content.split('\n');
  return {
    child,
    profile,
    wsUrl: `ws://127.0.0.1:${port.trim()}${(browserPath || '').trim()}`,
    async close() {
      try {
        child.kill();
      } catch {
        /* ignore */
      }
      await rm(profile, { recursive: true, force: true }).catch(() => {});
    },
  };
}

// 在页面里跑的量测：全部是布局/语义事实，不做审美判断。
const MEASURE = `(() => {
  const d = document.documentElement;
  const inner = window.innerWidth;
  // 溢出只算"用户该看见/该点、且真的够不着"的东西。三类排除：
  //   1) 纯装饰层（满幅渐变、pointer-events:none、aria-hidden）超出边界是设计；
  //   2) 位于可横向滚动的祖先里（顶栏、筛选 chip 行）——用户能滚到，不算断；
  //   3) 自身被祖先裁掉且没有文字/交互（装饰性溢出）。
  const scrolled = el => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1) return true;
    }
    return false;
  };
  const matters = el => {
    if (getComputedStyle(el).pointerEvents === 'none') return false;
    if (el.closest('[aria-hidden="true"]')) return false;
    const interactive = ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL'].includes(el.tagName) || el.getAttribute('role');
    if (!interactive && !(el.textContent || '').trim()) return false;
    return !scrolled(el);
  };
  let overflowNodes = 0;
  const worst = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > inner + 1 && matters(el)) {
      overflowNodes++;
      if (worst.length < 3) {
        const tag = el.tagName.toLowerCase();
        const cls = el.className ? '.' + String(el.className).trim().split(/\\s+/).slice(0, 2).join('.') : '';
        const text = (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 18);
        worst.push((tag + cls + (text ? '「' + text + '」' : '')).slice(0, 64));
      }
    }
  }
  const text = (document.body ? document.body.innerText : '').replace(/\\s+/g, ' ').trim();
  // 字号只报"有几种"，不报元素个数：标签密集的页面能数出上千处 11px，
  // 那个数字除了吓人没有信息量。
  const tinySizes = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (el.children.length || !el.textContent.trim()) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs > 0 && fs < 12) tinySizes.add(Math.round(fs * 10) / 10);
  }
  const placeholderLinks = [...document.querySelectorAll('a[href]')]
    .filter(a => ['', '#', 'javascript:;', 'javascript:void(0)'].includes(a.getAttribute('href').trim())).length;
  return {
    readyState: document.readyState,
    innerWidth: inner,
    scrollWidth: d.scrollWidth,
    overflowPx: Math.max(0, d.scrollWidth - inner),
    overflowNodes,
    overflowSample: worst,
    title: (document.title || '').trim(),
    hasH1: !!document.querySelector('h1'),
    hasLang: !!(d.getAttribute('lang') || '').trim(),
    hasViewport: !!document.querySelector('meta[name="viewport"]'),
    imgCount: document.images.length,
    imgNoAlt: [...document.images].filter(img => !img.hasAttribute('alt')).length,
    placeholderLinks,
    textLength: text.length,
    bodyFontSize: document.body ? parseFloat(getComputedStyle(document.body).fontSize) || 0 : 0,
    tinySizes: [...tinySizes].sort((a, b) => a - b),
    hasReducedMotion: [...document.styleSheets].some(sheet => {
      try { return [...sheet.cssRules].some(rule => String(rule.conditionText || '').includes('prefers-reduced-motion')); }
      catch { return false; }
    }),
    localServerHint: /请通过本地服务|localhost:8088|127\\.0\\.0\\.1:8088/.test(text),
  };
})()`;

function judge(signals) {
  const problems = [];
  const notes = [];
  if (!signals.loaded) problems.push('页面加载失败');
  if (signals.deferredLoad) notes.push('load 事件在超时内未触发（外部资源仍慢），但 DOM 已就绪、内容已渲染，按可用处理');
  if (signals.loaded && signals.textLength < 20) problems.push('正文几乎为空（脚本没跑起来或页面是空的）');
  if (signals.loaded && signals.localServerHint) problems.push('页面自己在提示"请通过本地服务打开"，内容大概率是空的');
  if (!signals.title) problems.push('缺 <title>');
  if (!signals.hasViewport) problems.push('缺 viewport meta');
  if (!signals.hasLang) problems.push('缺 html lang');
  if (signals.imgNoAlt > 0) problems.push(`${signals.imgNoAlt} 张图缺 alt`);
  if (signals.placeholderLinks > 0) problems.push(`${signals.placeholderLinks} 个占位链接（href="#" 或空）`);
  if (signals.overflowPx > 1) problems.push(`文档横向溢出 ${signals.overflowPx}px`);
  if (signals.overflowNodes > 0) {
    const sample = signals.overflowSample?.length ? `：${signals.overflowSample.join('、')}` : '';
    problems.push(`${signals.overflowNodes} 个元素超出视口右缘${sample}`);
  }
  if (signals.consoleErrors > 0) problems.push(`${signals.consoleErrors} 条 console 错误`);
  if (signals.bodyFontSize > 0 && signals.bodyFontSize < 12) problems.push(`正文字号 ${signals.bodyFontSize}px，低于 12px 下限`);
  if (signals.tinySizes?.length) notes.push(`${signals.tinySizes.length} 种字号 < 12px（最小 ${signals.tinySizes[0]}px；眉标/角标可接受，成段正文不可）`);
  if (signals.bodyFontSize >= 16) notes.push(`正文 ${signals.bodyFontSize}px，数据密集页建议 13-14px`);
  if (signals.loaded && !signals.hasH1) notes.push('没有 <h1>（纯视觉页可接受，内容页应补）');
  if (signals.loaded && !signals.hasReducedMotion) notes.push('未发现 prefers-reduced-motion 媒体查询（有动效时建议补）');
  return { problems, notes };
}

function renderReport({ generatedAt, rows, chrome, widths }) {
  const lines = [];
  lines.push('# 截图评审报告', '');
  lines.push(`- 生成时间：${generatedAt}`);
  lines.push(`- 浏览器：\`${chrome}\``);
  lines.push(`- 视口：${widths.join(' / ')} px`);
  lines.push(`- 页面数：${rows.length}`, '');
  lines.push('> 本报告只负责把"明显坏掉"挑出来。好看与否、层次与密度是否成立，必须人看图判断。');
  lines.push('> 语义清单见 `skills/dense-admin-baseline.md` §4（空 / 错 / 无权限 / 长文本 / 零值 / 减少动效）。', '');

  const broken = rows.filter(row => row.problems.length);
  lines.push(`## 必须先改（${broken.length}/${rows.length}）`, '');
  if (!broken.length) lines.push('无自动可测的硬问题。仍要逐张看图。', '');
  for (const row of broken) {
    lines.push(`- **${row.url}**（${row.width}px）：${row.problems.join('；')}`);
  }
  lines.push('');

  lines.push('## 逐页结果', '');
  lines.push('| 页面 | 视口 | 截图 | 字节 | 硬问题 | 需人眼确认 |');
  lines.push('|---|---|---|---|---|---|');
  for (const row of rows) {
    // 截图与报告同目录，用文件名做链接，避免报告一移动链接就全断。
    const shot = row.screenshot ? `[png](${path.basename(row.screenshot)})` : '—';
    lines.push(`| ${row.url} | ${row.width} | ${shot} | ${row.bytes ?? '—'} | ${row.problems.join('；') || '—'} | ${row.notes.join('；') || '—'} |`);
  }
  lines.push('');

  lines.push('## 人工回看要点（每张图逐条过）', '');
  lines.push('1. 第一眼：这一屏的**主任务**是否明确？有没有两个东西在抢注意力。');
  lines.push('2. 密度：表格行高、正文 13px、辅助 12px 是否守住（见基线 §3 规则 4）。');
  lines.push('3. 对齐：卡片左缘、表头文字、按钮基线是否同一条线。');
  lines.push('4. 状态：空、错、加载、无权限、长文本是否都见过一遍。');
  lines.push('5. 颜色：是否还有框架默认蓝；状态色是否成对（深字 + 浅底）。');
  lines.push('6. 390px：有没有横向滚动条、文字压字、按钮挤成一坨。');
  lines.push('7. 动效：入场是否在 0.3s 内让人看清内容，而不是先空 1 秒再出现。');
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  const localTarget = raw => {
    const { filePart, search } = splitTarget(raw);
    const abs = path.resolve(filePart);
    const rel = path.relative(options.root, abs);
    if (rel.startsWith('..')) fail(`--url ${raw} 不在 --root（${options.root}）之内`);
    return { abs, rel: rel.split(path.sep).join('/'), search, slug: slugFor(raw) };
  };

  const remote = raw => /^https?:/i.test(raw);

  if (options.plan) {
    const plan = options.urls.flatMap(raw => {
      const local = remote(raw) ? null : localTarget(raw);
      const slug = slugFor(raw);
      return options.widths.map(width => ({
        url: remote(raw) ? raw : `http://127.0.0.1:<port>/${local.rel}${local.search}`,
        width, height: HEIGHT_BY_WIDTH[width] || 900,
        screenshot: path.resolve(options.out, `${slug}-${width}.png`),
      }));
    });
    console.log(JSON.stringify({
      plan, out: options.out, root: options.root,
      chrome: options.chrome ? resolveChrome(options.chrome) : '(自动探测)',
      note: '本地文件会由内置静态服务提供；远程 URL 直接用。',
    }, null, 2));
    return;
  }

  const chrome = resolveChrome(options.chrome);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  // 输出必须绝对路径：Chrome/Node 的相对路径基准不同，混用会写出"找不到路径"。
  const outDir = path.resolve(options.out, stamp);
  await mkdir(outDir, { recursive: true });

  const needsServer = options.urls.some(raw => !remote(raw));
  const server = needsServer ? await startServer(options.root) : null;
  const targets = options.urls.map(raw => {
    if (remote(raw)) return { url: raw, slug: slugFor(raw), remote: true };
    const { rel, search, slug } = localTarget(raw);
    return { url: `${server.origin}/${rel}${search}`, slug };
  });

  let browser = null;
  let client = null;
  const rows = [];
  let loadFailures = 0;

  try {
    browser = await launchBrowser(chrome);
    client = await Cdp.connect(browser.wsUrl);

    const { targetId } = await client.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });
    await client.send('Page.enable', {}, sessionId);
    await client.send('Runtime.enable', {}, sessionId);

    for (const target of targets) {
      for (const width of options.widths) {
        const height = HEIGHT_BY_WIDTH[width] || 900;
        let consoleErrors = 0;
        let loaded = false;

        const detach = client.on(message => {
          if (message.sessionId !== sessionId) return;
          if (message.method === 'Page.loadEventFired') loaded = true;
          if (message.method === 'Runtime.exceptionThrown') consoleErrors++;
          if (message.method === 'Runtime.consoleAPICalled' && message.params?.type === 'error') consoleErrors++;
        });

        // 先定视口再导航：390 必须通过 Emulation 覆盖，窗口尺寸会被系统最小值夹住。
        await client.send('Emulation.setDeviceMetricsOverride', {
          width, height, deviceScaleFactor: 1, mobile: width < 500,
        }, sessionId);
        await client.send('Page.navigate', { url: target.url }, sessionId);

        const navDeadline = Date.now() + options.timeout;
        while (!loaded && Date.now() < navDeadline) await sleep(80);
        // 给入场动效和异步渲染留时间：截图截在动画中间等于没截。
        await sleep(options.settle);

        let signals;
        try {
          const evaluated = await client.send('Runtime.evaluate', {
            expression: MEASURE, returnByValue: true, awaitPromise: false,
          }, sessionId);
          // 外链图片/视频很多时 load 事件可能迟迟不来，但 DOM 早就 interactive 了。
          // 拿 DOM 状态兜底，避免把"海报还在下载"报成"页面加载失败"。
          const deferredLoad = !loaded && ['interactive', 'complete'].includes(evaluated.result?.value?.readyState);
          if (deferredLoad) loaded = true;
          signals = { ...(evaluated.result?.value || {}), loaded, deferredLoad, consoleErrors };
        } catch (error) {
          signals = { loaded, consoleErrors, title: '', hasViewport: false, hasLang: false,
            imgNoAlt: 0, placeholderLinks: 0, overflowPx: 0, overflowNodes: 0, inlineSmall: 0,
            textLength: 0, hasH1: false, hasReducedMotion: true, localServerHint: false,
            measureError: error.message };
        }
        if (!loaded) loadFailures++;

        const shotPath = path.join(outDir, `${target.slug}-${width}.png`);
        let shotError = null;
        try {
          const shot = await client.send('Page.captureScreenshot', {
            format: 'png', fromSurface: true, captureBeyondViewport: false,
          }, sessionId);
          await writeFile(shotPath, Buffer.from(shot.data, 'base64'));
        } catch (error) {
          shotError = error.message;
        }

        const verdict = judge(signals);
        if (signals.measureError) verdict.problems.push(`量测失败：${signals.measureError.slice(0, 160)}`);
        if (shotError) {
          verdict.problems.push(`截图失败：${shotError.slice(0, 160)}`);
          loadFailures++;
        }

        const info = await stat(shotPath).catch(() => null);
        rows.push({
          url: target.url, width, screenshot: info ? shotPath : null,
          bytes: info ? info.size : null,
          problems: verdict.problems, notes: verdict.notes,
        });
        detach();

        await writeFile(path.join(outDir, `${target.slug}-${width}.json`),
          JSON.stringify({ url: target.url, width, signals }, null, 2), 'utf8');
      }
    }
  } finally {
    if (client) client.close();
    if (browser) await browser.close();
    if (server) await server.close();
  }

  const reportPath = path.join(outDir, 'REPORT.md');
  const jsonPath = path.join(outDir, 'report.json');
  await writeFile(reportPath, renderReport({
    generatedAt: new Date().toISOString(), rows, chrome, widths: options.widths,
  }), 'utf8');
  await writeFile(jsonPath, JSON.stringify({ chrome, widths: options.widths, rows }, null, 2), 'utf8');

  console.log(JSON.stringify({
    status: loadFailures ? 'partial' : 'ok',
    outDir, report: reportPath,
    shots: rows.filter(row => row.screenshot).length,
    hardProblems: rows.filter(row => row.problems.length).length,
    needReview: rows.filter(row => row.notes.length).length,
    totalRows: rows.length,
    note: '自动信号只覆盖结构性问题；审美判断仍需人看截图。',
  }, null, 2));
  if (loadFailures) process.exitCode = 2;
}

main().catch(error => fail(error.message));
