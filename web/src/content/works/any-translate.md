---
title: any-translate
year: 2026
role: 作者 · PotPlayer 实时字幕翻译
roleEn: Author · PotPlayer Real-Time Translation
tags: [AngelScript, LLM, PotPlayer, 字幕]
tagsEn: [AngelScript, LLM, PotPlayer, Subtitles]
link: https://github.com/RedHeartSecretMan/any-translate
---

面向 PotPlayer 的单文件 AngelScript 实时字幕翻译插件（**237 项自动化测试全部通过**：231 项契约测试 + 6 项静态检查）。零外部常驻进程，直接放入插件目录即可接入任意 LLM 或自定义 JSON 翻译接口。

## 核心能力

- **5 类协议与 17 项预设**：内置 OpenAI 兼容、Anthropic、Gemini、Ollama 与自定义 JSON 五种协议适配器，提供 17 个主流服务商预设及登录自检、最小请求体降级。
- **上下文与术语控制**：支持 `split / block / turns` 三种上下文窗口模式、UTF-8 字节预算、自定义术语表、源语言归一化与简繁直转修正。
- **播放级容错与缓存**：内置 LRU 64 条 / 10 分钟 TTL 缓存、413 超长无上下文降级、408 / 网络抖动短重试与输出质量门禁。

<!-- lang:en -->

A single-file AngelScript real-time subtitle translation plugin for PotPlayer (**237 automated tests passing**: 231 contract + 6 static checks). Drops straight into PotPlayer with zero external daemons.

## Key Capabilities

- **5 Protocol Adapters & 17 Presets**: Native adapters for OpenAI-compatible, Anthropic, Gemini, Ollama, and custom JSON endpoints with 17 provider presets, self-check diagnostics, and minimal-payload fallback.
- **Context & Terminology Control**: Supports `split / block / turns` context modes, UTF-8 byte budgets, custom glossaries, source-language normalization, and Traditional/Simplified script handling.
- **Playback-Grade Resilience**: Includes a 64-entry / 10-minute TTL LRU cache, HTTP 413 context-free fallback, short network retries, and output quality gates.
