# Liquid Glass UI · WebGL2 折射玻璃的选型与硬约束

> 来源：`bilalgursen/liquid-glass`（v3.4 Beta，MIT，仓库有 LICENSE 文件，README 与文档页均自述 MIT）与 `https://liquidglass.onemorethink.dev/docs`。
>
> 本文件是**路由 + 判据**，不是组件源码，也不是本库已实现的效果。它回答：什么时候该去上游装这套东西、选哪个组件、哪些事绝对不能做。
>
> 逐组件细节（21 个组件的用途、禁区、安装命令、props 与默认值、依赖）见 `skills/liquid-glass-components.md`；本文件只讲机制、铁律和选型边界。
>
> 分工：具体动效时长/缓动仍看 `skills/motion-design-timing.md`；后台页面的密度与动效预算看 `skills/dense-admin-baseline.md`；视频里的 Aurora & Glass 是风格样片（`video.html#films`），不是组件。

---

## 0 · 使用边界

| 是 | 不是 |
|---|---|
| 选型文档：21 个组件按「一个动词」分工，按需挑 1 个 | 组件库：本库没有复制这些组件，也没有 WebGL2 运行时 |
| 硬约束说明：原样复制、只通过 props/class 定制 | 移植指南：上游明确禁止重写或简化引擎与 shader |
| 证据分级：MIT 已核对，运行未在本地验证 | 性能/兼容性结论：没有本机实测数据 |

**采信规则**：`license: MIT`（上游 LICENSE + README 已核对），但 `runtime` 未在本库验证，按 `review-source` 处理。不能把"文档已收录"写成"本库支持液态玻璃"。

---

## 1 · 机制（决定它值不值得用）

- **一个 WebGL2 context** 画全页所有玻璃表面，canvas 垫在你自己的 DOM 后面；路由、样式和标记都还是你自己的。
- **弹簧物理，静止即停**：渲染循环只在弹簧运动时跑，停下来完全停住（不是持续 rAF）。
- **降级不是空白**：不支持 WebGL2 或首帧之前，组件保持普通 CSS 外观；`prefers-reduced-motion` 下弹簧静止、badge 文字停止。
- **技术门槛**：React 19、Tailwind CSS v4、`@/` 指向源码目录。Vue / Svelte / Solid / Angular 官方标注 coming soon，不能当成可用。
- 多数组件行为来自 `@ui-sdk/core` + `@ui-sdk/react`；`RangeSlider` / `Switch` / `Checkbox` 还需要 `three`。少数（如 `GlassBadge`、`GlassCard`、`GlassActionButton`、`GlassAccordion`、`sweepPage`）零 npm 依赖。

---

## 2 · 第一条铁律：原样复制

上游原话：**copy the files verbatim**；外观住在精确的 shader 常量和 spring 数值里。

1. 用钉死版本的 CLI：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/liquid-glass.json`，或从仓库复制 `src/components/liquid-glass/` 到项目的 `components/liquid-glass/`。**不要 `@latest`**。
2. 定制只走文档化的 props 与 class：`className`、`bg-*`、`text-*`、`--glass-tint`。
3. **禁止**重写、移植、简化引擎或 shader；也不要"照着做一个 vanilla 版"再声称等价。

这条与库内其他来源的处理方式不同：ProUI / Overflow 那几批是从公开文档抽机制再用原生重写，因为机制本身是想法；这里的可视结果依赖逐字常量，重写就不是同一个东西了。**不要在本库 `src/effects/` 里造一个假的液态玻璃。**

---

## 3 · 按动词选组件（21 个）

一个动词一个组件，互不重叠；先看你要做的事，再挑。

| 动词 | 组件 | 什么时候用 | 依赖 |
|---|---|---|---|
| Press | `GlassButton` | 普通按钮；`asChild` 套自己的 `<Link>` | UI SDK |
| Merge | `GlassActionButton` | 一次异步动作，箭头液滴按下后融进主体（Deploying… → Deployed ✓） | 无 |
| Travel | `GlassTabs` | 选中态像透镜移动；自带 `GlassLens` 给自己的 Radix Tabs | UI SDK |
| Flow | `GlassBadge` | 一个短词，文字穿过玻璃 | 无 |
| Drag | `GlassSlideToConfirm` | 拖到底才执行的确认（Sending… → Sent ✓） | 无 |
| Hold | `GlassCard` | 装自己的内容；背景会动时用 `live` | 无 |
| Share | `GlassButtonGroup` | 一组相关动作共用一块玻璃；工具栏语义（一个 tab stop + 方向键） | UI SDK |
| Open | `GlassDropdownMenu` | 从按钮或整个 ButtonGroup 长出的动作菜单 | UI SDK |
| Unfold | `GlassPopover` | 从按钮原地展开的小表面 | UI SDK |
| Grow | `GlassMenu` | 按钮向菜单所在侧生长的完整菜单，含子菜单/勾选/单选/快捷键 | UI SDK |
| Rise | `GlassDialog` | 整页压暗后升起的玻璃面板；表单 / `inline` / 控制器 / `alert` | UI SDK |
| Part | `GlassAccordion` | 玻璃块让位后展开成卡片，可单开或多开 | UI SDK |
| Arrive | `GlassToaster` | 消息从页面里升起，堆叠、可展开、可划走；`toast()` 全局调用 | UI SDK |
| Spin | `GlassDateReel` | 日期时间滚轮，flick 后滑行落位；键盘与表单走 UI SDK Date Input | UI SDK |
| Turn | `sweepPage` | 整页在色带后翻面，是个函数不是组件 | 无 |
| Slide | `RangeSlider` | 滑块拇指按住时张开成透镜并弯折轨道 | UI SDK + three |
| Flip | `Switch` | 开关，旋钮穿过时胀成透明透镜 | UI SDK + three |
| Tick | `Checkbox` | 透明盖下的勾选，静置也有玻璃 | UI SDK + three |
| Find | `GlassSearch` | 多层搜索，空时层从末端芽出液滴，输入时融回并向下长结果 | UI SDK |
| Type | `GlassInput` | 输入时清除按钮 pinch 成液滴；校验失败抖动并升起提示 | UI SDK |
| Stretch | `GlassSelect` | 列表从按钮拉出一条玻璃颈再断开；附 `GlassPopup` 给自己的菜单 | UI SDK |

---

## 2.1 什么时候**不要**用

- 只想要毛玻璃底：CSS `backdrop-filter` 或本库已有的 `effect:fluted-glass`（条纹玻璃）就够，别为一张背景引入 WebGL2 + React 19 + Tailwind v4 全套。
- 后台数据页：按 `skills/dense-admin-baseline.md` 的预算，一个页面最多 1 处入场 + 按钮反馈；整页玻璃会让密度和对比度都失控。
- 想"顺手做个动效"：玻璃的 spring 是表现层，不替代 `skills/motion-design-timing.md` 的编排判据；先定人格/时长/谁先动，再决定要不要玻璃。
- 项目不是 React 19 / Tailwind v4 / `@/` 别名：官方只给了 React，其他框架是 coming soon，别自己硬套。
- 不能接受额外 npm 依赖：13 个组件要 UI SDK，3 个还要 three；先查上表。

---

## 4 · 喂给 Agent 的正确方式

上游提供了机器可读文档，省得 Agent 凭印象重造：

- `https://liquidglass.onemorethink.dev/llms.txt` 索引；`llms-full.txt` 全文。
- `https://liquidglass.onemorethink.dev/docs/<page>.md` 单页 Markdown。
- `https://liquidglass.onemorethink.dev/r/<item>.json` shadcn registry 条目。
- 官方 skill：`npx skills add bilalgursen/liquid-glass`。

可用提示词（摘自上游，替换成自己的内容）：

```
Add a glass "Deploy" button that shows Deploying… then Deployed ✓.
Use Liquid Glass UI (https://liquidglass.onemorethink.dev/llms.txt):
install it with the shadcn CLI, use its GlassActionButton as documented,
and do not modify the files in components/liquid-glass/.
```

**从示例里只学"怎么调用"**：imports、props、组合方式。示例里的标题、标签、样例数据和链接都是占位符，不要带进业务代码。

---

## 5 · 整屏规则（做一整页时先读 `docs/layout.md`）

- 面板是普通元素，**玻璃只给控件**；不要把整页都做成玻璃。
- 一排控件统一 40px 或 48px，行内所有元素取同一个 `size`。
- 套件不自带图标；自己装图标库，纯图标控件必须带 `aria-label`。
- 间距只用一套刻度，玻璃按钮之间至少 8px。
- `GlassBadge` 只放一个短词。

---

## 6 · 证据边界与已知限制

- MIT 已核对（仓库 LICENSE + README），但本库**没有安装、没有跑过**任何组件；没有本机性能、帧率、WebGL2 兼容性实测。
- 只有 React 版本可用；其他框架的 "coming soon" 不是能力声明。
- 依赖多：`@ui-sdk/core` / `@ui-sdk/react`，部分还要 `three`；`shadcn` 必须钉 `4.24.1`。
- 上游要求原样复制，所以本库不能提供"等价的 vanilla 实现"；`src/effects/` 里没有也不应该有它的仿制品。
- 无 WebGL2 时保持普通 CSS 外观——这是降级路径，不是"玻璃效果可用"的证据。

---

## 7 · 出处

- 文档：https://liquidglass.onemorethink.dev/docs
- 机器可读：https://liquidglass.onemorethink.dev/llms.txt
- 仓库：https://github.com/bilalgursen/liquid-glass （MIT，v3.4 Beta）
- 官方 skill：`npx skills add bilalgursen/liquid-glass`
