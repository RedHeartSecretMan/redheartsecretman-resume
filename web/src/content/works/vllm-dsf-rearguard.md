---
title: vllm-dsf-rearguard
year: 2026
role: 作者 · 8× A100 1M 上下文适配
roleEn: Author · 8× A100 1M Context Serving
tags: [Python, vLLM, 8× A100, 模型服务]
tagsEn: [Python, vLLM, 8x A100, Model Serving]
link: https://github.com/RedHeartSecretMan/vllm-dsf-rearguard
---

面向 **8× A100 SXM4 80GB / NVSwitch** 节点的 DeepSeek-V4.1-Flash-1017 固定版本适配与可复现验证工程。默认采用 TP4 / DP2 / EP8 并行配置支持 **1M 上下文**，提供 OpenAI 兼容 Chat Completions 与 Responses 接口。

## 实测验证证据

| 验证项 | 实测结果 |
| --- | --- |
| 配置矩阵测试 | 9 种配置下 **723 / 723** 项适用用例全部通过 |
| 困惑度回归 | 完成 **1,206** 个全模型 PPL 窗口，token PPL 稳定在 `2.7704–2.7743` |
| GPQA Diamond | 4 次独立评测平均准确率 **91.54%** |
| 1M 持续压测 | 30 分钟内 **7,940 / 7,940** 个请求全部成功完成 |

## 工程守卫机制

- **全量 SHA256 权重校验**：启动监听前重新校验约 510 GB 本地权重分片，杜绝静默截断或版本漂移。
- **按 Digest 锁定构建**：固定基础镜像与轻量适配层，隔离上游快速变动带来的依赖兼容风险。
- **公开性能矩阵**：完整公开 0.90 / 0.925 / 0.95 三档显存配置在 262K、524K 与 1M 上下文下的实测吞吐与延迟数据。

<!-- lang:en -->

Pinned serving adaptation and evidence-based validation suite for DeepSeek-V4.1-Flash-1017 on **8× A100 SXM4 80GB / NVSwitch** nodes. Defaults to TP4 / DP2 / EP8 parallelism for **1M-token context** across OpenAI-compatible Chat Completions and Responses APIs.

## Verification Evidence

| Check | Measured Result |
| --- | --- |
| Configuration Matrix | **723 / 723** applicable tests passed across 9 configurations |
| Perplexity Windows | **1,206** full-model windows (`2.7704–2.7743` token PPL) |
| GPQA Diamond | **91.54%** mean accuracy across four runs |
| Sustained 1M Load | **7,940 / 7,940** requests completed over 30 minutes |

## Guarded Serving Mechanics

- **Full SHA256 Weight Verification**: Re-validates ~510 GB of local shards before binding `127.0.0.1:6789` to prevent silent corruption.
- **Digest-Pinned Container Builds**: Isolates model adaptations from fast-moving upstream runtime drift.
- **Public Performance Ledger**: Publishes repeatable benchmarks across 262K, 524K, and 1M contexts at 0.90, 0.925, and 0.95 memory utilization.
