---
title: a-share-research-skill
year: 2026
role: 作者 · 证据优先研究 CLI
roleEn: Author · Evidence-First Research CLI
tags: [Python, Agent Skill, 数据谱系, A股]
tagsEn: [Python, Agent Skill, Provenance, A-Share]
link: https://github.com/RedHeartSecretMan/a-share-research-skill
---

让每个研究数字都带着证券身份、观测时点、来源与计算谱系的 A 股研究 Skill。它将自然语言问题路由到确定性 Python CLI，由 CLI 返回版本化 JSON，再由 Agent 汇总为可核验的研究材料。

2026 年 8 月启动，历经 7 个公开版本（P0 / installed 配置 77 项测试全部通过）。

## 核心能力

- **二维能力路由与共享契约**：以统一 `run --request` 入口驱动共享的 `evidence / result` 契约，覆盖 A 股单证券研究路径、`market_overview_research@2.0` 固定清单与 ETF 基础行情。
- **失败关闭的身份校验**：名称、简称与裸代码仅作线索；遇到证券身份歧义或交易所冲突时立即失败关闭，绝不猜代码。
- **诚实的数据源边界**：数据源失败时不静默切换，也不会改写为“没有记录”；可选由环境驱动的 Tushare 能力探测，并将全市场筛选明确标记为 `unsupported` 拒绝执行。
- **显式可信分级**：结果严格区分 `supported`、`limited` 与 `blocked`，完整保留口径冲突、覆盖度与计算谱系。

<!-- lang:en -->

An evidence-first A-share research skill that attaches security identity, as-of date, source provenance, and calculation lineage to every figure. Natural-language queries are routed to a deterministic Python CLI emitting versioned JSON, which the agent synthesizes into auditable research notes.

Started in August 2026 and actively shipped across seven releases (77 P0/installed tests passing).

## Capabilities

- **Two-Dimensional Routing & Shared Contracts**: Drives A-share single-security research, the pinned `market_overview_research@2.0` manifest, and ETF market snapshots through shared `evidence / result` contracts.
- **Fail-Closed Identity Resolution**: Treats names, aliases, and bare codes as hints only—failing closed immediately on ambiguity or exchange conflicts.
- **Honest Source Boundaries**: Never silently falls back when a data source fails or rewrites missing feeds as "no record"; supports environment-driven Tushare probing while explicitly rejecting deferred whole-market screening (`unsupported`) before I/O.
- **Explicit Confidence States**: Classifies every output as `supported`, `limited`, or `blocked`, preserving conflicts, coverage bounds, and full valuation lineage.
