---
title: Speckle-Transformer (SpT UNet)
year: 2023
role: 光子芯片研究院 · Opto-Electronic Advances
roleEn: Institute of Photonic Chips · Opto-Electronic Advances
tags: [Opto-Electronic Adv., 散射成像, Transformer, 非局域重建]
tagsEn: [Opto-Electronic Adv., Scattering Imaging, Transformer, Non-Local]
link: https://scholar.google.com/citations?view_op=view_citation&hl=zh-CN&user=DSZT_oUAAAAJ&citation_for_view=DSZT_oUAAAAJ:9yKSN-GCB0IC
---

发表于光学领域高水平期刊 **Opto-Electronic Advances (OEA)** 2023 年第 6 卷第 2 期的计算成像研究论文（第 2 作者），聚焦强散射介质后的非局域通用人脸图像重建难题。

- **完整题目**：High performance “non-local” generic face reconstruction model using the lightweight Speckle-Transformer (SpT) UNet
- **作者列表**：Yangyundou Wang, **Hao Wang（王昊）**, Min Gu
- **期刊卷期**：*Opto-Electronic Advances*, 2023, Vol. 6, No. 2, Art. 220049
- **官方出版链接（DOI）**：[https://doi.org/10.29026/oea.2023.220049](https://doi.org/10.29026/oea.2023.220049)

## 研究问题与动机

传统卷积神经网络（CNN）受限于卷积核的局部感受野特性，在处理空间结构稠密的复杂图案（如通用人脸图像）时，难以有效提取散斑携带的长程空间相关信息。如何在强散射介质条件下突破传统记忆效应约束，实现高保真、跨身份的非局域人脸重构，是计算散射成像的核心挑战。

## 方法与核心结果

- 提出轻量级 **Speckle-Transformer (SpT) UNet** 非局域模型，将全局自注意力机制与多尺度 UNet 编解码结构相结合，在保持轻量参数规模的同时建模长程散斑相关性。
- 在重构精度上达到 **皮尔逊相关系数（PCC）超过 0.989、结构相似度（SSIM）超过 0.950**，兼顾了轻量化推理效率与高保真重构质量。
- 突破了传统 CNN 仅能重建稀疏图案的局限，验证了非局域注意力模型在稠密人脸散斑特征提取中的显著优势。

<!-- lang:en -->

Published in **Opto-Electronic Advances (OEA)**, Vol. 6, No. 2 (2023), this paper presents a lightweight non-local reconstruction model for generic faces through strongly scattering media (2nd author).

- **Full Title**: High performance “non-local” generic face reconstruction model using the lightweight Speckle-Transformer (SpT) UNet
- **Authors**: Yangyundou Wang, **Hao Wang**, Min Gu
- **Citation**: *Opto-Electronic Advances*, 2023, 6(2), 220049
- **Publisher DOI**: [https://doi.org/10.29026/oea.2023.220049](https://doi.org/10.29026/oea.2023.220049)

## Research Highlights

- Traditional CNNs are constrained by local convolutional kernels, limiting their ability to model long-range speckle correlations required for spatially dense targets such as human faces.
- Proposed the lightweight **Speckle-Transformer (SpT) UNet** marrying self-attention non-local feature extraction with multi-scale UNet decoding.
- Achieved **Pearson Correlation Coefficient (PCC) > 0.989** and **Structural Similarity (SSIM) > 0.950**, demonstrating high reconstruction fidelity with strong computational efficiency.
