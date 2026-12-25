---
title: dsh-plugins
year: 2026
role: 作者 · DeepSeek Harness 插件目录
roleEn: Author · DeepSeek Harness Plugins
tags: [JavaScript, Cordis, Bundles, Harness]
tagsEn: [JavaScript, Cordis, Bundles, Harness]
link: https://github.com/RedHeartSecretMan/dsh-plugins
---

DeepSeek Harness 自包含插件目录，已发布 11 个独立版本（最新 `session-title-template`）。每个插件零共享运行时、独立打包安装，避免插件间耦合与升级连带风险。

## 收录插件

- **session-title-template**：提供四标签页命名设置与 `/title` 记录行；内置 512 → 1024 → 2048 梯度预算的角色探测阶梯与显式 `forceRoleless` 模式，兼容会丢弃 system/developer 角色的推理路由。
- **session-video-intake**：面向模型多模态能力的视频输入适配插件，在进入对话前完成能力探测与媒体格式预处理。

<!-- lang:en -->

A self-contained plugin catalog for DeepSeek Harness spanning 11 independent releases (latest `session-title-template`). Every bundle ships independently with zero shared runtime dependencies.

## Included Bundles

- **session-title-template**: Four-tab naming controls and `/title` transcript rows, equipped with a 512 → 1024 → 2048 output-token role-probe budget ladder and explicit `forceRoleless` delivery mode for reasoning endpoints that drop system/developer roles.
- **session-video-intake**: Capability-aware video intake adapter that inspects model support and preprocesses video payloads cleanly before inference.
