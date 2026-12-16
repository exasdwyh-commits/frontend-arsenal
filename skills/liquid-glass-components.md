# Liquid Glass UI · 21 个组件逐项索引

> 来源：`https://liquidglass.onemorethink.dev/docs/<组件>.md` 与 `/r/<组件>.json`（上游 MIT，v3.4 Beta），2026-12 逐页读取。
>
> 本文件是**逐组件文档索引**：做什么、何时用、何时别用、安装命令、关键 props 与默认值、依赖。它不包含上游引擎或 shader 源码，也不提供 vanilla 等价实现——上游要求组件文件原样复制，这些元数据可以采集，实现不能仿写。
>
> 先读 `skills/liquid-glass-webgl.md` 的铁律与选型边界，再回来查具体组件。通用约束：React 19 + Tailwind CSS v4 + `@/` 别名；CLI 钉死 `npx shadcn@4.24.1`，不用 `@latest`；定制只走 props / class / `--glass-tint`。

**依赖缩写**：`SDK` = `@ui-sdk/core` + `@ui-sdk/react`；`three` = 额外需要 `three`；`零` = 无 npm 依赖。所有组件都包你自己的 DOM。

---

## 01 · GlassButton — press（按下）

一句话：玻璃按钮，透明款弯折背后的页面，着色款取你的背景色。

- **何时用**：一个动作（CTA、工具栏按钮、看起来像按钮的链接）；透明玻璃盖在图片或色块上，折射看得出来。
- **别用**：结果要显示在按钮上的异步动作 → `GlassActionButton`；在选项间选 → `GlassTabs`；密集表单里每个按钮都上玻璃。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tempo` | `'default' \| 'quick'` | `'default'` | `quick`：标签 250ms 变化（默认约 400ms） |
| `material` | `'clear' \| 'tinted'` | `'clear'` | 透明折射 / 取背景色 |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 高 32 / 40 / 48 / 64px |
| `icon` / `iconPosition` | `ReactNode` / `'start' \| 'end'` | — / `'end'` | 图标与位置 |
| `tint` | `number` | `0.6` | 透明款覆盖程度 0–1 |
| `asChild` | `boolean` | `false` | 把玻璃放到唯一子元素（如 `<Link>`）上 |
| `pull` | `boolean` | `true` | 按住拖动时跟随指针、拉伸、松手回摆 |

原文：https://liquidglass.onemorethink.dev/docs/button.md

## 02 · GlassActionButton — merge（融合）

一句话：异步动作按钮，箭头是一滴独立液滴，按下后融进主体并留在那里（Deploying… → Deployed ✓）。

- **何时用**：一次提交，结果就写在按钮上（Deploy / Publish / 加购 / 订阅）；完成后状态保持。
- **别用**：普通链接或瞬时动作 → `GlassButton`；来回切换两态 → `GlassTabs`；一屏多个——这是套件里唯一的 gooey 效果，要留着当重点。
- **依赖**：零
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/action-button.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `children` | `ReactNode` | — | 空闲标签，同时是可访问名 |
| `onAction` | `() => unknown` | 必填 | 按下时执行；返回 promise 则保持 pending |
| `onActionError` | `(error) => void` | — | 抛错时调用，按钮回到 idle |
| `pendingLabel` / `successLabel` / `errorLabel` | `ReactNode` | `children` | 各阶段标签；错误标签要说明出了什么事、再按会重试 |
| `resetAfter` | `number` | `0` | 成功后多少 ms 重新分离；`0` 保持融合 |
| `resetKey` | `unknown` | — | 改它回到 idle；运行中的结果会被丢弃 |
| `sweep` | `boolean \| object` | `false` | 成功时整页翻面（见 `sweepPage`） |

原文：https://liquidglass.onemorethink.dev/docs/action-button.md

## 03 · GlassTabs — travel（移动）

一句话：分段控件，选中态像一枚透镜在选项间移动。

- **何时用**：原地切换视图或范围（Day/Week/Month、List/Grid）；2–5 个短选项。
- **别用**：页面间导航 → 链接；长列表 → `Select`。
- **依赖**：SDK（键盘、单 tab stop、表单里的隐藏 radio 都由它提供）
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/tabs.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `options` | `{ value, label, icon?, aria-label? }[]` | — | 分段项 |
| `value` / `onValueChange` | `string \| null` / fn | — | 受控值 / 变更回调 |
| `aria-label` | `string` | — | 必填，给读屏器命名 |
| `name` | `string` | — | 随外层表单提交 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 段高 28 / 32 / 40px |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 横排 / 竖排 |
| `highlightClassName` | `string` | `'bg-white dark:bg-neutral-700'` | 静止胶囊的 class，背景即透镜色 |
| `GlassLens value` | `string \| number \| null` | — | 给自己的 Radix Tabs 用，值变化驱动透镜 |

原文：https://liquidglass.onemorethink.dev/docs/tabs.md

## 04 · GlassBadge — flow（流动）

一句话：小玻璃徽标，文字从透镜里穿过。

- **何时用**：卡片或 tab 上的一个短词（New / Beta / Live）。
- **别用**：要一眼读清的数字或状态——文字在动；一屏多个——动作会互相抢。
- **依赖**：零
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/badge.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `children` | `string` | — | 文案：一个短词 |
| `dotColor` | `string` | `currentColor` | 重复文字之间的分隔点颜色 |
| `speed` | `number` | `0.4` | 静止时每秒循环数 |
| `tint` | `number` | `0.82` | 徽标色覆盖背景的程度 |
| `className` | `string` | — | 定位与颜色（`bg-*` / `text-*`） |

原文：https://liquidglass.onemorethink.dev/docs/badge.md

## 05 · GlassSlideToConfirm — drag（拖动）

一句话：滑到底才执行的确认，中途松手弹回。

- **何时用**：误触代价高的常规动作（转账、付款、解锁、开始班次）；手机优先，用横向手势代替确认弹窗。
- **别用**：容易撤销的动作 → `GlassButton`；单次按下就能启动的异步动作 → `GlassActionButton`；必须读清楚后果的内容 → Dialog。
- **依赖**：零
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/slide-to-confirm.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `children` | `string` | — | 轨道上的提示，同时是可访问名 |
| `onConfirm` / `onConfirmError` | fn / fn | — / — | 滑到底执行；返回 promise 保持 pending；抛错回调 |
| `pendingLabel` / `successLabel` / `errorLabel` | `string` | — | 各阶段文案 |
| `threshold` | `number` | `0.9` | 松手前需滑过的比例；滑到末端无需松手即确认 |
| `resetAfter` | `number` | `0` | 成功后多少 ms 复位 |
| `hint` / `shimmer` | `boolean` | `true` / `true` | 周期性轻推；标签扫光——减少动效下都关闭 |

原文：https://liquidglass.onemorethink.dev/docs/slide-to-confirm.md

## 06 · GlassCard — hold（承载）

一句话：磨砂玻璃卡片，内容放上面，边框会弯折背后滑过的东西。

- **何时用**：彩色、图片或动态背景上的小内容面（widget、播放中卡片、摘要）；一两张，背景本身就是设计的一部分。
- **别用**：长文本和表单——背景会透出来；平板背景——没有可折射的东西；单一点击动作 → `GlassButton`。
- **依赖**：零
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/card.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `children` | `ReactNode` | — | 卡片内容 |
| `material` | `'clear' \| 'tinted'` | `'clear'` | 透明折射 / 取背景色 |
| `tint` | `number` | `0.85 / 0.62` | 浅色页 0.85、深色页 0.62；自定义同时作用于两者 |
| `blur` | `number` | `3` | 背景模糊 px；`0` 为清晰 |
| `live` | `boolean` | `false` | 背后内容会动时每帧重绘 |
| `className` | `string` | — | 尺寸、padding、圆角；着色款的 `bg-*` |

原文：https://liquidglass.onemorethink.dev/docs/card.md

## 07 · RangeSlider — slide（滑动）

一句话：玻璃滑块，静止是小药丸，按住时张开成宽透镜并弯折轨道。

- **何时用**：连续范围取值（音量、亮度、透明度）。
- **别用**：用户必须输入精确数字 → number input；确认一个动作 → Slide to Confirm。
- **依赖**：SDK + three
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/slider.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `value` / `onChange` | `number` / fn | `50` / — | 当前值 / 变更回调 |
| `min` / `max` / `step` | `number` | `0 / 100 / 1` | 范围与步长 |
| `label` / `showValue` | `string` / `boolean` | `'Volume'` / `true` | 标签与数值显示；数值用 GlassCounter 滚到新值 |
| `name` | `string` | — | 随表单提交 |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 轨道高 8 / 12 / 18 / 26px |
| `startIcon` / `endIcon` | `IconName \| 'none'` | `'none'` | 两端图标 |
| `color` | `string` | `'#3291FF'` | 已填充轨道色；必须 hex/rgb/命名色，不能是 CSS 变量 |

原文：https://liquidglass.onemorethink.dev/docs/slider.md

## 08 · Switch — flip（翻转）

一句话：开关，旋钮穿过轨道时胀成透明透镜。

- **何时用**：立即生效的设置（Wi-Fi、通知、深色模式）。
- **别用**：稍后随表单保存的选择 → Checkbox；超过两态 → Tabs。
- **依赖**：SDK + three
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/switch.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `checked` / `onChange` | `boolean` / fn | `false` / — | 状态 / 回调 |
| `label` / `description` | `string` | `'Notifications'` / — | 标签与第二行说明 |
| `name` | `string` | — | 随表单提交 |
| `labelSide` | `'left' \| 'right'` | `'right'` | 标签位置 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 轨道高 22 / 28 / 36px |
| `color` | `string` | `'#3291FF'` | 开启时轨道色，不能是 CSS 变量 |
| `theme` / `disabled` | `'light' \| 'dark'` / `boolean` | — / `false` | 覆盖页面主题 / 禁用 |

原文：https://liquidglass.onemorethink.dev/docs/switch.md

## 09 · Checkbox — tick（勾选）

一句话：透明盖下的复选框，勾选标记始终透过透镜看见。

- **何时用**：列表或表单里选任意项；稍后才提交的同意项。
- **别用**：立即生效的设置 → Switch；多选一 → Tabs。
- **依赖**：SDK + three
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/checkbox.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `checked` / `onChange` | `boolean` / fn | `true` / — | 状态 / 回调 |
| `label` / `description` | `string` | `'Remember this device'` / — | 标签与说明 |
| `name` | `string` | — | 随表单提交 |
| `shape` | `'rounded' \| 'circle'` | `'rounded'` | 圆角方形 / 圆形 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 方块 18 / 22 / 28px |
| `color` | `string` | `'#3291FF'` | 勾选时的颜色，不能是 CSS 变量 |
| `theme` / `disabled` | `'light' \| 'dark'` / `boolean` | — / `false` | 覆盖主题 / 禁用 |

原文：https://liquidglass.onemorethink.dev/docs/checkbox.md

## 10 · GlassSelect — stretch（拉伸）

一句话：下拉列表从按钮里长出，靠一根玻璃颈相连，拉伸后断开；关闭时倒放。

- **何时用**：短列表里选一个，平时不占地方；表单字段（值随 `name` 提交）。
- **别用**：2–5 个能排成一行的选项 → Tabs；开关 → Switch；一屏多个——一个拉伸是瞬间，一堆是噪音。
- **依赖**：SDK（另附 `GlassPopup` 给自己的菜单/popover）
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/select.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tempo` | `'default' \| 'quick'` | `'default'` | `quick`：250ms 开 / 200ms 关 |
| `label` | `ReactNode` | — | 字段标签，关联按钮 |
| `options` | `{ value, label, disabled? }[]` | — | 选项，按顺序 |
| `value` / `defaultValue` / `onValueChange` | `string \| null` | — | 受控 / 默认 / 回调；`null` 为未选 |
| `placeholder` | `string` | — | 未选时按钮上的文字 |
| `name` / `disabled` | `string` / `boolean` | — / `false` | 表单提交名 / 禁用 |
| `className` | `string` | — | 字段 class；默认宽 16rem |

原文：https://liquidglass.onemorethink.dev/docs/select.md

## 11 · GlassButtonGroup — share（共享）

一句话：相关动作共用一块玻璃，指针指到任何一个，整块都鼓起来。

- **何时用**：同一对象的 2–5 个动作（消息工具栏、地图控件、分裂按钮）；主动作旁边带选项，用分隔线分开。
- **别用**：选中态的切换 → Tabs；单个动作 → Button；不相关的动作放一组——同一块玻璃暗示它们属于一起。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button-group.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tempo` | `'default' \| 'quick'` | `'default'` | `quick`：标签 250ms 变化 |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 横排 / 竖排 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 横组高 32 / 40 / 48px |
| `material` / `tint` | `'tinted' \| 'clear'` / `number` | `'tinted'` / `0.6` | 着色 / 透明；tint 仅透明款 |
| `disabled` | `boolean` | `false` | 全部禁用，但方向键仍可达，保留 tab stop |
| `loop` | `boolean` | `true` | 方向键是否从末项绕回首项，设在外层组 |
| `GlassButtonGroupItem asChild` | `boolean` | `false` | 渲染到子元素（路由 `<Link>` 保持是链接） |
| `GlassButtonGroupItem reveal` | `string` | — | 纯图标项在悬停/焦点时显出文字，同时作为 `aria-label`；不与 `asChild` 同用 |

原文：https://liquidglass.onemorethink.dev/docs/button-group.md

## 12 · GlassDropdownMenu — open（展开）

一句话：动作菜单从触发控件（一个按钮或整个 ButtonGroup）鼓出来，是一整块玻璃。

- **何时用**：一个对象上的少量动作，平时收起（重命名、复制、删除）；ButtonGroup 末尾的溢出三点。
- **别用**：选一个会保持选中的值 → Select；2–3 个能直接显示的动作 → ButtonGroup；一屏多个——一个拉伸是瞬间，多个是噪音。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/dropdown-menu.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tempo` | `'default' \| 'quick'` | `'default'` | `quick`：250ms 开 / 200ms 关 |
| `open` / `defaultOpen` / `onOpenChange` | boolean / boolean / fn | — | 受控或自管 |
| `over` | `'center' \| 'edge'` | — | 按钮展开进菜单：居中 / 从按钮边缘长出去 |
| `from` | `'top' \| 'bottom'` | `'top'` | 配合 `over`，菜单从哪一侧就位 |
| `Trigger asChild` | `boolean` | `false` | 触发放到 `GlassButtonGroupItem` 上 |
| `Content side / align` | `'top'\|'bottom'` / `'start'\|'center'\|'end'` | `'bottom' / 'center'` | 列表相对触发的位置，空间不足会翻转 |
| `Content sideOffset` | `number` | `12` | 控件与列表间距，玻璃颈在此拉伸 |
| `Item onSelect` | `() => void` | — | 选中后关闭（`closeOnSelect={false}` 保持打开） |
| `Item destructive / disabled` | `boolean` | `false` | 删除类标红 / 禁用并跳过键盘 |

原文：https://liquidglass.onemorethink.dev/docs/dropdown-menu.md

## 13 · GlassPopover — unfold（展开成面）

一句话：按钮原地展开成一小块表面，标签让位、玻璃长过去、关闭时折回。

- **何时用**：关于某个控件再多一点信息或几个选项，不离开页面（提醒时间、颜色、短字段）；内容属于按钮，应当从它出来又回到它。
- **别用**：纯动作列表 → Dropdown Menu；表单取值 → Select；hover 提示——popover 展开时按钮是隐藏的，必须按。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/popover.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tempo` | `'default' \| 'quick'` | `'default'` | `quick`：250ms 开 / 200ms 关 |
| `open` / `defaultOpen` / `onOpenChange` | boolean / boolean / fn | — | 受控或自管 |
| `modal` | `boolean \| 'trap-focus'` | `false` | `false` 页面仍可用、焦点离开即关；`true` 页面 inert |
| `from` | `'bottom' \| 'top'` | `'bottom'` | 从下方 / 上方就位 |
| `Content over` | `'center' \| 'edge'` | `'center'` | 盖在按钮中间 / 从按钮边缘长出 |
| `Content side / align` | 同上 | `'bottom' / 'center'` | 空间不足翻转；align 决定对齐 |
| `Content sideOffset` | `number` | — | 自己定位时指定间距 |
| `Content className` | `string` | `w-72 rounded-[26px] p-4` | 表面样式 |
| `Title / Description` | `className` | — | 命名与说明 |

原文：https://liquidglass.onemorethink.dev/docs/popover.md

## 14 · GlassMenu — grow（生长）

一句话：按钮的玻璃朝菜单所在侧甩出去、长成完整菜单，关闭时缩回按钮；支持子菜单、勾选项、单选项、分组与快捷键。

- **何时用**：有结构的菜单（保持勾选的选项、几选一、带标签的分组、子菜单）；必须朝某一侧展开（底栏上方、侧栏行旁）；卡片或行的三点小圆按钮。
- **别用**：几个普通动作 → Dropdown Menu；要在控件上保持显示的值 → Select；一小段表单或说明 → Popover。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/menu.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tempo` | `'default' \| 'quick'` | `'default'` | `quick`：250ms 开 / 200ms 关 |
| `open` / `defaultOpen` / `onOpenChange` | boolean / boolean / fn | — | 受控或自管 |
| `Trigger className` | `string` | — | 默认 48px 胶囊；`w-12 px-0` 变纯图标圆按钮（要给 `aria-label`） |
| `Trigger asChild` | `boolean` | `false` | 触发放到 ButtonGroupItem 上，组的玻璃长成菜单 |
| `Content side` | `'bottom'\|'top'\|'left'\|'right'` | `'bottom'` | 相对按钮的位置，空间不足翻转 |
| `Content align` | `'start'\|'center'\|'end'` | `'start'` | 沿该边的对齐 |
| `Content sideOffset` | `number` | `8` | 按钮与菜单间距 px |
| `Item onSelect` | `() => void` | — | 选中后关闭 |
| `Item destructive / disabled` | `boolean` | `false` | 标红 / 禁用并跳过键盘 |
| `Item shortcut` | `string` | — | 如 `Mod+R`；配 `GlassMenuShortcut` 显示 |

原文：https://liquidglass.onemorethink.dev/docs/menu.md

## 15 · GlassSearch — find（查找）

一句话：一个字段同时查多层；空着时各层从末端芽出液滴，输入时融回并向下长成结果。

- **何时用**：一个字段里跨多种类型找东西（应用、文件、人、动作）；留在页面里的命令面板；多个来源响应速度不同，谁好谁先加入。
- **别用**：表单取值 → Select；少量已知动作 → Menu / Dropdown Menu；只筛一种列表 → 普通 input 就够，分层的意义在这里。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/search.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tempo` | `'default' \| 'quick'` | `'default'` | `quick`：250ms 开 / 200ms 关 |
| `layers` | `GlassSearchLayer[]` | — | `{ value, label, icon, items?, search? }` 按顺序 |
| `layers[].items` | 对象数组 | — | 预先知道的结果，输入时排序 |
| `layers[].search` | `(query, signal) => Promise<...>` | — | 慢结果；文本变化即 abort，返回的结果参与排序 |
| `label` / `placeholder` | `string` | — | 可访问名 / 占位文案（过长会像跑马灯穿过） |
| `onAction` | `(item, layer) => unknown` | — | 选中结果时调用；返回 promise 保持 pending |
| `onQueryChange` | `(query) => void` | — | 文本变化回调 |
| `defaultLayer` / `onLayerChange` | `string \| null` / fn | `null` | 初始只查某层 / 层变化回调 |

原文：https://liquidglass.onemorethink.dev/docs/search.md

## 16 · GlassInput — type（输入）

一句话：磨砂玻璃输入框；有文字时清除按钮 pinch 成一滴液滴，清空时融回；校验失败抖动并升起提示。

- **何时用**：表单里的短文本（姓名、邮箱、网址、编码）；输入一次就对的短值（用户名、优惠码、编号）；文字前后有固定词（`https://`、`.com`、单位）且不属于值。
- **别用**：跨多种类型搜东西 → Search；从已知列表选 → Select；多行长文本 → textarea。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/input.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 高 32 / 40 / 48px |
| `start` / `end` | `ReactNode` | — | 玻璃内、文字前/后的内容，不计入值 |
| `clearable` / `clearLabel` | `boolean` / `string` | `true` / `'Clear'` | 液滴清除按钮及其可访问名（写页面语言） |
| `shake` | `boolean` | `true` | 校验失败或 Field 标记 invalid 时抖动 |
| `value` / `defaultValue` / `onValueChange` | UI SDK Input | — | 受控/默认/变更（含原因；`details.cancel()` 保持原文） |
| `controller` | `InputController` | — | 从任意处读、写、清、聚焦 |
| `material` / `tint` | `'clear'\|'tinted'` / `number` | `'clear'` / `0.74` | 透明折射 / 着色及覆盖程度 |

原文：https://liquidglass.onemorethink.dev/docs/input.md

## 17 · GlassDialog — rise（升起）

一句话：整页压暗后升起的玻璃面板，居中、略微过冲后落定，关闭前保持焦点。

- **何时用**：需要页面等待的任务（重命名、短表单、需要一句话上下文的选择）；能从任意处打开（菜单项、快捷键、自己的代码）——它属于页面，不属于某个按钮。
- **别用**：关于某个控件的补充 → Popover（它从按钮出来且不阻断页面）；动作列表 → Menu / Dropdown Menu；取值 → Select；不要求回应的消息 → 不要用 Dialog；可撤销的常见操作或页面加载时的询问——只在不可撤回的事前问。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/dialog.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `open` / `defaultOpen` / `onOpenChange` | boolean / boolean / fn | — | 受控或自管；`details.reason` 与 `returnValue` 说明关闭原因 |
| `alert` | `boolean` | `false` | 警示对话框：总是 modal，外部点击不关，焦点从第一个 Close 开始，role=`alertdialog` |
| `modal` | `boolean \| 'trap-focus'` | `true` | `true` 页面 inert 且不滚动；`trap-focus` Tab 留在面板但页面可滚；`false` 无压暗 |
| `dismissible` | `boolean` | `true` | Escape 与外部点击是否可关；表单有未存改动时设 `false`，配 `onDismissAttempt` |
| `controller` | `DialogController` | — | 从任意处开关，连接外部触发 |
| `Trigger` | GlassButton props | — | 触发器默认是 clear / md 的 GlassButton |
| `Trigger asChild` / `shortcut` | `boolean` / `string` | `false` / — | 触发放到子元素；快捷键如 `mod+k` |
| `Content dim` | `number` | `0.3` | 背后压暗程度 0–1 |
| `Content tint / blur / optics` | `number / number / GlassOptics` | `0.6 / 10.25` | 面板玻璃，同 Card |

原文：https://liquidglass.onemorethink.dev/docs/dialog.md

## 18 · GlassAccordion — part（让位）

一句话：玻璃药丸展开成卡片，其他项让位；另一种形态是一组瓦片让开中间那块。

- **何时用**：短列表，一次看一个，每个有几行要说（五个支柱、落地页的产品特性、带图的步骤）；问答、设置分区、订单详情 → `variant="tiles"`。
- **别用**：同一对象的视图切换且总有一个显示 → Tabs；动作或取值 → Menu / Dropdown Menu / Select；人人必须读的内容——别藏在一次点击后面。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/accordion.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tempo` | `'default' \| 'quick'` | `'default'` | `quick`：开 0.3s / 关 0.25s（默认 0.45s），瓦片弹簧更硬 |
| `variant` | `'pills' \| 'tiles'` | `'pills'` | 药丸展开成卡片 / 瓦片让位 |
| `value` / `defaultValue` / `onValueChange` | `string[]` | — | 展开项，受控或自管 |
| `multiple` / `collapsible` | `boolean` | `false` / `true` | 可否多开 / 展开项可否再收起 |
| `disabled` / `bounce` | `boolean` | `false` / `true` | 禁用 / 瓦片高度过冲 |
| `tint / blur / optics` | `number / number / GlassOptics` | `0.6 / 10.25` | 玻璃参数，同 Card |
| `keepMounted` / `hiddenUntilFound` | `boolean` | `false` | 关闭内容保留在 DOM / 页内查找可展开它 |
| `controller` | `AccordionController` | — | 从任意处开关（`open(value)` / `closeAll()`） |

原文：https://liquidglass.onemorethink.dev/docs/accordion.md

## 19 · GlassToaster — arrive（到达）

一句话：消息从页面里升起来，页面先朝它要出现的位置倾一下，离开时涟漪散开；多条堆叠，点堆叠展开成列表，每条可划走。

- **何时用**：不要求回应的消息，或只给一条退路（已保存、已发送、已复制、已归档 + Undo）；耗时动作的结果（加载 toast 变成结果 toast）；没人按出来的消息（他人消息、收款）。
- **别用**：必须回答的问题 → Dialog `alert`，toast 会自己消失；某个字段的错误 → 写在字段旁边并保留；每次勾选或每次敲键——页面倾斜是在标记一个瞬间，重复的瞬间就是噪音；这种情况把 `gather={false}`。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/toast.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `toast(message, options)` | fn → `string` | — | 显示并返回 id；`success/info/warning/error/loading`、`promise`、`update`、`dismiss` |
| `title` / `description` | `ReactNode` | — | 主消息与补充说明 |
| `duration` | `number` | `5000` | ms；`Infinity` 常驻；指针/焦点在栈上或页面隐藏时计时暂停 |
| `action` | `{ label, onAction?, href?, dismiss? }` | — | 一条动作按钮，如 Undo；返回 promise 保持 toast |
| `cancel` / `dismissible` / `onDismiss` | obj / `boolean` / fn | — / `true` / — | 仅关闭的按钮 / 可否关闭 / 关闭原因 |
| `id` / `type` / `priority` / `data` | string / enum / `'polite'\|'assertive'` / unknown | — | 自定义 id（同 id 原位更新）、类型、播报强度、自定义数据 |
| `side` / `align` | `'top'\|'bottom'` / `'start'\|'center'\|'end'` | `'top' / 'end'` | 堆叠位置，默认右上 |
| `gather` | `boolean` | `true` | 页面是否倾斜；`false` 保持静止 |
| `maxVisible` / `expanded` | `number` / `boolean` | `3` / `false` | 同时显示条数（其余计时暂停）/ 是否总是列表 |

原文：https://liquidglass.onemorethink.dev/docs/toast.md

## 20 · GlassDateReel — spin（滚轮）

一句话：日期时间滚轮，像鼓一样转动；flick 后滑行落位，拖过头会拉伸回弹。每一轮是 UI SDK Date Input 的一段，键盘、输入和表单都照常工作。

- **何时用**：临近且大致知道的时间（稍后发送、提醒、近几周预约）；单独时间（`mode="time"`）并按可预约粒度设 `minuteStep`；触屏——转轮比敲数字快。
- **别用**：记得很牢的日期（生日）或很远的日子——打字更快，用 UI SDK Date Input；按星期几/月内位置选日子——日历才显示这个，滚轮不显示。
- **依赖**：SDK
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/date-reel.json`

| prop | 类型 | 默认 | 作用 |
|---|---|---|---|
| `mode` | `'datetime' \| 'date' \| 'time'` | `'datetime'` | 显示哪些轮 |
| `value` / `defaultValue` / `onValueChange` | `string \| null` | — | 同 UI SDK Date Input，含变更原因；缺省从当前时间开始 |
| `min` / `max` | `string` | — | ISO 上下界；越界值无效且色带文字变红 |
| `minuteStep` | `1\|5\|10\|15\|30` | `1` | 分钟轮步长；方向键按步走，手输就近取 |
| `hourCycle` | `12 \| 24` | 按 locale | 12/24 小时制 |
| `locale` | `string` | 页面语言 | 轮顺序、月份名、是否 AM/PM |
| `unavailable` | `DateMatchers` | — | 不可选日期 |
| `intro` | `boolean` | `true` | 首次显示时轮子依次转入 |
| `controller` | `DateInputController` | — | 从别处设值、清空、聚焦 |
| `name / form / required / disabled / readOnly` | UI SDK Date Input | — | 表单以 `name` 提交 ISO 值 |

原文：https://liquidglass.onemorethink.dev/docs/date-reel.md

## 21 · sweepPage — turn（翻面）

一句话：色带扫过时整页在后面翻面：页面先朝色带离开的方向被牵引一点，波带穿过并把颜色留在边缘，下一页已经在后面。是个函数，不是组件。

- **何时用**：改变整个屏幕的那一步（登录、付款、从落地页进入产品）；页面必须先等某件事（路由加载、请求）——倾斜就是等待，波带在等待结束时离开；Slide to Confirm 的结尾（拖拇指时就开始倾斜，`pullPage`）。
- **别用**：每个链接和 tab——它占满屏幕两秒，普通导航就导航；只改变页面一部分 → Dialog / Popover / Accordion；没人要的消息 → Toast（同样倾斜，但页面不变）。
- **依赖**：零
- **安装**：`npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/sweep.json`

| 参数 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `sweepPage(options)` | fn → `boolean` | — | 返回 `false` 表示没播（减少动效 / 无 WebGL / 无 view transitions / 页面隐藏 / 已有波带），此时不调用 `change` |
| `work` | `Promise<unknown>` | — | 页面等待的东西；期间保持原样，完成后聚集并离开；reject 则放开会、不翻面 |
| `change` | `() => unknown` | — | 在 view transition 里翻页；返回值最多等 200ms |
| `from` | `'top'\|'bottom'\|'left'\|'right'\|'center'` | `SWEEP.from`（top） | 波带来向；`center` 为从 `at` 打开的环 |
| `colors` | `string[] \| null` | `SWEEP.colors`（null） | 自定义四色（hex），从波带后到前：深、艳、亮、淡 |
| `at` | `{ x, y }` | — | 视口 CSS px 坐标，页面朝这里倾斜 |
| `keep` | `Element` | — | 被按下的元素，翻页期间保持 live 且不接受按压 |
| `under` | `Element \| null` | `keep` | 环从哪里冒出；`null` 表示环也穿过被按下的元素 |

原文：https://liquidglass.onemorethink.dev/docs/sweep.md

---

## 采集边界

- 已采集：每个组件的用途、禁区、安装命令、关键 props 与默认值、依赖、原文链接；全部来自上游公开 Markdown 文档（MIT）。
- 未采集：引擎与 shader 源码、组件实现文件。按上游铁律，这些必须**原样复制**，不能在本库内改写或提供 vanilla 等价物。
- 未验证：本库没有安装 React 19 / Tailwind v4 项目，也没有跑过任何组件；上面的默认值是文档值，不是实测值。
- 更新时间：2026-12。上游版本 v3.4 Beta，安装命令钉 `shadcn@4.24.1`；版本升级后需重新核对 props 与命令。
