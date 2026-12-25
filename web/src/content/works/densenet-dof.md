---
title: 基于 DenseNet 的散射成像景深拓展
year: 2022
role: 光子芯片研究院 · 光学学报 Acta Optica Sinica
roleEn: Institute of Photonic Chips · Acta Optica Sinica
tags: [光学学报, DenseNet, 景深拓展, 散射成像]
tagsEn: [Acta Optica Sinica, DenseNet, Depth of Field, Scattering Imaging]
link: https://scholar.google.com/citations?view_op=view_citation&hl=zh-CN&user=DSZT_oUAAAAJ&citation_for_view=DSZT_oUAAAAJ:qjMakFHDy7sC
---

发表于中国光学学会旗舰中文期刊 **《光学学报》（Acta Optica Sinica）** 2022 年第 42 卷第 4 期的散射成像研究论文（第 3 作者），面向强散射介质环境下光学成像景深受限的问题。

- **完整题目**：基于 DenseNet 的散射成像景深拓展研究
- **作者列表**：林昭苏, 王杨云逗, **王昊**, 胡川飞, 顾敏, 杨晖
- **期刊卷期**：《光学学报》(*Acta Optica Sinica*), 2022, Vol. 42, No. 4, Art. 0436001
- **官方出版链接（DOI）**：[https://doi.org/10.3788/AOS202242.0436001](https://doi.org/10.3788/AOS202242.0436001)

## 研究问题与动机

光波穿过雾霭、生物组织或粗糙散射介质后形成随机散斑，使传统成像系统的有效焦深显著受限。如何在不同离焦深度与散射条件下保持高保真度的目标信息恢复，是扩展散射成像应用边界的关键课题。

## 方法与思路

- 将具有**密集连接（Dense Connectivity）与跨层特征复用机制**的 **DenseNet** 架构引入散射成像重建任务。
- 利用密集跨层直连强化浅层局部纹理与深层全局语义之间的梯度传播和特征复用，抑制深度网络训练过程中的特征退化，增强对多离焦平面散斑信息的联合表征能力。
- 结合上海理工大学光子芯片研究院在散射成像与像差补偿方向的光路实验体系，为拓展强散射环境下的有效成像焦深提供了深度学习方法支撑。

<!-- lang:en -->

Published in **Acta Optica Sinica (《光学学报》)**, Vol. 42, No. 4 (2022), this paper studies extending effective depth of field in scattering imaging using densely connected convolutional networks (3rd author).

- **Full Title**: 基于 DenseNet 的散射成像景深拓展研究 (Depth-of-Field Extension in Scattering Imaging Based on DenseNet)
- **Authors**: Zhaosu Lin, Yangyundou Wang, **Hao Wang (王昊)**, Chuanfei Hu, Min Gu, Hui Yang
- **Citation**: *Acta Optica Sinica*, 2022, 42(4), 0436001
- **Publisher DOI**: [https://doi.org/10.3788/AOS202242.0436001](https://doi.org/10.3788/AOS202242.0436001)

## Research Highlights

- Random speckle formation through turbid media and defocus dramatically narrows the effective depth of field of conventional optical imaging systems.
- Introduces **DenseNet** with dense cross-layer connectivity and feature reuse into scattering-image reconstruction to strengthen multi-scale feature propagation and alleviate vanishing gradients in deeper architectures.
- Supports improved depth-of-field robustness across varying defocus and scattering conditions, complementing the group’s computational optics imaging pipeline.
