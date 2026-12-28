---
title: agent-recipes
year: 2026
role: 作者 · 跨端 Agent 工程配置
roleEn: Author · Cross-Agent Configuration
tags: [TypeScript, Bun, Skills, MCP]
tagsEn: [TypeScript, Bun, Skills, MCP]
link: https://github.com/RedHeartSecretMan/agent-recipes
---

在单一仓库中统一维护个人全局 `AGENTS.md` 工程规则、commit 级版本锁定 Skills 与 MCP 声明配置，并一键同步到 **Codex、Claude、DSH 与 Cursor** 等多端环境。

## 核心特性

- **跨平台 Bun + TypeScript 安装器**：提供 `setup` 与 Windows `setup.cmd`，在 macOS、Linux 与 Windows 上仅依赖 Git 与 Bun。
- **包级 Skill 管理**：支持 `list / add / set / update / remove`、JSON 清单与 JSON Pointer 选择器，并复用按 commit 建立的本地 Git 缓存跳过未变化目录。
- **统一工程原则与 MCP 清单**：在 `AGENTS.md` 中统一维护工程实践、文档撰写与会话命名规范，并在 `mcps.json` 中声明 Context7、Exa、GitHub 与 Playwright 服务。

<!-- lang:en -->

A single version-controlled repository maintaining global `AGENTS.md` engineering principles, commit-pinned Skills, and declarative MCP manifests synced across **Codex, Claude, DSH, and Cursor**.

## Highlights

- **Cross-Platform Bun + TypeScript Setup**: Provides a Bun + TypeScript installer (`setup` and `setup.cmd`) requiring only Git and Bun across macOS, Linux, and Windows.
- **Package-Level Skill Management**: Supports `list / add / set / update / remove` with JSON Pointer selectors and per-commit local Git caching to skip unchanged directories.
- **Unified Rules & MCP Registry**: Maintains engineering, documentation, and session-naming rules in `AGENTS.md` alongside declarative `mcps.json` entries for Context7, Exa, GitHub, and Playwright.
