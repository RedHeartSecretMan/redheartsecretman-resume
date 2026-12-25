---
title: go_subtitle
year: 2023
role: 作者 · PyPI 开源工具
roleEn: Author · PyPI Open-Source CLI
tags: [Python, Whisper, FFmpeg, PyPI]
tagsEn: [Python, Whisper, FFmpeg, PyPI]
link: https://github.com/RedHeartSecretMan/go_subtitle
---

从音频或视频批量生成字幕的开源 CLI 工具，基于 OpenAI Whisper 二次开发，兼容大部分原生 Whisper 参数，已以 `go-subtitle` 发布至 PyPI。

```shell
pip install -U go_subtitle
go_subtitle -i ./data -o ./data/result -mn large --threads 4
```

支持按目录批量扫描音视频、自由选择模型尺寸、指定 CPU 线程数以及直接翻译输出英文字幕。

<!-- lang:en -->

An open-source batch audio and video subtitle generator built on OpenAI Whisper with Whisper-compatible CLI options, published on PyPI as `go-subtitle`.

```shell
pip install -U go_subtitle
go_subtitle -i ./data -o ./data/result -mn large --threads 4
```

Supports recursive directory batching, selectable model sizes, configurable CPU threading, and direct English subtitle translation.
