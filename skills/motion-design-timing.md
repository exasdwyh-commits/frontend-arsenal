# 动效时序判据 · 时长、缓动与编排的决策层

> 来源：`LottieFiles/motion-design-skill`（MIT，v1.0.0，`npx skills add LottieFiles/motion-design-skill`）的 SKILL.md 与 `director/`、`reference/` 下各文件，中文化并压缩成本库可检索的判据表。
>
> 本文件只回答三件事：**该多快**、**该什么曲线**、**该谁先动**。它不提供任何动画代码，也不依赖某个动画库——CSS transition、GSAP、Framer Motion、spring、Lottie 都吃同一套数。
>
> 分工：GSAP 的具体写法在 `skills/huashu-gsap-recipes.md`；视频合成的渲染契约在 `skills/huashu-hyperframes-backend.md`；React 写视频的那条路线（Remotion）见 `skills/remotion-agent-skills.md`；本文件是它们上游的**设计判据**。三者冲突时，视频合成场景以 HyperFrames 的 seek 安全规则为准，UI 场景以本文件的时序为准。

---

## 0 · 使用边界（先读，避免误用）

| 是 | 不是 |
|---|---|
| 判据库：给出时长区间、贝塞尔曲线、stagger 预算、编排约束 | 组件库：不产出可直接粘贴的动画实现 |
| 库无关：同一套数可映射到任意动画系统 | API 文档：不教 GSAP/Framer 的语法，需配合对应实现文件 |
| 工艺默认值：来自行业惯例与设计实践 | 实测基准：没有 A/B 或用户性能数据支撑 |
| 评审清单：可用于审已有动画是否合规 | 验收工具：无测试、无 lint，清单是散文式约束 |

**采信规则**：本文件里的数字**不能**被写成"已验证"或"已测试"。它属于 `agent/README.md` 定义的 `skill / method-document`，`verification.runtime` 为 `not-applicable`，`composition` 保持 `unknown`。用到某个效果条目时，仍要回到该效果的源文件核对实际参数。

---

## 1 · 三支柱 · 先回答"感觉"，再决定"参数"

任何动画在写第一行代码前，必须能回答三个问题。回答不了，说明还没想清楚，不要开始调参。

| 支柱 | 问题 | 决定什么 |
|---|---|---|
| 情绪意图 Emotional Intent | 观众应该**感觉到**什么？ | 缓动、时长、幅度 |
| 视觉叙事 Visual Narrative | 这段动画讲的**微故事**是什么？ | Setup → Action → Resolution 配比 |
| 动作工艺 Motion Craft | 怎么让它**可信**？ | 物理感、次级动作、运动路径 |

### 1.1 视觉叙事的时长配比

即使是一个 200ms 的 tooltip 淡入，也存在 Setup → Action → Resolution 三段。

| 阶段 | 时长占比 | 作用 |
|---|---|---|
| Setup 铺垫 | 20-30% | 建立上下文，给观众准备时间 |
| Action 主戏 | 30-40% | 主运动，视觉焦点时刻 |
| Resolution 收束 | 30-40% | 落位、呼吸、确认 |

### 1.2 三层动效（只有一层 = 平面感）

| 层 | 角色 | 幅度 | 时间关系 |
|---|---|---|---|
| Primary 主层 | 观众跟随的主动作 | 100% | 基准 |
| Secondary 次层 | 支撑细节（阴影、图标、相关元素） | 30-50% | 比主层晚 50-100ms，缓动不同 |
| Ambient 环境层 | 背景的"生命感"（渐变、呼吸、微脉冲） | 10-20% | 慢、连续、永不抢注意力 |

判据：**只有 Primary 的动画一律判为"做得不够"**。反过来，Ambient 不计入注意力预算，可以一直在动。

### 1.3 注意力预算

- 一个场景时刻只允许**一个** hero 动作
- 同时处于活动状态的元素**最多 2-3 个**
- Ambient 不占预算
- 多个元素要出现时优先 stagger，不要同步

---

## 2 · 前置检查清单（8 步，写代码前逐条填）

1. **情绪目标？** joy / calm / urgency / elegance …
2. **动效人格？** Playful / Premium / Corporate / Energetic（见 §3）
3. **主属性？** position / scale / rotation / opacity（见 §4）
4. **时长？** 查 §5 时长表，不靠感觉
5. **缓动族？** 入场=减速，出场=加速（见 §6）
6. **Hero 元素？** 谁承担这一帧的焦点
7. **次级 + 环境层？** 补什么、偏移多少
8. **1/3 规则？** 运动距离与同时运动的元素数（见 §8）

第 3 步选不出来时，通常是因为第 1、2 步没定。

---

## 3 · 动效人格 · 一个项目只选一个

| 原型 | 时长 | 缓动 | 过冲 | 关键词 |
|---|---|---|---|---|
| **Playful** 俏皮 | 150-300ms | ease-out-back | 10-20% | fun, whimsical, bouncy, cute |
| **Premium** 高级 | 350-600ms | `cubic-bezier(0.4, 0, 0.2, 1)` | 0% | elegant, minimal, luxury, sophisticated |
| **Corporate** 商务 | 200-400ms | `cubic-bezier(0.2, 0, 0, 1)` | 0-3% | clean, professional, business, dashboard |
| **Energetic** 活力 | 100-250ms | ease-out-expo | 15-30% | dynamic, energetic, bold, exciting |

**默认**：UI 用 Corporate，插画/装饰用 Playful。

### 3.1 品牌动效身份 = 三个常量

1. **签名缓动**：一条曲线覆盖 80% 的动画
2. **时长调色板**：只留三档（quick / standard / slow）
3. **入场范式**：一种统一的进入方式（方向、起点、是否带 scale）

三个常量定不下来，项目里每条动画都会长得不一样——这是"AI 生成感"最直接的技术来源。

> 与本库的关系：`src/registry.js` 里的效果条目跨风格混用是合理的（它们是被选用的素材），但**同一个页面**落地时必须收敛到一组常量。

---

## 4 · 属性选择表

| 效果目标 | 主属性 | 次属性 |
|---|---|---|
| 入场 / 出场 | position | opacity, scale |
| 强调 / 吸引注意 | scale | rotation（轻微）、opacity 脉冲 |
| 状态变化 | opacity, color | scale（按下反馈） |
| 方向 / 流动 | position | rotation（跟随路径） |
| 深度 / 3D 感 | scale + shadow | position（视差） |
| 加载 / 进度 | rotation（spinner） | scale, opacity 脉冲 |
| 成功 | scale（pop） | color、rotation（对勾描边） |
| 错误 / 警示 | position（抖动） | color、rotation（摆动） |

**简洁阈值**：一个属性 = 直接；两个 = 精致；三个及以上 = 大概率过载。

---

## 5 · 时长表

| 元素类型 | 时长 | 依据 |
|---|---|---|
| Tooltip / 微反馈 | 80-120ms | 必须像瞬发 |
| 按钮按下 / 开关 | 120-180ms | 响应式反馈 |
| 图标过渡 | 150-250ms | 状态变化清晰可辨 |
| 卡片出入场 | 200-350ms | 空间感知 |
| 模态 / 对话框 | 300-400ms | 焦点转移 |
| 页面转场 | 400-600ms | 上下文切换 |
| 戏剧性揭示 | 600-1200ms | 剧场式蓄势 |

### 5.1 距离对时长的修正

以 100px 为基准：

| 位移 | 时长系数 |
|---|---|
| 100px | 1.0x |
| 200px | 1.3x |
| 400px | 1.6x |

### 5.2 入场比出场长

**入场比出场长 30-50%**。理由：观众在意"出现的东西"，不在意"消失的东西"。

### 5.3 交互反馈的硬上限

| 交互 | 时长 |
|---|---|
| Hover | < 100ms |
| Press | < 150ms |
| Release / settle | 200-300ms |
| 错误抖动 | 300-400ms（2-3 次振荡） |

交互反馈超过 150ms，用户会认为界面"迟钝"，而不是"有质感"。

---

## 6 · 缓动选择

### 6.1 方向规则（最容易记错的一条）

| 场景 | 缓动族 | 直觉 |
|---|---|---|
| 入场 | **减速**（快起慢落）ease-out 族 | 物体飞入后被摩擦力刹住 |
| 出场 | **加速**（慢起快走）ease-in 族 | 物体被甩走 |
| 场内移动 | 两端平滑 ease-in-out 族 | 有始有终 |
| 循环环境动效 | 无缝 sine ease-in-out | 首尾速度匹配，看不出接缝 |

### 6.2 行业标准曲线

| 标准 | 三次贝塞尔 | 用在哪 |
|---|---|---|
| Material Design 3 | `(0.2, 0, 0, 1)` | 场内移动默认 |
| MD3 Emphasized | `(0.05, 0.7, 0.1, 1)` | 入场、吸引注意 |
| MD3 Accelerate | `(0.3, 0, 1, 1)` | 出场、关闭 |
| Apple HIG | `(0.25, 0.1, 0.25, 1)` | iOS 标准 |
| Snappy UI | `(0.2, 0, 0, 1)` | 快速、果断 |
| Gentle float | `(0.4, 0, 0.2, 1)` | 环境、背景 |
| Bounce settle | `(0.175, 0.885, 0.32, 1.275)` | 过冲、俏皮 |

### 6.3 材质映射（给"这个东西有多重"一个数）

| 材质 | 时长系数 | 过冲 |
|---|---|---|
| Rigid 刚性（金属、石） | 1.2x | 0% |
| Elastic 弹性（橡胶、凝胶） | 0.8x | 15-25% |
| Fluid 流体（水、颜料） | 1.5x | 5% |
| Paper 纸（卡片、抽屉） | 1.0x | 3-5% |
| Gas 气体（烟、雾） | 2.0x | 0% |
| Glass 易碎（玻璃） | 0.9x | 0% |

同一屏内混用材质（卡片是纸、弹窗是刚性）是廉价的来源；除非刻意区分层级，一套界面用 1-2 种材质。

---

## 7 · 重量分类

| 重量 | 例子 | 时长 | 过冲 | 缓动 |
|---|---|---|---|---|
| Heavy 重 | 模态、遮罩、全屏面板 | 300-500ms | 0% | 温和、高阻尼 |
| Medium 中 | 卡片、面板 | 200-350ms | 3-5% | 中等 |
| Light 轻 | Tooltip、徽标、图标 | 80-200ms | 5-15% | 灵敏 |

判据：**视觉上越大越重的东西必须越慢、越过冲越小**。大面板带弹跳是现代 UI 里最典型的不专业信号。

---

## 8 · 编排 · 谁先动、动多远、几个人一起动

### 8.1 协同入场三条

- **Hero 优先**：主元素最先动，或幅度最大
- **空间一致**：所有元素从同一个方向进来（不要一个从左、一个从下）
- **反向补偿**：Hero 向右时，环境层以 20-30% 速度向左，制造纵深

### 8.2 1/3 规则（两条，都硬性）

- **距离**：任何运动超过屏幕 1/3 而没有中间关键帧（方向改变、速度变化、弧线调整）→ 违规
- **元素**：3 个以上元素时，同时处于活动状态的不得超过 1/3

### 8.3 Stagger 预算

| 模式 | 单步延迟 | 总预算 | 适用 |
|---|---|---|---|
| 微瀑布 | 20-40ms | < 200ms | 列表项、网格单元 |
| 标准 | 50-100ms | < 400ms | 卡片、面板、导航 |
| 戏剧性 | 100-200ms | < 600ms | Hero 区 |
| 波浪 | 30-60ms | < 500ms | 数据可视化 |

**关键约束**：不管用哪种模式，**总 stagger 时长必须 < 500ms**。超过 500ms 意味着最后一个元素出现时用户已经在做别的事了。（上游"戏剧性"一档允许到 600ms，本库取更严的 500ms 上限；若确实需要更长的编排，必须验证它没有推迟可交互时刻。）

> 本库对照：`skills/huashu-gsap-recipes.md` §4.3 用的 `stagger: 0.03`（30ms）正落在"微瀑布"档；`skills/huashu-hyperframes-backend.md` 的视频时长以秒计，不受此上限约束——该上限针对 UI 交互序列。

### 8.4 呼吸间隔

两个动作节拍之间留 100-200ms 空白。连续无间断的动作读起来像卡顿修复，不像设计。

---

## 9 · 情绪 → 动效映射

| 情绪 | 性格 | 路径 | 缓动 | 时长 |
|---|---|---|---|---|
| Joy 愉悦 | 弹跳、弧线 | 弧形、向上 | ease-out-back | 200-400ms |
| Calm 平静 | 平滑、流动 | 缓弧 | sine ease-in-out | 500-1000ms |
| Urgency 紧迫 | 锐利、快 | 直线 | ease-out | 100-200ms |
| Sadness 低落 | 缓慢、下沉 | 下垂弧 | cubic ease-in-out | 600-1200ms |
| Surprise 惊喜 | 突然、扩张 | 径向外扩 | ease-out-expo | 150-300ms |
| Elegance 优雅 | 缓慢、克制 | 长弧 | `(0.4, 0, 0.2, 1)` | 400-700ms |
| Playfulness 俏皮 | 弹跳、不规则 | 弧线、波折 | ease-out-back | 200-350ms |

**路径即语言**：折角 = 紧张；弧线 = 友好；螺旋 = 俏皮；对角 = 有目的；垂直 = 生长/重量；水平 = 进程。

---

## 10 · 四个高频模式（时序骨架，与库无关）

参数随人格表浮动，顺序不变。

### 10.1 按钮按下（Playful）

1. Anticipation 预备：scale → 0.97，50ms，ease-out
2. Squash 挤压：scale → (1.04, 0.96)，100ms，ease-in
3. Follow-through 跟随：过冲到 1.02 后回落到 1.0，spring，200ms
4. Secondary：阴影在按下时收缩，图标下移 2px
5. 合计：约 150ms 按下 + 200ms 落位

### 10.2 卡片入场（Premium）

1. 起点：目标位下方 20px，opacity 0
2. 路径：轻微弧线（中点横向偏移 10px）
3. 缓动：ease-out-cubic 减速
4. 跟随：阴影比卡片晚 50ms 到位
5. 次级：内容在卡片落位后 100ms 淡入
6. 舞台：其余卡片 dim 到 80%

### 10.3 成功态（Playful）

1. 主：scale pop，ease-out-back
2. 次：对勾描边
3. 环境：轻微粒子爆发
4. 颜色：绿色填充
5. 合计 300-400ms

### 10.4 错误抖动（Corporate）

1. 主：水平位置振荡 2-3 次，±10-15px
2. 缓动：ease-in-out（急停才像"撞上"）
3. 颜色：红色叠加
4. 合计 300-400ms
5. **无过冲**：错误要显得笃定，不要弹

---

## 11 · 质量规则

### CRITICAL · 不许破

1. **空间运动禁用 linear**（spinner、进度条除外）
2. **重要状态变化禁止只用 opacity**——必须叠加 position 或 scale
3. **单段运动不得超过屏幕 1/3** 而无中间关键帧
4. **必须有三个动效层**：primary + secondary + ambient

### HIGH · 强建议

1. 时长按元素类型查表，不按手感
2. 方向性缓动：入场 ease-out，出场 ease-in
3. 应用 Disney 原则，尤其 anticipation 与 follow-through
4. 同一场景内保持同一人格

### 与本库既有规则的交叉

- 第 1 条与 `huashu-gsap-recipes.md` §3.2（"Easing 绝不是 linear"）同源，两条都指向同一个病：机器感。
- 第 4 条在 UI 场景是"补层次"，在视频合成场景是"补节奏"，不要混用两套说法。

---

## 12 · 排障查表

| 症状 | 可能原因 | 修法 |
|---|---|---|
| 看着像机器人 | linear 或没有弧线 | 加缓动曲线 + 弧线路径 |
| 太慢 | 时长超出该元素类型 | 查 §5；改用 ease-out 会显得更快 |
| 廉价 / 平 | 缺次级与环境层 | 加阴影运动、背景生命 |
| 太吵 | 同时动的元素太多 | 套 1/3 规则，降幅度 |
| 没有性格 | 到处都是通用缓动 | 套用 §3 的人格原型 |

更细的症状（"落地像塑料""一串元素同时停"）见上游 `reference/troubleshooting.md`。

---

## 13 · 落地到本库的用法

1. **选效果前**：先用 §3 定人格和三个常量，再去 `agent/catalog.json` 检索效果。反了就会变成"有什么素材就拼什么页面"。
2. **读效果源文件时**：拿 §5 的时长、§6 的曲线去核对条目里的实际参数，不一致就记录差异，不要默认条目正确（条目的 `verification` 默认是 `review-source`）。
3. **组合多个效果时**：§8.2 的"同时运动元素 ≤1/3"是组合阶段最容易踩的线。
4. **交付评审时**：§11 的 4 条 CRITICAL 可以逐条对照录屏检查，不需要工具。

---

## 14 · 已知局限（上游自述 + 第三方评审）

- **是启发式而非测量**：所有时长和曲线都是工艺默认值，没有对真实用户的性能或偏好数据做基准。
- **没有验证回路**：没有测试、没有 linter，无法自动判定产出是否满足 §11。清单是散文，只能靠人或调用方 Agent 逐条读。
- **不教 API**：需要配合具体实现文件（本库的 GSAP/HyperFrames 两条）才能出代码。
- **不产出资产**：它把 Lottie 列为目标系统之一，但不生成 `.lottie` / Lottie JSON；需要文件导出时按 §16 的交接规则处理，且交接本身也未在本库验证。
- **无障碍需自行补**：`prefers-reduced-motion` 的静态兜底、焦点可见性、键盘可达性不在本文件覆盖范围，按 `agent/README.md` §3 的组合规划要求单独处理。

---

## 15 · 上游文件索引（需要更深内容时直接读原文）

| 文件 | 内容 |
|---|---|
| `skills/motion-design/SKILL.md` | 本文主要来源：8 步清单、人格、时长/缓动表、质量规则 |
| `director/core-philosophy.md` | 三支柱、三层动效、1/3 规则、注意力预算 |
| `director/motion-personality.md` | 四原型与品牌动效身份 |
| `director/emotion-mapping.md` | 情绪→动效（含色彩心理） |
| `director/choreography.md` | 多元素协同与 stagger |
| `director/narrative-structure.md` | 微故事框架 |
| `director/disney-principles.md` | 12 原则的 UI 化改写 |
| `director/context-adaptation.md` | 平台、无障碍、性能适配 |
| `reference/timing-easing-tables.md` | 时长与缓动全表 |
| `reference/property-selection.md` | 属性选择详解 |
| `reference/quality-checklist.md` | 完整评审清单 |
| `reference/troubleshooting.md` | 动画异味与修法 |
| `reference/export-and-render.md` | 文件导出交接模板与安装命令（见 §16） |
| `patterns/*.md` | 入场出场、状态反馈、环境动效、多元素配方 |

---

## 16 · 文件导出交接（Creator MCP · 仅记录，未验证）

上游 SKILL.md 附带一条交接规则，本库此前没收录。补记于此，**只作为路由信息，不代表能力可用**：

- **触发条件极窄**：只有用户**明确**要 MP4 / GIF / WebM / dotLottie / Lottie JSON 等渲染文件时才提；用户正在写动画代码、调代码、审代码，或已经拒绝过时，都不要提。一次任务最多建议一次。
- **已连接时**：仍然用 §3 人格表、§5 时长表、§6 缓动表和 §9 情绪映射去描述场景参数，MCP 只负责导出，不替你做设计决策。
- **安装命令（原样摘录）**：
  ```sh
  claude mcp add --transport http --scope user creator-mcp https://creator.mcp.lottiefiles.com/mcp
  codex mcp add creator-mcp --url https://creator.mcp.lottiefiles.com/mcp
  ```
  Cursor 写 `~/.cursor/mcp.json`：`{"mcpServers":{"creator-mcp":{"url":"https://creator.mcp.lottiefiles.com/mcp"}}}`

**证据边界**：`review-upstream`。本库没有安装、没有调用过 Creator MCP，也没有验证导出产物；上面只是上游 README / SKILL.md 的转述，不能写成"已支持导出"。本库定位是 UI 动效参考，导出属于视频交付链，默认不触发；真要做视频走 `skills/huashu-hyperframes-backend.md` 或 `skills/remotion-agent-skills.md`。

发现来源：`https://tivollem.com/res/9qagqmj/guide`（一份 20 仓库清单）。该清单中唯一与本库直接相关的技能项就是上游这份 `motion-design-skill`，已于本文件完整中文化；其余条目按 `agent/README.md` §2 的分层规则处理。
