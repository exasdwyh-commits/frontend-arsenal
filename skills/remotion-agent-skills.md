# Remotion Agent Skills · 14 个官方技能的选用索引

> 来源：`remotion-dev/skills`（Remotion 官方仓库）的 README 与 `remotion.dev/docs/agents/skills`，2026-12-14 快照；权限标记来自第三方安全审计（skillcritic）。
>
> 本文件是**索引与选用判据**，不是那 14 个技能的副本。真正执行时由 `npx remotion skills add` 把技能装进项目，本文件只负责回答「该用哪个、什么时候不该用、有什么坑」。
>
> **许可注意**：该仓库本身**没有 LICENSE 文件**。它配套的 Remotion 引擎（`remotion-dev/remotion`）使用自有商业许可，部分商用情形需要购买公司许可。因此本条目在目录中标记为 `license: review-upstream`，**不能**当作 MIT 处理。落地前先读 `/remotion-license`。

---

## 0 · 定位

| 是 | 不是 |
|---|---|
| 官方维护的 Agent 技能集，给 Claude Code / Codex / OpenCode 等代理用 | 一个 npm 动画库 |
| 路由器 + 14 个专题技能（视频、字幕、地图、渲染、许可） | 开箱可跑的模板工程 |
| 面向 Remotion 项目（React 写视频） | 面向网页 UI 动效 |
| 定义"在 Remotion 项目里的最佳实践" | 定义镜头语言或叙事节奏（那属于设计判据，见 §6） |

一句话：**它的价值是让代理在 Remotion 项目里不犯 API 层的错，不是让它有品味。** 品味仍然来自 `skills/motion-design-timing.md` 这类判据文件和 `huashu-*` 系列。

---

## 1 · 安装

按项目状态三选一：

```bash
# 项目里已装 Remotion
npx remotion skills add

# 项目里没有 Remotion
npx skills add remotion-dev/skills

# 用 GitHub CLI
gh skill install remotion-dev/skills
```

新建项目时可以直接带上，跳过交互：

```bash
npx create-video@latest --skills
```

`npx remotion skills add` 会写入项目本地，随项目走；`npx skills add` 装到代理的全局技能目录。两种方式的更新时机不同，混用会导致同一台机器上出现两套版本。

---

## 2 · 14 个技能

体量列＝该技能 `SKILL.md` 加引用文件的大致规模，用于判断代理读它要花多少上下文。

| 技能 | 作用 | 体量 | 访问行为 |
|---|---|---|---|
| `remotion-best-practices` | **路由器**：包含其余全部技能，不确定用哪个就选它 | 14 refs + 6 scripts | 有网络调用 |
| `remotion-markup` | 最大的一个：合成、动画时序、布局、字体排印、媒体元素、音效、字幕、3D、GIF、裁剪等 40+ 篇参考 | 40 refs + 3 scripts | 纯本地 |
| `remotion-render` | 渲染视频/静帧，或导出可编辑的 OpenTimelineIO 时间线 | 2 refs | — |
| `remotion-create` | 新建项目或合成（先开 Studio 预览，不直接渲染） | 2 refs | **安装未固定版本的包** |
| `remotion-captions` | 字幕：转写、显示、按词动画 | 3 refs | — |
| `remotion-interactivity` | 让图层/时序/样式在 Studio 里可点选可编辑 | 2 refs | — |
| `remotion-maps` | 地图动画：静态图、路线与标记、地理讲解、Mapbox / MapLibre / MapTiler / GeoJSON、CesiumJS 3D 飞行 | 7 refs + 3 scripts | **需要 API key** |
| `remotion-studio` | 启动预览 | 仅 SKILL.md | — |
| `remotion-multimedia` | 用 Mediabunny 处理浏览器端音视频元数据 | 3 refs | — |
| `remotion-saas` | 把 Remotion 做成应用/产品集成的架构指引 | 3 refs | — |
| `remotion-docs` | 检索 Remotion 文档并按 Markdown 取回整页 | 仅 SKILL.md | **有网络调用** |
| `remotion-elements` | 用 `npx remotion elements use` 装现成组件（下三分之一条、背景、图表、字幕样式），并注册组件库 | 仅 SKILL.md | **从服务器加载指令 + 安装包** |
| `remotion-upgrade` | 升级 Remotion、相关包、Mediabunny 及已装技能 | 仅 SKILL.md | — |
| `remotion-license` | 查许可、FAQ、条款；接 Remotion MCP 时可开 Stripe 结账、管理项目成员 | 仅 SKILL.md | — |

官方 skills 目录页另列了 `mediabunny`、`3d`、`remotion` 三个安装量极低（或为 0）的条目，属于实验/占位，不要当稳定能力引用。

---

## 3 · 选用路由

先用 `remotion-best-practices`；明确知道要做哪件事时直接点名，省上下文。

| 任务 | 技能 |
|---|---|
| 不知道从哪下手 | `remotion-best-practices` |
| 写合成、要准确的 API 和属性 | `remotion-markup`（先）→ `remotion-docs`（查现势文档） |
| 要一个能跑的骨架 | `remotion-create` |
| 看效果 | `remotion-studio` |
| 出片 | `remotion-render` |
| 配音加字幕 | `remotion-captions` |
| 地图/路线/地理讲解 | `remotion-maps` |
| 现成组件（角标、图表、字幕样式） | `remotion-elements` |
| 要做成产品 | `remotion-saas` |
| Studio 里点不中、改不动 | `remotion-interactivity` |
| 商用前确认授权 | `remotion-license` |

关键顺序：**`remotion-markup` 与 `remotion-docs` 是"先读再做"，`remotion-create` 是"先搭再改"**。反过来用会得到一个能跑但结构错的项目，后面每加一个镜头都在还债。

---

## 4 · 三个要留意的点

1. **`remotion-maps` 需要 API key**（Mapbox / MapLibre / MapTiler 之一）。没有 key 时它会退化成"告诉你该配什么"，不要把它当成离线可用能力。
2. **`remotion-create` 会安装未固定版本的包**。在生产环境里应改为手工固定版本，或装完立刻锁 lockfile 并 review 依赖树。
3. **`remotion-elements` 从服务器加载指令**再执行安装。这等于把"装什么"的决定权交出去一部分，需要时应在隔离环境先跑一遍看它写了什么。

另一个易忽略项：`remotion-docs` 和 `remotion-best-practices` 都会发起网络调用，离线环境里它们会失败而非降级，代理应能识别这种失败并改用 `remotion-markup` 的本地参考。

---

## 5 · skills ≠ engine（本库最容易混的一条）

| | `remotion-dev/skills` | `remotion-dev/remotion` |
|---|---|---|
| 是什么 | 14 个 Agent 技能，指导怎么写 | React 视频引擎本体 |
| 许可 | 仓库无 LICENSE 文件 | 自有商业许可，部分情形需公司许可 |
| 采集价值 | 中：只作方法索引，且不能标 MIT | 低：不采集源码，只记录许可约束 |

在第 20 项清单里两者并列（第 5 项是插件封装，第 19 项是引擎），**不要把它们合并成一条**，也不要因为"技能能装"就推论"引擎能免费商用"。

---

## 6 · 与本库其他条目的边界

本库现在有两条互相竞争的视频生产路线，同一部片子只选一条：

| 路线 | 写法 | 相关条目 |
|---|---|---|
| **HTML + GSAP** | 手写 HTML/CSS，GSAP timeline，headless 渲染 | `skills/huashu-gsap-recipes.md`、`skills/huashu-hyperframes-backend.md` |
| **React（Remotion）** | React 组件 + 帧驱动，`useCurrentFrame` | 本文件 |

判断依据：

- 需要**大量现成 UI 组件复用**、或产物本身就是 React 站点的一部分 → Remotion
- 需要**逐帧确定性渲染 + 精细镜头控制**、团队已熟悉 GSAP → HTML + GSAP
- 两者混用（Remotion 里嵌 GSAP）在生产里可行但要额外验证 seek 语义，不作为默认方案

节奏与品味不在这两条路线里：镜头什么时候该推、字幕停留多久，读 `skills/motion-design-timing.md`（UI 交互序列）与上游 `camera-language.md` 类判据。

---

## 7 · 已知局限

- **无 LICENSE 文件**：可读、可装，但**再分发与商用需要单独确认**。本条目在目录中是 `license: review-upstream`，不是已核实。
- **技能是薄入口 + 厚引用**：多数 `SKILL.md` 只有 1-3KB，真正内容在 `references/`。代理若只读入口会得到很浅的建议；要它读引用文件得显式要求。
- **强绑定 Remotion 版本**：`remotion-license` 带版本号（v4.0.540），`remotion-upgrade` 会一并升级已装技能。版本漂移后本文件第 2 节的体量与行为描述可能过期。
- **上游在动**：审计方记录该仓库 14 个技能文件夹在 2026-12-08 之后全部被改过。本文件是快照，落地前以仓库现状为准。
- **不做设计判断**：它不会告诉你这个片子该用什么情绪、什么节奏。它只保证代码不写错。

---

## 8 · 上游文件索引

| 位置 | 内容 |
|---|---|
| `README.md` | 14 个技能的官方说明与安装命令 |
| `skills/remotion-best-practices/` | 路由器，14 refs + 6 scripts |
| `skills/remotion-markup/` | 40+ 篇参考，内容/动画/效果最佳实践 |
| `skills/remotion-captions/`、`remotion-render/`、`remotion-studio/` | 出片链路三件套 |
| `skills/remotion-maps/` | 地图专题，含 Cesium 路径数据脚本 |
| `skills/remotion-elements/`、`remotion-interactivity/` | 组件生态与 Studio 可编辑性 |
| `skills/remotion-saas/`、`remotion-multimedia/`、`remotion-docs/`、`remotion-upgrade/`、`remotion-license/` | 产品化、多媒体、文档检索、升级、授权 |
| `https://www.remotion.dev/docs/agents/skills` | 官方文档页，与本文件同源 |
