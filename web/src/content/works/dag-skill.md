---
title: dag-skill
year: 2026
role: 作者 · 多 Agent 依赖图调度
roleEn: Author · Multi-Agent DAG Orchestration
tags: [Python, Multi-Agent, Git, DAG]
tagsEn: [Python, Multi-Agent, Git, DAG]
link: https://github.com/RedHeartSecretMan/dag-skill
---

在 Git 项目中协调执行已批准的 Spec-and-Ticket 依赖图。Coordinator Agent 负责调度、验收与集成；每个 Execution Agent 一次只认领一个 Ticket，在隔离工作区独立完成实现、验证、重新评审与有界返工。

2026 年 8 月启动，已连续发布 11 个版本。

## 设计要点

- **唯一确定性索引**：以 `.dag/definition-index.json` 作为 DAG 定义真源，由内置校验脚本确定性检查依赖环、前置关系与字段契约。
- **零偏见独立评审**：每个新候选提交均触发全新上下文的独立证据审查，避免带着历史修改惯性合并代码。
- **安全并发集成**：集成分支通过 compare-and-swap 推进并独立回读核对，杜绝静默覆盖与脏合并。
- **显式终止契约**：Execution Agent 仅返回 `Ready for Acceptance`、`Needs Decision`、`Externally Blocked` 三种明确状态。

<!-- lang:en -->

Coordinates approved Spec-and-Ticket dependency graphs inside Git repositories. A Coordinator Agent manages scheduling, acceptance, and integration while each Execution Agent owns a single Ticket end-to-end—from implementation and verification through fresh review and bounded rework.

Started in August 2026 with eleven tagged releases.

## Design Highlights

- **Deterministic Index**: Uses `.dag/definition-index.json` as the single source of truth validated by built-in scripts for acyclicity and schema contracts.
- **Fresh Independent Review**: Every new candidate commit triggers an unbiased, evidence-aware review before integration.
- **Safe Integration**: Integration branches advance via compare-and-swap with independent read-back verification.
- **Explicit Termination States**: Execution Agents terminate strictly in `Ready for Acceptance`, `Needs Decision`, or `Externally Blocked`.
