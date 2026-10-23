import { motion } from 'framer-motion'
import { SOCIAL_ICONS } from './SocialIcons'
import { FOCUS_POINTS } from '../data/focusPoints'

const GH = 'https://github.com/RedHeartSecretMan'

const SOCIAL_LINKS = [{ id: 'github', label: 'GitHub', href: GH }]

// 履历数据（双语）。工作经历与教育信息来自个人简历，开源项目链接到公开仓库。
interface ResumeGroup {
  heading?: string
  sub?: string
  link?: string
  items?: string[]
  links?: { id: string; label: string; href: string }[]
}
interface ResumeEntry {
  period: string
  place: string
  role?: string
  points?: string[]
  groups?: ResumeGroup[]
}
const RESUME: Record<'en' | 'zh', { title: string; entries: ResumeEntry[] }> = {
  en: {
    title: 'Résumé',
    entries: [
      {
        period: 'Past year · Present',
        place: 'Iluvatar · 天数智芯',
        role: 'AI application test engineer · Model serving',
        points: [
          'Develop model application tests for LLM serving, covering installation, compatibility, correctness, performance, and regression workflows',
          'Work across vLLM, CUDA, model runtimes, and heterogeneous accelerator environments; turn failure evidence into repeatable cases and reports',
        ],
        groups: [{ heading: 'Model application testing', sub: 'vLLM · CUDA · Python · CI', }],
      },
      {
        period: '2023 – 2025',
        place: '智慧交通 AI 产品化',
        role: 'Algorithm engineer · Shanghai Tuli Information Technology',
        points: [
          'Built and productized a license-plate restructuring system: hybrid end-to-end and structured recognition reached 97.89% accuracy and supported multi-camera edge deployment',
          'Developed a traffic-domain VLM with Qwen-VL, VideoMAE features, SFT data, and vLLM + AWQ serving; the pilot supported traffic event reasoning in Nanjing',
        ],
        groups: [{ heading: 'Representative projects', sub: 'Computer vision · VLM · TensorRT · Docker' }],
      },
      {
        period: '2020 – 2023',
        place: '光子芯片研究院 · 上海理工大学',
        role: 'Research assistant · MSc in Electronic Information',
        points: [
          'Researched deep-learning reconstruction for scattering imaging and adaptive aberration compensation, combining self-attention with lightweight Transformer architectures',
          'Contributed to eight papers and developed a strong foundation in image processing, model training, and research communication',
        ],
        groups: [{ heading: 'Shanghai University of Technology', sub: 'GPA 3.63 · Optics · Deep learning' }],
      },
      {
        period: '2016 – 2023',
        place: 'Education & foundations',
        role: 'MSc Electronic Information · BEng Measurement & Control',
        points: [
          'Master’s at Shanghai University of Technology (2020–2023), GPA 3.63; Bachelor’s at Jiangxi University of Science and Technology (2016–2020), GPA 3.41',
          'Core study: digital image processing, machine learning, automatic control, signal systems, data communication, and sensor technology',
        ],
        groups: [{ heading: '中国智能制造挑战赛华东赛区一等奖', sub: '2019 · 总分第二' }],
      },
      {
        period: '2024 – Present',
        place: 'Open-source systems & tooling',
        role: 'Independent builder · AI infrastructure',
        points: [
          'Build public tools around inference systems, evidence-first research, media automation, and multi-agent workflows',
          'Use Rust, Python, CUDA, React, and TypeScript to make experiments easier to reproduce and inspect',
        ],
        groups: [
          {
            heading: 'vllm-oxide',
            sub: 'Rust · CUDA',
            link: `${GH}/vllm-oxide`,
            items: [
              'LLM inference engine experiments with continuous batching, paged KV cache, prefix caching, and reference-checked correctness',
            ],
          },
          {
            heading: 'Agent Skills',
            sub: 'Python · Git · deterministic workflows',
            link: `${GH}/a-share-research-skill`,
            items: [
              'Evidence-first research and DAG execution tools with explicit contracts, failure boundaries, and reviewable outputs',
            ],
            links: SOCIAL_LINKS,
          },
        ],
      },
    ],
  },
  zh: {
    title: 'Résumé',
    entries: [
      {
        period: '过去一年 · 至今',
        place: '天数智芯 · Iluvatar',
        role: 'AI 应用测试开发工程师 · 模型服务',
        points: [
          '负责大模型应用测试开发，覆盖安装部署、依赖兼容、结果正确性、性能回归与问题复现等流程',
          '围绕 vLLM、CUDA、模型运行时和异构加速环境沉淀可重复测试用例，把失败证据整理为可审查的测试报告',
        ],
        groups: [{ heading: '模型应用测试', sub: 'vLLM · CUDA · Python · CI' }],
      },
      {
        period: '2023 – 2025',
        place: '智慧交通 AI 产品化',
        role: '算法工程师 · 上海图丽信息技术有限公司',
        points: [
          '构建并产品化车牌结构化重塑系统，端到端识别与结构化识别结合，车牌识别率达到 97.89%，支持边缘多路实时部署',
          '基于 Qwen-VL、VideoMAE、SFT 数据与 vLLM + AWQ 研发交通垂域 VLM，在南京完成交通事件推理试点',
        ],
        groups: [{ heading: '代表项目', sub: '计算机视觉 · VLM · TensorRT · Docker' }],
      },
      {
        period: '2020 – 2023',
        place: '光子芯片研究院 · 上海理工大学',
        role: '研究员助理 · 电子信息硕士',
        points: [
          '研究基于深度学习的散射成像重构与自适应像差补偿，结合自注意力和轻量化 Transformer 设计网络结构',
          '参与发表 8 篇论文，形成图像处理、模型训练与科研表达的系统能力',
        ],
        groups: [{ heading: '上海理工大学', sub: 'GPA 3.63 · 光学 · 深度学习' }],
      },
      {
        period: '2016 – 2023',
        place: '教育经历与工程基础',
        role: '电子信息硕士 · 测控技术与仪器本科',
        points: [
          '上海理工大学电子信息硕士（2020–2023，GPA 3.63），江西理工大学测控技术与仪器本科（2016–2020，GPA 3.41）',
          '主修数字图像处理、机器学习、自动控制、信号与系统、数据通信、传感器技术等课程',
        ],
        groups: [{ heading: '中国智能制造挑战赛华东四赛区一等奖', sub: '2019 · 总分第二' }],
      },
      {
        period: '2024 – 至今',
        place: '开源系统与工具',
        role: '独立开发 · AI 基础设施',
        points: [
          '围绕推理系统、证据优先研究、音视频自动化和多 Agent 工作流持续构建公开工具',
          '使用 Rust、Python、CUDA、React 和 TypeScript，让实验更易复现、检查和分享',
        ],
        groups: [
          {
            heading: 'vllm-oxide',
            sub: 'Rust · CUDA',
            link: `${GH}/vllm-oxide`,
            items: [
              '实现连续批处理、分页 KV Cache、前缀缓存等大模型推理实验，并以参考实现对照验证正确性',
            ],
          },
          {
            heading: 'Agent Skills',
            sub: 'Python · Git · 确定性工作流',
            link: `${GH}/a-share-research-skill`,
            items: [
              '构建证据优先研究与 DAG 执行工具，强调显式契约、失败边界和可审查输出',
            ],
            links: SOCIAL_LINKS,
          },
        ],
      },
    ],
  },
}

// 履历条目依次对应 glb 里的聚焦锚点（相机停靠点），顺序须与 entries 一致。
const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Group({ group }: { group: ResumeGroup }) {
  const heading = group.link ? (
    <a className="about-link" href={group.link} target="_blank" rel="noopener noreferrer">
      {group.heading}
    </a>
  ) : (
    <span>{group.heading}</span>
  )

  return (
    <motion.div className="tl-group" variants={itemV}>
      <div className="tl-group-head">
        {heading}
        {group.sub && <span className="tl-group-sub">{group.sub}</span>}
      </div>
      {group.items && (
        <ul className="tl-points">
          {group.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
      {group.links && (
        <div className="tl-logos">
          {group.links.map((l) => {
            const Icon = SOCIAL_ICONS[l.id as keyof typeof SOCIAL_ICONS]
            return (
              <a
                key={l.id}
                className="tl-logo"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                title={l.label}
              >
                <Icon />
              </a>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.groups && entry.groups.map((g, i) => <Group key={i} group={g} />)}
      </div>
    </motion.div>
  )
}

export default function Resume({ lang }: { lang: 'en' | 'zh' }) {
  const data = RESUME[lang]
  return (
    <section className="resume" lang={lang}>
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {data.title}
      </motion.h2>
      <div className="timeline">
        {data.entries.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
    </section>
  )
}
