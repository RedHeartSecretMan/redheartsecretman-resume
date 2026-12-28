import { FOCUS_POINTS } from '../data/focusPoints'
import { useStore, type Lang } from '../store'
import { glideToChapter } from '../utils/scrollGlide'

interface LedgerRow {
  label: string
  detail: string
}

interface ResumeEntry {
  roman: string
  period: string
  place: string
  role: string
  points: string[]
  ledgerTitle: string
  ledger: LedgerRow[]
  tags: string[]
}

const RESUME: Record<Lang, { title: string; entries: ResumeEntry[] }> = {
  en: {
    title: 'Résumé',
    entries: [
      {
        roman: 'I',
        period: 'Past year — Present',
        place: 'Iluvatar CoreX · 天数智芯',
        role: 'AI Application Test Engineer · LLM Serving',
        points: [
          'Own end-to-end LLM serving verification covering pinned deployment, numerical parity, and throughput regression.',
          'Build repeatable verification workflows across vLLM, CUDA, and heterogeneous accelerators, turning serving failures into minimal reproducers.',
        ],
        ledgerTitle: 'Highlighted Practice',
        ledger: [
          { label: 'vllm-dsf-rearguard · Cluster Serving', detail: '8× A100 · 1M Context · GPQA 91.54%' },
        ],
        tags: ['vLLM', 'CUDA', 'Python', 'Heterogeneous Accelerators'],
      },
      {
        roman: 'II',
        period: '2023 — 2025',
        place: 'Shanghai Tuli Tech',
        role: 'Algorithm Engineer · Intelligent Transportation AI',
        points: [
          'Productized a hybrid end-to-end and structured license-plate pipeline deployed on multi-camera TensorRT & Docker edge nodes.',
          'Built a traffic-domain VLM combining Qwen-VL, VideoMAE temporal features, and vLLM + AWQ serving.',
        ],
        ledgerTitle: 'Key Deliverables',
        ledger: [
          { label: 'License-Plate Restructuring System', detail: '97.89% Accuracy · TensorRT Edge' },
          { label: 'Traffic Event VLM', detail: 'Qwen-VL · VideoMAE · Nanjing Pilot' },
        ],
        tags: ['TensorRT', 'Qwen-VL', 'VideoMAE', 'vLLM + AWQ', 'Docker'],
      },
      {
        roman: 'III',
        period: '2020 — 2023',
        place: 'Institute of Photonic Chips · USST',
        role: 'Research Assistant · Prof. Min Gu’s Group · Computational Optics',
        points: [
          'Researched deep-learning reconstruction through strong scattering media and single-shot adaptive aberration compensation.',
          'Co-authored 8 peer-reviewed papers spanning speckle imaging, optical memory-effect extension, and phase retrieval.',
        ],
        ledgerTitle: 'Selected Publications',
        ledger: [
          { label: 'SpT-UNet · Speckle Face Reconstruction', detail: 'OEA 2023 · PCC > 0.989 · 2nd' },
          { label: 'SACNN · 75× Memory-Effect Range', detail: 'Optics Express 2021 · 3rd' },
          { label: 'PRDCNN · Noise-Robust Phase Retrieval', detail: 'J. Microscopy 2022 · 2nd' },
          { label: 'DenseNet · Extended Depth of Field', detail: 'Acta Opt. Sin. 2022 · 3rd' },
        ],
        tags: ['Scattering Imaging', 'Zernike Phase', 'SpT-UNet', 'PRDCNN'],
      },
      {
        roman: 'IV',
        period: '2016 — 2023',
        place: 'Academic Foundations',
        role: 'MSc Electronic Information · BEng Measurement & Control',
        points: [
          'Coursework and lab training across digital image processing, machine learning, automatic control, and signals & systems.',
        ],
        ledgerTitle: 'Degrees & Honors',
        ledger: [
          { label: 'USST · MSc Electronic Information', detail: '2020–2023 · GPA 3.63' },
          { label: 'JXUST · BEng Measurement & Control', detail: '2016–2020 · GPA 3.41' },
          { label: 'China Intelligent Manufacturing Challenge', detail: '2019 · East China 1st Prize' },
        ],
        tags: ['Image Processing', 'Machine Learning', 'Control Systems', 'Signals & Systems'],
      },
      {
        roman: 'V',
        period: '2024 — Present',
        place: 'Independent Open-Source Systems',
        role: 'Independent Author · Inference & Agent Tooling',
        points: [
          'Develop open-source LLM inference runtimes and verifiable multi-agent workflows anchored in pinned versions and explicit contracts.',
        ],
        ledgerTitle: 'Core Directions',
        ledger: [
          { label: 'vllm-oxide · Rust Inference Engine', detail: 'Candle · Paged KV · 115.82 tok/s' },
          { label: 'Agent Workflows & Research Tooling', detail: 'Git DAG · A-Share CLI · Cross-IDE Sync' },
        ],
        tags: ['Rust', 'CUDA', 'Python', 'TypeScript', 'Multi-Agent'],
      },
    ],
  },
  zh: {
    title: '履历',
    entries: [
      {
        roman: 'I',
        period: '过去一年 — 至今',
        place: '天数智芯 · Iluvatar CoreX',
        role: 'AI 应用测试开发工程师 · 大模型推理服务',
        points: [
          '负责大模型推理服务的全链路验证，覆盖版本锁定部署、数值对齐与吞吐回归。',
          '面向 vLLM、CUDA 与异构加速栈建设自动化验证流程，将异常问题收口为可复现用例。',
        ],
        ledgerTitle: '代表实践',
        ledger: [
          { label: 'vllm-dsf-rearguard · 集群部署与验证', detail: '8× A100 · 1M 上下文 · GPQA 91.54%' },
        ],
        tags: ['vLLM', 'CUDA', 'Python', '异构加速'],
      },
      {
        roman: 'II',
        period: '2023 — 2025',
        place: '上海图丽信息技术',
        role: '算法工程师 · 智慧交通视觉与多模态',
        points: [
          '设计并产品化端到端与结构化融合的车牌重塑流水线，基于 TensorRT 与 Docker 实现多路边缘实时部署。',
          '结合 Qwen-VL、VideoMAE 时序特征与 vLLM + AWQ 研发交通视觉语言模型，支撑南京交通事件推理试点。',
        ],
        ledgerTitle: '核心交付',
        ledger: [
          { label: '车牌结构化重塑系统', detail: '准确率 97.89% · TensorRT 边缘部署' },
          { label: '交通事件视觉语言模型', detail: 'Qwen-VL · VideoMAE · 南京试点落地' },
        ],
        tags: ['TensorRT', 'Qwen-VL', 'VideoMAE', 'vLLM + AWQ', 'Docker'],
      },
      {
        roman: 'III',
        period: '2020 — 2023',
        place: '光子芯片研究院 · 上海理工大学',
        role: '研究助理 · 顾敏院士团队 · 计算光学',
        points: [
          '开展强散射介质深度学习重构与单帧自适应像差补偿研究，探索非局域注意力在光学逆问题中的应用。',
          '累计发表 8 篇同行评审论文，覆盖散斑人脸重建、光学记忆效应拓展与波前相位恢复。',
        ],
        ledgerTitle: '代表论文',
        ledger: [
          { label: 'SpT-UNet · 散斑人脸重建', detail: 'OEA 2023 · PCC > 0.989 · 二作' },
          { label: 'SACNN · 75× 记忆效应突破', detail: 'Optics Express 2021 · 三作' },
          { label: 'PRDCNN · 抗噪像差反演', detail: 'J. Microscopy 2022 · 二作' },
          { label: 'DenseNet · 散射景深拓展', detail: '光学学报 2022 · 三作' },
        ],
        tags: ['散射成像', 'Zernike 相位', 'SpT-UNet', 'PRDCNN'],
      },
      {
        roman: 'IV',
        period: '2016 — 2023',
        place: '教育背景',
        role: '电子信息硕士 · 测控技术与仪器本科',
        points: [
          '主修数字图像处理、机器学习、自动控制与信号系统，打下算法研发与工程实验基础。',
        ],
        ledgerTitle: '学位与荣誉',
        ledger: [
          { label: '上海理工大学 · 电子信息硕士', detail: '2020–2023 · GPA 3.63' },
          { label: '江西理工大学 · 测控技术与仪器本科', detail: '2016–2020 · GPA 3.41' },
          { label: '中国智能制造挑战赛 · 华东四赛区一等奖', detail: '2019 · 总分第二' },
        ],
        tags: ['数字图像处理', '机器学习', '自动控制', '信号与系统'],
      },
      {
        roman: 'V',
        period: '2024 — 至今',
        place: '独立开源工程',
        role: '开源作者 · 推理引擎与 Agent 工具链',
        points: [
          '围绕大模型推理与 Agent 工具链持续开源，强调版本锁定、显式接口契约与可复现验证。',
        ],
        ledgerTitle: '代表方向',
        ledger: [
          { label: 'vllm-oxide · Rust 推理引擎', detail: 'Candle · 分页 KV Cache · 115.82 token/s' },
          { label: 'Agent 工作流与研究工具', detail: 'Git DAG · 确定性 A 股 CLI · 跨端配置同步' },
        ],
        tags: ['Rust', 'CUDA', 'Python', 'TypeScript', '多 Agent'],
      },
    ],
  },
}

function Entry({
  entry,
  index,
  isActive,
}: {
  entry: ResumeEntry
  index: number
  isActive: boolean
}) {
  return (
    <article
      className={`tl-entry${isActive ? ' is-active' : ''}`}
      data-point={FOCUS_POINTS[index]}
      data-chapter={index}
    >
      <button
        type="button"
        className="tl-dot-btn"
        onClick={() => glideToChapter(index)}
        aria-label={`${entry.roman} ${entry.place}`}
      >
        <span className="tl-dot" aria-hidden="true" />
      </button>

      {/* Matte obsidian linen folio dossier card — disciplined 3-zone hierarchy */}
      <div
        className="tl-card"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a, button')) return
          if (!isActive) glideToChapter(index)
        }}
      >
        <div className="tl-card-folio">
          <span className="tl-roman">{entry.roman}</span>
          <span className="tl-folio-sep" aria-hidden="true" />
          <span className="tl-period">{entry.period}</span>
        </div>

        <h3 className="tl-place">{entry.place}</h3>
        <div className="tl-role">{entry.role}</div>

        <ul className="tl-points">
          {entry.points.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>

        <div className="tl-card-meta">
          <div className="tl-ledger">
            <div className="tl-ledger-title">{entry.ledgerTitle}</div>
            <ul className="tl-pub-list">
              {entry.ledger.map((row, i) => (
                <li key={i} className="tl-pub-row">
                  <span className="tl-pub-title">{row.label}</span>
                  <span className="tl-pub-meta">{row.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="tl-tags" aria-label="Technologies">
            {entry.tags.map((tag) => (
              <span key={tag} className="tl-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Resume({ lang }: { lang: Lang }) {
  const activeChapter = useStore((s) => s.activeChapter)
  const data = RESUME[lang]

  return (
    <section id="resume" className="resume" lang={lang} aria-labelledby="resume-heading">
      <div className="resume-head">
        <h2 id="resume-heading" className="resume-title">
          {data.title}
        </h2>
      </div>

      <div className="timeline">
        {data.entries.map((entry, index) => (
          <Entry
            key={FOCUS_POINTS[index]}
            entry={entry}
            index={index}
            isActive={activeChapter === index}
          />
        ))}
      </div>
    </section>
  )
}
