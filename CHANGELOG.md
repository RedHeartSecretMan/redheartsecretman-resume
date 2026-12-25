# 更新记录

## 0.1.0 — 3D 粘土肖像、18 枚模切贴纸与暗房编辑部版式

### 页面

- **暗房粘土肖像与 18 枚模切乙烯基贴纸**：在长焦标定（`fov = 22.9°`）的暗房无影墙中呈现雕刻粘土肖像，配备无框眼镜与跟随指针的眼球；随五段履历滚动运镜逐批揭晓 18 枚哑光白底模切贴纸（虎纹「王」、天数智芯、`vllm-dsf-rearguard` 官方徽标、Python、CUDA、图丽信息、PyTorch、Docker、TensorRT、光子芯片研究院 IPC、棱镜、Zernike 波前、8 篇论文手稿、上海理工、江西理工、`vllm-oxide`、Rust 与 TypeScript `TS`），结合皮肤法线等距切平面贴合与像素边界避让约束，确保贴纸自然贴合曲面且零遮挡五官。
- **五章双语履历与镜像谢幕**：涵盖天数智芯、图丽信息、上海理工大学光子芯片研究院（含 4 篇代表论文）、教育背景与独立开源工程五段结构化中英双语履历；进入与离开作品区采用对称镜像运镜，并在页尾以 18 枚贴纸齐现的肖像谢幕衔接联络栏。
- **四板块作品画廊与详情档案**：按推理与集群服务、Agent 协作与工具链、计算光学与论文、网络与音视频工具四个板块组织作品，配四幅无光斑暗房铜版工程矢量图，并支持横向翻页与 Markdown 详情阅读弹窗。
- **中英文排版与统一版记许可页**：自托管 `STIX Two Text` 与 `LXGW Neo ZhiSong` 子集并完成中英文光学基线对齐；采用三章版记许可页（I 资产 · II 运行时 · III 字体）并内置本机 IPA 原始字体切换，与主页 `redheartsecretman.top` 共享语言偏好并统一跨站导航命名。

### 工程

- 全部 3D 模型（Draco 压缩 `me.glb`）、WASM 解码器、HDR 环境贴图与字体均采用同源静态分发，零第三方 CDN 依赖。
- 提供可复现的 2D 模切贴纸图集脚本（`web/scripts/build-stickers.mjs`）与 Blender 3D 肖像及贴纸装配管线（`blender/build.py`、`blender/build_stickers.py`）。
- 配备 `VERSION`、双语 README、`docs/architecture.md` 与 `web/tests/site.test.mjs` 自动化校验；GitHub Pages 部署工作流在发布前自动执行 `typecheck`、`lint`、`test` 与 `build`。
