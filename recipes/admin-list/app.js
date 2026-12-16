// 库存列表页 · 后台整页模板
// 只做三件事：把数据渲染成表、处理四种非正常状态、切页。
// 刻意不引框架——复制到 Vue/React 里时，把 render() 换成模板循环即可，其余逻辑照搬。

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// —— 演示数据（接业务时整块替换成接口返回） ——
// 注意两条：qty 为 0 时照常显示 0；为 null 表示"没有这个字段"，显示破折号。
const GOODS = [
  { code: 'SKU-2041', name: '手冲挂耳咖啡 · 中深烘焙 10g×10 袋', qty: 328, cost: 32.5, wh: '杭州仓', batch: 'B24081', exp: '2026-06-30', status: 'ok' },
  { code: 'SKU-3312', name: '冷萃浓缩液 500ml', qty: 96, cost: 41.0, wh: '杭州仓', batch: 'B24093', exp: '2026-02-14', status: 'warn' },
  { code: 'SKU-1188', name: '燕麦奶 1L', qty: 0, cost: 12.8, wh: '宁波仓', batch: 'B24077', exp: '2026-01-08', status: 'dng' },
  { code: 'SKU-5501', name: '一次性手冲滤纸 V60 01 号 100 张装（含漂白免洗款，配套塑料收纳盒）', qty: 1420, cost: 6.4, wh: '义乌仓', batch: 'B24088', exp: null, status: 'inf' },
  { code: 'SKU-2207', name: '陶瓷滤杯 02 号', qty: 54, cost: 68.0, wh: '杭州仓', batch: 'B24066', exp: null, status: 'inf' },
  { code: 'SKU-4410', name: '电子秤 0.1g 精度', qty: 12, cost: 189.0, wh: '宁波仓', batch: 'B24071', exp: null, status: 'ok' },
  { code: 'SKU-6612', name: '手摇磨豆机 不锈钢芯', qty: 7, cost: 268.0, wh: '杭州仓', batch: 'B24079', exp: null, status: 'ok' },
  { code: 'SKU-7703', name: '分享壶 600ml', qty: 0, cost: 88.0, wh: '义乌仓', batch: 'B24063', exp: null, status: 'dng' },
  { code: 'SKU-8808', name: '滤布 3 片装', qty: 240, cost: 15.5, wh: '宁波仓', batch: 'B24085', exp: '2026-03-01', status: 'warn' },
  { code: 'SKU-9917', name: '温控手冲壶 900ml', qty: 18, cost: 459.0, wh: '杭州仓', batch: 'B24090', exp: null, status: 'ok' },
  { code: 'SKU-1044', name: '耶加雪菲生豆 1kg', qty: 62, cost: 156.0, wh: '义乌仓', batch: 'B24092', exp: '2026-05-20', status: 'ok' },
  { code: 'SKU-1155', name: '曼特宁熟豆 500g', qty: 0, cost: 78.0, wh: '宁波仓', batch: 'B24075', exp: '2026-01-20', status: 'dng' },
  { code: 'SKU-1266', name: '挂耳外袋（铝箔）100 只', qty: 860, cost: 24.0, wh: '义乌仓', batch: 'B24080', exp: null, status: 'inf' },
  { code: 'SKU-1377', name: '封口机配件包', qty: null, cost: 45.0, wh: '杭州仓', batch: '—', exp: null, status: 'inf' },
  { code: 'SKU-1488', name: '清洁片 20 片', qty: 130, cost: 19.9, wh: '宁波仓', batch: 'B24087', exp: '2026-04-11', status: 'ok' },
  { code: 'SKU-1599', name: '防潮剂 50g', qty: 900, cost: 1.2, wh: '义乌仓', batch: 'B24089', exp: null, status: 'inf' },
  { code: 'SKU-1611', name: '杯测勺', qty: 26, cost: 12.0, wh: '杭州仓', batch: 'B24064', exp: null, status: 'ok' },
  { code: 'SKU-1722', name: '手冲支架（木质）', qty: 4, cost: 138.0, wh: '宁波仓', batch: 'B24073', exp: null, status: 'warn' },
];

const PAGE_SIZE = 8;
const STATUS_TEXT = { ok: '充足', warn: '偏低', dng: '零库存', inf: '—' };

const $ = id => document.getElementById(id);
const el = {
  body: document.body, rows: $('rows'), skeleton: $('skeleton'), table: $('tableWrap'),
  pager: $('pager'), count: $('count'), caption: $('captionCount'),
  pagerInfo: $('pagerInfo'), pagerPage: $('pagerPage'),
  q: $('q'), warehouse: $('warehouse'), expiry: $('expiry'),
  errorDetail: $('errorDetail'), asOf: $('asOf'),
};

const state = { page: 1, requestId: 0 };

const money = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 });
const dateCN = iso => {
  if (!iso) return null;
  const [y, m, d] = iso.split('-');
  return `${y}/${m}/${d}`;
};

function money2(value) {
  return '¥' + money.format(value);
}

// 零值与缺失必须能区分：0 就是 0，"没有这个字段"才是破折号。
function cellNumber(value, formatter) {
  if (value === null || value === undefined) return '<span class="dash" aria-label="无数据">—</span>';
  return formatter(value);
}

function filtered() {
  const q = el.q.value.trim().toLowerCase();
  const wh = el.warehouse.value;
  const expiry = el.expiry.value;
  return GOODS.filter(item => {
    if (q && !(`${item.name} ${item.code} ${item.batch}`.toLowerCase().includes(q))) return false;
    if (wh && item.wh !== wh) return false;
    if (expiry === '过期' && !(item.exp && item.status === 'dng')) return false;
    if (expiry === '临期' && item.status !== 'warn') return false;
    if (expiry === '正常' && !(item.status === 'ok' || item.status === 'inf')) return false;
    return true;
  });
}

function render() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  state.page = Math.min(state.page, pages);
  const start = (state.page - 1) * PAGE_SIZE;
  const slice = list.slice(start, start + PAGE_SIZE);

  el.rows.innerHTML = slice.map((item, index) => `
    <tr data-new style="--i:${index}">
      <td class="col-check"><input type="checkbox" aria-label="选择 ${item.code}"></td>
      <td>
        <div class="goods">
          <span class="thumb" aria-hidden="true">${item.name.slice(0, 1)}</span>
          <div>
            <span class="goods-name" title="${item.name}">${item.name}</span>
            <span class="goods-meta">${item.code}</span>
          </div>
        </div>
      </td>
      <td class="num">${cellNumber(item.qty, v => v === 0 ? '0' : money.format(v))}</td>
      <td class="num">${money2(item.cost)}</td>
      <td>${item.wh}</td>
      <td>
        ${item.batch}
        <span class="goods-meta">${item.exp ? dateCN(item.exp) : '无有效期'}</span>
      </td>
      <td class="num">${cellNumber(item.qty, v => money2(v * item.cost))}</td>
      <td>${item.status === 'inf' ? '<span class="dash" aria-label="无状态">—</span>' : `<span class="tag tag-${item.status}">${STATUS_TEXT[item.status]}</span>`}</td>
    </tr>`).join('');

  el.count.textContent = `${list.length} 条记录 · 第 ${state.page} / ${pages} 页`;
  el.caption.textContent = String(list.length);
  el.pagerInfo.textContent = `显示第 ${list.length ? start + 1 : 0}–${start + slice.length} 条，共 ${list.length} 条`;
  el.pagerPage.textContent = `${state.page} / ${pages}`;
  $('prev').disabled = state.page <= 1;
  $('next').disabled = state.page >= pages;
}

// 指标：减少动效时直接落终值，不做数字滚动。
function renderKpis() {
  const value = GOODS.reduce((sum, item) => sum + (item.qty || 0) * item.cost, 0);
  const target = {
    sku: GOODS.length,
    value,
    expiring: GOODS.filter(item => item.status === 'warn' || item.status === 'dng').length,
    zero: GOODS.filter(item => item.qty === 0).length,
  };
  for (const [key, final] of Object.entries(target)) {
    const node = document.querySelector(`[data-kpi="${key}"]`);
    if (!node) continue;
    node.classList.remove('is-dash');
    if (reduceMotion.matches) {
      node.textContent = key === 'value' ? money2(final) : money.format(final);
      continue;
    }
    const duration = 480;
    const started = performance.now();
    const step = now => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = final * eased;
      node.textContent = key === 'value' ? money2(current) : money.format(Math.round(current));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

function setState(name) {
  el.body.dataset.state = name;
  for (const button of document.querySelectorAll('[data-state-btn]')) {
    button.setAttribute('aria-pressed', String(button.dataset.stateBtn === name));
  }
  // 非正常状态下计数和指标要跟着失效：无权限时还挂着真实金额，是信息泄露而不是观感问题。
  if (name === 'ready') {
    renderKpis();
    return;
  }
  el.count.textContent = '';
  if (name === 'denied' || name === 'error' || name === 'loading') {
    for (const node of document.querySelectorAll('[data-kpi]')) {
      node.textContent = '—';
      node.classList.add('is-dash');
    }
  }
}

// 模拟一次真实请求：骨架 → 结果。带 requestId 防止旧响应覆盖新结果。
function load({ delay = 900 } = {}) {
  const token = ++state.requestId;
  setState('loading');
  setTimeout(() => {
    if (token !== state.requestId) return;
    setState('ready');
    render();
  }, delay);
}

el.q.addEventListener('input', () => { state.page = 1; if (el.body.dataset.state === 'ready') render(); });
el.warehouse.addEventListener('change', () => { state.page = 1; render(); });
el.expiry.addEventListener('change', () => { state.page = 1; render(); });

$('reset').addEventListener('click', () => {
  el.q.value = ''; el.warehouse.value = ''; el.expiry.value = '';
  state.page = 1; render();
});

for (const button of document.querySelectorAll('[data-clear]')) {
  button.addEventListener('click', () => $('reset').click());
}

for (const button of document.querySelectorAll('[data-retry]')) {
  button.addEventListener('click', () => load({ delay: 700 }));
}

$('prev').addEventListener('click', () => { state.page--; render(); });
$('next').addEventListener('click', () => { state.page++; render(); });

$('checkAll').addEventListener('change', event => {
  for (const box of el.rows.querySelectorAll('input[type="checkbox"]')) box.checked = event.target.checked;
});

for (const button of document.querySelectorAll('[data-state-btn]')) {
  button.addEventListener('click', () => {
    const name = button.dataset.stateBtn;
    if (name === 'loading') { load(); return; }
    setState(name);
    if (name === 'error') el.errorDetail.textContent = '请求超时（1200ms）。服务可能在重启，稍后重试。';
  });
}

$('export').addEventListener('click', () => {
  // 真实项目里这里是导出任务；演示只改一行提示。
  el.count.textContent = `已提交导出任务：${filtered().length} 条记录`;
});

el.asOf.textContent = '2026-12-15 09:20';

// 深链：?state=loading|empty|error|denied 可直达某种状态，便于评审时逐张截图。
// 真实项目里删掉这段即可，setState 由请求结果驱动。
const initial = new URLSearchParams(location.search).get('state');
const initialPage = Number(new URLSearchParams(location.search).get('page'));
if (initialPage > 0) state.page = initialPage;
const VALID = ['loading', 'empty', 'error', 'denied'];
if (initial === 'loading') {
  load();
} else if (VALID.includes(initial)) {
  setState(initial);
} else {
  setState('ready');
  render();
}
