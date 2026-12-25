# 更新记录

## 0.1.0 — 3D 粘土肖像、16 枚模切贴纸与统一编辑部版式

### 页面

- **暗房粘土肖像与 16 枚模切乙烯基贴纸**：在长焦标定（`fov = 22.9°`）的纯光影暗房无影墙中构建雕刻粘土肖像，配备无框眼镜与跟随指针的眼球；按五段履历逐批揭晓 16 枚哑光白底模切贴纸（含虎纹「王」、天数智芯、Python、CUDA、图丽信息、PyTorch、Docker、TensorRT、光子芯片研究院 IPC、棱镜、Zernike 波前、8 篇论文手稿、上海理工、江西理工、Candle `vllm-oxide` 与 Rust），经精确像素边界约束确保零遮挡五官。
- **五章履历与镜像运镜**：围绕天数智芯、图丽信息、上海理工大学光子芯片研究院、教育背景与独立开源工程建立五段结构化双语履历，论文展示由 2 篇扩展至 4 篇代表作；进入与离开作品区采用对称镜像运镜，作品尾页衔接满贴纸肖像谢幕与简洁联络栏。
- **四板块作品画廊与详情档案**：按推理与集群服务、Agent 协作与工具链、计算光学论文、实用工具四个板块组织作品，配以简约版画插图与完整的 Markdown 详情阅读弹窗。
- **双语排版与统一许可页**：自托管 `STIX Two Text` 与 `LXGW Neo ZhiSong` 并完成全局中英文光学基线对齐；与 `redheartsecretman-landing` 共用统一三章版记许可模板（I 资产 · II 运行时 · III 字体），内置 IPA 原始字体切换，浏览器标题与跨站入口统一为 `RedHeartSecretMan Résumé` / `Landing`。

### 工程

- 全部 3D 模型、Draco WASM 解码器、环境贴图与字体均改为同源静态资源分发，零第三方 CDN 依赖。
- 清理开发期遗留的实验脚本、冗余贴图与未引用素材，保留可复现的 `blender/build.py` 与 `web/scripts/build-stickers.mjs` 资产构建链路。
- 新增 `VERSION`、`CHANGELOG.md`、中英文 README、`docs/architecture.md` 与 `web/tests/site.test.mjs` 自动化校验，并升级 `.github/workflows/deploy.yml` 在发布 GitHub Pages 前强制执行 `typecheck`、`lint`、`test` 与 `build`。
