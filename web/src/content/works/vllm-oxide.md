---
title: vllm-oxide
year: 2026
role: 作者 · 推理引擎
roleEn: Author · Inference Engine
tags: [Rust, CUDA, Candle, LLM 推理]
tagsEn: [Rust, CUDA, Candle, LLM Inference]
link: https://github.com/RedHeartSecretMan/vllm-oxide
---

用 Rust 写的大语言模型推理引擎，基于 [Candle](https://github.com/huggingface/candle) 和自定义 CUDA kernel，架构参考 nano-vllm 与 vLLM。2026 年 7 月开始，近 300 次提交，正式版已发布。

## 支持范围

| 方面 | 内容 |
| --- | --- |
| 模型与执行 | Qwen3-0.6B、BF16、单张 CUDA GPU、同步离线生成 |
| 请求处理 | 连续批处理、分块预填充、稳定请求 ID、按输入顺序返回 |
| KV Cache | 分页存储、共享前缀缓存、写时复制、重算抢占 |
| 采样 | greedy、temperature、top-k、top-p、惩罚项、EOS 与长度停止 |

## 实测与验证

在固定的 RTX 4080 / WSL2 负载下，中位解码吞吐为单请求 **29.76 token/s**、四请求 **115.82 token/s**。该数据仅代表该硬件与固定负载下的实测结果，不表示与 vLLM 性能持平。

数值、行为和 CUDA 公共接口均与参考实现对照验证；GitHub CI 覆盖编译、格式、Clippy、Rust 测试与依赖检查。

<!-- lang:en -->

An open-source LLM inference engine written in Rust on top of [Candle](https://github.com/huggingface/candle) and custom CUDA kernels, inspired by nano-vllm and vLLM. Started in July 2026 with nearly 300 commits and a stable release published.

## Capabilities

| Area | Scope |
| --- | --- |
| Model & Execution | Qwen3-0.6B, BF16, single CUDA GPU, synchronous offline generation |
| Scheduling | Continuous batching, chunked prefill, stable request IDs, input-order output |
| KV Cache | Paged storage, shared prefix caching, copy-on-write, recomputation preemption |
| Sampling | Greedy, temperature, top-k, top-p, penalties, EOS & max-length stopping |

## Benchmarks & Verification

On a fixed RTX 4080 / WSL2 workload, median decode throughput reaches **29.76 token/s** (single request) and **115.82 token/s** (four concurrent requests). These figures characterize that specific setup and are not claims of parity with vLLM.

Numerics, scheduling behavior, and public CUDA interfaces are cross-checked against reference implementations; GitHub CI enforces builds, formatting, Clippy, Rust tests, and dependency checks.
