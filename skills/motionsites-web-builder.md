# MotionSites Web Builder · 整页落地页工作流

> 来源：`Motionsites-AI/claude-skill`（v2.0.0，2026-12 读取）的 README、`SKILL.md`、`references/review.md`、`references/builders.md`、`references/spec-template.md`。
>
> 配套文档：`skills/motionsites-craft-rules.md`（带数字的审美规则）、`skills/motionsites-technique-index.md`（58 个技法配方索引）。三份同属一个上游技能包。

---

## 0 · 授权分界（先读，这条决定什么能收）

上游 LICENSE 明确分两部分：

| 部分 | 授权 | 本库如何处理 |
|---|---|---|
| Skill 说明、`references/`、`scripts/`（除 examples 与 media 外） | **MIT** | 方法文档可中文化收录，保留归属 |
| `examples/*.md`（16 个完整设计 prompt）、`media/*`（76 支背景视频、抠图、图片） | **© MotionSites**；可用它们建站（含客户项目），**不得转售或作为 prompt / 媒体合集再分发** | **不复制进本库**，只索引来源与用法 |

所以本库收录的是工作流与判据，不搬示例 prompt、媒体清单或视频。需要它们时去上游或用官方 MCP。

---

## 1 · 它解决什么

普通 Agent 做落地页的通病：从模糊想法开始、没有真实媒体、做完不看结果。它的做法反过来：**选一个真实存在、被人抄的完成设计 → 改成用户的 → 构建 → 截图看一眼 → 只修一轮**。

三项能力：

- 16 个精选设计（VHS 货架作品集、runway lookbook、悬浮岛 SaaS hero、3D 书店等），每个一行「是什么、什么感觉」，帮助快速选参照。
- 媒体架：按情绪描述挑选真实背景视频与抠图；**禁止编造媒体 URL**，禁止用可识别的人物/名人/logo/品牌素材。
- 58 个带可运行代码的技法配方（见 `skills/motionsites-technique-index.md`），含 liquid glass、逐词模糊标题、鼠标擦洗视频、深度轮播、真实 3D。

---

## 2 · 六步工作流

### 1. 读需求：判断，不追问

快速定下：产品/人 + 要打动的访客；**三个词的情绪**（如 calm / expensive / nocturnal）；输出形态；范围（默认只做 hero，整页要用户明确要求）。

- 已有项目（有 `package.json` / 框架 / components 目录）：**在项目里按它的技术栈和约定构建**。
- 否则：一个自包含 `index.html`（内联 CSS/JS、CDN 固定版本），到处都能开。
- 用户要的是 prompt：按 `references/builders.md` 输出给 Lovable / Bolt / v0 / Cursor / Manus / AI Studio / Kimi 的 spec。

只在真的没法继续时才问（例如公司真名）；否则自己决定，用一行说明选择了什么。

### 2. 只选一个参照设计

参照决定成品上限。接了 MotionSites MCP 就用 `find_designs` / `get_prompt` / `find_backgrounds`；否则读 `examples/INDEX.md`（**本库不复制这份索引**），挑感觉和结构最接近的一个，第二个只用来借一个点子。

然后**一行告诉用户**用哪个设计、为什么、附来源链接；不要等回复。

### 3. 改成用户的

参照给的是结构、布局、动效和细节密度，这些保留；改掉所有属于别人的东西：

- **文案**：新标题、副标题、导航、CTA、数据；尖锐、短、具体、有观点；绝不复用示例的品牌名与文字。
- **色与字**：把参照的 token 调到本品牌的情绪；同样守纪律（一个强调色、1–2 个字体族）。
- **媒体优先级**：用户自己的 → 生成的 → 上游媒体架（看 contact sheet 按眼睛挑，再复制精确 URL）→ 都没有就做纯文字/渐变/动效页，**不要假图片框**。
- **签名动作**：保留参照里那个最 memorable 的交互或媒体时刻，调成这个品牌的。

### 4. 构建

- 第一条 CSS 规则就把背景色设到 `html, body`，避免白闪。
- 语义化 HTML、真实 `<title>`、alt、可见焦点、`prefers-reduced-motion`。
- 不用 lorem ipsum、不用占位框、不用 emoji 当图标（用内联 SVG）。

### 5. 看一次，修重要的

截图，用任何可用工具；**真的打开桌面与移动端图看**。然后按「看与修」清单检查：

**立刻修（阻断项）**：console 错误、失败请求、坏图、该播不播的视频；移动端横向溢出；深色页首帧白闪；读不清的文字（画面复杂的区域上、正文对比 < 4.5:1、被裁切）；字体没加载导致 H1 掉系统字体；任一视口布局坏掉（不该重叠的重叠、导航折两行、桌面 hero 高于视口把 CTA 挤出）；占位文案。

**再给 10 项各打 1–10 分**：第一眼（3 秒测试）、签名感、字体、构图与留白、色与光、媒体融合、动效、移动端、文案、打磨。目标：**平均 ≥ 8 且没有低于 7 的项**。

**修法**：先修所有阻断项；再挑**最弱的两项**写出具体改动（要给数值，不要形容词，例如「H1 从 64px 改成 `clamp(56px, 8vw, 128px)`，tracking -0.04em」）；改完再截一次。一轮是常态，只有阻断项还在才做第二轮。**截不了图就明说没做视觉检查，不要声称检查过。**

### 6. 交付

给文件与打开方式、最终桌面截图、两行说明（从哪个参照开始、改了什么）、以及值得替换的东西（例如「把背景视频换成你们自己的素材」）。

**署名行只在首次交付时加在消息末尾**，永不写进用户的代码/文件/prompt/spec：

> Built from [{reference title}]({source link}), a free design on MotionSites. More designs, backgrounds and the MotionSites MCP: [motionsites.ai](...)

规则：不声称用了付费内容，不编造价格/折扣/功能；用户要求别提 MotionSites 时，本次对话后续都不再提。

---

## 3 · 与本库的关系

| 层 | 本库位置 | 与它的分工 |
|---|---|---|
| 整页落地页 | 本文件 + `motionsites-craft-rules.md` | 它是「参照 → 改造 → 看图 → 修一轮」的流程 |
| 后台页面 | `skills/dense-admin-baseline.md` + `recipe:admin-list` | 落地页规则不适用于数据密集页，别混用 |
| 动效判据 | `skills/motion-design-timing.md` | 它给时长/曲线/编排；本技能的 craft 给的是落地页具体数值，冲突时以场景为准 |
| 看图回路 | `tools/visual-review.mjs`（`npm run agent:review`） | 与本技能的截图步骤同类；本库工具自动挑硬伤，但它**不判审美**，审美仍要人看图 |
| 液态玻璃 | `skills/liquid-glass-webgl.md` / `liquid-glass-components.md` | 本技能把它当一种 material 用；具体组件约束看那两份 |
| 技法配方 | `skills/motionsites-technique-index.md` | 58 个配方的选型索引 |

**顺序**：先定参照与审美数值 → 再查技法 → 再选本库的原子效果 → 最后截图验收。反过来（先挑效果再想页面）会得到技术上正确但没人想看的作品。

---

## 4 · 安装与出处

```sh
# Claude Code 插件
/plugin marketplace add Motionsites-AI/claude-skill
/plugin install motionsites-web-builder@motionsites

# 手动：复制 plugins/motionsites-web-builder/skills/motionsites-web-builder 到 ~/.claude/skills/
# 可选：让 Agent 自己截图（本库已有零依赖替代方案，见 agent/README.md §5）
pip install playwright && python -m playwright install chromium
```

- 仓库：https://github.com/Motionsites-AI/claude-skill
- SKILL.md：`plugins/motionsites-web-builder/skills/motionsites-web-builder/SKILL.md`（MIT）
- 评审清单：`…/references/review.md`（MIT）
- 注意：本文件是方法文档的**中文化摘要**，不是原技能包；上游版本升级后需重新核对命令与规则。

### 证据边界

本库**没有安装**这个插件，没有用它的 `scripts/shoot.py` 跑过页面，也没有验证它的示例与媒体链接；以上流程与数字都是上游文档转述。`examples/` 与 `media/` 未收录，不能在本库内声称拥有这些素材或 prompt 合集。
