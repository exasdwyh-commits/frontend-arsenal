/* ============================================================
   engine.js —— 加载器 / 舞台 / 弹窗 / 选型抽屉
   一般不用动。要改交互体验才碰这个文件。
   ============================================================ */
import { EFFECT_INDEX as EFFECTS } from './effect-index.js';
import { GROUPS, GROUP_MAP } from './groups.js';
import { avoidOf } from './avoid.js?v=20261123';
import { sceneFor, dimensions, scenePreview } from './scenes.js';

/* ---------- 第三方库加载器 ----------
   file:// 下 ES Module 的 import() 会被 CORS 拦死，
   所以第三方库一律走经典 <script>。
   本地副本优先：本地跑得通就不碰网络，CDN 只做兜底。 */
const LOCAL = {
  anime: new URL('./vendor/anime.min.js', import.meta.url).href
};
const CDN = {
  anime: 'https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.min.js'
};
const scriptCache = new Map();

export function loadScript(url) {
  if (scriptCache.has(url)) return scriptCache.get(url);
  const p = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = url;
    s.async = false;
    s.onload = () => res();
    s.onerror = () => rej(new Error('脚本加载失败: ' + url.split('/').pop()));
    document.head.appendChild(s);
  }).then(() => { scriptCache.set(url, Promise.resolve()); })
    .catch(e => { scriptCache.delete(url); throw e; });
  scriptCache.set(url, p);
  return p;
}

export async function ensure(lib) {
  if (lib === 'anime') {
    if (window.anime) return window.anime;
    if (LOCAL.anime) await loadScript(LOCAL.anime).catch(() => {});
    if (!window.anime) await loadScript(CDN.anime).catch(() => {});  // CDN 挂了也要降级，不能白屏
    return window.anime || null;
  }
  return null;
}

/* ---------- 状态 ---------- */
const PICK_KEY = 'webui_picked';
export const picked = new Set(JSON.parse(localStorage.getItem(PICK_KEY) || '[]'));
const savePicked = () => localStorage.setItem(PICK_KEY, JSON.stringify([...picked]));

/* 正在运行的实例：id → destroy */
const running = new Map();

/** 在容器里启动一个效果；返回 destroy */
export async function mount(fx, el) {
  el.innerHTML = '';
  const destroy = await fx.init(el, { ensure, loadScript });
  return typeof destroy === 'function' ? destroy : () => {};
}

async function loadEffect(entry) {
  const { default: fx } = await import(entry.modulePath);
  return fx;
}

export function unmount(id) {
  const d = running.get(id);
  if (typeof d === 'function') d();
  running.delete(id);
}

/* ---------- 渲染 ---------- */
const app  = document.getElementById('app');
const nav  = document.getElementById('nav');

nav.innerHTML = GROUPS.map(g => {
  const n = EFFECTS.filter(e => e.group === g.id).length;
  return `<button data-g="${g.id}">${g.name}<em>${n}</em></button>`;
}).join('');

nav.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  document.getElementById('g-' + b.dataset.g)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

app.innerHTML = GROUPS.map(g => {
  const list = EFFECTS.filter(e => e.group === g.id);
  if (!list.length) return '';
  return `<section class="group" id="g-${g.id}">
    <div class="ghead"><h2>${g.name}</h2><span class="cnt">${list.length} 个效果</span></div>
    <p class="gdesc">${g.desc}</p>
    <div class="grid">${list.map(e => `
      <div class="card${picked.has(e.id) ? ' picked' : ''}" data-id="${e.id}">
        <div class="stage" data-stage="${e.id}">
          <div class="ph">点击加载<br><span style="color:#5F3BFF">${e.lib}</span></div>
        </div>
        <div class="meta">
          <div class="row1"><b>${e.name}</b><span class="lib">${e.lib}</span></div>
          <p>${e.desc}</p>
          <div class="tags">${sceneFor(e) ? [...(sceneFor(e).places || []), ...(sceneFor(e).goals || [])].map(t => `<span>${t}</span>`).join('') : '<span class="untagged">场景待整理</span>'}</div>
          <div class="acts">
            <button class="primary" data-pick="${e.id}">${picked.has(e.id) ? '已选' : '选它'}</button>
            <button data-code="${e.id}">代码</button>
          </div>
        </div>
      </div>`).join('')}</div>
  </section>`;
}).join('');

/* 卡片舞台：点击才加载；内容整体缩放进 150px 缩略图（ResizeObserver 跟随后续尺寸变化） */
const byId = Object.fromEntries(EFFECTS.map(e => [e.id, e]));
const fitPreview = (stage, fit) => {
  fit.style.transform = '';
  let w = 0, h = 0;
  for (const k of fit.children) {
    if (k.tagName === 'STYLE') continue;
    const r = k.getBoundingClientRect();
    if (r.width > w) w = r.width;
    if (r.height > h) h = r.height;
  }
  if (!w || !h) return;
  const s = Math.min(stage.clientWidth / w, stage.clientHeight / h, 1);
  if (s < 0.995) fit.style.transform = 'scale(' + s.toFixed(3) + ')';
};
document.querySelectorAll('[data-stage]').forEach(stage => {
  const id = stage.dataset.stage;
  stage.addEventListener('click', async () => {
    if (running.has(id) || stage.hasAttribute('aria-busy')) return;
    stage.setAttribute('aria-busy', 'true');
    stage.innerHTML = '<div class="ph">加载中…</div>';
    try {
      const fx = await loadEffect(byId[id]);
      stage.innerHTML = '<div class="fit"></div>';
      const fit = stage.querySelector('.fit');
      const d = await mount(fx, fit);
      const ro = new ResizeObserver(() => fitPreview(stage, fit));
      ro.observe(fit);
      running.set(id, () => { ro.disconnect(); d(); });
    } catch {
      stage.innerHTML = '<div class="ph">加载失败，点击重试</div>';
    } finally {
      stage.removeAttribute('aria-busy');
    }
  });
});

/* ---------- 选它 / 看代码 ---------- */
document.addEventListener('click', e => {
  const pickBtn = e.target.closest('[data-pick]');
  if (pickBtn) {
    const id = pickBtn.dataset.pick;
    if (picked.has(id)) picked.delete(id); else picked.add(id);
    savePicked();
    pickBtn.closest('.card').classList.toggle('picked', picked.has(id));
    pickBtn.textContent = picked.has(id) ? '已选' : '选它';
    renderDrawer();
    return;
  }
  const codeBtn = e.target.closest('[data-code]');
  if (codeBtn) openModal(codeBtn.dataset.code);
});

/* ---------- 弹窗 ---------- */
const modal = document.getElementById('modal');
const aiBtn = document.getElementById('mAi');
const copyBtn = document.getElementById('mCopy');
let modalVisit = 0;
let modalEffect = null;
let modalDestroy = null;

async function openModal(id) {
  const fx = byId[id];
  const visit = ++modalVisit;
  modalDestroy?.();
  modalDestroy = null;
  modalEffect = null;
  aiBtn.disabled = copyBtn.disabled = true;
  document.getElementById('mTitle').textContent = fx.name;
  document.getElementById('mSub').textContent = fx.desc;
  document.getElementById('mDeps').textContent = '依赖：' + fx.deps;
  const code = document.getElementById('mCode');
  code.textContent = '正在加载代码…';
  document.getElementById('mNote').textContent = '实战注意：' + fx.note;
  /* 反例：不是所有机制都适用所有场景，先讲清楚别在哪用 */
  const av = avoidOf(fx);
  const avEl = document.getElementById('mAvoid');
  avEl.hidden = !av;
  avEl.textContent = av ? '什么时候别用：' + av : '';
  const previousStage = document.getElementById('mStage');
  const st = previousStage.cloneNode(false);
  previousStage.replaceWith(st);
  const panel = document.getElementById('scenePanel');
  panel.hidden = !['skeleton-shimmer', 'magnetic-btn'].includes(id);
  panel.innerHTML = panel.hidden ? '' : `<div class="scene-heading"><div><b>场景预览</b><p>在界面中观察效果的应用方式</p></div><div class="scene-tabs">${id === 'skeleton-shimmer' ? '<button data-scene="list">动态列表</button><button data-scene="table">数据表格</button>' : '<button data-scene="brand">品牌首屏</button>'}</div></div><div id="sceneCanvas"></div>`;
  panel.onclick = null;
  st.innerHTML = '<div class="ph">加载中…</div>';
  modal.classList.add('on');
  let sceneDestroy = null;
  let stageDestroy = null;
  modalDestroy = () => { stageDestroy?.(); sceneDestroy?.(); };
  try {
    const implementation = await loadEffect(fx);
    if (visit !== modalVisit) return;
    modalEffect = implementation;
    code.textContent = implementation.code;
    aiBtn.disabled = copyBtn.disabled = false;
    panel.onclick = async event => {
      const button = event.target.closest('[data-scene]');
      if (!button || button.classList.contains('on')) return;
      sceneDestroy?.();
      panel.querySelectorAll('[data-scene]').forEach(item => item.classList.toggle('on', item === button));
      const canvas = panel.querySelector('#sceneCanvas');
      canvas.innerHTML = scenePreview(id, button.dataset.scene);
      if (id !== 'magnetic-btn') return;
      try {
        const destroy = await mount(implementation, canvas.querySelector('.scene-effect'));
        if (visit === modalVisit) sceneDestroy = destroy;
        else destroy();
      } catch {
        if (visit === modalVisit) canvas.textContent = '场景加载失败';
      }
    };
    panel.querySelector('[data-scene]')?.click();
    const destroy = await mount(implementation, st);
    if (visit === modalVisit) stageDestroy = destroy;
    else destroy();
  } catch {
    if (visit !== modalVisit) return;
    st.innerHTML = '<div class="ph">演示加载失败</div>';
    if (!modalEffect) code.textContent = '代码加载失败，请关闭后重试。';
  }
}

function closeModal() {
  if (!modal.classList.contains('on')) return;
  modalVisit++;
  modal.classList.remove('on');
  if (modalDestroy) modalDestroy();
  modalDestroy = null;
  document.getElementById('mStage').innerHTML = '';
  history.replaceState(null, '', location.pathname + location.search);
}

document.getElementById('mClose').onclick = closeModal;
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

copyBtn.onclick = async () => {
  try {
    await navigator.clipboard.writeText(document.getElementById('mCode').textContent);
    copyBtn.textContent = '已复制 ✓';
    copyBtn.classList.add('ok');
    setTimeout(() => { copyBtn.textContent = '复制代码'; copyBtn.classList.remove('ok'); }, 1400);
  } catch { copyBtn.textContent = '复制失败，请手动选中'; }
};

/* ---------- 复制为 AI 需求 ----------
   给 agent 的不是一段裸代码，而是"要做什么 + 坑在哪 + 别在哪用 + 硬性约束"。
   约束写死成本库的规矩（原生、可清理、尊重减少动效），省掉每次重复交代。 */
function aiPrompt(fx) {
  const g = GROUP_MAP[fx.group]?.name || fx.group;
  const av = avoidOf(fx);
  const lines = [
    '用原生 JS/CSS 实现下面这个动效。不要引入任何运行时依赖——不要 React、GSAP、Three.js、Lottie 或动画库；下面提到的库只作思路参考，用原生能力重写等价效果。',
    '',
    `【机制】${fx.name}（${g} · ${fx.id}）`,
    `【要做到】${fx.desc}`,
    `【依赖说明】${fx.deps}`,
    `【实现要点】${fx.note}`
  ];
  if (av) lines.push(`【什么时候别用】${av}`);
  lines.push(
    '',
    '硬性要求：',
    '1. 单文件模块，导出 `export default { id, group, name, desc, init(el, opts) }`；init 返回清理函数，负责取消 rAF、移除监听、断开 observer。',
    '2. 只操作传入的 el，不碰 document.body 和全局样式；样式用 scoped class 或内联，别覆盖标签选择器。',
    '3. 尊重 `prefers-reduced-motion`：命中时直接给终态，不播动画。',
    '4. 移动端可用：触屏要有对应手势或降级，别只依赖 hover。',
    '5. 输出完整可运行代码，不要省略号，不要「此处省略」；注释只写为什么，不写做了什么。',
    '',
    '参考实现（行为要一致，代码可以写得更干净）：',
    '```js',
    fx.code,
    '```'
  );
  return lines.join('\n');
}

aiBtn.onclick = async () => {
  const fx = modalEffect;
  if (!fx) return;
  try {
    await navigator.clipboard.writeText(aiPrompt(fx));
    aiBtn.textContent = '已复制给 AI ✓';
    aiBtn.classList.add('ok');
    setTimeout(() => { aiBtn.textContent = '复制为 AI 需求'; aiBtn.classList.remove('ok'); }, 1600);
  } catch { aiBtn.textContent = '复制失败，请手动选中'; }
};

/* ---------- 选型抽屉 ---------- */
const drawer = document.getElementById('drawer');

function renderDrawer() {
  document.getElementById('dCount').textContent = picked.size;
  document.getElementById('dChips').innerHTML = [...picked].map(id => {
    const fx = byId[id];
    return `<span class="chip">${fx.name}<button data-rm="${id}">×</button></span>`;
  }).join('');
  drawer.classList.toggle('on', picked.size > 0);
}

document.getElementById('dChips').addEventListener('click', e => {
  const b = e.target.closest('[data-rm]');
  if (!b) return;
  picked.delete(b.dataset.rm);
  savePicked();
  document.querySelectorAll('.card').forEach(c => {
    const on = picked.has(c.dataset.id);
    c.classList.toggle('picked', on);
    const pb = c.querySelector('[data-pick]');
    if (pb) pb.textContent = on ? '已选' : '选它';
  });
  renderDrawer();
});

document.getElementById('dClear').onclick = () => {
  picked.clear();
  savePicked();
  document.querySelectorAll('.card').forEach(c => {
    c.classList.remove('picked');
    const pb = c.querySelector('[data-pick]');
    if (pb) pb.textContent = '选它';
  });
  renderDrawer();
};

document.getElementById('dCopy').onclick = async () => {
  const lines = [
    '# WebUI 效果选型清单', '',
    `导出时间：${new Date().toLocaleString('zh-CN')}`,
    `共 ${picked.size} 个效果`, '',
    '| 分组 | 效果 | 场景位置 | 库/方案 | 依赖 |', '|---|---|---|---|---|'
  ];
  [...picked].forEach(id => {
    const fx = byId[id];
    lines.push(`| ${GROUP_MAP[fx.group].name} | ${fx.name} | ${(sceneFor(fx)?.places || []).join('、') || '待整理'} | ${fx.lib} | \`${fx.deps}\` |`);
  });
  lines.push('', '## 实战提醒');
  [...picked].forEach(id => {
    const fx = byId[id];
    lines.push(`- **${fx.name}**：${fx.note}`);
  });
  lines.push('', '## 什么时候别用');
  [...picked].forEach(id => {
    const fx = byId[id];
    lines.push(`- **${fx.name}**：${avoidOf(fx)}`);
  });
  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    const b = document.getElementById('dCopy');
    b.textContent = '已复制到剪贴板 ✓';
    setTimeout(() => b.textContent = '导出选型清单', 1600);
  } catch {}
};

renderDrawer();

/* ---------- 搜索与场景筛选 ---------- */
document.getElementById('cnt').textContent = `${EFFECTS.length} 个效果 / ${GROUPS.length} 组`;
document.getElementById('subCount').textContent = `按效果意图选型 · ${EFFECTS.length} 个动效机制`;
const filtersEl = document.getElementById('filters');
const taggedCount = EFFECTS.filter(sceneFor).length;
filtersEl.innerHTML = dimensions.map(([key, label]) => {
  const values = [...new Set(EFFECTS.flatMap(fx => sceneFor(fx)?.[key] || []))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
  return `<label>${label}<select data-filter="${key}"><option value="">全部${label}</option>${values.map(value => `<option value="${value}">${value}</option>`).join('')}</select></label>`;
}).join('');
function applyFilters() {
  const q = document.getElementById('q').value.trim().toLowerCase();
  const selections = [...filtersEl.querySelectorAll('select')].filter(select => select.value);
  let count = 0;
  document.querySelectorAll('.card').forEach(c => {
    const fx = byId[c.dataset.id];
    const scenes = sceneFor(fx);
    const text = [fx.name, fx.lib, fx.desc, fx.group, GROUP_MAP[fx.group].name, fx.deps, ...dimensions.flatMap(([key]) => scenes?.[key] || [])].join(' ').toLowerCase();
    const hit = (!q || text.includes(q)) && selections.every(select => scenes?.[select.dataset.filter]?.includes(select.value));
    c.style.display = hit ? '' : 'none';
    if (hit) count++;
  });
  document.querySelectorAll('section.group').forEach(s => {
    const any = [...s.querySelectorAll('.card')].some(c => c.style.display !== 'none');
    s.style.display = any ? '' : 'none';
  });
  document.getElementById('filterStatus').textContent = `显示 ${count} / ${EFFECTS.length} 个效果 · ${taggedCount} 个已整理场景标签`;
  document.getElementById('empty').hidden = count !== 0;
}
function resetFilters() {
  document.getElementById('q').value = '';
  filtersEl.querySelectorAll('select').forEach(select => { select.value = ''; });
  applyFilters();
}
filtersEl.addEventListener('change', applyFilters);
document.getElementById('q').addEventListener('input', applyFilters);
document.getElementById('resetFilters').addEventListener('click', resetFilters);
document.getElementById('emptyReset').addEventListener('click', resetFilters);
applyFilters();

/* ---------- 深链：#效应id 直接开弹窗，方便发给别人 ---------- */
function openLinkedEffect() {
  const id = location.hash.slice(1);
  if (byId[id]) openModal(id);
}
addEventListener('hashchange', openLinkedEffect);
openLinkedEffect();

/* ---------- 卸载清理 ---------- */
window.addEventListener('beforeunload', () => running.forEach(d => typeof d === 'function' && d()));
