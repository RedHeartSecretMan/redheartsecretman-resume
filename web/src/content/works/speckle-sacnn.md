---
title: SACNN · 稀疏散斑泛化重构
year: 2021
role: 光子芯片研究院 · Optics Express
roleEn: Institute of Photonic Chips · Optics Express
tags: [Optics Express, 自注意力, 泛化重构, 记忆效应]
tagsEn: [Optics Express, Self-Attention, Generalization, Memory Effect]
link: https://scholar.google.com/citations?view_op=view_citation&hl=zh-CN&user=DSZT_oUAAAAJ&citation_for_view=DSZT_oUAAAAJ:u-x6o8ySG0sC
---

发表于光学领域经典期刊 **Optics Express** 2021 年第 29 卷第 22 期的散射成像论文（第 3 作者），是王昊 Google Scholar 主页上被引次数最高的代表作之一，系统研究了深度网络在散斑特征提取中的泛化能力。

- **完整题目**：High-generalization deep sparse pattern reconstruction: feature extraction of speckles using self-attention armed convolutional neural networks
- **作者列表**：Yangyundou Wang, Zhaosu Lin, **Hao Wang（王昊）**, Chuanfei Hu, Hui Yang, Min Gu
- **期刊卷期**：*Optics Express*, 2021, Vol. 29, No. 22, pp. 35702–35711
- **官方出版链接（DOI）**：[https://doi.org/10.1364/oe.440405](https://doi.org/10.1364/oe.440405)

## 研究问题与动机

光散射广泛存在于生物医学成像、深组织探测与自由空间光通信中。传统散斑重构网络往往只在特定散射介质、特定稀疏图案或特定探测位置上过拟合，一旦更换毛玻璃散射片或目标图案，泛化性能急剧下降。

## 方法与核心结果

- 构建“一对多”（One-to-All）**自注意力增强卷积神经网络（SACNN）**，同时捕获散斑的局部精细结构与全局相关特征。
- 在未见过的稀疏图案类型、未见过的玻璃散射片以及未参与训练探测位置上，系统验证了模型的**跨介质与跨位置泛化能力**。
- 定量实验表明，相比普通卷积神经网络，SACNN 在验证集上的 **PCC、SSIM 与 Jaccard 指数提升均超过 10%**。
- 在 120 目毛玻璃散射片条件下，实现了**超出光学记忆效应范围 75 倍**的特征重构，为拓展散射成像视场与焦深提供了重要路径。

<!-- lang:en -->

Published in **Optics Express**, Vol. 29, No. 22 (2021), this highly cited paper investigates cross-medium and cross-pattern generalization in deep speckle reconstruction (3rd author).

- **Full Title**: High-generalization deep sparse pattern reconstruction: feature extraction of speckles using self-attention armed convolutional neural networks
- **Authors**: Yangyundou Wang, Zhaosu Lin, **Hao Wang**, Chuanfei Hu, Hui Yang, Min Gu
- **Citation**: *Optics Express*, 2021, 29(22), 35702–35711
- **Publisher DOI**: [https://doi.org/10.1364/oe.440405](https://doi.org/10.1364/oe.440405)

## Research Highlights

- Developed a **“one-to-all” self-attention armed convolutional neural network (SACNN)** extracting both local and global speckle properties.
- Demonstrated generalization across **unseen sparse pattern categories, unseen glass diffusers, and untrained detection positions**.
- Improved validation **PCC, SSIM, and Jaccard index by more than 10%** compared with conventional CNN baselines.
- Reconstructed features **75 times beyond the optical memory-effect range** through a 120-grit diffuser, advancing extended field-of-view and depth-of-field scattering imaging.
