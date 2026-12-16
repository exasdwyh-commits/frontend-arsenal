# MotionSites 技法索引 · 58 个带代码的配方

> 来源：`Motionsites-AI/claude-skill` 的 `references/techniques/INDEX.md`（**MIT**，2026-12 读取），中文化索引。每个配方原文都有「是什么/何时用、参数值、vanilla 单文件实现、必要时 React/Framer 变体、减少动效与移动端说明」。
>
> 这里**只收索引与选型判据**，不复制配方源码；配方可运行代码在上游 `references/techniques/*.md`。
>
> 配套：`skills/motionsites-web-builder.md`（工作流）、`skills/motionsites-craft-rules.md`（审美数值）。

---

## 0 · 签名选择规则（比配方本身更重要）

**每页只选一个签名技法**：那个页面会被记住的单一想法（真实 3D 物体、擦洗的影片、抠图后面的巨大字、固定的电影舞台）。再加 **2–4 个安静的辅助技法**：一个入场（blur-rise）、一种材质（liquid glass）、一个字形动作（衬线重音）、一个下方区块的揭示。

- **一个视口里绝不同时堆五个效果**；两个技法抢同一处注意力（聚光 + 磁吸 + 视差）就砍掉一个。
- 每页最多 **一个 heavy** 技法；其余让媒体或签名承担运动，其他动作应该显得"理所当然"，不是热闹。
- 典型组合：
  - 电影感视频 hero：背景视频层 + 边缘融合蒙层 + liquid glass + blur-rise + 衬线重音。
  - 产品物体：3D 模型 hero + 浮动药丸导航 + blur-rise + 数字滚动统计。
  - 编辑式作品集：巨大展示字 + 分字入场 + 磁吸 hover + 滚动关联文字揭示 + 堆叠卡片。

**成本**是中性手机上的运行重量：`light` = CSS 或少量 JS；`medium` = 逐帧工作、滤镜或额外媒体；`heavy` = WebGL、大帧缓存、多视频或位图上的 SVG 滤镜。每个配方原文都已处理 `prefers-reduced-motion` 与触屏，改编时保留这些分支。

---

## 1 · 视频与媒体（video-and-media.md）

| 技法 | 何时用 | 成本 |
|---|---|---|
| 电影感背景视频层（autoplay、HLS、落定） | 视频承担情绪；视频 hero 的默认底座 | medium |
| rAF 透明度淡出的无缝循环 | 循环片段有硬切或首尾帧不接 | light |
| 背景视频构图与导演 | 主体和文案打架，或手机上裁得难看 | light |
| 边缘融合蒙层与文字保护 | 文案需要在视频上有对比，或 hero 要融进下一节 | light |
| 渐进底部模糊 | 底部锚定标题压在视频上，且不想动视频颜色 | medium |
| 光标擦洗视频（delta / split dual） | 转台或转头片段要像活的 3D 物体（桌面） | medium |
| 滚动擦洗视频 + canvas 帧缓存 | 滚动驱动一段变形片段，文案稀疏 | heavy |
| 回旋镖（ping-pong）循环 | 不可循环的片段（推进、绽放、烟）要无缝；预渲染，运行时捕获太重 | light |
| 多视频交叉淡入场景切换 | 访客从 3–5 种氛围/地点里选 | heavy |

## 2 · 表面与按钮（surfaces-and-buttons.md）

| 技法 | 何时用 | 成本 |
|---|---|---|
| Liquid-glass 表面 | UI 浮在运动视频上：导航、chips、卡片、次级 CTA | light |
| 磨砂玻璃 UI kit（chips、徽标、编号面板、联系卡） | 文字必须坐在视频上的玻璃里且保持可读 | light |
| 高级按钮质感（液态金属、光环、宝石） | CTA 本身要有机械感或在深色 hero 上发光 | light |
| 文字滚动按钮 + 旋转箭头芯片 | 工作室/代理类 CTA 需要触觉式 hover | light |
| 滑动填充按钮（+ 硬偏移阴影） | 编辑式或俏皮页面要颜色擦除式 hover | light |
| 动画渐变边框环 | 一个 CTA 要抓眼球但不改布局 | light |
| 媒体卡 hover（图标转标签药丸、缩放、薄纱） | 案例与作品网格 | light |
| 纹理叠加（颗粒、噪声字、半调、点阵） | 纯色、渐变或视频色带看起来太"数字" | light |

**Liquid glass 与本库**：这项对应的是 CSS/视觉近似，不等于 `skill:liquid-glass-webgl` 那套 WebGL2 折射组件；别把两者当成同一实现。

## 3 · 字体与文字动效（type-and-text-motion.md）

| 技法 | 何时用 | 成本 |
|---|---|---|
| 交错 blur-rise 入场编排 | 所有 hero 入场（默认） | light |
| 带动效词汇表的防失败入场系统 | 丰富单文件编排且绝不能白屏 | light |
| 逐词模糊标题 | 视频上的大斜体衬线标题要"呼出来" | light |
| 分字入场（遮罩行/词、字符瀑布） | 巨大展示字或堆叠陈述从槽里升起 | light |
| 斜体衬线重音词 | 几乎所有有自然关键词的标题 | light |
| 渐变裁切文字（金属、扫光） | 以名字为主体的金属字，或标题里一个"魔法"词 | light |
| 乱码解码文字 | AI / 科技 / 科幻品牌，等宽字体 | light |
| 打字机（零回流光标 + 景深引入） | 助手/人格声音，或打字式联系标题 | light |
| 旋转词槽 | 句子里一个词循环（角色、动词、地点） | light |
| 滚动关联词/字透明度揭示 | 宣言或 About 段落随滚动读 | medium |
| 巨大展示字当图像（幽灵字、字标、水印、散落） | 一个词要当建筑：在抠图后、满幅、或当背景 | light |
| 几何 SVG 字标装配 | 机构或工作室的构造式标识 | light |
| 数字滚动统计与计数器预载 | 证明数字，或作品集开场 loader | light |

## 4 · 深度与交互（depth-and-interaction.md）

| 技法 | 何时用 | 成本 |
|---|---|---|
| 深度轮播（角色槽 + 颜色交叉淡入） | 3–6 个产品/角色，各有自己的颜色 | medium |
| 磁吸 hover | hero 主体或主 CTA 要有重量感、活起来 | light |
| 指针视差深度层 | 分层静图（抠图叠背景）需要纵深 | light |
| 光标跟随聚光揭示遮罩 | 两张对齐图，隐藏的那张才是重点（x-ray、夜景、渲染） | medium |
| 光标图像拖尾 | 收尾 CTA 区要喷出作品缩略图 | medium |
| 排除混合覆盖 UI + 自定义光标 | 固定 UI 在视频→黑→白之间都要可读 | light |
| 反向旋转头像轨道 | 社区、人才网络或集成可视化 | medium |
| 沙粒消散图像转场 + 自动轮播索引 | 有档案感的系列/章节图片切换 | heavy |

## 5 · 滚动（scroll.md）

| 技法 | 何时用 | 成本 |
|---|---|---|
| 视口触发交错揭示（+ 角标装饰） | hero 以下每个区块 | light |
| 固定电影舞台 + CSS 变量编排 | 分层摄影在一个长固定滚动里讲故事 | heavy |
| 面板滑入 + 视口缩放散落画廊 + 混合收尾 | 时尚或档案页，很多竖图 | medium |
| 固定标题 + 反向漂移视差列 | 画廊"游乐场"绕着固定标题转 | medium |
| 粘性堆叠卡缩放变小 | 3–5 个案例或流程步骤 | medium |
| 滚动关联反向跑马灯行 | 作品集 hero 之后的工作墙 | medium |
| 3D 倾斜文字爬行（弹簧平滑） | 视频上的宣言段落要像电影片头 | medium |

## 6 · 布局与 UI（layout-and-ui.md）

| 技法 | 何时用 | 成本 |
|---|---|---|
| Hero 构图模式 | 决定文案在满幅视觉上放哪 | light |
| 视口锁定的单帧 hero | 海报式 hero，要在每个屏上看起来一样 | light |
| 浮动药丸导航 | 多数高级 hero 的导航（玻璃、磨砂、白、dock、编辑式） | light |
| 展开式玻璃胶囊菜单 | 极简 hero，完整链接行会是噪音 | light |
| 移动菜单（汉堡变形、遮罩/抽屉/底单） | 所有有导航的页面，768–1024px 以下 | light |
| 叠加头像信任簇 | SaaS / AI 标题上方的小型社会证明 | light |
| 可选 chip 组 + 弹簧勾选 | 联系、询价、引导表单要像对话 | light |
| 页内产品 UI 模拟 | SaaS、开发工具、dashboard，不用截图 | light |
| 桌面网格 → 移动 scroll-snap 轨道 | 3–4 张大卡（价格、方案、特性） | light |
| 无缝无限跑马灯（logo、图、大字） | logo 条、图片条、大字带 | light |
| 无限循环卡片滑块 | 地点、证言、案例轮播 | light |

## 7 · 3D 与 WebGL（3d-and-webgl.md）

| 技法 | 何时用 | 成本 |
|---|---|---|
| 真实 3D 模型 hero（Three.js + GLB） | 物体就是故事，且有（或能生成）GLB | heavy |
| 动画 shader 背景（漩涡、色度 blob、fluted glass） | 轻量代理公司 hero，要有活的折射背景 | heavy |

---

## 8 · 与本库原子效果的对照（只作选型提示）

下表是**机制相似**，不是实现等价；本库的效果依赖声明与验证状态和上游不同，不能互相替代：

| 上游技法 | 本库对应机制（目录可能不完全同名） | 差异 |
|---|---|---|
| Liquid-glass 表面 | `skill:liquid-glass-webgl` / `effect:fluted-glass` | 上游配方是 CSS 近似；WebGL2 组件需原样复制；本库 fluted-glass 是条纹折射，不是同一材质 |
| 交错 blur-rise 入场 | `effect:stagger-in` + `skill:motion-design-timing` §8 stagger 预算 | 上游给落地页数值（0.6–1.1s），本库判据偏 UI 交互（总 stagger < 500ms），场景不同 |
| 数字滚动统计 | `effect:count-up` | 上游给落地页大指标取值与字重，本库是可运行原子效果 |
| 磁吸 hover | `effect:magnetic-btn` | 机制同名，参数与舞台约束不同 |
| 逐词模糊标题 | 本库数据动效组有逐词字幕/卡拉OK填色，但**不是同一实现** | 不要按名字直接替换 |
| 3D 模型 hero / shader 背景 | 本库空间与 3D 组有 OrbitControls / Shader 波动曲面等 | 本库是舞台演示，不是整页 hero 底座 |

检索时用 `node scripts/agent-catalog.mjs list --query "关键词" --kind effect`，再读源文件确认。

---

## 9 · 出处与边界

- 原文：`plugins/motionsites-web-builder/skills/motionsites-web-builder/references/techniques/INDEX.md`（MIT，MotionSites 2026）。
- 本文件只收索引、选型规则与成本分级；**未复制**任何配方源码，也未在本库验证这些配方跑起来的结果。
- 每个配方原文的 vanilla / React 变体、参数值与降级分支需到上游读；不要凭本表实现。
