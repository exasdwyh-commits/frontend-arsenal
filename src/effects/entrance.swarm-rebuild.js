export default {
  id: 'swarm-rebuild', group: 'entrance', name: '光标群重建页面',
  lib: 'agent-build / swarm-site',
  desc: '一群带名牌的 AI 光标从中心飞出，逐个给页面块套上选框、标尺寸、打字/淡入，配 HUD 进度与「SIMULATION」标识，把整页一块块重建出来。机制提炼自 magnoscg/agent-build（MIT）与 swarm-site，原生 JS/CSS 独立实现；所有角色名与进度均为表演数据，不连接任何真实 Agent。',
  deps: '无',
  note: '六个坑：① 隐藏块必须用 visibility:hidden 而不是 opacity/display——前者保住布局，光标量到的框才不会在揭示时整体跳动；② 块坐标用 offsetLeft/offsetTop（布局坐标），别用 getBoundingClientRect，否则舞台被 fitPreview 缩放后 overlay 与块会错位；③ 帧时钟用 dt 累加而不是 setTimeout 链，暂停/跳过/低帧率都不会漂；④ 光标群是"每个 agent 各自领一个块"的并发队列，不是全局一个进度条——否则看起来只有一个人在干活；⑤ 出发点要按角度散开、t0 要逐个错开几十毫秒，所有光标同点同刻起飞会先糊成一坨再齐步走，像复印机而不是一群人（名牌也要朝背离中心的一侧挂，否则下半圈互相压住）；⑥ agent 数量必须按块数封顶，多余的光标只会空转。另外：全程要写清楚 SIMULATION（agent-build 的硬规矩），不能让访客以为真有 AI 在改页面；动态样式走 element.style / CSSOM，不拼 innerHTML。两个接入参数：chrome:false 去掉 HUD/标尺/角标（嵌进正文时它们会盖住宿主排版），dim:0.16 给块留一层幽灵底（全隐会让卡片先空一下，像加载失败）。',

  scenes: { places: ['首屏', '发布会', '作品集'], goals: ['营造氛围', '内容呈现'], triggers: ['页面加载', '点击'], projects: ['AI 产品', '开发者工具', '品牌官网'] },
  code: `/* 帧时钟 + 并发 agent 队列（原生复刻，零依赖） */
let t = 0, prev = 0;
const tick = now => {
  const dt = Math.min(64, now - prev); prev = now;
  t += dt;
  for (const a of agents) {
    const job = jobs[a.job];
    if (!job) continue;
    const p = clamp01((t - a.t0) / DUR);          // 每个 agent 自己的进度
    moveCursor(a, job, p);                         // 从 hub 飞到块
    if (p > .55) drawBox(a, job);                  // 选框 + 尺寸
    if (p >= 1) { reveal(job); a.job = nextJob(); a.t0 = t; }
  }
  raf = requestAnimationFrame(tick);
};

/* 关键①：visibility 保布局；②：offset* 抗缩放；④：并发队列 */
for (const block of blocks) block.style.visibility = 'hidden';

/* 关键⑤：出发点按角度散开、起飞时间逐个错开，才像"一群人" */
agents.forEach((a, i) => {
  const ang = (Math.PI * 2 * i) / agents.length - Math.PI / 2;
  a.homeX = cx + Math.cos(ang) * hubR;
  a.homeY = cy + Math.sin(ang) * hubR;
});`,

  init(el, ctx) {
    const opts = ctx || {};
    const loop = opts.loop !== false;
    const agentCount = Math.max(3, Math.min(12, opts.count || 7));
    /* 降动效由调用方决定：effects 舞台默认跑（访客是专程来看机制的），
       正式接入页面时按 prefers-reduced-motion 传 reduce:true 即可。 */

    const host = el;

    /* 空舞台（effects.html 的 #mStage）：自己造一组演示块。
       传入已有内容的容器（ecosystem）时，直接用真实内容重建。 */
    const buildDemo = () => {
      const demo = document.createElement('div');
      demo.className = 'srb-demo';
      demo.style.cssText = 'padding:16px 18px;box-sizing:border-box;width:100%;height:100%;' +
        'font-family:system-ui,"Microsoft YaHei",sans-serif;color:#e8ecf4;' +
        'background:linear-gradient(160deg,#101320,#0a0c13);display:flex;flex-direction:column;gap:9px';
      const mk = (tag, text, css) => {
        const n = document.createElement(tag);
        n.textContent = text;
        n.style.cssText = css;
        return n;
      };
      demo.appendChild(mk('div', 'OVERVIEW / 状态总览', 'font:700 9px/1 ui-monospace,Consolas,monospace;letter-spacing:.18em;color:#8b93a4'));
      demo.appendChild(mk('h3', '整个网络，一屏看完', 'margin:0;font-size:17px;line-height:1.3;letter-spacing:-.02em'));
      demo.appendChild(mk('p', '38 台设备在线 · 2 条告警 · 上行 94 Mbps', 'margin:0;font-size:10.5px;line-height:1.5;color:#98a3b8'));
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:7px;margin-top:2px';
      for (const [t, v] of [['CPU', '12%'], ['MEM', '41%'], ['WAN', 'OK']]) {
        const card = document.createElement('div');
        card.style.cssText = 'flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:6px;padding:7px 9px';
        card.appendChild(mk('div', t, 'font:9px/1 ui-monospace,Consolas,monospace;color:#7b8494;letter-spacing:.1em'));
        card.appendChild(mk('div', v, 'margin-top:4px;font-size:14px;font-weight:700;color:#c3ea3a'));
        row.appendChild(card);
      }
      demo.appendChild(row);
      demo.appendChild(mk('span', '查看完整报告 ↗', 'margin-top:2px;font-size:10px;color:#9d8bff'));
      return demo;
    };

    let blocks = opts.blocks
      ? Array.from(opts.blocks)
      : [...host.children].filter(n => !/^(SCRIPT|STYLE)$/.test(n.tagName));
    if (!blocks.length && !opts.blocks) {
      const demo = buildDemo();
      host.appendChild(demo);
      /* 演示块要拆成「块」而不是整块当一块，否则 7 个 agent 抢 1 个活 */
      blocks = [...demo.children];
    }
    if (!blocks.length) return () => {};

    /* 降动效替代：内容照常可见，只留一句说明，不给舞台留空白 */
    if (opts.reduce === true) {
      const note = document.createElement('div');
      note.textContent = 'SIMULATION · 已按减少动效设置跳过动画';
      note.style.cssText = 'margin-top:10px;font:10px/1 ui-monospace,Consolas,monospace;' +
        'letter-spacing:.1em;color:#8b93a4';
      host.appendChild(note);
      return () => note.remove();
    }

    let STYLE = document.querySelector('style[data-fx="swarm-rebuild"]');
    if (!STYLE) {
      STYLE = document.createElement('style');
      STYLE.setAttribute('data-fx', 'swarm-rebuild');
      STYLE.textContent = [
      '.srb{position:relative;overflow:hidden;contain:layout}',
      '.srb-hud{position:absolute;left:10px;top:10px;z-index:8;display:flex;align-items:center;gap:8px;',
      '  font:10px/1 ui-monospace,Consolas,monospace;letter-spacing:.12em;color:#c6d0e0;',
      '  background:rgba(8,10,17,.9);border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:6px 9px}',
      '.srb-hud b{color:#c3ea3a;font-weight:700}',
      '.srb-bar{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.12)}',
      '.srb-bar i{display:block;height:100%;width:100%;transform:scaleX(0);transform-origin:left;',
      '  background:linear-gradient(90deg,#6b4bff,#3ccbff)}',
      '.srb-cursor{position:absolute;left:0;top:0;z-index:7;pointer-events:none;will-change:transform}',
      '.srb-cursor svg{display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}',
      '.srb-tag{position:absolute;left:14px;top:14px;white-space:nowrap;font:9px/1 ui-monospace,Consolas,monospace;',
      '  letter-spacing:.1em;color:#0a0b0e;background:var(--c,#7c6bff);border-radius:3px;padding:3px 5px}',
      '.srb-box{position:absolute;z-index:6;pointer-events:none;border:1px dashed var(--c,#7c6bff);',
      '  box-shadow:0 0 0 1px rgba(0,0,0,.35) inset;opacity:0;transition:opacity .18s ease-out}',
      '.srb-box::before,.srb-box::after{content:"";position:absolute;width:5px;height:5px;',
      '  background:var(--c,#7c6bff);border-radius:1px}',
      '.srb-box::before{left:-3px;top:-3px}.srb-box::after{right:-3px;bottom:-3px}',
      '.srb-size{position:absolute;right:-1px;bottom:-16px;white-space:nowrap;',
      '  font:9px/1 ui-monospace,Consolas,monospace;color:#0a0b0e;background:var(--c,#7c6bff);',
      '  border-radius:2px;padding:2px 4px}',
      '.srb-ruler{position:absolute;left:0;right:0;top:0;height:14px;z-index:5;pointer-events:none;',
      '  opacity:.5;background:repeating-linear-gradient(90deg,rgba(255,255,255,.22) 0 1px,transparent 1px 20px)}',
      '.srb-live{position:absolute;right:10px;top:10px;z-index:8;',
      '  font:9px/1 ui-monospace,Consolas,monospace;letter-spacing:.16em;color:#8b93a4;',
      '  background:rgba(8,10,17,.9);border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:6px 9px}',
      /* 揭示只淡入，visibility 负责保布局：两者分工，不给块加 transform/height 动画 */
      '.srb .srb-block{transition:opacity .35s ease-out}'
    ].join('');
      document.head.appendChild(STYLE);
    }

    host.classList.add('srb');
    const W = () => host.clientWidth || 1;
    const H = () => host.clientHeight || 1;
    /* chrome:false 只留光标、选框和底部进度条——嵌进正文时，
       HUD 与标尺会盖住宿主自己的排版 */
    const chrome = opts.chrome !== false;

    /* overlay 都挂在 host 内，跟着舞台一起被缩放，坐标用 offset* 布局值 */
    const layer = document.createElement('div');
    layer.className = 'srb-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;inset:0;z-index:5;pointer-events:none';
    host.appendChild(layer);

    const ruler = document.createElement('div');
    ruler.className = 'srb-ruler';
    if (chrome) layer.appendChild(ruler);

    const hud = document.createElement('div');
    hud.className = 'srb-hud';
    const hudName = document.createElement('b');
    hudName.textContent = 'SIMULATION';
    const hudText = document.createElement('span');
    hud.appendChild(hudName);
    hud.appendChild(hudText);
    if (chrome) layer.appendChild(hud);

    const live = document.createElement('div');
    live.className = 'srb-live';
    live.textContent = '● LIVE';
    if (chrome) layer.appendChild(live);

    const bar = document.createElement('div');
    bar.className = 'srb-bar';
    const barFill = document.createElement('i');
    bar.appendChild(barFill);
    layer.appendChild(bar);

    const COLORS = ['#8b7bff', '#3ccbff', '#c3ea3a', '#ff8fb1', '#7fd8c0'];
    const JOBS = blocks.map((node, i) => ({ node, i, done: false }));
    let next = 0;
    const takeJob = () => (next < JOBS.length ? JOBS[next++] : null);

    const agents = [];
    /* agent 多于块就是空转：一人一块封顶 */
    const swarmSize = Math.min(agentCount, JOBS.length);
    for (let i = 0; i < swarmSize; i++) {
      const c = document.createElement('div');
      c.className = 'srb-cursor';
      c.style.setProperty('--c', COLORS[i % COLORS.length]);
      c.style.transition = 'opacity .3s ease-out';
      /* 不用 innerHTML 拼节点：用 SVG DOM（严格 CSP 下也不碰 Trusted Types） */
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('width', '16'); svg.setAttribute('height', '20');
      svg.setAttribute('viewBox', '0 0 16 20');
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', 'M1 1l13 8-6 1.2 3.2 5.6-2.6 1.5-3.2-5.6L1 16z');
      path.setAttribute('fill', COLORS[i % COLORS.length]);
      path.setAttribute('stroke', '#0a0b0e'); path.setAttribute('stroke-width', '1.2');
      path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
      c.appendChild(svg);
      const tag = document.createElement('span');
      tag.className = 'srb-tag';
      tag.style.setProperty('--c', COLORS[i % COLORS.length]);
      tag.textContent = 'AGENT ' + String(i + 1).padStart(2, '0');
      c.appendChild(tag);
      layer.appendChild(c);

      const box = document.createElement('div');
      box.className = 'srb-box';
      box.style.setProperty('--c', COLORS[i % COLORS.length]);
      const size = document.createElement('span');
      size.className = 'srb-size';
      box.appendChild(size);
      layer.appendChild(box);

      agents.push({ c, box, size, job: null, t0: 0, hx: 0, hy: 0, idx: i });
    }

    /* 出发点按角度散开：全部堆在正中会先糊成一坨再飞散，看不出"一群" */
    const cx = W() / 2, cy = H() / 2;
    const hubR = Math.min(W(), H()) * 0.16;
    agents.forEach((a, i) => {
      const ang = (Math.PI * 2 * i) / agents.length - Math.PI / 2;
      a.homeX = cx + Math.cos(ang) * hubR;
      a.homeY = cy + Math.sin(ang) * hubR;
      a.hx = a.homeX; a.hy = a.homeY;
      a.c.style.transform = 'translate(' + a.hx.toFixed(1) + 'px,' + a.hy.toFixed(1) + 'px)';
      /* 名牌朝背离中心的一侧挂：全挂右下的话，下半圈的名牌会互相压住 */
      const tag = a.c.lastChild;
      const leftSide = Math.cos(ang) < 0;
      tag.style.top = Math.sin(ang) > 0 ? '-16px' : '14px';
      tag.style.left = leftSide ? '-8px' : '14px';
      tag.style.transform = leftSide ? 'translateX(-100%)' : 'none';
    });

    /* 隐藏所有块：visibility 保布局，原子不占位也不塌；opacity 只负责淡入 */
    /* dim>0 时块不彻底隐藏，而是留一层幽灵底：嵌进正文的卡片里，
       全隐会先出现一块空白，像加载失败；幽灵底既保住"待重建"的观感，
       也不会让版面塌下去。dim=0 仍是从无到有（图鉴舞台用这个）。 */
    const DIM = Math.max(0, Math.min(0.9, opts.dim || 0));
    const saved = blocks.map(b => ({ node: b, vis: b.style.visibility, op: b.style.opacity }));
    for (const b of blocks) {
      if (DIM > 0) {
        b.style.opacity = String(DIM);
      } else {
        b.style.visibility = 'hidden';
        b.style.opacity = '0';
      }
    }
    /* 过渡类下一帧再挂：同一帧挂上会从 1 淡到幽灵底，看着像闪一下 */
    const transitionFrame = requestAnimationFrame(() => {
      for (const b of blocks) b.classList.add('srb-block');
    });

    /* 几何一次量完，别每一帧读 offset*：读在写之后会强制同步布局，
       6200px 的首页上每帧 20 次这样的读，就是"卡"的来源。 */
    let GEO = [];
    const measure = () => {
      GEO = blocks.map(b => ({ l: b.offsetLeft, t: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight }));
    };
    measure();

    /* 窗口/字体变化后几何会变，但绝对不能每帧重量：只立个重测标记，
       下一帧开跑前补一次。读在写之前，不会触发同步布局。 */
    let ro = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(() => { needMeasure = true; });
      ro.observe(host);
    }

    const place = (agent, job, p) => {
      const g = GEO[job.i] || GEO[0];
      const bx = g.l, by = g.t;
      /* ease-out：先冲后稳 */
      const e = 1 - Math.pow(1 - p, 3);
      const x = agent.hx + (bx - agent.hx) * e;
      const y = agent.hy + (by - agent.hy) * e;
      agent.c.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      if (p > .5) {
        /* 选框的几何只在换块时写一次；每帧重写会白白触发样式重算 */
        const key = bx + ':' + by + ':' + g.w + ':' + g.h;
        if (agent.boxKey !== key) {
          agent.boxKey = key;
          agent.box.style.left = bx + 'px';
          agent.box.style.top = by + 'px';
          agent.box.style.width = g.w + 'px';
          agent.box.style.height = g.h + 'px';
          agent.size.textContent = g.w + ' × ' + g.h;
        }
        if (agent.box.style.opacity !== '1') agent.box.style.opacity = '1';
      } else if (agent.box.style.opacity !== '0') {
        agent.box.style.opacity = '0';
      }
    };

    const reveal = job => {
      if (job.done) return;
      job.node.style.visibility = 'visible';
      job.node.style.opacity = '1';
      job.done = true;
    };

    /* 揭示发生在抵达前一点：等光标停稳再出内容，会显得"卡了一下" */
    const REVEAL_AT = 0.9;
    const DUR = Math.max(60, opts.dur || 620);
    /* gap：循环时两轮之间的呼吸；stagger：每个 agent 的起飞间隔（节奏感来源） */
    const GAP = Math.max(120, opts.gap == null ? 1400 : opts.gap);
    const STAGGER = Math.max(0, opts.stagger == null ? 130 : opts.stagger);
    let t = 0, prev = 0, raf = 0, finished = false, cycleDone = false, nextAt = 0, paused = false;
    let fadeTimer = 0;
    let lastDone = -1, needMeasure = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      for (const b of blocks) {
        b.style.visibility = 'visible';
        b.style.opacity = '1';
      }
      for (const a of agents) { a.c.style.opacity = '0'; a.box.style.opacity = '0'; }
      hud.style.opacity = '0'; live.style.opacity = '0'; ruler.style.opacity = '0';
      barFill.style.transform = 'scaleX(1)';
      if (typeof opts.onDone === 'function') opts.onDone();
      if (loop) {
        /* 用时钟记下一轮的时间点，不用 setTimeout：暂停/恢复、切后台都不会错拍 */
        nextAt = t + GAP;
      } else {
        /* 一次性模式：淡出后恢复宿主样式并清理观察器。 */
        fadeTimer = setTimeout(() => api(), 380);
      }
    };

    const reset = () => {
      finished = false; cycleDone = false; nextAt = 0;
      next = 0; lastDone = -1;
      measure();                     /* 每轮开跑前重量一次，尺寸变了也不会错位 */
      for (const j of JOBS) j.done = false;
      for (const b of blocks) {
        if (DIM > 0) {
          b.style.visibility = 'visible';
          b.style.opacity = String(DIM);
        } else {
          b.style.visibility = 'hidden';
          b.style.opacity = '0';
        }
      }
      for (const a of agents) {
        a.hx = a.homeX; a.hy = a.homeY;
        a.c.style.transform = 'translate(' + a.hx.toFixed(1) + 'px,' + a.hy.toFixed(1) + 'px)';
        a.job = takeJob();
        a.boxKey = null;
        /* 错开起飞：同一个 t0 会让所有光标同步动作，像复印机而不是一群人 */
        a.t0 = t + a.idx * STAGGER;
        a.box.style.opacity = '0'; a.c.style.opacity = '1';
      }
      hud.style.opacity = '1'; live.style.opacity = '1'; ruler.style.opacity = '';
      barFill.style.transform = 'scaleX(0)';
    };

    /* 30fps 够用：单块飞行一秒多，降到 30 看不出步进，主线程负担却减半 */
    const FRAME = 1000 / 30;
    const tick = now => {
      if (prev && now - prev < FRAME - 1) { raf = requestAnimationFrame(tick); return; }
      const dt = prev ? Math.min(64, now - prev) : 16;
      prev = now;
      t += dt;
      if (needMeasure) { needMeasure = false; measure(); }

      let doneCount = 0;
      for (const a of agents) {
        if (a.job) {
          const p = Math.max(0, Math.min(1, (t - a.t0) / DUR));
          place(a, a.job, p);
          if (p >= REVEAL_AT) reveal(a.job);
          if (p >= 1) {
            const g = GEO[a.job.i] || GEO[0];
            a.hx = g.l; a.hy = g.t;
            a.job = takeJob(); a.t0 = t; a.boxKey = null;
            if (a.job) a.box.style.opacity = '0';
          }
        }
        if (!a.job) a.c.style.opacity = '0';
      }
      for (const j of JOBS) if (j.done) doneCount++;
      /* 进度条用 transform：width 每帧变会触发布局 */
      if (doneCount !== lastDone) {
        lastDone = doneCount;
        barFill.style.transform = 'scaleX(' + (doneCount / JOBS.length).toFixed(3) + ')';
        hudText.textContent = ' ' + doneCount + ' / ' + JOBS.length + ' 块 · ' + agents.length + ' agents';
      }

      if (doneCount === JOBS.length && !cycleDone) {
        cycleDone = true;
        finish();
        if (!loop) { raf = 0; return; }
      }
      /* 循环：到点就开下一轮；此刻 t 没推进就什么都不做（不会错拍） */
      if (loop && cycleDone && t >= nextAt) reset();
      raf = requestAnimationFrame(tick);
    };

    reset();
    raf = requestAnimationFrame(tick);

    const api = () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(transitionFrame);
      clearTimeout(fadeTimer);
      raf = 0; paused = true;
      if (ro) { ro.disconnect(); ro = null; }
      for (const s of saved) {
        s.node.style.visibility = s.vis;
        s.node.style.opacity = s.op;
        s.node.classList.remove('srb-block');
      }
      layer.remove();
      host.classList.remove('srb');
      /* STYLE 是同页所有实例共用的，谁都不许摘，留着无害 */
    };
    /* 暂停/恢复：滚出视野时不烧 CPU，回来接着上一拍，不从头开始 */
    api.pause = () => {
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = 0; paused = true;
    };
    api.resume = () => {
      if (!paused || (!loop && finished)) return;
      paused = false;
      prev = 0;
      raf = requestAnimationFrame(tick);
    };
    api.restart = () => {
      clearTimeout(fadeTimer);
      finished = false; cycleDone = false;
      reset();
      if (!raf) { paused = false; prev = 0; raf = requestAnimationFrame(tick); }
    };
    return api;
  }
};
