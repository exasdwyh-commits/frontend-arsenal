/* ============================================================
   portal.js —— 首页的动态层
   原则：JS 只做增强。所有内容在 HTML 里已经可读，
   脚本挂了、rAF 不跑、用户开了减少动效，页面都要完整可用。
   ============================================================ */

const sysReduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const params = new URLSearchParams(location.search);
const motionQuery = params.get('motion');
let motionPref = motionQuery === 'on' || motionQuery === 'off' ? motionQuery : null;
try {
  if (motionPref) localStorage.setItem('arsenal-motion', motionPref);
  else motionPref = localStorage.getItem('arsenal-motion');
} catch (_) {}

const reduce = motionPref === 'off' || (sysReduce && motionPref !== 'on');
if (reduce) document.documentElement.classList.add('no-motion');

/* ---------- 顶栏：滚动后加深 ---------- */
const bar = document.getElementById('topbar');
if (bar) {
  const onScroll = () => bar.classList.toggle('scrolled', window.scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- 首屏搭建：真实内容在 HTML 中，一轮演完即清理 ---------- */
const hero = document.querySelector('.hero-row');
const introNote = document.getElementById('heroBuildNote');
const introEligible = hero && !reduce && !document.hidden && !window.scrollY &&
  !location.hash && !params.get('q') && !params.get('type') &&
  performance.getEntriesByType('navigation')[0]?.type !== 'back_forward';

if (introEligible) {
  const listeners = new AbortController();
  const { signal } = listeners;
  const started = performance.now();
  let destroy;
  let deadline;
  const finish = () => {
    listeners.abort();
    clearTimeout(deadline);
    destroy?.();
    introNote.hidden = true;
  };
  for (const event of ['pointerdown', 'keydown', 'wheel', 'scroll', 'visibilitychange', 'pagehide']) {
    addEventListener(event, finish, { signal, passive: true });
  }
  import('./effects/entrance.swarm-rebuild.js').then(({ default: swarm }) => {
    if (signal.aborted || performance.now() - started > 550) { finish(); return; }
    const blocks = [...hero.querySelectorAll('[data-build]')].filter(block =>
      block.getBoundingClientRect().top < innerHeight);
    if (blocks.length < 3) { finish(); return; }
    introNote.hidden = false;
    destroy = swarm.init(hero, {
      blocks, loop: false, count: blocks.length, chrome: false, dim: .23, dur: 740, stagger: 95,
      onDone: () => { introNote.hidden = true; }
    });
    deadline = setTimeout(finish, 1600);
  }).catch(finish);
}

/* ---------- 实时短片：播放后才下载和分配画布 ---------- */
const reelPlay = document.getElementById('reelPlay');
reelPlay?.addEventListener('click', async () => {
  reelPlay.disabled = true;
  reelPlay.textContent = '正在加载短片…';
  try {
    const { mountReel } = await import('./portal-reel.js');
    if (!mountReel(document.getElementById('reelCanvas'))) throw new Error('Canvas unavailable');
    const pause = document.getElementById('reelPause');
    if (document.activeElement === reelPlay) pause.focus({ preventScroll: true });
    reelPlay.hidden = true;
  } catch {
    reelPlay.disabled = false;
    reelPlay.textContent = '短片加载失败，点击重试';
  }
});
document.getElementById('tryReel')?.addEventListener('click', () => {
  document.getElementById('reelScreen').scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'center' });
  (reelPlay.hidden ? document.getElementById('reelPause') : reelPlay).focus({ preventScroll: true });
});

/* ============================================================
   X-Ray 拆解模式：把整页正在跑的机制标出来
   ============================================================ */
const xrayBtn = document.getElementById('xrayBtn');
if (xrayBtn) {
  const FX = [
    ['.hero-title', '光标群重建', 'swarm-rebuild'],
    ['.reel', '四场景实时短片', 'portal-reel.js'],
    ['#magnet', '磁吸按钮', 'magnetic-btn'],
    ['.filters', '分段滑块', 'segmented-thumb']
  ];
  let on = false;
  const apply = () => {
    document.documentElement.classList.toggle('xray', on);
    xrayBtn.classList.toggle('on', on);
    xrayBtn.setAttribute('aria-pressed', String(on));
    const hud = document.getElementById('xrayHud');
    if (hud) hud.setAttribute('aria-hidden', String(!on));
    for (const [sel, label, note] of FX) {
      const el = document.querySelector(sel);
      if (!el) continue;
      if (on) {
        el.classList.add('fx');
        el.setAttribute('data-fx', label + (note && note !== '—' ? ' · ' + note : ''));
      } else {
        el.classList.remove('fx');
        el.removeAttribute('data-fx');
      }
    }
  };
  xrayBtn.addEventListener('click', () => { on = !on; apply(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'x' && e.key !== 'X') return;
    if (/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    on = !on; apply();
  });

  /* 试用区按钮：把入口摆在明面上，别让人自己找 */
  const tryXray = document.getElementById('tryXray');
  if (tryXray) tryXray.addEventListener('click', () => { on = !on; apply(); document.querySelector('#proof')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

/* ============================================================
   合成音效：Web Audio 实时算，零音频文件（tone-click 的做法）
   默认关闭；开了之后只有短促的机械咔嗒，不抢注意力。
   ============================================================ */
const soundBtn = document.getElementById('soundBtn');
if (soundBtn) {
  let ac = null, on = false;
  const ensureAc = () => {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    return ac;
  };
  /* 一个短促的方波咔嗒：频率下滑 + 指数衰减 */
  const tick = (freq, gain) => {
    if (!on) return;
    const c = ensureAc();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * .55, t + .05);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .07);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + .08);
    o.onended = () => { o.disconnect(); g.disconnect(); };
  };
  soundBtn.addEventListener('click', () => {
    on = !on;
    soundBtn.classList.toggle('on', on);
    soundBtn.setAttribute('aria-pressed', String(on));
    if (on) { ensureAc(); tick(880, .05); }
  });
  const trySound = document.getElementById('trySound');
  if (trySound) trySound.addEventListener('click', () => {
    on = !on;
    soundBtn.classList.toggle('on', on);
    soundBtn.setAttribute('aria-pressed', String(on));
    if (on) { ensureAc(); tick(880, .05); }
  });
  document.addEventListener('pointerdown', () => tick(1320, .035), true);
  document.addEventListener('keydown', () => tick(1320, .03), true);
}

/* ---------- 动效开关：永远可见，想关随时关 ---------- */
const pill = document.getElementById('motionPill');
if (pill) {
  const txt = document.getElementById('motionTxt');
  pill.hidden = false;
  pill.dataset.on = reduce ? '0' : '1';
  txt.textContent = reduce
    ? '动效已关'
    : (sysReduce ? '动效：开（系统建议减弱）' : '动效：开');
  pill.title = reduce ? '点击开启动效' : '点击关闭动效';
  pill.addEventListener('click', () => {
    try { localStorage.setItem('arsenal-motion', reduce ? 'on' : 'off'); } catch (_) {}
    const url = new URL(location.href);
    url.searchParams.delete('motion');
    location.replace(url.href);
  });
}

/* ---------- 磁吸按钮 ---------- */
const mag = document.getElementById('magnet');
if (mag && !reduce && matchMedia('(pointer:fine)').matches) {
  mag.addEventListener('pointermove', e => {
    const r = mag.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) * .16;
    const dy = (e.clientY - r.top - r.height / 2) * .28;
    mag.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
  });
  mag.addEventListener('pointerleave', () => { mag.style.transform = ''; });
}
