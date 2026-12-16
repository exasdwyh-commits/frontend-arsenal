# 后台密度基线 · 令牌 + 硬规则（照抄即用）

> 来源：`D:\VScode\ERP` 线（`erp-next/web/src/styles/index.css`，界面改版方案 v4.1，提交 `6a544ce` / `b091667` / `e11cc49`）。那份 356 行的全站令牌表是"后台从难看变能看"的实际杠杆——不是靠加动效。
>
> **用法**：后台/管理台/数据密集页开工第一步，把 §2 的令牌整段粘进项目，再写业务。不要浏览，不要按需挑。营销页、C 端首屏不适用本文件（那边追求冲击力，这里追求信息密度与克制）。

---

## 0 · 这个文件解决什么

后台"AI 味"的三个真实来源，都不是"动效不够"：

| 病根 | 表现 | 本文件的对策 |
|---|---|---|
| 框架默认色 | 一片 `#409EFF` 蓝、每个组件库原色 | §2 覆盖全部 `--el-*` 变量 |
| Excel 感 | 表格四面竖线、斑马纹、单元格挤 | §4 规则 3：只留水平细线 |
| 密度失控 | 正文 14-16px、行高 60+、一屏装 6 条 | §2 正文 13px / 表头 44 / 行 48 |
| 层次缺失 | 卡片、表格、辅助文字全一个灰度 | §2 三级文字色阶 + 二级阴影 |

**动效是最后 10%。** 先把密度、色彩、对齐、状态做对，再谈 `skills/motion-design-timing.md`。顺序反了就是"动得很花但看着廉价"。

---

## 1 · 令牌（直接粘贴）

```css
:root {
  /* 品牌 */
  --brand-primary: #1E3A5F;
  --brand-primary-hover: #142A47;
  --brand-primary-light: #EAF0F7;
  --brand-primary-border: #DCE3EC;

  /* 文字三级 + 禁用 */
  --text-primary: #1A2433;
  --text-secondary: #3F4C5F;
  --text-muted: #67748A;
  --text-disabled: #8A97A8;

  /* 状态语义（文字色 + 底色成对，对比 ≥ 4.5:1） */
  --ok: #166534;   --ok-bg: #DCFCE7;
  --warn: #92400E; --warn-bg: #FEF3C7;
  --dng: #991B1B;  --dng-bg: #FEE2E2;
  --inf: #3F4C5F;  --inf-bg: #EFF3F8;

  /* 大面积色（点/条/图标，非文字） */
  --st-ok: #1F8A4C; --st-watch: #B7791F; --st-warn: #D96C00; --st-danger: #C8102E;
  --accent: #C8102E;

  /* 结构 */
  --line: #DCE3EC;
  --bg: #F4F6F9;
  --sidebar-bg: #F8F9FC;
  --card: #FFFFFF;
  --card-border: rgba(15, 23, 42, .06);
  --r-lg: 12px; --r-md: 8px; --r-sm: 6px;
  --shadow-card: 0 1px 2px rgba(20, 42, 71, .06);
  --shadow-pop: 0 8px 24px rgba(20, 42, 71, .16);

  /* 密度 */
  --fs-body: 13px;      /* 正文 / 表格单元格 / 控件 */
  --fs-meta: 12px;      /* 表头 / 表单标签 / 辅助文字（12px 是下限） */
  --lh-body: 1.6;
  --row-h: 48px;        /* 表格行 */
  --head-h: 44px;       /* 表头 */
}
```

数值不是审美偏好，是经过一轮真实改造后被判定"看着专业"的那一版：正文 13/22、表头 12/18 加 600 字重、行高 48、表头底色 `#EAF0F7`（比页面底色略深，形成表头带）。

---

## 2 · 框架覆盖

### 2.1 Element Plus（最常遇到）

```css
:root {
  --el-color-primary: #1E3A5F;
  --el-color-primary-light-3: #4A6FA5;
  --el-color-primary-light-5: #7795BE;
  --el-color-primary-light-7: #A8BCD6;
  --el-color-primary-light-8: #D2DFEE;
  --el-color-primary-light-9: #EAF0F7;
  --el-color-primary-dark-2: #142A47;

  --el-color-success: #166534; --el-color-success-light-9: #DCFCE7;
  --el-color-warning: #92400E; --el-color-warning-light-9: #FEF3C7;
  --el-color-danger:  #991B1B; --el-color-danger-light-9:  #FEE2E2;
  --el-color-info:    #3F4C5F; --el-color-info-light-9:    #EFF3F8;

  --el-font-size-base: 13px;
  --el-font-size-small: 12px;
  --el-border-radius-base: 8px;
  --el-border-radius-small: 6px;

  --el-text-color-primary: #16202E;
  --el-text-color-regular: #3F4C5F;
  --el-text-color-secondary: #67748A;
  --el-text-color-placeholder: #9AA6BC;

  --el-border-color-light: #E4E9F0;
  --el-fill-color-light: #F4F6F9;
  --el-focus-border-color: var(--brand-primary);
}
```

只改 `-light-N` 的一两个档位会导致 hover / disabled / 浅底不一致；要改就整组改，六档一起给。

### 2.2 Ant Design

`ConfigProvider` 的 `theme.token` 对应：`colorPrimary` → 品牌色，`colorText/colorTextSecondary/colorTextTertiary` → 三级文字，`fontSize: 13`、`borderRadius: 8`、`colorBgLayout: #F4F6F9`。表头底色走 `components.Table.headerBg`。

### 2.3 shadcn / Tailwind

把 §1 写成 `@theme` / CSS 变量，`--radius: 8px`，正文 `text-[13px]`，辅助 `text-xs`。不要用 `text-sm`（14px）当正文——那是 C 端尺寸。

### 2.4 表格（Element Plus 为例，按库对应改）

```css
.el-table { --el-table-border-color: #F1F4F9; }
.el-table::before, .el-table__inner-wrapper::before,
.el-table--border::after, .el-table__border-left-patch { display: none !important; }

.el-table th.el-table__cell {
  height: 44px !important; background: #EAF0F7 !important;
  font-size: 12px !important; line-height: 18px !important;
  font-weight: 600 !important; color: #5A6B80 !important;
  border-right: none !important; border-left: none !important;
  border-bottom: 1px solid #DCE3EC !important;
}
.el-table td.el-table__cell {
  height: 48px; padding: 10px 0;
  font-size: 13px !important; line-height: 22px !important;
  color: var(--text-secondary) !important;
  border-right: none !important; border-left: none !important;
  border-bottom: 1px solid #F1F4F9 !important;
}
.el-table tbody tr:hover > td.el-table__cell { background: #F8FAFC !important; }
.el-table .cell { padding-left: 12px; padding-right: 12px; }
```

含 36×36 缩略图的行放宽到 56px（`tr:has(.pt-thumb)`），其余保持 48px——同一张表里两种行高是允许的，三种以上就开始乱。

---

## 3 · 六条硬规则（可 grep 检查）

1. **不许出现框架默认主色**。检查：`grep -rn "409EFF\|1677ff\|#409eff" src/` 应为 0。
2. **金额 / 数量 / 单号用等宽数字**。检查：`.money, .num, .order-no { font-variant-numeric: tabular-nums }` 已覆盖且单元格真的带 class。
3. **表格只留水平线**。检查：`border-right` / `border-left` 在 `td/th` 上全部为 none。
4. **字号只有两档**：正文 13、辅助 12。检查：`grep -rn "font-size: 1[4-9]px" src/` 命中要逐个解释（大标题、空状态插画例外）。
5. **状态色成对使用**：文字色 `--ok/--warn/--dng` 配浅底 `--ok-bg/...`，不要深色底配深色字。对比度 ≥ 4.5:1。
6. **静态卡片不做悬停浮起**。检查：`.card:hover` 只改 `border-color` 和极淡 `box-shadow`，不改 `transform: translateY`——浮起会让用户以为能点。

另两条容易被忽略但成本极低：

- **焦点可见**：`a/button/[role=button]:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 2px }`。禁止 `outline: none` 裸删。
- **弹窗不超屏**：`.el-dialog { max-width: calc(100vw - 32px) }`，遮罩 `rgba(15,23,42,.28)` + `backdrop-filter: blur(2px)`，Drawer 背景 `#fff` 且 100% 不透明（否则透字）。

### 3.1 截断必须真的截断（这条最容易写成假代码）

给一个 `<span>` 写 `max-width + overflow: hidden + text-overflow: ellipsis` 是**无效的**：`max-width` 和 `overflow` 对 `display: inline` 不生效。整页模板第一版就这么写了，390px 下表格被长商品名撑宽、整列被裁掉，看起来像"少了一列"，其实一行代码都没报错。

三个条件缺一不可：

```css
.cell-text { display: block; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.cell-row > div { min-width: 0; }   /* flex 子项默认 min-width:auto，不置 0 压不下去 */
```

自查：把最长的一条文案（"一号店特级初榨橄榄油礼盒装 500ml×2 支（含手提袋）"这种）塞进去，`element.scrollWidth > element.clientWidth` 才算真的截断；如果表格整体变宽，说明截断没生效。窄屏还要收列：`@media (max-width: 560px)` 下 `display: none` 掉单价/仓库/货值列，并改 `table-layout: fixed`，否则 auto 布局按 min-content 撑宽，裁掉的永远是右边最重要的状态列。

---

## 4 · 页面完成度检查表（7 项状态）

一个后台页面"做完了"不等于"能上线"。逐项过：

- [ ] **首屏**：有骨架行/骨架卡片，不是先给一排 0 再跳数
- [ ] **空**：有说明文案和下一步动作，不是空白表格
- [ ] **错**：错误可读、可重试；不出现"获取失败"这种吞原因的提示
- [ ] **无权限**：按钮隐藏或禁用有区别（禁用要说明原因）
- [ ] **长文本**：商品名/备注超长时截断 + tooltip，不撑破行高
- [ ] **零值**：0 和"没有"要区分（0 显示 0，缺失显示 `—`），统计数不得因缺数据变 0
- [ ] **减少动效**：`prefers-reduced-motion` 下位移/脉冲停掉，但状态变化仍在（不要连状态提示一起关掉）

这 7 项是"看起来专业"和"看起来像 demo"的分界线，比任何视觉特效都更决定观感。

**这 7 项里有一半机器查不出来，但另一半能。** 交付前跑一次截图回路：

```sh
node tools/visual-review.mjs --url 你的页面.html --widths 1440,390
```

它自动起 Chrome、按真实视口截图，并挑出这几类硬伤：横向溢出（390px 最容易翻车，且会排除纯装饰层）、缺 `title`/`lang`/`viewport`、图缺 `alt`、占位链接、console 错误、正文为空、正文字号 < 12px、页面自己在提示"请用本地服务打开"。

报告里"无自动可测硬问题"只代表没坏，**不代表好看**——上面 7 项仍然要人对着 PNG 逐条过。产物在 `tools/review/`，已 gitignore。

---

## 5 · 与动效的分工

| 层 | 文件 | 何时用 |
|---|---|---|
| 令牌 + 密度 + 状态 | 本文件 | 开工第一步，写业务前 |
| 整页落脚点 | `recipes/admin-list/index.html`（`recipe:admin-list`） | 不想从零搭结构：照这一页换字段、换菜单 |
| 时序 / 缓动 / 编排 | `skills/motion-design-timing.md` | 决定某个交互该多快、什么曲线 |
| 具体原子效果 | `agent/catalog.json` 的 `effect:*` | 上面两层定了之后，挑 0-2 个 |

后台页面的动效预算很低：**一个页面最多 1 处入场动效 + 按钮 active 反馈**。ERP 那一版最终只加了 `.wms-fade-up`（0.28s）、按钮 `scale(.98)`、表格 hover 变色三样，其余全部是静态。

---

## 6 · 出处与复用注意

- 令牌与规则来自自有项目 `D:\VScode\ERP`（`erp-next/web/src/styles/index.css`），无第三方许可问题。
- 该文件的实现方式是"全局覆盖 + `!important`"，因为 Element Plus 的默认值优先级很高。换成 AntD/shadcn 时应改为主题配置，不要照搬 `!important`。
- 色值是按"深蓝品牌 + 中性灰底 + 红色强调"的行业惯例调的。换品牌时**只换 `--brand-primary` 系列**，文字色阶和状态色不要跟着变——它们是对比度算过的。
- 这份基线只覆盖"看着专业"的下限。上限仍取决于是否有人真的去看截图、逐页挑毛病。见 `agent/README.md` §5 视觉验收 与 `tools/visual-review.mjs`。
