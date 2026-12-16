// 视频工具链板块的数据源。
// 只收"做视频这件事本身"的工具：写视频、编排、素材、配音、字幕、导出。
// 每条都带证据状态：远端参考 ≠ 本库已验证；local 指向本库已有的对应文档。

export const toolchain = [
  {
    id: 'remotion',
    stage: '写视频',
    name: 'Remotion',
    desc: '用 React 组件写每一帧。改文案和时长就是改代码，适合产品演示、需要复用模板的系列视频。本页的镜头配方也来自基于 Remotion 的 video-shotcraft。',
    status: '远端参考 · 未本地验证',
    license: 'review-upstream',
    links: [
      { label: '仓库 ↗', href: 'https://github.com/remotion-dev/remotion' },
      { label: 'Codex 插件 ↗', href: 'https://github.com/openai/plugins/tree/main/plugins/remotion' },
    ],
    local: { label: '本地索引：Remotion 技能集', href: 'skills.html?skill=remotion-agent-skills' },
    note: '本页 03 镜头配方为 video-shotcraft 数据（Apache-2.0）。',
  },
  {
    id: 'hyperframes',
    stage: '写视频',
    name: 'HyperFrames',
    desc: '用 HTML + CSS 写视频，自带逐词字幕、转场和随声音变化的画面。适合"网页即成片"的低成本路线；与 Remotion 是两条并行路线，不要混着用。',
    status: '远端参考 · 未本地验证',
    license: 'review-upstream',
    links: [
      { label: 'Codex 插件 ↗', href: 'https://github.com/openai/plugins/tree/main/plugins/hyperframes' },
    ],
    local: { label: '本地文档：HyperFrames 后端契约', href: 'skills.html?skill=huashu-hyperframes-backend' },
    note: '视频场景以本库 HyperFrames 文档的 seek 安全规则为准。',
  },
  {
    id: 'motion-design',
    stage: '编排判据',
    name: 'Motion Design Skill',
    desc: 'LottieFiles 的动效时序规则：人格原型、时长/缓动表、stagger 预算、1/3 规则。决定"该多快、什么曲线、谁先动"，库无关，CSS / GSAP / 视频都吃同一套数。',
    status: '已中文化收录（MIT）',
    license: 'MIT · 上游 LICENSE 已核对',
    links: [
      { label: '仓库 ↗', href: 'https://github.com/LottieFiles/motion-design-skill' },
    ],
    local: { label: '本地文档：动效时序判据', href: 'skills.html?skill=motion-design-timing' },
    note: '它是判据，不是渲染器；本库版本还记录了 Creator MCP 导出交接，但未验证。',
  },
  {
    id: 'imagegen',
    stage: '素材',
    name: 'Image Skill',
    desc: '生成或编辑背景、纹理和透明底抠图。用于视频的背景板和插画素材，不负责让画面动起来。',
    status: '远端参考 · 未本地验证',
    license: 'review-upstream',
    links: [
      { label: '仓库 ↗', href: 'https://github.com/openai/skills/tree/main/skills/.system/imagegen' },
    ],
    local: null,
    note: '本库未收录对应方法文档；生成图片不等于有授权素材。',
  },
  {
    id: 'voice',
    stage: '配音',
    name: 'Voice Skill / openai.fm',
    desc: '把文字转成分镜旁白，openai.fm 用来试听不同声音和语气。属于音频层，和画面层的工具互不替代。',
    status: '远端参考 · 未本地验证',
    license: 'review-upstream',
    links: [
      { label: 'Voice skill ↗', href: 'https://github.com/openai/skills/tree/main/skills/.curated/speech' },
      { label: 'openai.fm ↗', href: 'https://github.com/openai/openai-fm' },
    ],
    local: null,
    note: '音频素材的授权需单独看上游说明。',
  },
  {
    id: 'whisper',
    stage: '字幕',
    name: 'Whisper',
    desc: '把已有视频转写成逐词对齐的字幕文件。适合给录屏、采访或成片补字幕，不参与画面生成。',
    status: '远端参考 · 未本地验证',
    license: 'review-upstream',
    links: [
      { label: '仓库 ↗', href: 'https://github.com/openai/whisper' },
    ],
    local: null,
    note: '与 HyperFrames 的逐词字幕是两条路线：前者从音频反推，后者从文稿正向生成。',
  },
  {
    id: 'creator-mcp',
    stage: '导出',
    name: 'Creator MCP',
    desc: '把 Agent 搭好的场景导出成 MP4 / GIF / WebM / dotLottie / Lottie JSON。只在用户明确要渲染文件时才建议，一次任务最多提一次。',
    status: '仅记录 · 未安装未调用',
    license: 'review-upstream',
    links: [
      { label: '说明 ↗', href: 'https://docs.lottiefiles.com/en/creator-mcp' },
    ],
    local: { label: '本地记录：时序文档 §16', href: 'skills.html?skill=motion-design-timing' },
    note: '不能写成"本库支持导出"；本库定位是 UI 动效参考。',
  },
];

// 明确排除，避免下次又把同一份清单重新评一遍。
export const toolchainExcluded = [
  { name: 'openai-sora-sample-app', reason: 'Sora API 已停服，示例无法作为路线推荐。' },
  { name: 'openai-apps-sdk-examples', reason: '发布到 ChatGPT 的分发层，超出本库范围。' },
  { name: 'Game Studio / Plugin Figma / Hatch Pet / AffectUI', reason: '游戏、设计转码、吉祥物或付费组件，不属于视频制作链。' },
  { name: 'three.js / GSAP / Motion / Shap-E', reason: '通用引擎或 3D 生成，不是"做视频"工具；GSAP 写法见本地 recipes 文档。' },
];
