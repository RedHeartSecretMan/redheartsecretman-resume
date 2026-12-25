// Curated bilingual works & publications catalog synchronized with GitHub releases & Google Scholar.
// 4 thematic collections spanning LLM inference, agent workflows, computational optics, and utilities.

export type WorkKind = 'repo' | 'paper'

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
  kind?: WorkKind
  summary?: string
}

export interface WorkGroup {
  heading: string
  items: string[]
}

export interface WorkSection {
  id: 'inference' | 'agents' | 'optics' | 'utilities'
  no: string
  title: string
  tagline: string
  accent: string
  items?: WorkListItem[]
  groups?: WorkGroup[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  subtitle: string
  closeLabel: string
  openLabel: string
  hint: string
  awardsLabel: string
  visitLabel: string
  paperLabel: string
  detailPlaceholder: string
  countLabel: (n: number) => string
  sections: WorkSection[]
}

const GH = 'https://github.com/RedHeartSecretMan'
export const SCHOLAR_PROFILE_URL = 'https://scholar.google.com/citations?user=DSZT_oUAAAAJ&hl=zh-CN'
const SCHOLAR_PAPER = (id: string) =>
  `https://scholar.google.com/citations?view_op=view_citation&hl=zh-CN&user=DSZT_oUAAAAJ&citation_for_view=DSZT_oUAAAAJ:${id}`

export const WORKS: Record<'zh' | 'en', WorksLang> = {
  zh: {
    title: '作品',
    subtitle: '精选工程与计算光学论文',
    closeLabel: '关闭详情',
    openLabel: '查看档案',
    hint: '向下滚动或使用方向键切换板块',
    awardsLabel: '关键词',
    visitLabel: '查看 GitHub 仓库',
    paperLabel: '在 Google Scholar 查阅论文',
    detailPlaceholder: '详情见对应公开仓库或学术主页。',
    countLabel: (n) => `${n} 项档案`,
    sections: [
      {
        id: 'inference',
        no: '01',
        title: '推理与集群服务',
        tagline: 'Rust · CUDA · vLLM · 8× A100',
        accent: '#e6493b',
        items: [
          {
            name: 'vllm-oxide',
            meta: 'Rust · CUDA',
            tags: ['Candle', 'KV Cache'],
            link: `${GH}/vllm-oxide`,
            slug: 'vllm-oxide',
            kind: 'repo',
            summary: '基于 Candle 与自定义 CUDA 算子的连续批处理推理引擎',
          },
          {
            name: 'vllm-dsf-rearguard',
            meta: '8× A100 · 1M',
            tags: ['vLLM', '723 矩阵'],
            link: `${GH}/vllm-dsf-rearguard`,
            slug: 'vllm-dsf-rearguard',
            kind: 'repo',
            summary: 'DeepSeek-V4.1-Flash 百万上下文适配与集群矩阵验证',
          },
        ],
        awards: ['连续批处理', '分页 KV Cache', '723/723 集群矩阵验收'],
        footer: 'Candle · 自定义 CUDA Kernel · TP4/DP2/EP8 · 权重校验与参考实现对照',
      },
      {
        id: 'agents',
        no: '02',
        title: 'Agent 协作与工具链',
        tagline: '多 Agent · 证据优先 · MCP',
        accent: '#f0a888',
        items: [
          {
            name: 'dag-skill',
            meta: 'Multi-Agent',
            tags: ['Git', 'DAG'],
            link: `${GH}/dag-skill`,
            slug: 'dag-skill',
            kind: 'repo',
            summary: '调度 Git 依赖图，独立执行、零偏见审查与有界返工',
          },
          {
            name: 'a-share-research-skill',
            meta: 'Python CLI',
            tags: ['证据优先', '数据谱系'],
            link: `${GH}/a-share-research-skill`,
            slug: 'a-share-research-skill',
            kind: 'repo',
            summary: '确定性 A 股研究命令行，完整留存身份、时点与谱系',
          },
          {
            name: 'dsh-plugins',
            meta: 'Cordis · JS',
            tags: ['零共享运行时', '插件包'],
            link: `${GH}/dsh-plugins`,
            slug: 'dsh-plugins',
            kind: 'repo',
            summary: 'DeepSeek Harness 自包含插件，覆盖标题模板与视频输入',
          },
          {
            name: 'agent-recipes',
            meta: 'Bun · MCP',
            tags: ['Rules', 'Skills'],
            link: `${GH}/agent-recipes`,
            slug: 'agent-recipes',
            kind: 'repo',
            summary: '跨 Codex、Claude、DSH 与 Cursor 统一维护规则与配置',
          },
        ],
        awards: ['显式契约', '失败关闭', '可审查谱系'],
        footer: '确定性 CLI · 独立执行 Agent · 版本锁定 Skills · MCP 声明式配置',
      },
      {
        id: 'optics',
        no: '03',
        title: '计算光学与论文',
        tagline: 'OEA · Optics Express · 光学学报 · J. Microscopy',
        accent: '#cfb487',
        items: [
          {
            name: 'Speckle-Transformer (SpT UNet)',
            meta: 'Opto-Electronic Adv. · 2023',
            tags: ['散射成像', 'Transformer'],
            link: SCHOLAR_PAPER('9yKSN-GCB0IC'),
            slug: 'speckle-transformer',
            kind: 'paper',
            summary: '轻量级非局域散斑人脸重建，PCC > 0.989、SSIM > 0.950',
          },
          {
            name: 'SACNN · 稀疏散斑泛化重构',
            meta: 'Optics Express · 2021',
            tags: ['自注意力', '75× 记忆效应'],
            link: SCHOLAR_PAPER('u-x6o8ySG0sC'),
            slug: 'speckle-sacnn',
            kind: 'paper',
            summary: '“一对多”自注意力网络，突破 75 倍光学记忆效应范围',
          },
          {
            name: 'Aberration-PRDCNN',
            meta: 'J. Microscopy · 2022',
            tags: ['Zernike', '相位恢复'],
            link: SCHOLAR_PAPER('d1gkVwhDpl0C'),
            slug: 'aberration-prdcnn',
            kind: 'paper',
            summary: '端到端高精度光学像差反演与抗噪波前相位恢复',
          },
          {
            name: '基于 DenseNet 的散射成像景深拓展',
            meta: '光学学报 · 2022',
            tags: ['DenseNet', '景深拓展'],
            link: SCHOLAR_PAPER('qjMakFHDy7sC'),
            slug: 'densenet-dof',
            kind: 'paper',
            summary: '以密集特征复用显著拓展散射介质成像有效景深',
          },
        ],
        awards: ['散射介质非局域重构', '自适应像差补偿', '累计 8 篇同行评审论文'],
        footer: '上海理工大学光子芯片研究院 · 顾敏院士团队 · 深度学习计算成像与波前相位恢复',
      },
      {
        id: 'utilities',
        no: '04',
        title: '网络与音视频工具',
        tagline: 'Mihomo · PotPlayer · Whisper · PyPI',
        accent: '#7a92c4',
        items: [
          {
            name: 'clash-pooling',
            meta: '0.05s 热重载',
            tags: ['Python', 'Mihomo'],
            link: `${GH}/clash-pooling`,
            slug: 'clash-pooling',
            kind: 'repo',
            summary: '按实测出口 IP 自动划分地区节点池，不断网热切换',
          },
          {
            name: 'any-translate',
            meta: 'PotPlayer',
            tags: ['AngelScript', 'LLM'],
            link: `${GH}/any-translate`,
            slug: 'any-translate',
            kind: 'repo',
            summary: '单文件实时字幕翻译插件，内置 5 种 LLM 与翻译协议',
          },
          {
            name: 'go_subtitle',
            meta: 'PyPI · CLI',
            tags: ['Whisper', 'FFmpeg'],
            link: `${GH}/go_subtitle`,
            slug: 'go-subtitle',
            kind: 'repo',
            summary: '基于 OpenAI Whisper 的批量音视频字幕生成命令行工具',
          },
        ],
        awards: ['0.05s 无感热重载', '5 种翻译协议', 'PyPI 发布'],
        footer: '单文件插件 · 确定性清单 · 本地与云端模型无缝接入',
      },
    ],
  },
  en: {
    title: 'Works',
    subtitle: 'Curated Engineering Systems & Optics Publications',
    closeLabel: 'Close dossier',
    openLabel: 'Inspect',
    hint: 'Scroll or use arrow keys to browse collections',
    awardsLabel: 'Focus',
    visitLabel: 'View GitHub repository',
    paperLabel: 'Read on Google Scholar',
    detailPlaceholder: 'Full documentation is maintained in the linked repository or publication record.',
    countLabel: (n) => `${n} entries`,
    sections: [
      {
        id: 'inference',
        no: '01',
        title: 'Inference & Serving',
        tagline: 'Rust · CUDA · vLLM · 8× A100',
        accent: '#e6493b',
        items: [
          {
            name: 'vllm-oxide',
            meta: 'Rust · CUDA',
            tags: ['Candle', 'KV Cache'],
            link: `${GH}/vllm-oxide`,
            slug: 'vllm-oxide',
            kind: 'repo',
            summary: 'Continuous-batching LLM engine with custom CUDA kernels',
          },
          {
            name: 'vllm-dsf-rearguard',
            meta: '8× A100 · 1M',
            tags: ['vLLM', '723 Tests'],
            link: `${GH}/vllm-dsf-rearguard`,
            slug: 'vllm-dsf-rearguard',
            kind: 'repo',
            summary: 'Pinned 1M-context DeepSeek-V4.1-Flash serving adaptation',
          },
        ],
        awards: ['Continuous batching', 'Paged KV cache', '723/723 matrix verified'],
        footer: 'Candle · Custom CUDA kernels · TP4/DP2/EP8 · SHA256 weight verification',
      },
      {
        id: 'agents',
        no: '02',
        title: 'Agent Workflows & Harness',
        tagline: 'Multi-Agent · Evidence-First · MCP',
        accent: '#f0a888',
        items: [
          {
            name: 'dag-skill',
            meta: 'Multi-Agent',
            tags: ['Git', 'DAG'],
            link: `${GH}/dag-skill`,
            slug: 'dag-skill',
            kind: 'repo',
            summary: 'Spec-and-ticket DAG scheduler with isolated agent review',
          },
          {
            name: 'a-share-research-skill',
            meta: 'Python CLI',
            tags: ['Evidence', 'Lineage'],
            link: `${GH}/a-share-research-skill`,
            slug: 'a-share-research-skill',
            kind: 'repo',
            summary: 'Deterministic A-share CLI with full valuation provenance',
          },
          {
            name: 'dsh-plugins',
            meta: 'Cordis · JS',
            tags: ['Isolated', 'Bundles'],
            link: `${GH}/dsh-plugins`,
            slug: 'dsh-plugins',
            kind: 'repo',
            summary: 'Self-contained DSH title-template & video-intake bundles',
          },
          {
            name: 'agent-recipes',
            meta: 'Bun · MCP',
            tags: ['Rules', 'Skills'],
            link: `${GH}/agent-recipes`,
            slug: 'agent-recipes',
            kind: 'repo',
            summary: 'Unified rules, pinned skills, and MCP configs across IDEs',
          },
        ],
        awards: ['Explicit contracts', 'Fail closed', 'Auditable lineage'],
        footer: 'Deterministic CLIs · Isolated ticket agents · Commit-pinned skills · MCP manifests',
      },
      {
        id: 'optics',
        no: '03',
        title: 'Computational Optics',
        tagline: 'OEA · Optics Express · Acta Optica Sinica · J. Microscopy',
        accent: '#cfb487',
        items: [
          {
            name: 'Speckle-Transformer (SpT UNet)',
            meta: 'Opto-Electronic Adv. · 2023',
            tags: ['Scattering', 'Transformer'],
            link: SCHOLAR_PAPER('9yKSN-GCB0IC'),
            slug: 'speckle-transformer',
            kind: 'paper',
            summary: 'Non-local speckle face reconstruction (PCC > 0.989)',
          },
          {
            name: 'SACNN · Sparse Pattern Generalization',
            meta: 'Optics Express · 2021',
            tags: ['Self-Attention', '75× Range'],
            link: SCHOLAR_PAPER('u-x6o8ySG0sC'),
            slug: 'speckle-sacnn',
            kind: 'paper',
            summary: 'One-to-all attention generalizing 75× past memory effect',
          },
          {
            name: 'Aberration-PRDCNN',
            meta: 'J. Microscopy · 2022',
            tags: ['Zernike', 'Phase'],
            link: SCHOLAR_PAPER('d1gkVwhDpl0C'),
            slug: 'aberration-prdcnn',
            kind: 'paper',
            summary: 'Direct high-accuracy aberration inversion & phase recovery',
          },
          {
            name: 'DenseNet Depth-of-Field Extension',
            meta: 'Acta Optica Sinica · 2022',
            tags: ['DenseNet', 'DoF'],
            link: SCHOLAR_PAPER('qjMakFHDy7sC'),
            slug: 'densenet-dof',
            kind: 'paper',
            summary: 'Dense feature reuse extending scattering depth of field',
          },
        ],
        awards: ['Non-local scattering reconstruction', 'Adaptive aberration compensation', '8 peer-reviewed papers'],
        footer: 'Institute of Photonic Chips, USST · Prof. Min Gu’s Group · Deep-learning computational imaging',
      },
      {
        id: 'utilities',
        no: '04',
        title: 'Network & Media Tooling',
        tagline: 'Mihomo · PotPlayer · Whisper · PyPI',
        accent: '#7a92c4',
        items: [
          {
            name: 'clash-pooling',
            meta: '0.05s Reload',
            tags: ['Python', 'Mihomo'],
            link: `${GH}/clash-pooling`,
            slug: 'clash-pooling',
            kind: 'repo',
            summary: 'Exit-IP regional node pools with zero-disconnect reload',
          },
          {
            name: 'any-translate',
            meta: 'PotPlayer',
            tags: ['AngelScript', 'LLM'],
            link: `${GH}/any-translate`,
            slug: 'any-translate',
            kind: 'repo',
            summary: 'Single-file real-time subtitle translator across 5 protocols',
          },
          {
            name: 'go_subtitle',
            meta: 'PyPI · CLI',
            tags: ['Whisper', 'FFmpeg'],
            link: `${GH}/go_subtitle`,
            slug: 'go-subtitle',
            kind: 'repo',
            summary: 'Batch audio & video subtitle generator built on Whisper',
          },
        ],
        awards: ['0.05s hot reload', '5 translation protocols', 'Published on PyPI'],
        footer: 'Single-file plugins · Deterministic manifests · Local & cloud model integration',
      },
    ],
  },
}

export const SECTION_COVERS: Record<string, string> = {}

export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
