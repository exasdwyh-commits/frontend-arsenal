# 前端武器库 · Frontend Arsenal（WebUI 图鉴 + 技能库）

## 授权

本仓库采用**逐文件授权**：原创内容 MIT，第三方内容按其原授权（多为 MIT，个别 Apache-2.0 / CC BY 4.0 / GPL-3.0-or-later）。逐目录说明见 [LICENSE](LICENSE)，第三方的来源与授权写在 `vendor/vantage/NOTICE.md` 与各文件头部。

## 在线地址

- 站点：https://exasdwyh-commits.github.io/frontend-arsenal/ （GitHub Pages，main 分支直发）
- 本地：`npm start` 或 `serve.bat` 后访问 `http://localhost:8080/`

站点零构建、零依赖，所有文件都在仓库里；唯一的第三方库 anime.js 已随库附带在 `src/vendor/`，不连 CDN 也能跑。

## Agent 使用入口

本库面向编程 Agent 的资源选择与适配；人类页面负责浏览和审核。先阅读 [Agent 使用协议](agent/README.md)，再使用机器索引 `agent/catalog.json`。在仓库根目录执行 `npm run agent:check` 检查索引，`node scripts/agent-catalog.mjs list --query "按钮" --kind effect` 查询，`node scripts/agent-catalog.mjs show effect:magnetic-btn` 获取源码位置与使用边界。更新内容后运行 `npm run agent:build`。无需 npm 依赖；Agent 工具需要 Node.js 18+。

协议涵盖需求追问、证据选型、组合约束和交付验证。当前索引覆盖 167 个动效、437 篇技能文档、81 支视频样片和 2 份组合配方，其中 `recipe:admin-list` 是唯一经过多视口截图验证的整页模板；其余条目的 `verification` 仍按各自标注证据等级使用，不等于已在本库环境验证。

## 综合搜索

通过首页 `index.html`（前端武器库）进入：全库统一搜索动效、技能和视频风格。支持空格分隔多个关键词、类型筛选和 `/` 快捷聚焦。搜索索引直接读取现有清单；新增视频样片请维护 `src/video-data.js`。视频搜索覆盖 81 支风格样片（mg-styles-15 ×15、lemo-opuscar ×66），项目资源和镜头配方请进入视频库浏览。启动本地服务后访问 `http://localhost:8080/`。

## 日常查询速查

按场景挑一种，命令在仓库根目录执行，全部无需安装依赖（Node.js 18+）。

| 想做什么 | 怎么查 |
| --- | --- |
| 看效果长什么样、人工审核方向 | 浏览器开 [线上站点](https://exasdwyh-commits.github.io/frontend-arsenal/)，首页按 `/` 聚焦搜索，空格分隔多关键词，可按类型筛选 |
| 本地改代码边看边调 | `npm start`（或 `serve.bat`）→ `http://localhost:8080/` |
| 给编程 Agent / 脚本查资源 | `node scripts/agent-catalog.mjs list --query "按钮 悬停" --kind effect --limit 5` |
| 按场景精确筛（页面位置 / 目标 / 目标项目） | `node scripts/agent-catalog.mjs list --place 按钮 --goal 交互反馈 --project 品牌官网` |
| 取某个资源的源码位置与使用边界 | `node scripts/agent-catalog.mjs show effect:magnetic-btn` |
| 找能拼在一起的组合配方 | `node scripts/agent-catalog.mjs list --kind recipe`，再 `show recipe:admin-list`（整页模板，含五种状态与参数）或 `show recipe:project-list`（片段组合） |
| 看上游参考 / 研读结论 | `ecosystem.html`（57 条参考，含授权与能否在浏览器跑）；创作素材用法见 `sources.html#supply` |
| 想直接读某份技能原文 | `skills.html?skill=<id>`，或 `cat skills/<id>.md` |
| 改过 `src/` 内容后索引过期 | `npm run agent:build` → `npm run agent:check`（失败返回非零退出码 + JSON 错误） |

`list` 默认最多返回 20 条，关键词按空格分词且要求全部匹配；结果是目录匹配，不代表业务推荐或兼容性验证，未标注场景的条目可能漏检（去掉场景条件改用关键词）。完整字段含义与「如何从业务需求选到资源」的流程见 [Agent 使用协议](agent/README.md)。


这是一个**可增长的 UI 效果图鉴**。目标不是做出漂亮的演示页，而是：**看到一个好机制 → 5 分钟内能扒进自己的项目**。

## 按需求去哪找

人在浏览器里看，Agent 用命令行查。两者指向同一份目录，不要凭页面名字猜。

| 你的需求 | 人：打开 | Agent：执行（仓库根目录，Node.js 18+） |
|---|---|---|
| 找一个具体动效（磁吸按钮、GLSL 转场…） | [效果图鉴](effects.html) 或[首页全库搜索](index.html)（按 `/` 聚焦） | `node scripts/agent-catalog.mjs list --query "按钮 悬停" --kind effect` |
| 按页面位置 / 目的 / 项目类型筛 | 首页筛选器（场景标签已覆盖全部 167 个效果） | `node scripts/agent-catalog.mjs list --place 按钮 --goal 交互反馈 --project 管理后台` |
| 找「怎么做」的方法文档 | [技能库](skills.html)，437 篇，支持 `skills.html?skill=<id>` 深链 | `node scripts/agent-catalog.mjs list --kind skill --query "动效 时序"` |
| 做苹果那种液态玻璃质感 | `skills.html?skill=liquid-glass-webgl`（先读铁律：原样复制，别仿写） | `node scripts/agent-catalog.mjs show skill:liquid-glass-webgl` |
| 做一个能拿奖的落地页 / hero | `skills.html?skill=motionsites-web-builder`（工作流）+ `motionsites-craft-rules`（数值）+ `motionsites-technique-index`（58 配方） | `node scripts/agent-catalog.mjs show skill:motionsites-web-builder` |
| 找视频风格样片 / 镜头配方 | [视频库 #films](video.html#films)（81 支）/ [#shots](video.html#shots)（124 配方） | `node scripts/agent-catalog.mjs list --kind video --query "手绘"` |
| 找「做视频用什么工具」 | [视频库 #toolchain](video.html#toolchain)（7 项，按写视频 / 编排 / 素材 / 配音 / 字幕 / 导出分层） | `node scripts/agent-catalog.mjs show skill:video-toolchain-router` |
| 找能直接落地的整页 | [库存列表页](recipes/admin-list/index.html)（1440 / 820 / 390 三档 × 5 种状态逐张看过） | `node scripts/agent-catalog.mjs show recipe:admin-list` |
| 验证自己改完的页面有没有硬伤 | `npm run agent:review` → `tools/review/<时间戳>/REPORT.md` + 各视口 PNG | 同一命令；报告只挑结构性硬伤，审美仍须人看图 |
| 查授权与来源 | [LICENSE](LICENSE)、[创作资源](sources.html)、[动效工具链](ecosystem.html) | `show <id>` 看 `verification.license` 与 `integration.readBeforeUse` |

站点已发布到 [GitHub Pages](https://exasdwyh-commits.github.io/frontend-arsenal/)，`main` 分支推送后自动更新，无需构建。`agent/catalog.json` 是生成物：改动 `src/` 或 `skills/` 后先 `npm run agent:build`，再 `npm run agent:check`。

## 代码视频库

从主页侧栏进入 `video.html`，分四块：01 项目资源（ClaudeAnimationBase、mg-styles-15、video-shotcraft、lemo-opuscar）、02 风格样片（81 支，mg-styles-15 ×15 + lemo-opuscar ×66）、03 镜头配方（124 个，来自 video-shotcraft）、04 视频工具链（7 项：Remotion、HyperFrames、Motion Design Skill、Image Skill、Voice Skill / openai.fm、Whisper、Creator MCP）。

04 是一张**路由表**，不是能力声明：按「写视频 / 编排 / 素材 / 配音 / 字幕 / 导出」分层告诉你该用哪类工具，标出本地是否已有对应文档，并把 `review-upstream`（远端参考、未本地验证）和「已中文化收录」分开写。Agent 侧对应 `skill:video-toolchain-router`。

样片通过原项目在线加载，需要联网；本库只有索引和方法文档，不含原仓库的渲染工具或视频生成能力。原项目代码授权分别为 MIT、MIT、Apache-2.0 和 MIT + CC BY 4.0；字体、音乐和其他素材需看各项目单独列出的授权条件。工具链里的 Image Skill / Voice Skill / Whisper / Creator MCP 只有上游链接，未在本地安装验证。

## 技能库

从主页侧栏进入 `skills.html`，收录 **437 个前端真正用得上的 Skill 文档**（设计与美学、设计系统、原型与交互、数据与地图、文档与印刷、媒体与导出、视频与影像、导入与研究 8 类）。这些是 Markdown 方法文档而非代码，原样存于 `skills/`：45 个来自 [baoyu-design](https://github.com/jimliu/baoyu-design)（MIT），30 个来自 [chaojifeng-video-design](https://github.com/mileson/chaojifeng-video-design)（MIT，超级峰的视频设计方法论：主线、分镜、声画节奏、制作与交付验收，含 29 个独立方法文档），1 个来自 [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)（MIT + CC BY 4.0，纯代码做片的导演 skill），1 个来自 [impeccable](https://github.com/pbakaus/impeccable)（Apache-2.0，设计总控 skill：18 个命令覆盖 shape/critique/audit/polish/harden 全链路，上游为 SKILL.md + 45 篇 reference 剧本的多文件包，此处收录主文件），2 个来自 [ai-design-skills](https://github.com/elayadesign/ai-design-skills)（MIT，15.7k★，一套落地页设计系统 + 一套 Figma 内设计系统：前者是 Part A 转化策略（intake 问题清单/页面结构/文案公式/SEO）+ Part B 视觉系统（字体间距圆角动效全部定死具体值），尾部设计值段落可整段改写驱动全篇；后者按 Figma MCP 工作流做变量、文字样式、自动布局与两层颜色 token），41 个来自 [huashu-design](https://github.com/alchaincyf/huashu-design)（MIT，28k★，花叔Design 3.0：HTML-native 设计 skill，主文件 + 40 篇 reference——84 种带样张风格库、三方向选稿流程、动画最佳实践与避坑清单、GSAP 配方集、排版规范、幻灯片/PPTX、分镜与镜头语言、配音与视频导出管线），5 篇来自 overflow.design（站内公开文档：图标 MCP 协议 + 4 篇 Notion 尺寸/上传指南），**4 个来自 [vercel-labs](https://github.com/vercel-labs/agent-skills)（MIT，界面规范审查：100+ 条 Web Interface Guidelines 规则 + 审查技能入口）**——无障碍、焦点、表单、动画、排版、性能、导航状态、触摸交互、暗色主题等规则集，首页的交互与可访问性调优即按此逐条核对，**2 个来自 [emilkowalski/skills](https://github.com/emilkowalski/skills)（MIT，设计工程：Emil Kowalski 的动效打磨方法论 + Apple 风格界面设计）**——动画决策框架、缓动曲线、按压反馈、弹簧与可中断交互、clip-path、拖拽与手势、性能规则，以及审查清单，本轮首页调优即按此逐条核对，**3 个来自 [anothaDev/luci-theme-vantage](https://github.com/anothaDev/luci-theme-vantage)（GPL-3.0-or-later，OpenWrt 的 LuCI 主题 + 实时仪表盘）**——只收前端效果部分：一份真实生产级界面的设计规格（性能预算 128 MB 设备 / 首屏 1 s / 无 CDN 无网络字体）、一份主题契约（渲染顺序、必须提供的挂载点、错误路径），以及本库原创的《Vantage 设计体系提炼》：受限设备上做严肃界面的十条可复用方法，**46 篇来自 [floating-ui/floating-ui](https://github.com/floating-ui/floating-ui)（MIT，32.8★，定位与浮层基建库）**——48 篇文档剔除 react-native 与 migration 2 篇后全收：定位/翻转/shift/内移的算法文档、`useDismiss`/`FloatingFocusManager`/`FloatingDelayGroup` 等 hook 的行为契约、AutoUpdate 滚动监听、平台检测与 CSS 逻辑属性，外加 FAQ 与架构决策记录。页面自带零依赖迷你 Markdown 渲染器（不引 CDN），支持分类/搜索/全文复制/查看原始 `.md`，并可用 `skills.html?skill=<id>` 深链直达单个技能。本轮另增 9 篇库内文档：动效时序判据（LottieFiles MIT 规则的中文化 + Creator MCP 导出交接记录）、Remotion 技能集索引（许可 `review-upstream`）、后台密度基线（自有 ERP 提炼的可粘贴令牌 + 7 项完成度检查）、视频工具链路由（7 项视频工具的本地映射与证据边界）、液态玻璃组件路由与 21 组件索引（原样复制铁律 + props/默认值/依赖）、MotionSites 三件套（落地页工作流 + 审美数值 + 58 技法索引；示例与媒体按版权不复制）。

效果库管"长什么样"，技能库管"怎么做出来"——两者互补，都归这个仓库收藏。原仓库 53 个 skill 中排除了 8 个非前端项（read-pdf、web-research 等非前端用途，gemini-image、sound-effects 依赖外部 AI 服务，send-to-figma、send-to-canva 是外部导出，另有一对 pptx 导出为重复项）。

## 目录

```
WebUI/
├── index.html              # 门户首页：理念 / 全库搜索 / 收录来源 / 三步用法（顶栏可进动效工具链）
│                           # 首屏为实时渲染的四场景短片（可拖画面调参、可拖进度、可切镜）
│                           # + 墨渗开屏；按 X 开 X-Ray 拆解模式，右下角可开合成音效
│                           # 左下角有动效开关，也可用 index.html?motion=off 强制静帧
├── effects.html            # 效果图鉴：从 registry.js 渲染，不用手改
├── video.html              # 代码视频库：01 资源 / 02 81 支样片 / 03 124 镜头配方 / 04 7 项视频工具链
├── ecosystem.html          # 动效工具链：18 个上游库按 5 阶段组织 + 14 个「0 成本工作室」仓库 + 18 份可丢给 AI 学的合集 + 7 个上游研读（共 57 条参考，标注授权、能否在浏览器跑、原生等价机制对照）
├── claude.html             # Claude 专版：9 条界面判据 + 4 个工程习惯 + 3 篇官方文档 + 6 道验收 + 05 可视化对比台（点击才播的三场景前后对比）
├── skills.html             # 技能库：437 个前端可用 Skill 文档的浏览/阅读页
├── skills/                 # 技能文档原样存放（437 个 .md：baoyu-design · MIT、chaojifeng · MIT、lemo-opuscar · MIT+CC BY 4.0、impeccable · Apache-2.0、ai-design-skills · MIT、huashu-design · MIT、overflow.design · 站内公开文档、meta/astryx · MIT、floating-ui · MIT、vercel-labs · MIT、emilkowalski · MIT，另有 9 篇库内原创：motion-design-timing / remotion-agent-skills / dense-admin-baseline / video-toolchain-router / liquid-glass-webgl / liquid-glass-components / motionsites-web-builder / motionsites-craft-rules / motionsites-technique-index）
├── agent/
│   ├── README.md           # Agent 使用协议：资源分层、证据规则、从需求到交付、截图验收
│   ├── catalog.json        # 生成物：机器索引（build 重建，check 校验新鲜度）
│   └── recipes/            # 配方源：admin-list（整页模板）、project-list（片段组合）
├── recipes/
│   └── admin-list/         # 可运行整页模板：index.html + style.css + app.js（五种状态 + 深链）
├── tools/
│   └── visual-review.mjs   # 截图评审回路：CDP 逐视口截图 + 硬伤信号 + REPORT.md
├── vendor/                 # 第三方上游原样副本（逐文件授权，详见 LICENSE）
│   └── vantage/            # Vantage 前端效果：4 份主题 CSS + 58 个图标 + NOTICE
├── serve.bat               # 双击起本地服务（端口 8080，自动开浏览器）
├── package.json            # npm start / agent:build / agent:check / agent:test / agent:review
└── src/
    ├── registry.js         # ★ 唯一需要手动维护的文件：效果清单
    ├── engine.js           # 加载器 / 舞台 / 弹窗 / 选型抽屉（一般不用动）
    ├── claude-demo.js      # Claude 专版 05 节的对比台：3 场景、点击才播、切换必 destroy
    ├── avoid.js            # 每条机制的「什么时候别用」，按 id 索引 + 分组兜底
    ├── skills.js           # 技能库逻辑 + 内置迷你 Markdown 渲染器（零依赖）
    ├── skills.css          # 技能库样式（复用 style.css 的设计 token）
    ├── skills-data.js      # 技能清单（id / 分类 / 描述，由 skills/ 目录生成）
    ├── scenes.js           # 场景标签源（167 个效果已全部标注，可 grep）
    ├── video-toolchain-data.js # 视频库 04 板块数据源（与 video-toolchain-router 同口径）
    ├── effects/            # 每个效果一个文件，一个文件导出一个对象
    │   ├── entrance.swarm-rebuild.js  # 第 155 个机制：光标群重建页面（原生复刻 agent-build）
    │   ├── entrance.stagger-in.js
    │   ├── entrance.wipe-reveal.js
    │   └── ...
    ├── groups.js           # 分组定义（7 组，按"意图"分，不按库名分）
    ├── vendor/
    │   └── anime.min.js    # anime.js v3.2.2（MIT）本地副本，stagger-in 离线也能跑
    ├── portal.js           # 首页动态层：四场景实时短片（可交互）+ 墨渗开屏 + 数字滚轮
    │                       # + 理念逐字充能 + X-Ray 拆解模式 + 合成音效（JS 失效内容仍可读）
    └── library.js          # 首页全库搜索：676 条索引、跳转规则、分段滑块
```

## 加一个效果的完整流程（3 步）

**1. 新建 `src/effects/<组>.<效果名>.js`**

```js
export default {
  id: 'magnetic-btn',          // 全局唯一，跟文件名后半段一致
  group: 'feedback',           // entrance | feedback | space | particle | physics | data | audio
  name: '磁吸按钮',
  lib: '原生 JS',              // 用的什么技术
  deps: '无',                  // npm 包名或"无"
  desc: '一句话说清它解决什么问题，不是描述现象。',
  note: '实战注意：踩过的坑、参数取值、性能红线。',
  code: `// 可直接贴进项目的最小代码`,

  // init 必须返回 destroy；不返回就会泄漏 rAF / WebGL context
  async init(el) {
    el.innerHTML = '<button>...</button>';
    const btn = el.querySelector('button');
    const onMove = e => { /* ... */ };
    el.addEventListener('mousemove', onMove);
    return () => el.removeEventListener('mousemove', onMove);
  }
};
```

**2. 在 `src/registry.js` 里加一行 import + 注册**

```js
import magneticBtn from './effects/feedback.magnetic-btn.js';
export const EFFECTS = [ /* ... */ magneticBtn ];
```

**3. 刷新页面。** 分组计数、搜索、导出清单会自动跟着走。

## 硬性规范

| 规则 | 原因 |
|---|---|
| `init()` **必须返回 destroy 函数** | 图鉴会同时跑十几个动画，不清理就是风扇起飞 |
| 单文件单效果，**不跨文件共享状态** | 一个效果坏掉不能连累整页 |
| 依赖走 **CDN 经典脚本**，不用 `import()` | `file://` 双击打开时 ES Module 会被 CORS 拦死 |
| 舞台尺寸约 **280×150** | 所有卡片视觉重量一致，才好横向比较 |
| `code` 字段只放**能直接跑的最小片段** | 图鉴的价值在"能贴走"，不在"代码完整" |
| `note` 必须写**至少一条真实坑** | 没踩过坑的效果不要收进图鉴 |

## 启动方式

- **不要直接双击 `index.html` / `effects.html`** — 浏览器会限制 `file://` 下的 ES Module 加载，图鉴无法正常渲染。
- **双击 `serve.bat`** — 推荐，走 `http://localhost:8080`，所有能力完整

## 分组原则

### 按场景选型

图鉴保留原有动效分组，并支持按界面位置、使用目的、触发方式和项目类型交叉筛选。167 个效果已在 `src/scenes.js` 中全部标注场景，不再出现"场景待整理"；词表固定为 places 33 / goals 11 / triggers 8 / projects 19。效果详情中，骨架屏提供列表和表格场景预览，磁吸按钮提供品牌首屏场景预览。

标签维护在 `src/scenes.js` 的 `entries` 中，键为效果 ID，字段为 `places`、`goals`、`triggers`、`projects`（均为字符串数组）。新效果也可以直接提供 `scenes` 属性，其优先级高于集中维护的条目。标签应根据实际用途人工填写，不确定时留空。场景预览是选型示意，骨架屏示意适配了不同布局，并非原始效果代码的直接嵌入。

按**"用户想要什么效果"**分组，不按库名分组。用户不会想"我要一个 Three.js 效果"，只会想"我要产品转起来"。

| 组 | 解决的问题 |
|---|---|
| 入场与转场 | 元素怎么出现、画面怎么切换 |
| 交互反馈 | 悬停/点击/拖拽有没有回应 |
| 空间与 3D | 平面怎么做体积感 |
| 粒子与氛围 | 高级感的那 20% 从哪来 |
| 物理与拟真 | 怎么用真实感换信任感 |
| 数据动效 | 数字怎么被"看见" |
| 声音驱动 | 视觉疲劳时靠什么破局 |


---

## 当前收录（167 个 / 7 组）

| 组 | 数量 | 代表效果 |
|---|---:|---|
| 入场与转场 | 48 | 12 个 GLSL 转场（涟漪/故障/水滴/噪声溶解/漩涡/像素化/虚化/燃烧/边缘发光/交叉缩放/置换扭曲/马赛克巡览）、形状遮罩转场族（一个注册变量驱动 20 种 PowerPoint 风格遮罩）、百叶窗 3D 翻页、角落聚光显影、列表找位+整体漂移、词槽老虎机、缓动货架、网格错峰、SVG 描边自绘、马克笔下划线、空心字硬切点亮、字重脉冲、霓虹框先行、字符坠落堆积、Bento 逐格点亮、渐变标题、渐变扫光充能词（波前推进+排期闪电）、墨渗揭示（湍流位移水墨转场）、灯板跑马字、逐字换字体标题、假 AI 对话演示（工具卡+流式回复循环）、表面退场动效系统（Astryx 退场规格：逆行收缩+兜底隐藏+中断恢复）、减少动效分档（Astryx：触屏淡变/细指针立即两档）、延迟组防抖浮层（Floating UI 组级单时钟：1000ms 首开 + 1ms 即时相位 + 250ms 复位窗）、洋葱皮逐帧（OpenToonz 动画检查器：当前帧实色 + 前后帧换色相残影）、SVG 路径变形（任意两条路径采样成同构点集后逐点插值） |
| 交互反馈 | 38 | 分段控件滑块特写（橡皮筋拉伸）、磁吸按钮、状态岛形变、Dock 距离衰减、弹簧预设库、拖尾链、衰减滚动、3D 倾斜、标签滑动底板、按钮四态形变、意图填空、网格重排、接触阴影抬升、纹理按钮、新拟态按钮、宇宙环按钮、整面渐变按钮、内容错位卡、方向感知标签、ProUI 材质配方、像素计步拖拽数值、旋钮读手势、滑轨减宽度滑块、松手不闪按压态、触发器预留最宽标签、折叠区摘要汇报、等距图参数面板（线重/主题/朝向实时改参）、IME 组合守卫（Astryx：组合期按键让给输入法）、控件节奏与扩区点击（Astryx：基线+伪元素扩区）、列表导航（roving tabindex + 750ms typeahead）、浮层关闭与滚动锁定（reason 三分 + lockCount 计数）、浮层焦点管理（哨兵循环 + returnFocus 归还）、命中定格（90ms 冻结时间轴 + ≤3px 抖动） |
| 空间与 3D | 20 | 手写矩阵 3D 旋转（OrbitControls 阻尼）、射线拾取、Shader 波动曲面、实例化网格、CSS3D 卡片环、分步停靠卡环、克隆纵队、折页展开、路径匀速运动、极简卡片、缺角卡、RTL 逻辑镜像（Astryx：逻辑属性一键翻转）、智能锚点定位（Floating UI flip/shift/middleware 链）、图片立体化（一张平面图挤出六面盒，可拖拽旋转）、静图复活（LivePortrait 等价物：呼吸+随机眨眼+眼珠跟随，三层不同步） |
| 粒子与氛围 | 23 | 程序化水彩晕染（fbm 毛边+颜料深边堆积）、CRT 录像带后期（YCbCr 只糊色度保亮度 + 开机亮线 + 磁头切换撕裂）、柏林噪声漂移、高斯爆发、GPU 粒子云、边框光束、条纹玻璃、星轨螺旋、引力场轨道、实例化点云、分层景深、点阵涟漪、纹理叠层、边缘渐进模糊、栏位导引光、有序抖动图像、扩散去噪（噪声按 1-(1-t)² 逐步收敛成画面）、双缓冲加色光（颜色层不透明 + 光层 lighter + 曝光上限）、解析式残影（用衰减系数反推过去位置，停住即收拢） |
| 物理与拟真 | 13 | 刚体堆叠+休眠、绳索链、布娃娃、CCD 穿模对比、马达关节、弹簧约束链、复合刚体、布料网格（verlet + 对角抗剪切，拖拽直接改位置不甩飞） |
| 数据动效 | 21 | 满弧扫针自检（甩满全弧阻尼回落）、前后对比拉杆（快甩+慢扫速度对比）、时间轴吸附、逐词字幕、数字滚轮、LOD 量化、滚动驱动进度、环形进度、数字滚动、建议卡堆栈、卡拉OK逐词填色、竖向词条滚轮、力导向图（斥力+弹簧+向心力，alpha 衰减自己找平衡）、时间轴硬拖动（render(t) 纯函数 + 拖动即精确 seek） |
| 声音驱动 | 4 | 真频谱分析（AnalyserNode）、波形律动、合成点击音、步进音序器（lookahead 预排进音频时钟，不走 setInterval 直接排音） |

## 移植来源

图鉴允许从成熟组件库"抽机制"，但只收**不依赖 React/Tailwind 就能还原**的部分，并且要在 `desc` 里注明出处。目前已从 [Cult UI](https://github.com/nolly-studio/cult-ui)（MIT）抽取 22 个：

**第一批（6）**：状态岛形变（Dynamic Island）、Dock 距离衰减（MacOS Dock）、边框光束（Border Beam）、折页展开（Folded Card）、数字滚轮（Rolling Number）、条纹玻璃（Fluted Glass）。

**第二批（16）**：纹理按钮（Texture Button）、新拟态按钮（Neumorph Button）、宇宙环按钮（Cosmic Button）、整面渐变按钮（BG Animate Button）、内容错位卡（Shift Card）、方向感知标签（Direction Aware Tabs）、极简卡片（Minimal Card）、缺角卡（Cutout Card）、纹理叠层（Texture Overlay）、边缘渐进模糊（Edge Blur）、栏位导引光（Stripe BG Guides）、有序抖动图像（Dither Image）、渐变标题（Gradient Heading）、灯板跑马字（Lightboard）、逐字换字体标题（Pixel Heading Character）、建议卡堆栈（Agent Suggest Card Stack）。

Cult UI 其余组件多为 shadcn/Radix + Motion 的树形结构，机制价值集中在少数几个交互上；像 Mac Screen、iPhone 17、Kanban Board 这类偏静态 mockup 的不进图鉴。第二批里 `Metal Button`（依赖 WebGL `metal-fx` 包）和 `Sortable List`（与已收的 FLIP 效果重复）也主动弃掉。

已从 [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)（Apache-2.0）的 `demos/` 目录移植 21 个机制。原仓库用 React + Remotion 写成 TSX（按帧驱动），这里全部抽掉运行时、用原生 JS/CSS/SVG 还原（rAF + transform），每个 `desc` 都注明"移植自 video-shotcraft …"：

- **入场与转场（12）**：马克笔下划线（Marker Underline Title，变宽干笔多边形 + clipPath 揭示）、空心字硬切点亮（Outline Word Fill，text-stroke 空心字一帧切白热 + HUD 刻度环锁定）、字重脉冲（Font Weight Pump，可变字体 wght 轴随节拍变粗弹回）、霓虹框先行（Neon Frame Forerun，四层描边灯管 + 双亮头奔画相撞）、字符坠落堆积（Letter Drop Physics，重力坠落 + 衰减弹跳 + 触地挤压）、Bento 逐格点亮（Bento Light Up，彗星描边 + 逐格通电）、百叶窗 3D 翻页（Blinds Slice，双面板绕竖轴弹簧翻面 A 换 B）、词槽老虎机（Pill Slot Cycle，隐藏占位撑槽宽 + 绕滚筒翻入翻出）、角落聚光显影（Corner Spotlight Reveal，mask 径向渐变"照到才显影"）、列表找位+整体慢漂移（List Reveal，两层解耦运动）、渐变扫光充能词（Gradient Word Sweep，三层模糊辉光随波前推进 + Halo 外扩盒修"方框光" + 闪电排期而非逐帧随机）、墨渗揭示（Ink Bleed Reveal，湿晕/墨边/墨芯三层同心遮罩圆共用湍流位移滤镜，filter 只揉遮罩不揉画面）。
- **数据动效（4）**：卡拉OK逐词填色（Karaoke Fill Sync，词级时间戳逐词 mask 揭示 + 读指下划线）、竖向词条滚轮（Vertical Word Roll，滚筒景深 + 纵向高斯模糊）、满弧扫针自检（Needle Sweep Selftest，去程甩满 270° + 按超调反算阻尼比回落 + 角向拖影）、前后对比拉杆（Before After Slider Scrub，12f 快甩 overshoot 回弹 + 48f 慢扫，速度差 5 倍）。
- **空间与 3D（2）**：克隆纵队（Cloner Depth Echo，真 3D 纵深克隆 + 吸回合体）、分步停靠卡环（Carousel 3D，billboard 圆环"推一把—停靠"分步旋转 + 正前卡点亮）。
- **交互反馈（2）**：接触阴影抬升（Contact Shadow Lift，接触核 + 环境双层影子随抬升演化）、分段控件滑块特写（Segmented Thumb Hero，thumb 前缘先走后缘跟随的橡皮筋拉伸 + 1.5% 过冲回弹）。
- **粒子与氛围（1）**：点阵涟漪（Radial Wave，欧氏距离 stagger 圆形波扩散）。

video-shotcraft 的 `demos/` 还有大量 typography / transitions 机制尚未移植（本轮已补上渐变扫光充能词与墨渗揭示两个）；`mg-styles-15`（Canvas/WebGL 风格）与 `ClaudeAnimationBase`（p5.js 角色动画）已看过源码、暂未抽入图鉴，需要时再按同样方式还原。

已从 [baoyu-design](https://github.com/jimliu/baoyu-design)（MIT，宝玉把 Claude Design 打包成本地 Agent Skill）移植 2 个机制。该仓库主体是"设计稿生成"工具而非动效库，能抽的机制集中在 `starter-components/` 两处：

- **形状遮罩转场族（mask-shape-cycles）**：来自 `deck-stage.js` 的动画引擎。核心是 `CSS.registerProperty` 注册一个 `<number>` 变量 `--t`，样式表里 20 种 PowerPoint 风格遮罩（conic 轮子/楔形、线性对开/百叶/斜条、radial 圆形/溶解点阵、棋盘 lead-lag 双 lane、随机条四分点错峰、box/diamond/plus 四边带并集）全部只读 `var(--t)`，动画只驱动这一个数。带出一个真坑：`var()` 写在 WAAPI keyframe 值里会在解析时按基准样式代入初值 0 并焊死，遮罩永不扫过——所以渐变必须放样式表、变量单独动画。
- **程序化水彩晕染（watercolor-wash）**：来自 `watercolor-kit.js`。低分辨率 buffer 上逐像素算"fbm 噪声扰动的带符号距离"生成湿边毛边（deckle），离边界越近颜料越浓（`exp(-d/edgeWidth)` 边缘堆积，水彩深边的来源），叠高频颗粒（granulation）与低频斑驳（mottle），墨线按弧长均匀取样 tip-to-tail 画出，溅点 seeded 错峰弹出。

已从 [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)（MIT 代码 + CC BY 4.0 素材，66 种纯代码电影风格工具箱，canvas/WebGL 逐帧渲染）移植 1 个机制：

- **CRT 录像带后期（crt-tape）**：来自 `core/post/crt.js`。核心是「只糊色度不糊亮度」——RGB 转 YCbCr 后 Y 取中心像素保持锐利，Cb/Cr 才做横向 7 tap 平均（Cr 再右移 1-2px 形成红色拖尾），直接对 RGB 平均会把亮度一起糊掉就没有 VHS 味；扫描线用 cos 相位生成、暗缝深度乘 `(1-0.6*亮度)` 随亮度收窄；开机动画 sx 从 0.003 起防除零、`pow(1-sy,3)` 拉出白色扫描亮线；磁头切换噪波按行 hash 逐行撕裂且只作用于底部 5% 行。该仓库其余 66 风格目录（styles/）与 core/three（DoF/GTAO）分别与已收录的缓动库、分层景深重复，未再收。

已从 [ProUI](https://pro-ui.dev)（商业产品，$99 买断，React/Electron/SwiftUI 专业工具组件库）提炼 7 个机制。组件源码属付费内容**未收录**，这里只取其公开文档（llms.txt / guide / 首页）白纸黑字描述的交互机制，每个都用原生 JS/CSS 独立重写，`desc` 注明"提炼自 ProUI 公开文档"——机制是想法不是代码：

- **ProUI 材质配方（pro-material）**：中灰面板上的相对"白 15%"填充 + 顶内光（透过填充透明度合成，有效仅 5.25%）+ 发丝描边 + 1px 投影；深色面板按下变亮、动作条按下变暗，方向相反才符合物理直觉。
- **像素计步拖拽数值（scrub-number）**：数字输入横拖改值，4px 一步；关键是"从按下像素统算"而非逐帧累加——拖回按下处旧值精确复原，浮点误差不漂移。
- **旋钮读手势（knob-gesture）**：旋钮不强迫转圈——外侧起手＝方位角跟随、中心起手＝线性增量，模式按下当场定死（每帧重判会在穿越中线时疯狂抖动），拖到一半可自由换法。
- **滑轨减宽度滑块（slider-inset）**：轨道宽 = 容器 − thumb 宽，thumb 中心压到两端正好是真 min/max 不露头；位置百分比只在 inset 后的轨道里算。
- **松手不闪按压态（release-no-flash）**：浏览器在 click 提交前提前一帧丢 `:active`，切换按钮松手必闪一帧底色；pointerup 时挂 held 类留住按压填充，双 rAF 等新状态画完再摘。
- **触发器预留最宽标签（trigger-widest）**：下拉触发按钮用 inline-grid 隐藏哨兵叠格取最宽选项撑宽——选中"中"按钮也不缩，切换零位移。
- **折叠区摘要汇报（disclosure-summary）**：检查器折叠分区收起后标题行仍汇报内部状态（关键值/改动数/异常点），摘要与控件同源更新（同一函数写两处，绝不维护两份）。

Electron 的 pro-drag/pro-no-drag 拖拽区机制因浏览器无法演示未收；ProUI 本身是付费产品的安装说明，也未进技能库。

已从 [Overflow Design](https://www.overflow.design)（素材商店，$99 Pro，手绘图标/插画/等距图）提炼 2 个机制 + 收录 5 篇文档。边界：付费 SVG/插画素材本身**未收录**，只取公开页面上的交互机制与免费公开的方法文档：

- **等距图参数面板（iso-parametric）**：同一张等距 SVG 被控制面板实时改参——线重直改 `stroke-width` 属性（transform 缩放会连描边一起放大，观感是"大图"不是"粗线"）、主题翻转靠全部描边 `currentColor` + 面的明暗用相对透明度、朝向是 `scaleX(-1)` 镜像、悬停画面时四层板按光标做层间视差（位移系数按层递增，全层同距就成了平移）。提炼自其公开目录页的 Appearance/Theme/Weight/Facing 面板与"指上去它就动"的描述。
- **假 AI 对话演示（agent-chat-demo）**：落地页的"AI 正在干活"循环动画——用户提示逐字打入 → 工具调用卡（`search_drawings` 查询、3 个结果带 FREE/PRO 标签、246ms 耗时）→ 文件卡（`get_drawings` 拉回两个 SVG）→ 助手回复流式吐出 → 停留 → 清空循环。核心是帧时钟分段驱动（每段 start/end 算进度，可暂停可跳帧），流式文本用 `textContent` 逐字追加防 XSS。提炼自其首页的 MCP 演示；所有数字与结果均为表演数据。
- 技能库另收 5 篇：`mcp/agents.md`（Overflow 图标 MCP 协议：When/How/Licence 结构的 agent 使用协议）+ 4 篇 Notion 指南（图标 280×280 上传规格、封面 1500×600 与留边规则、上传流程、Figma 库管理），规格数字是实料。

已从 [Astryx](https://github.com/meta/astryx)（MIT，Meta 官方开源设计系统，17.8k★，React + StyleX 实现但全部设计文档公开）提炼 5 个机制 + 收录 250 篇文档。边界：React 组件源码不搬，只从公开规格与设计文档抽"可 vanilla 复刻的交互机制"，每个用原生 JS/CSS 独立重写，`desc` 注明出处文档：

- **IME 组合守卫（ime-guard）**：输入法组合期间 Enter/Esc/方向键全部让给输入法——判定 `e.isComposing || e.keyCode === 229` 两个条件缺一不可（老 WebKit 组合期所有键都发 229），组合中按 Esc 触发"清空输入"会把用户整段候选一起删掉。出自 `IME_GUARD_DESIGN.md`。
- **减少动效分档（reduced-motion-tiers）**：`prefers-reduced-motion` 不是删动画——粗指针（触屏）做 ≤200ms 纯淡变、细指针（鼠标/键盘）立即变化、在位数值任何档瞬间生效；系统媒体查询与页内开关取最严档，JS 动画必须用 `matchMedia` 同步同一开关。出自 `reduced-motion.md` DR1–DR3。
- **RTL 逻辑镜像（rtl-logical）**：物理方向属性全换逻辑属性（margin-inline-start / inset-inline-end / border-start-start-radius），`dir` 一切换整行镜像；成对符号 bidi 算法已翻、手动再 `scaleX(-1)` 就是双重镜像；`translateX` 不跟 dir 翻，位移与键盘方向要按当前方向算。出自 `bidirectionality.md` DR1–DR6。
- **控件节奏与扩区点击（control-rhythm）**：混排控件共享基线与表观高度；紧凑控件点击区用伪元素 `inset:-10px` 外扩到 44px 而不加 padding（padding 改表观高度破坏节奏），相邻扩区重叠按 DOM 顺序归属。出自 `control-rhythm.md` DR1–DR4。
- **表面退场动效系统（exit-motion）**：关闭请求一发出同帧进离场态（不接指针按键、内容驻留、焦点按规则交还），沿进场路线朝打开者缩回 + 独立退场曲线 `cubic-bezier(.3,0,.6,.6)`；不信任 `animationend`（挂"时长+100ms"兜底强制隐藏），退场中重开原地恢复绝不"隐藏再显示"，旧回调按代际计数作废。出自 `AST-090 exit-motion` FR1–FR12。
- 技能库另收 **250 篇**（占技能库三分之二）：17 篇设计规格、8 篇组件族契约、113 个组件规格（Chat/Table/DropdownMenu 等 212 个规格文件按组件合并，单组件最多 15 篇合成一档）、51 篇 AST 系统规格（触控呈现、动画布局、可重排集合、软键盘、图层堆叠、主题令牌等）、11 篇架构文档、8 个知识文档模板、4 篇贡献指南、6 套主题规格（butter/gothic/matcha/neutral/stone/y2k）、core 源码文档（`motion/README` 弹簧/衰减/橡皮筋常量表、`MEASUREMENTS` 80KB 实测数据、`gestures/README` 手势状态机、`keyboard/README`）、3 篇图表库文档、2 篇测试方法论（无障碍契约/触控动画取证）、7 篇工程博客。CLI/CI/发布流程、`.changeset`、native Swift、CHANGELOG/api-report 等非前端内容已剔除。

已从 [Floating UI](https://github.com/floating-ui/floating-ui)（MIT，32.8k★，定位与浮层基建库，DOM 核心 + React 包装）提炼 5 个机制 + 收录 46 篇文档。边界：包代码不搬，只从公开文档抽"可 vanilla 复刻的定位/浮层机制"，每个用原生 JS/CSS 独立重写，`desc` 注明出处：

- **智能锚点定位（smart-anchor）**：middleware 链模型——`offset`（间隙/箭头位移）→ `flip`（越界翻边，翻不了回退 `shift`）→ `shift`（视口推挤，只动 cross 轴）→ `arrow`（箭头避让）各司其职、按序执行，前一个改坐标后一个才测量；定位用 `top/left + transform: translate(px)` 而非 `margin`（不触发祖先重排），平台检测 `visualViewport` 修 iOS 工具栏偏移。
- **列表导航（list-nav）**：roving tabindex——整组只占一个 Tab 停靠点（active 项 tabIndex=0 其余 -1），方向键组内移动 + disabled 按 null 跳过 + loop 环绕 + 网格换行；typeahead 是 750ms 滑动窗口累积匹配串、前缀命中即跳、超时清空；可切 aria-activedescendant 虚拟焦点模型（DOM 焦点留容器）。
- **延迟组防抖浮层（tooltip-delay-group）**：组级单时钟——组内无浮层走 1000ms 首开，有浮层处于 open/延迟中则进 1ms 即时相位（横穿整排零等待）；最后一个真关闭起 250ms 复位窗，窗内仍即时；同帧切换（先关后开）不算真关闭不进复位窗，否则状态机抖动。
- **浮层关闭与滚动锁定（overlay-dismiss）**：关闭必带 reason（escape-key 前查 `isComposing`、outside-press 区分 eager `pointerdown` 与 lazy `click`、点触发器是 reference-press）；lazy 要护"起点或终点在浮层内"防拖拽误关；滚动锁定是模块级 lockCount——第一个浮层装锁（`body overflow:hidden` + 滚动条宽度补 padding 防横跳、RTL 补左侧、iOS 用 `position:fixed` 负偏移回锚），最后一个才解锁。
- **浮层焦点管理（focus-trap）**：guards 用 `contains(浮层)` 判定焦点是否在内（布尔标记在嵌套浮层下会互相打架）；Tab 首尾哨兵循环；打开存"真正持有焦点的元素"、关闭同步归还，归还目标为 body 时回退到永远可见的触发按钮（先 hide 再 focus 不可见元素会静默失败）；空焦点项落容器 tabindex=-1，visuallyHidden 关闭按钮留在 DOM 作读屏器出口。
- 技能库另收 **46 篇**（48 篇 MDX 剔除 react-native 与 migration 2 篇）：定位算法（offset/flip/shift/arrow/inset/size/autoUpdate 各一篇 + middlewares 架构）、行为契约（useDismiss/FloatingFocusManager/FloatingDelayGroup/useHover/useClick/useRole/useDismiss/useInteractions/useFloating 等 hook 文档）、平台与主题（detectPlatform/CSS 逻辑属性/react 指南）、FAQ 与 ADR 决策记录。

## 四个效率功能

1. **深链** — `effects.html#sparkline` 直接打开该效果，甩链接给同事
2. **选型清单导出** — 底部抽屉一键生成带分组/依赖/实战提醒/反例的 Markdown 表格
3. **复制为 AI 需求** — 详情弹层一键复制完整 prompt：机制、要做到什么、实现要点、什么时候别用、硬性约束（原生、可清理、尊重减少动效）+ 参考代码，直接贴给 Claude/Codex 就能重写
4. **选择记忆** — `localStorage` 记住，刷新不丢

每条机制在详情里除了「实战注意」（怎么调、坑在哪），还有一条**「什么时候别用」**——写在 `src/avoid.js`，按 id 索引，一句一个具体阈值或条件（如「每帧 O(n²) 的斥力，节点超 150 要换四叉树」）。没写具体条目的机制会退到分组的兜底规则，所以新增效果不会露出空白。

## 整页模板与视觉验收

`recipe:admin-list` 是本库第一张**整页模板**（`layer: template`），与 `recipe:project-list` 这类片段组合分开计。`coverage.verifiedTemplates` 只统计整页且运行时与移动端都实测通过的配方，当前为 **1**。

模板文件在 `recipes/admin-list/`：`index.html`（结构）、`style.css`（令牌）、`app.js`（渲染与状态）。本地预览：`npm start` 后访问 `http://localhost:8080/recipes/admin-list/index.html`；用 `?state=ready|loading|empty|error|denied` 直达五种状态，`?page=2` 看翻页。它把 `skills/dense-admin-baseline.md` 的令牌落成了真实页面：骨架、空、错误、无权限、长文本截断、零值与缺失区分都在这一个文件里。

改完页面不要凭描述说"好了"，跑：

```sh
npm run agent:review                                              # index + effects，1440 / 390
node tools/visual-review.mjs --url "recipes/admin-list/index.html?state=error" --widths 1440,390
```

零依赖：内置静态服务 + Chrome DevTools 协议 + Node 内置 WebSocket。产出 `tools/review/<时间戳>/REPORT.md` + 各视口 PNG。自动信号只挑硬伤——横向溢出、缺 `title`/`lang`/`viewport`、图缺 `alt`、占位链接、console 错误、正文为空、字号 < 12px；层次、密度、状态、节奏必须人看图。报告写"无硬问题"只表示没坏，**不表示好看**。`tools/review/` 已 gitignore。

一次真实收获：第一版商品名写了 `max-width + overflow:hidden + text-overflow:ellipsis` 却没生效——`<span>` 是 inline，`max-width` 对它无效，390 下表格被长文本撑宽又裁列。修法和自查条件已收进 `skills/dense-admin-baseline.md` §3.1。

## 已知约束（踩过的坑）

1. **`code` 字段绝不用模板字符串**。里面只要有反引号（GLSL 源码、shell 命令），就会和 `code: \`...\`` 形成嵌套，整个模块语法错误导致**全页白屏**。用 `code: "..."` + JSON 转义。
2. **第三方库只写在 `code` 字段里**，`init()` 里一律原生实现。`file://` 下 ES Module 的 `import()` 会被 CORS 拦死。
3. **推荐用 `serve.bat` 启动**。`file://` 下部分浏览器的 WebGL / AudioContext 有额外限制。
4. **首次点开依赖 CDN 的效果（如错位入场）需等 2-5 秒**，第二张卡片起走缓存。
