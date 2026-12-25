---
title: clash-pooling
year: 2026
role: 作者 · 实测出口节点池工具
roleEn: Author · Live Exit-IP Pool Manager
tags: [Python, Mihomo, Proxy, 热重载]
tagsEn: [Python, Mihomo, Proxy, Hot Reload]
link: https://github.com/RedHeartSecretMan/clash-pooling
---

面向 Clash / Mihomo 的自动化地区节点池划分与持续核验工具（已发布 5 个版本）。不轻信订阅节点名称，严格按真实出口 IP 探测结果归类并维护无感热更新。

## 核心机制

- **0.05 秒无感热重载**：清单更新后直接合成配置并热重载 Mihomo 内核，实测 **0.05 秒生效且连接不断网**（相比重启 Clash Verge 的 ~4.4 秒断网显著改善）；对需结构变更的场景如实回退为重启，绝不静默报成功。
- **显式 GLOBAL 三级拓扑**：在 `Script.js` 中显式收口 `GLOBAL` 成员为 `通用 / AI / 其他 / DIRECT / REJECT`，全局模式下直接沿「服务组 → 地区池 → 节点」清晰路由，不暴露失效或落地页节点。
- **按组名稳定归属**：避免节点重测出口漂移触发误判重建，兼顾定时巡检与长期连接稳定。

<!-- lang:en -->

Automated regional proxy pool partitioning and continuous verification for Clash / Mihomo (five releases published). Classifies nodes strictly by live exit-IP probes rather than provider labels.

## Mechanics

- **0.05s Zero-Disconnect Hot Reload**: Synthesizes updated configs and hot-reloads the Mihomo core in **~0.05s without dropping active connections** (versus ~4.4s downtime on full restart), falling back truthfully to restart only when pool topology changes.
- **Explicit Three-Tier GLOBAL Routing**: Defines explicit `GLOBAL` service groups (`General / AI / Other / DIRECT / REJECT`) routing cleanly through `Service -> Region Pool -> Verified Node`.
- **Drift-Resilient Pool Affinity**: Anchors pool ownership by group name so temporary exit drift never triggers spurious pool rebuilds.
