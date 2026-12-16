/* ============================================================
   首屏短片：四个场景，每 4.2 秒切一次，全部实时算出来
   没有视频文件、没有 GIF、没有第三方库。

   时间模型（关键，别用 setTimeout 累加）：
   clock 是「已播放毫秒」的累加器，每帧加上 dt；
   暂停 = 不再累加；跳段 = 直接改 clock。
   这样暂停、拖进度、切段三条路都不会让内容对不上进度条。
   ============================================================ */
export function mountReel(reelCv) {
  const ctx = reelCv.getContext('2d');
  if (!ctx) return false;
  reelCv.closest('.reel').classList.add('reel-ready');
  /* DPR 封顶 1.5：全屏画布的像素量直接决定每帧填充成本，
     2 倍图在集显上就是白烧一倍，跟肉眼几乎看不出差别。 */
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  const TAU = Math.PI * 2;
  const SCENE = 4200;
  const BG = '#08090d';

  const nameEl = document.getElementById('reelName');
  const idxEl = document.getElementById('reelIdx');
  const barEl = document.getElementById('reelBar');
  const barWrap = document.getElementById('reelBarWrap');
  const knobName = document.getElementById('knobName');
  const knobVal = document.getElementById('knobVal');

  let W = 0, H = 0, raf = 0, lastTs = 0, clock = 0;
  let idx = -1, cur = null, prev = null, visible = true, paused = false;
  let transT = 0, pointerX = NaN, pointerY = NaN, tilt = 0, tiltV = 0;
  let transMode = 'cut';
  let fps = 60, frames = 0, fpsAt = 0;

  /* 当前场景的可调参数（每个场景有自己的默认值） */
  const param = { name: '粒子数', min: 120, max: 900, value: 520, unit: '' };
  const rand = (a, b) => a + Math.random() * (b - a);
  const clear = () => { ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); };

  /* --- 转场：模糊叠化（Emil 的老招：模糊能盖住两个状态重叠的缝） --- */
  const dissolve = u => {
    const t = Math.PI * 2 * u;
    const cx0 = W * (.5 + .12 * Math.sin(t)), cy0 = H * (.5 + .1 * Math.cos(t * .8));
    const rad = 90 * (1 - u) + 24;
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU + t * .35;
      const rr = Math.max(W, H) * (.08 + .5 * u * (.75 + .25 * Math.sin(a * 3 + t)));
      const x = cx0 + Math.cos(a) * rr, y = cy0 + Math.sin(a) * rr * .72;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(238,241,246,' + (.14 * (1 - u)).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(238,241,246,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    }
  };

  /* --- 01 流场：粒子跟着正弦向量场走 --- */
  const flow = { parts: [] };
  flow.enter = () => {
    flow.parts = [];
    const n = Math.round(param.value);
    for (let i = 0; i < n; i++) {
      flow.parts.push({ x: rand(0, W), y: rand(0, H), age: rand(6, 70), life: rand(60, 210) });
    }
    clear();
  };
  flow.draw = (u, t, boost) => {
    ctx.save();
    ctx.translate(-tilt * 14, -tilt * 5);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(8,9,13,.085)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    /* 底部一层缓慢呼吸的紫光，避免画面发死。
       渐变对象缓存起来复用——每帧 createRadialGradient 会不停分配对象。 */
    if (!flow.glow || flow.glowW !== W || flow.glowH !== H) {
      flow.glowW = W; flow.glowH = H;
      flow.glow = ctx.createRadialGradient(W * .5, H * .52, 0, W * .5, H * .52, Math.min(W, H) * .62);
      flow.glow.addColorStop(0, 'rgba(72,48,180,.10)');
      flow.glow.addColorStop(1, 'rgba(8,9,13,0)');
    }
    ctx.globalAlpha = Math.min(1, boost);
    ctx.fillStyle = flow.glow;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (const p of flow.parts) {
      const px = p.x, py = p.y;
      const a = Math.sin(p.y * .011 + t * .9) * 1.9 + Math.cos(p.x * .009 - t * .7) * 1.9;
      p.x += Math.cos(a) * 2.7;
      p.y += Math.sin(a) * 2.7;
      if (!Number.isNaN(pointerX)) {
        const dx = p.x - pointerX, dy = p.y - pointerY, d2 = dx * dx + dy * dy;
        if (d2 < 6400 && d2 > 1) {
          const d = Math.sqrt(d2), f = (80 - d) / 40;
          p.x += dx / d * f; p.y += dy / d * f;
        }
      }
      p.age++;
      if (p.x < -8 || p.x > W + 8 || p.y < -8 || p.y > H + 8 || p.age > p.life) {
        p.x = rand(0, W); p.y = rand(0, H); p.age = 0; p.life = rand(60, 190);
        continue;
      }
      const k = p.x / W;
      const r = Math.round(107 + (60 - 107) * k);
      const g2 = Math.round(75 + (203 - 75) * k);
      const fade = Math.min(1, p.age / 12);
      ctx.strokeStyle = 'rgba(' + r + ',' + g2 + ',255,' + (.46 * fade * boost).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'butt';
  };

  /* --- 02 环形网格：手写透视投影的环面 --- */
  const torus = {};
  torus.enter = clear;
  torus.draw = (u, t, boost) => {
    clear();
    const cx = W / 2 + tilt * 26, cy = H * .5;
    const R = Math.min(W, H) * .27;
    const r = R * .34;
    const rotY = t * .55 * boost * (param.value / 55);
    const rotX = .95 + Math.sin(t * .25) * .18;
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    const fov = Math.min(W, H) * 2.4;

    /* 渐变缓存复用，避免每帧新建对象 */
    if (!torus.glow || torus.gw !== W || torus.gh !== H) {
      torus.gw = W; torus.gh = H;
      torus.glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * .62);
      torus.glow.addColorStop(0, 'rgba(107,75,255,.16)');
      torus.glow.addColorStop(1, 'rgba(8,9,13,0)');
    }
    ctx.globalAlpha = Math.min(1, boost);
    ctx.fillStyle = torus.glow;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    const project = (x, y, z) => {
      const y2 = y * cosX - z * sinX;
      const z2 = y * sinX + z * cosX;
      const k = fov / (fov + z2);
      return [cx + x * k, cy + y2 * k];
    };
    const point = (v, uu) => project(
      (R + r * Math.cos(v)) * Math.cos(uu),
      (R + r * Math.cos(v)) * Math.sin(uu),
      r * Math.sin(v)
    );

    ctx.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const v = i / 18 * TAU;
      ctx.beginPath();
      for (let j = 0; j <= 60; j++) {
        const [X, Y] = point(v, j / 60 * TAU + rotY);
        j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
      }
      ctx.strokeStyle = 'rgba(122,110,255,' + ((.10 + .22 * (i / 18)) * boost).toFixed(3) + ')';
      ctx.stroke();
    }
    for (let k = 0; k < 10; k++) {
      const uu = k / 10 * TAU + rotY;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const [X, Y] = point(i / 40 * TAU, uu);
        i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
      }
      ctx.strokeStyle = 'rgba(60,203,255,' + (.12 * boost).toFixed(3) + ')';
      ctx.stroke();
    }
    const vh = (t * .9) % TAU;
    ctx.beginPath();
    for (let j = 0; j <= 90; j++) {
      const [X, Y] = point(vh, j / 90 * TAU + rotY);
      j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    }
    ctx.strokeStyle = 'rgba(214,238,255,' + (.55 * boost).toFixed(3) + ')';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.lineWidth = 1;
  };

  /* --- 03 数据波面：透视网格上的行波 --- */
  const wave = {};
  wave.enter = clear;
  wave.draw = (u, t, boost) => {
    clear();
    const cols = 30, rows = 16;
    const ampK = param.value / 100;
    for (let rw = rows - 1; rw >= 0; rw--) {
      const d = (rw + 1) / rows;
      const yBase = H * .44 + d * H * .40;
      const spread = W * .92 * (.22 + .78 * d);
      const amp = H * .075 * (.25 + .75 * d) * boost * ampK;
      const alpha = .12 + .55 * d;
      const xs = [], ys = [];
      for (let c = 0; c <= cols; c++) {
        xs.push(W / 2 + (c / cols - .5) * spread);
        ys.push(yBase
          + Math.sin(c * .42 + t * 1.7 + d * 4) * amp
          + Math.cos(c * .21 - t * 1.1) * amp * .55);
      }
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) c ? ctx.lineTo(xs[c], ys[c]) : ctx.moveTo(xs[c], ys[c]);
      ctx.strokeStyle = 'rgba(96,124,220,' + (alpha * .38).toFixed(3) + ')';
      ctx.stroke();
      for (let c = 0; c <= cols; c++) {
        const k = c / cols;
        const r = Math.round(107 + (60 - 107) * k);
        const g = Math.round(75 + (203 - 75) * k);
        ctx.fillStyle = 'rgba(' + r + ',' + g + ',255,' + alpha.toFixed(3) + ')';
        ctx.fillRect(xs[c] - 1.2, ys[c] - 1.2, 2.4, 2.4);
      }
    }
  };

  /* --- 04 文字切片：字形被横向切条后错位 --- */
  const type = {};
  type.enter = clear;
  type.draw = (u, t, boost) => {
    clear();
    const font = s => '800 ' + s.toFixed(1) + 'px "Arial Black",Impact,Arial,sans-serif';
    let size = Math.min(H * .44, W * .30);
    ctx.font = font(size);
    const mw = ctx.measureText('WEBUI').width;
    if (mw > W * .84) { size *= (W * .84) / mw; ctx.font = font(size); }

    const cx = W / 2 + tilt * 30, cy = H * .46 + tilt * 12;
    const bands = 24;
    const total = size * 1.02;
    const top = cy - total / 2;
    const bh = total / bands;
    const jit = param.value / 100;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < bands; i++) {
      const y0 = top + i * bh;
      const mid = 1 - Math.abs(i / (bands - 1) - .5) * 2;
      const off = Math.sin(i * .62 + t * 3.2) * size * .13 * mid * boost * jit;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y0, W, bh + .6);
      ctx.clip();
      ctx.fillStyle = 'rgba(107,75,255,.55)';
      ctx.fillText('WEBUI', cx + off - 3, cy - 1);
      ctx.fillStyle = 'rgba(60,203,255,.45)';
      ctx.fillText('WEBUI', cx + off + 3, cy + 1);
      ctx.fillStyle = '#f2f4f8';
      ctx.fillText('WEBUI', cx + off, cy);
      ctx.restore();
    }

    const sy = top + ((t * .5) % 1) * total;
    const sg = ctx.createLinearGradient(0, sy - 12, 0, sy + 12);
    sg.addColorStop(0, 'rgba(60,203,255,0)');
    sg.addColorStop(.5, 'rgba(60,203,255,.45)');
    sg.addColorStop(1, 'rgba(60,203,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(W * .05, sy - 12, W * .9, 24);

    ctx.font = '9px ui-monospace,Consolas,monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(190,200,220,.42)';
    const tick = '155 MECHANISMS / 81 FILMS / 427 DOCS';
    const tw = ctx.measureText(tick).width;
    const shift = (t * 46) % (tw + 40);
    const x0 = W * .05 - shift;
    ctx.fillText(tick, x0, H * .72);
    ctx.fillText(tick, x0 + tw + 40, H * .72);
    ctx.textAlign = 'center';
  };

  const scenes = [
    { name: '流场', obj: flow, p: { name: '粒子数', min: 120, max: 900, value: 520, unit: '' } },
    { name: '环形网格', obj: torus, p: { name: '旋转速度', min: 20, max: 160, value: 55, unit: '%' } },
    { name: '数据波面', obj: wave, p: { name: '波幅', min: 40, max: 220, value: 100, unit: '%' } },
    { name: '文字切片', obj: type, p: { name: '错位强度', min: 0, max: 200, value: 100, unit: '%' } }
  ];

  /* 窄屏自动减粒子：手机 GPU 比桌面弱得多，别一上来就 520 条 */
  const narrow = () => innerWidth < 720;
  if (narrow()) scenes[0].p.value = 260;

  const resize = () => {
    W = reelCv.clientWidth || 1;
    H = reelCv.clientHeight || 1;
    reelCv.width = Math.round(W * DPR);
    reelCv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (cur) cur.obj.enter();
  };

  const syncKnob = () => {
    if (!knobName) return;
    knobName.textContent = param.name;
    if (knobVal) {
      knobVal.textContent = String(Math.round(param.value)) + param.unit;
      knobVal.setAttribute('aria-valuemin', String(param.min));
      knobVal.setAttribute('aria-valuemax', String(param.max));
      knobVal.setAttribute('aria-valuenow', String(Math.round(param.value)));
    }
  };

  /* 拖参数的键盘替代：方向键调步进，Shift 加速，Home/End 到端点。
     纯拖拽没有键盘路径，等于把一部分人挡在外面。 */
  const nudgeKnob = delta => {
    const span = param.max - param.min;
    const step = span / 40 * delta;
    param.value = Math.max(param.min, Math.min(param.max, param.value + step));
    syncKnob();
  };

  const enterScene = i => {
    prev = cur;
    idx = i;
    cur = scenes[i];
    Object.assign(param, cur.p);
    cur.obj.enter();
    transT = prev && !paused && transMode === 'wash' ? 1 : 0;
    if (nameEl) nameEl.textContent = cur.name;
    if (idxEl) idxEl.textContent = '0' + (i + 1) + ' / 0' + scenes.length;
    syncKnob();
  };

  const tick = ts => {
    if (!paused && lastTs && ts - lastTs < 1000 / 30 - 2) {
      raf = requestAnimationFrame(tick);
      return;
    }
    raf = 0;
    const dt = lastTs ? Math.min(64, ts - lastTs) : 0;
    lastTs = ts;
    if (!paused) clock += dt;

    const i = ((Math.floor(clock / SCENE) % scenes.length) + scenes.length) % scenes.length;
    if (i !== idx) enterScene(i);
    const local = ((clock % SCENE) + SCENE) % SCENE / SCENE;

    /* 每播完一轮，整段画面强度往上叠一格（最多 +40%） */
    const boost = 1 + Math.min(.4, Math.floor(clock / SCENE) * .12);

    /* 指针视差：橡皮筋回正，不是死盯 */
    const want = Number.isNaN(pointerX) ? 0 : (pointerX / (W || 1) - .5) * 2;
    tiltV = (tiltV + (want - tilt) * .06 - tiltV * .12) * .86;
    tilt = Math.max(-1, Math.min(1, tilt + tiltV));

    /* 转场期间新画面本身是虚的，聚焦到实——所以要在绘制时就挂 blur */
    ctx.save();
    if (transT > 0 && transMode === 'wash') ctx.filter = 'blur(' + (transT * 7).toFixed(1) + 'px)';
    cur.obj.draw(local, local * SCENE / 1000, boost);
    ctx.restore();

    /* 转场叠层：新画面从模糊里聚焦，旧画面化开（blur 盖住两个状态的缝） */
    if (transT > 0 && transMode === 'wash') {
      transT = Math.max(0, transT - dt / 400);
      const k = transT;
      if (prev && prev.obj) {
        ctx.save();
        ctx.globalAlpha = k * k;
        ctx.filter = 'blur(' + (k * 9).toFixed(1) + 'px)';
        prev.obj.draw(local * .6, local * SCENE / 1000, boost);
        ctx.restore();
      }
      const u = 1 - k;
      if (u < .35) dissolve(u / .35);
    }

    if (barEl) barEl.style.transform = 'scaleX(' + local.toFixed(4) + ')';
    const progress = String(Math.round(local * 100));
    if (barWrap && barWrap.getAttribute('aria-valuenow') !== progress) barWrap.setAttribute('aria-valuenow', progress);

    frames++;
    if (ts - fpsAt > 500) {
      fps = Math.round(frames * 1000 / (ts - fpsAt));
      frames = 0; fpsAt = ts;
      const hud = document.getElementById('xrayFps');
      if (hud) hud.textContent = fps + ' fps';
    }
    if (!paused) raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (raf || !visible || document.hidden) return;
    lastTs = 0;
    raf = requestAnimationFrame(tick);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  /* 跳段：只改 clock，时钟与进度条永远一致 */
  const seekScene = delta => {
    const base = Math.floor(clock / SCENE);
    clock = (base + delta) * SCENE;
    const i = ((Math.floor(clock / SCENE) % scenes.length) + scenes.length) % scenes.length;
    if (i !== idx) enterScene(i);
    start();
  };

  resize();
  const measure = () => {
    if (W !== reelCv.clientWidth || H !== reelCv.clientHeight) resize();
  };
  {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        if (visible) { measure(); start(); } else stop();
      }, { threshold: .05 });
      io.observe(reelCv);
    } else start();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (visible) start();
    });
    addEventListener('resize', () => { if (visible) { measure(); start(); } });

    /* ---------- 拖画面 = 调当前场景参数 ---------- */
    const screen = document.getElementById('reelScreen');
    if (screen) {
      let dragging = false, dragStart = 0, dragBase = 0, moved = false;

      screen.addEventListener('pointerdown', e => {
        if (e.target.closest('.reel-bar')) return;
        dragging = true; moved = false;
        dragStart = e.clientX; dragBase = param.value;
        screen.classList.add('grabbing');
        screen.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      screen.addEventListener('pointermove', e => {
        const r = screen.getBoundingClientRect();
        pointerX = e.clientX - r.left;
        pointerY = e.clientY - r.top;
        if (!dragging) return;
        const dx = e.clientX - dragStart;
        if (Math.abs(dx) > 3) moved = true;
        /* 统算而不是累加：拖回原处数值精确复原 */
        const span = param.max - param.min;
        param.value = Math.max(param.min, Math.min(param.max, dragBase + dx / 2.2 * span / 100));
        syncKnob();
        start();
      });
      const endDrag = e => {
        if (!dragging) return;
        dragging = false;
        screen.classList.remove('grabbing');
        try { screen.releasePointerCapture(e.pointerId); } catch (_) {}
        if (!moved) seekScene(1);       /* 点一下 = 下一段 */
      };
      screen.addEventListener('pointerup', endDrag);
      screen.addEventListener('pointercancel', endDrag);
      screen.addEventListener('pointerleave', () => { pointerX = NaN; pointerY = NaN; });
    }

    /* ---------- 参数滑块：拖 + 键盘两条路 ---------- */
    const knob = knobVal;
    if (knob) {
      let kStart = 0, kBase = 0, kMoved = false;
      knob.addEventListener('pointerdown', e => {
        kMoved = false;
        kStart = e.clientX; kBase = param.value;
        knob.setPointerCapture(e.pointerId);
        e.preventDefault();
        e.stopPropagation();
      });
      knob.addEventListener('pointermove', e => {
        if (!knob.hasPointerCapture?.(e.pointerId) && !kMoved && e.buttons === 0) return;
        const dx = e.clientX - kStart;
        if (Math.abs(dx) > 2) kMoved = true;
        const span = param.max - param.min;
        param.value = Math.max(param.min, Math.min(param.max, kBase + dx / 2.2 * span / 100));
        syncKnob();
        start();
      });
      const endKnob = e => {
        try { knob.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      knob.addEventListener('pointerup', endKnob);
      knob.addEventListener('pointercancel', endKnob);
      knob.addEventListener('keydown', e => {
        const big = e.shiftKey ? 5 : 1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { nudgeKnob(big); e.preventDefault(); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { nudgeKnob(-big); e.preventDefault(); }
        else if (e.key === 'Home') { param.value = param.min; syncKnob(); e.preventDefault(); }
        else if (e.key === 'End') { param.value = param.max; syncKnob(); e.preventDefault(); }
        if (e.defaultPrevented) start();
      });
    }

    /* ---------- 底栏进度条可拖 ---------- */
    const wrap = barWrap;
    if (wrap) {
      let scrubbing = false;
      const scrubTo = e => {
        const r = wrap.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1)));
        const base = Math.floor(clock / SCENE) * SCENE;
        clock = base + p * SCENE;
        start();
      };
      wrap.addEventListener('pointerdown', e => {
        scrubbing = true;
        wrap.setPointerCapture(e.pointerId);
        scrubTo(e);
        e.preventDefault();
      });
      wrap.addEventListener('pointermove', e => { if (scrubbing) scrubTo(e); });
      const endScrub = e => {
        if (!scrubbing) return;
        scrubbing = false;
        try { wrap.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      wrap.addEventListener('pointerup', endScrub);
      wrap.addEventListener('pointercancel', endScrub);
      wrap.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { clock += SCENE * .1; e.preventDefault(); }
        if (e.key === 'ArrowLeft') { clock -= SCENE * .1; e.preventDefault(); }
        if (e.defaultPrevented) start();
      });
    }

    /* ---------- 按钮 ---------- */
    const prevBtn = document.getElementById('reelPrev');
    const nextBtn = document.getElementById('reelNext');
    const transBtn = document.getElementById('reelTrans');
    const pauseBtn = document.getElementById('reelPause');
    if (prevBtn) prevBtn.addEventListener('click', () => seekScene(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => seekScene(1));
    if (transBtn) {
      transBtn.addEventListener('click', () => {
        transMode = transMode === 'wash' ? 'cut' : 'wash';
        transT = 0;
        transBtn.textContent = transMode === 'wash' ? '转场：溶解' : '转场：硬切';
        transBtn.setAttribute('aria-pressed', String(transMode === 'cut'));
        transBtn.setAttribute('aria-label', transMode === 'wash' ? '切镜用噪波溶解过渡' : '切镜用硬切');
      });
    }
    /* 自动播放的片子必须给一个看得见的暂停键（Vercel 界面规范） */
    const togglePause = () => {
      paused = !paused;
      if (paused) { transT = 0; stop(); } else start();
      if (pauseBtn) {
        pauseBtn.textContent = paused ? '▶ 继续' : '⏸ 暂停';
        pauseBtn.setAttribute('aria-pressed', String(paused));
      }
    };
    pauseBtn?.addEventListener('click', togglePause);

    /* ---------- 键盘：空格暂停 / 前后跳段 ---------- */
    document.addEventListener('keydown', e => {
      if (!visible || e.defaultPrevented || document.activeElement?.closest('input,textarea,select,button,a,[contenteditable],[role="slider"]')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      }
      if (e.key === 'ArrowRight' && e.altKey) seekScene(1);
      if (e.key === 'ArrowLeft' && e.altKey) seekScene(-1);
    });
  }
  return true;
}

