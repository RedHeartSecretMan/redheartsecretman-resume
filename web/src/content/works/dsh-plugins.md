---
title: dsh-plugins
year: 2026
role: 作者 · DeepSeek Harness 插件目录
roleEn: Author · DeepSeek Harness Plugins
tags: [JavaScript, Cordis, Bundles, Harness]
tagsEn: [JavaScript, Cordis, Bundles, Harness]
link: https://github.com/RedHeartSecretMan/dsh-plugins
---

DeepSeek Harness 自包含插件目录，每个插件零共享运行时、独立打包安装，避免插件间耦合与升级连带风险。

## 收录插件

- **session-title-template**：提供四标签页命名设置与 `/title` 记录行；通过 512 → 1024 → 2048 递增预算探测角色支持情况，并提供 `forceRoleless` 模式兼容忽略 system/developer 角色的推理接口。
- **session-video-intake**：视频输入适配插件，在请求前探测模型多模态能力并完成媒体格式预处理。

<!-- lang:en -->

A self-contained plugin catalog for DeepSeek Harness. Every bundle ships independently with zero shared runtime dependencies.

## Included Bundles

- **session-title-template**: Four-tab naming controls and `/title` transcript rows, equipped with a 512 → 1024 → 2048 output-token role-probe budget ladder and explicit `forceRoleless` delivery mode for reasoning endpoints that drop system/developer roles.
- **session-video-intake**: Capability-aware video intake adapter that inspects model support and preprocesses video payloads cleanly before inference.
