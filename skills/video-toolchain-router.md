# 视频工具链路由 · 从任务找工具，不从清单找工具

> 来源：`https://tivollem.com/res/9qagqmj/guide`（20 repos 清单）中筛出的**视频制作链**条目，加上本库已有的对应文档。
>
> 本文件只做路由：**什么任务用哪一类工具、本地有没有对应文档、证据到什么程度**。它不安装任何东西，也不声称这些工具在本机可用。
>
> 人工板块：`video.html#toolchain`（04 / VIDEO TOOLCHAIN），数据同源在 `src/video-toolchain-data.js`。

---

## 0 · 使用边界（先读）

| 是 | 不是 |
|---|---|
| 分层路由表：写视频 / 编排 / 素材 / 配音 / 字幕 / 导出 | 能力声明：不代表本库已装、已调、已验证 |
| 证据分级：本地有文档的、远端参考的、明确排除的分开写 | 安装指南：安装命令只在上游 README，本文件不转述为"可用" |
| 选型判据：先定环节，再挑工具 | 许可证结论：除明确标注外一律 `review-upstream` |

**采信规则**：除 `Motion Design Skill`（MIT，本库已核对）外，所有条目的 `verification` 都按 `review-upstream` 处理。清单里的 star 数、"free and open source" 声明和现成提示词都不是能力证明；不同页面给的同一个项目的 star 数也对不上，本文件不引用这些数字。

---

## 1 · 按任务分层选

| 任务 | 先看谁 | 不要先碰谁 |
|---|---|---|
| 用代码写整支视频 | Remotion（React）或 HyperFrames（HTML/CSS）二选一 | 两条路线不要混在一个项目里 |
| 决定时长、缓动、出场顺序 | `skill:motion-design-timing` | 具体动画库 API |
| 背景、纹理、透明底素材 | Image Skill | 视频渲染器 |
| 旁白与声音 | Voice Skill / openai.fm | 字幕工具（那是反推） |
| 给已有视频补字幕 | Whisper | HyperFrames（那是正向生成） |
| 导出成片文件 | Creator MCP（仅明确要求时提一次） | 当作本库自带能力 |

---

## 2 · 七项路由

### 2.1 Remotion · 写视频

- **何时用**：产品演示、需要复用模板的系列视频；改文案 = 改组件 props，不用逐帧调。
- **本地文档**：`skills/remotion-agent-skills.md`（官方技能集索引，14 项，许可 `review-upstream`）。
- **配套**：`video.html#shots` 的 124 个镜头配方来自基于 Remotion 的 video-shotcraft（Apache-2.0）。
- **边界**：本地只有索引和镜头概要；渲染需在目标项目安装 Remotion，本库没有跑过。

### 2.2 HyperFrames · 写视频

- **何时用**：网页即成片；逐词字幕、转场、随声音律动的画面。
- **本地文档**：`skills/huashu-hyperframes-backend.md`（后端与 seek 安全规则）。
- **边界**：与 Remotion 是并行路线。视频合成场景里，时间轴规则以 HyperFrames 文档的 seek 安全约束为准，不要套 UI 的 500ms stagger 上限。

### 2.3 Motion Design Skill · 编排判据

- **何时用**：定人格原型（Playful / Premium / Corporate / Energetic）、查时长与缓动表、算 stagger 预算、审 1/3 规则。
- **本地文档**：`skills/motion-design-timing.md`（MIT，完整中文化，含 8 步清单、四原型、15 节）。
- **边界**：它是判据不是渲染器。§16 记录了 Creator MCP 的导出交接规则，但交接未在本地验证。

### 2.4 Image Skill · 素材

- **何时用**：生成视频背景板、纹理、透明底抠图。
- **上游**：`https://github.com/openai/skills/tree/main/skills/.system/imagegen`
- **本地文档**：无。
- **边界**：生成图片不等于取得素材授权；字体、音频、素材的许可要分别确认。

### 2.5 Voice Skill / openai.fm · 配音

- **何时用**：把文字转成分镜旁白；openai.fm 用来试听不同声音和语气。
- **上游**：`https://github.com/openai/skills/tree/main/skills/.curated/speech`、`https://github.com/openai/openai-fm`
- **本地文档**：无。
- **边界**：属于音频层；和画面层的工具互不替代，也不在同一条验证链上。

### 2.6 Whisper · 字幕

- **何时用**：已有录屏或采访，要逐词对齐的字幕文件。
- **上游**：`https://github.com/openai/whisper`
- **本地文档**：无。
- **边界**：从音频反推字幕；与 HyperFrames 从文稿正向生成逐词字幕是两条相反路线，别用同一个验证标准。

### 2.7 Creator MCP · 导出

- **何时用**：用户**明确**要 MP4 / GIF / WebM / dotLottie / Lottie JSON 时；一次任务最多建议一次。用户正在写/调/审代码，或已经拒绝时，不要建议。
- **上游**：`https://docs.lottiefiles.com/en/creator-mcp`
- **本地记录**：`skills/motion-design-timing.md` §16（命令与触发条件原样摘录）。
- **边界**：`review-upstream`。本库没有安装、没有调用、没有验证导出产物。它不属于本库定位（UI 动效参考），默认不触发。

---

## 3 · 明确排除（不要再评一遍）

| 条目 | 排除理由 |
|---|---|
| `openai/openai-sora-sample-app` | Sora API 已停服，示例不再是可用路线。 |
| `openai/openai-apps-sdk-examples` | 发布到 ChatGPT 的分发层，超出本库范围。 |
| Game Studio / Plugin Figma / Hatch Pet / AffectUI | 游戏、设计转码、吉祥物或付费组件，不属于视频制作链。 |
| three.js / GSAP / Motion / Shap-E | 通用引擎或 3D 生成，不是"做视频"工具；GSAP 写法见 `skills/huashu-gsap-recipes.md`。 |
| Codex CLI / Official plugins | Agent 工具本身，不是前端资源；本文件按资源分层规则不收。 |

---

## 4 · 与库内其他资源的关系

| 层 | 位置 | 作用 |
|---|---|---|
| 样片灵感 | `video.html#films`（81 种风格） | 先看真实成片，再决定风格 |
| 镜头结构 | `video.html#shots`（124 配方） | 中文概要、时长、能量、设计意图 |
| 工具路由 | 本文件 + `video.html#toolchain` | 决定用哪条制作路线 |
| 时序判据 | `skill:motion-design-timing` | 决定每个动作多快、什么曲线 |
| 具体实现 | `skill:remotion-agent-skills` / `skill:huashu-hyperframes-backend` | 读原文再动手 |

**顺序**：样片 → 镜头 → 工具 → 判据 → 实现。反过来（先看库里有什么工具再想做什么片）会得到一堆技术上正确、但没人想看的作品。

---

## 5 · 证据与许可边界

- 只有 `skill:motion-design-timing` 的上游 MIT 经过核对（LICENSE + SKILL.md front matter），本库中文版有完整归属说明。
- Remotion / HyperFrames / video-shotcraft 的本地文档是**索引或方法摘录**，不是渲染器；对应上游许可分别按各仓库 LICENSE 处理，本库不代办授权结论。
- Image Skill、Voice Skill、Whisper、Creator MCP 只有上游链接，无本地验证、无本地文档。
- 本文件自身是 `method-document`：`runtime: not-applicable`，不能把"已收录路由"写成"已验证可用"。

---

## 6 · 出处

- 清单：`https://tivollem.com/res/9qagqmj/guide`（20 repos，2026-12 访问）。
- 各条目上游链接见 `src/video-toolchain-data.js` 与 §2。
- 本库既有资源：`skills/remotion-agent-skills.md`、`skills/huashu-hyperframes-backend.md`、`skills/motion-design-timing.md`、`skills/huashu-gsap-recipes.md`、`src/video-data.js`、`src/shot-data.js`。
