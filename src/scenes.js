// 场景标签是选型建议；未人工标注的效果不自动推断，避免误导。
const entries = {
  'magnetic-btn': { places: ['按钮'], goals: ['交互反馈'], triggers: ['悬停'], projects: ['品牌官网'] },
  'button-morph': { places: ['按钮'], goals: ['交互反馈'], triggers: ['点击'], projects: ['品牌官网', '管理后台'] },
  'ripple': { places: ['按钮'], goals: ['交互反馈'], triggers: ['点击'], projects: ['管理后台'] },
  'tab-ink': { places: ['导航'], goals: ['交互反馈'], triggers: ['点击'], projects: ['管理后台'] },
  'spring-card': { places: ['卡片'], goals: ['交互反馈'], triggers: ['悬停'], projects: ['品牌官网'] },
  'tilt-3d': { places: ['卡片'], goals: ['交互反馈'], triggers: ['悬停'], projects: ['品牌官网', '作品集'] },
  'spring-modal': { places: ['弹窗'], goals: ['内容呈现'], triggers: ['点击'], projects: ['管理后台'] },
  'popup-rise': { places: ['弹窗'], goals: ['内容呈现'], triggers: ['点击'], projects: ['管理后台'] },
  'skeleton-shimmer': { places: ['卡片', '列表', '表格'], goals: ['加载状态'], triggers: ['持续播放'], projects: ['管理后台', 'AI 产品'] },
  'thinking-dots': { places: ['对话'], goals: ['加载状态'], triggers: ['持续播放'], projects: ['AI 产品'] },
  'count-up': { places: ['数据看板'], goals: ['展示数据'], triggers: ['数据更新'], projects: ['管理后台'] },
  'bar-grow': { places: ['图表', '数据看板'], goals: ['展示数据'], triggers: ['数据更新'], projects: ['管理后台'] },
  'donut-ring': { places: ['图表', '数据看板'], goals: ['展示数据'], triggers: ['数据更新'], projects: ['管理后台'] },
  'sparkline': { places: ['图表', '数据看板'], goals: ['展示数据'], triggers: ['数据更新'], projects: ['管理后台'] },
  'aurora': { places: ['背景', '首屏'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网', '作品集'] },
  'echo-trail': { places: ['首屏', '背景'], goals: ['营造氛围'], triggers: ['拖拽'], projects: ['品牌官网', '作品集'] },
  'light-buffer': { places: ['背景', '首屏'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网', '作品集'] },
  'hitstop': { places: ['按钮'], goals: ['交互反馈'], triggers: ['点击'], projects: ['游戏化产品', '品牌官网'] },
  'time-scrub': { places: ['图表'], goals: ['展示数据'], triggers: ['拖拽'], projects: ['数据产品', '管理后台'] },
  'gradient-flow': { places: ['背景', '首屏'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网', '作品集'] },
  'parallax-depth': { places: ['首屏'], goals: ['营造氛围'], triggers: ['滚动'], projects: ['品牌官网', '作品集'] },
  'scroll-scrub': { places: ['首屏'], goals: ['内容呈现'], triggers: ['滚动'], projects: ['品牌官网'] },
  'stagger-in': { places: ['列表', '卡片'], goals: ['内容呈现'], triggers: ['页面加载'], projects: ['品牌官网', '管理后台'] },
  'grid-stagger': { places: ['列表', '卡片'], goals: ['内容呈现'], triggers: ['页面加载'], projects: ['品牌官网'] },

  // ── 入场与转场 ─────────────────────────────────────────────
  'bento-lightup': { places: ['卡片', '数据看板'], goals: ['内容呈现', '营造氛围'], triggers: ['页面加载'], projects: ['品牌官网', '管理后台'] },
  'blinds-flip': { places: ['转场', '片头'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'draw-path': { places: ['标题', '图片'], goals: ['内容呈现'], triggers: ['页面加载'], projects: ['品牌官网'] },
  'ease-shelf': { places: ['面板'], goals: ['风格统一'], triggers: ['页面加载'], projects: ['设计系统'] },
  'gl-transition': { places: ['转场', '片头'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'height-morph': { places: ['面板'], goals: ['交互反馈'], triggers: ['点击'], projects: ['管理后台', '设置页'] },
  'letter-drop': { places: ['标题'], goals: ['内容呈现'], triggers: ['页面加载'], projects: ['品牌官网'] },
  'corner-spotlight': { places: ['转场', '片头'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'list-reveal': { places: ['列表', '菜单'], goals: ['内容呈现'], triggers: ['页面加载'], projects: ['品牌官网', '管理后台'] },
  'marker-underline': { places: ['标题'], goals: ['内容呈现'], triggers: ['页面加载'], projects: ['品牌官网'] },
  'mask-shape-cycles': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'neon-frame': { places: ['面板', '标题'], goals: ['营造氛围'], triggers: ['页面加载'], projects: ['产品发布'] },
  'outline-fill': { places: ['标题'], goals: ['营造氛围'], triggers: ['页面加载'], projects: ['产品发布'] },
  'onion-skin': { places: ['面板'], goals: ['风格统一'], triggers: ['页面加载'], projects: ['设计系统'] },
  'pill-slot-cycle': { places: ['标题'], goals: ['内容呈现'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'rs-transition-list': { places: ['列表', '表格'], goals: ['内容呈现'], triggers: ['数据更新'], projects: ['管理后台'] },
  'spring-enter': { places: ['卡片', '列表'], goals: ['内容呈现'], triggers: ['页面加载'], projects: ['管理后台', '品牌官网'] },
  'svg-morph': { places: ['图片'], goals: ['内容呈现'], triggers: ['点击'], projects: ['品牌官网'] },
  'text-scramble': { places: ['标题'], goals: ['营造氛围'], triggers: ['页面加载'], projects: ['品牌官网'] },
  'tr-blur-fade': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-burn': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-cross-warp': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-displace-warp': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-edge-glow': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-glitch': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['游戏化产品'] },
  'tr-mosaic': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-noise-dissolve': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-pixelize': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['游戏化产品'] },
  'tr-ripple': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-swirl': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'tr-waterdrop': { places: ['转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['产品发布'] },
  'typewriter-caret': { places: ['对话', '标题'], goals: ['内容呈现'], triggers: ['持续播放'], projects: ['AI 产品'] },
  'weight-pump': { places: ['标题'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'wipe-reveal': { places: ['首屏', '转场'], goals: ['内容呈现'], triggers: ['滚动'], projects: ['品牌官网'] },
  'anime-morph': { places: ['按钮'], goals: ['交互反馈'], triggers: ['点击'], projects: ['品牌官网'] },
  'contact-shadow': { places: ['卡片'], goals: ['交互反馈'], triggers: ['悬停'], projects: ['品牌官网', '设计系统'] },
  'cursor-follow': { places: ['首屏', '背景'], goals: ['营造氛围'], triggers: ['悬停'], projects: ['品牌官网'] },
  'grid-reflow': { places: ['列表', '卡片', '表格'], goals: ['交互反馈'], triggers: ['点击'], projects: ['管理后台'] },
  'intent-fill': { places: ['对话', '表单'], goals: ['交互反馈'], triggers: ['点击'], projects: ['AI 产品'] },

  // ── 空间与 3D ─────────────────────────────────────────────
  'card-stack': { places: ['卡片'], goals: ['内容呈现'], triggers: ['悬停'], projects: ['品牌官网'] },
  'carousel-step': { places: ['首屏', '卡片'], goals: ['内容呈现'], triggers: ['持续播放'], projects: ['作品集', '品牌官网'] },
  'css3d-card-ring': { places: ['首屏', '卡片'], goals: ['内容呈现'], triggers: ['持续播放'], projects: ['作品集'] },
  'depth-echo': { places: ['卡片'], goals: ['营造氛围'], triggers: ['页面加载'], projects: ['产品发布'] },
  'flip-resize': { places: ['列表', '卡片', '表格'], goals: ['内容呈现'], triggers: ['点击'], projects: ['管理后台'] },
  'gl-instanced-grid': { places: ['背景'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'gl-raycast-hover': { places: ['背景', '首屏'], goals: ['交互反馈'], triggers: ['悬停'], projects: ['品牌官网', '数据产品'] },
  'gl-rotating-box': { places: ['图片'], goals: ['内容呈现'], triggers: ['拖拽'], projects: ['品牌官网'] },
  'gl-wave-surface': { places: ['背景'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'p5-stack-space': { places: ['面板'], goals: ['风格统一'], triggers: ['页面加载'], projects: ['设计系统'] },
  'path-arc-length': { places: ['首屏', '卡片'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'three-cube': { places: ['图片'], goals: ['内容呈现'], triggers: ['拖拽'], projects: ['品牌官网', '管理后台'] },
  'photo-to-3d': { places: ['图片'], goals: ['内容呈现'], triggers: ['拖拽'], projects: ['品牌官网'] },
  'portrait-alive': { places: ['图片', '首屏'], goals: ['营造氛围'], triggers: ['悬停'], projects: ['作品集', '品牌官网'] },

  // ── 粒子与氛围 ────────────────────────────────────────────
  'crt-tape': { places: ['背景', '转场'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['游戏化产品', '作品集'] },
  'dof-blur': { places: ['背景'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'gl-particle-vortex': { places: ['背景', '首屏'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'gl-particles-cloud': { places: ['背景'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'glow-orb': { places: ['加载状态'], goals: ['加载状态'], triggers: ['持续播放'], projects: ['AI 产品'] },
  'gravity-field': { places: ['背景'], goals: ['营造氛围'], triggers: ['悬停'], projects: ['数据产品'] },
  'instanced-dots': { places: ['背景'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['数据产品'] },
  'p5-gauss-burst': { places: ['背景'], goals: ['营造氛围'], triggers: ['点击'], projects: ['品牌官网'] },
  'p5-noise-drift': { places: ['背景'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'particles': { places: ['背景', '首屏'], goals: ['营造氛围'], triggers: ['悬停'], projects: ['品牌官网'] },
  'radial-wave': { places: ['背景', '数据看板'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['数据产品'] },
  'watercolor-wash': { places: ['背景'], goals: ['营造氛围'], triggers: ['页面加载'], projects: ['作品集'] },
  'diffusion-denoise': { places: ['加载状态'], goals: ['加载状态'], triggers: ['持续播放'], projects: ['AI 产品'] },

  // ── 物理与拟真 ────────────────────────────────────────────
  'elastic-drag': { places: ['卡片', '面板'], goals: ['交互反馈'], triggers: ['拖拽'], projects: ['品牌官网'] },
  'fk-wave': { places: ['首屏', '背景'], goals: ['交互反馈'], triggers: ['悬停'], projects: ['品牌官网'] },
  'gravity-drop': { places: ['通知', '卡片'], goals: ['状态提示'], triggers: ['点击'], projects: ['管理后台'] },
  'matter-compound-body': { places: ['背景', '面板'], goals: ['营造氛围'], triggers: ['点击'], projects: ['作品集'] },
  'matter-spring-chain': { places: ['面板'], goals: ['交互反馈'], triggers: ['拖拽'], projects: ['专业工具'] },
  'cloth-grid': { places: ['背景'], goals: ['营造氛围'], triggers: ['拖拽'], projects: ['作品集'] },
  'morph-blob': { places: ['背景', '加载状态'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['AI 产品'] },
  'rapier-ccd-bullet': { places: ['面板'], goals: ['风格统一'], triggers: ['页面加载'], projects: ['设计系统'] },
  'rapier-motor-joint': { places: ['面板', '背景'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['专业工具'] },
  'rapier-ragdoll-2d': { places: ['背景'], goals: ['营造氛围'], triggers: ['拖拽'], projects: ['游戏化产品'] },
  'rapier-rope-chain': { places: ['背景'], goals: ['营造氛围'], triggers: ['拖拽'], projects: ['游戏化产品'] },
  'rapier-stack-collapse': { places: ['背景'], goals: ['营造氛围'], triggers: ['点击'], projects: ['游戏化产品'] },
  'rs-chain-orch': { places: ['卡片'], goals: ['内容呈现'], triggers: ['页面加载'], projects: ['品牌官网'] },

  // ── 数据动效 ──────────────────────────────────────────────
  'before-after-slider': { places: ['图片'], goals: ['内容呈现'], triggers: ['拖拽'], projects: ['品牌官网'] },
  'glt-quantize-lod': { places: ['面板'], goals: ['风格统一'], triggers: ['页面加载'], projects: ['开发者工具'] },
  'karaoke-fill': { places: ['标题'], goals: ['内容呈现'], triggers: ['持续播放'], projects: ['素材站'] },
  'needle-gauge': { places: ['图表', '数据看板'], goals: ['展示数据'], triggers: ['数据更新'], projects: ['管理后台'] },
  'p5-dpr-sharp': { places: ['面板'], goals: ['风格统一'], triggers: ['页面加载'], projects: ['设计系统'] },
  'p5-noiseline-stack': { places: ['图表', '背景'], goals: ['展示数据'], triggers: ['持续播放'], projects: ['数据产品'] },
  'timeline-orch': { places: ['图表', '数据看板'], goals: ['展示数据'], triggers: ['页面加载'], projects: ['管理后台'] },
  'timeline-tracks': { places: ['工具栏', '面板'], goals: ['内容呈现'], triggers: ['拖拽'], projects: ['专业工具'] },
  'word-captions': { places: ['标题'], goals: ['内容呈现'], triggers: ['持续播放'], projects: ['素材站'] },
  'word-reel': { places: ['标题', '首屏'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['品牌官网'] },
  'force-graph': { places: ['图表'], goals: ['展示数据'], triggers: ['拖拽'], projects: ['数据产品'] },

  // ── 声音驱动 ──────────────────────────────────────────────
  'spectrum-bars': { places: ['图表'], goals: ['展示数据'], triggers: ['持续播放'], projects: ['音频软件'] },
  'tone-click': { places: ['按钮', '工具栏'], goals: ['交互反馈'], triggers: ['点击'], projects: ['音频软件'] },
  'waveform': { places: ['图表'], goals: ['营造氛围'], triggers: ['持续播放'], projects: ['音频软件'] },
  'beat-grid': { places: ['工具栏'], goals: ['交互反馈'], triggers: ['点击'], projects: ['音频软件'] },

  // ── 交互反馈 ──────────────────────────────────────────────
  'segmented-thumb': { places: ['按钮', '菜单'], goals: ['交互反馈'], triggers: ['点击'], projects: ['管理后台'] },
  'p5-lerp-ease': { places: ['面板'], goals: ['风格统一'], triggers: ['页面加载'], projects: ['设计系统'] },
  'rs-decay-scroll': { places: ['列表', '卡片'], goals: ['交互反馈'], triggers: ['拖拽'], projects: ['移动端'] },
  'rs-spring-presets': { places: ['面板'], goals: ['风格统一'], triggers: ['页面加载'], projects: ['设计系统'] },
  'rs-trail-chain': { places: ['列表', '卡片'], goals: ['交互反馈'], triggers: ['页面加载'], projects: ['品牌官网'] },
};

export const sceneFor = fx => fx.scenes || entries[fx.id] || null;
export const dimensions = [
  ['places', '界面位置'], ['goals', '使用目的'], ['triggers', '触发方式'], ['projects', '项目类型']
];

export function scenePreview(id, variant) {
  if (id === 'skeleton-shimmer') {
    const rows = variant === 'table' ? 4 : 3;
    return `<div class="scene-demo"><div class="scene-demo-head"><b>${variant === 'table' ? '项目列表' : '最近动态'}</b><span>加载中</span></div>${Array.from({length: rows}, () => `<div class="scene-row">${variant === 'list' ? '<i class="scene-avatar shimmer"></i>' : ''}<i class="scene-line shimmer"></i><i class="scene-line short shimmer"></i>${variant === 'table' ? '<i class="scene-line short shimmer"></i>' : ''}</div>`).join('')}</div>`;
  }
  if (id === 'magnetic-btn') return '<div class="scene-demo brand-demo"><small>DESIGN SYSTEM</small><b>让每次交互更有温度。</b><div class="scene-effect"></div></div>';
  return '';
}
