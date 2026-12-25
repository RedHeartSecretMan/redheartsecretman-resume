# 王昊的 3D 简历

[English](README.md) · 简体中文

基于 React Three Fiber、TypeScript 与 Vite 构建的滚动运镜 3D 简历与作品集。页面将履历放进一间暖光暗房工作室：向下滚动时，镜头围绕雕刻粘土肖像依次推进，在五段履历章节中逐批揭晓 18 枚模切贴纸，随后进入四板块作品画廊与满贴纸谢幕页尾。

[简历](https://me.redheartsecretman.top/) · [主页](https://redheartsecretman.top/) · [GitHub](https://github.com/RedHeartSecretMan) · [Google Scholar](https://scholar.google.com/citations?user=DSZT_oUAAAAJ&hl=zh-CN)

![简历预览](docs/preview-zh-CN.jpg)

## 快速开始

前端应用位于 [`web/`](web)，需要 Node.js 20+。

```bash
cd web
npm ci
npm run dev
```

打开 <http://localhost:5173/>。

## 页面内容

- **概览**：长焦标定暗房无影墙（`fov = 22.9°`）中的雕刻粘土肖像，配备无框眼镜、视线跟随眼球、虎纹「王」字首发贴纸与双语首屏介绍。
- **履历**：五段与相机动画同步的履历章节，每章按避让五官（眉、眼、镜框、鼻、唇）的精确布局逐批贴上模切哑光乙烯基贴纸：
  - **I · 天数智芯** — 大模型服务验证与异构算力测试（`vLLM`、`vllm-dsf-rearguard`、`CUDA`、`Python`）
  - **II · 图丽信息** — 智慧交通 AI 算法产品化（`TensorRT`、`PyTorch`、`Docker`、车牌重构与交通 VLM）
  - **III · 上海理工大学光子芯片研究院** — 计算光学与散射成像研究，收录 8 篇同行评审论文中的 4 篇代表作
  - **IV · 教育背景** — 上海理工大学电子信息硕士、江西理工大学测控技术与仪器学士
  - **V · 独立开源工程** — `vllm-oxide`（`Rust` + `Candle` + `CUDA`）、`TypeScript` 工具与可验证多 Agent 工作流
- **作品**：推理与集群服务、Agent 协作与工具链、计算光学论文（4 篇完整档案）与实用工具四个板块，配合极简矢量版画与可展开的 Markdown 详情页。
- **谢幕与页尾**：离开作品区后，人物以与入场镜像对称的运镜回到舞台，展示全部 18 枚贴纸并衔接联络清单与统一版记许可页。
- **语言、字体与同源分发**：右上角支持中英文即时切换，并与主页共用 `localStorage['landing-language']`；自托管 `STIX Two Text` 与 `LXGW Neo ZhiSong`（霞鹜新致宋）并完成中英文光学基线对齐，同时在 [web/public/licenses.html](web/public/licenses.html) 提供切回本机 IPA 原始字体的开关。全部 3D 模型、Draco WASM 解码器、环境贴图与字体均同源加载，零第三方 CDN 依赖。

## 文件说明

| 路径 | 职责 |
| --- | --- |
| `web/index.html` | 页面壳体、字体预加载与语言初始化（`RedHeartSecretMan Résumé`） |
| `web/src/App.tsx` | 顶层舞台、首屏介绍、滚动编排与 IPA 字体源同步 |
| `web/src/scene/Scene.tsx` | Three.js 肖像舞台、滚动运镜、18 枚贴纸显现、暗房无影墙、眼球追踪与 SMAA 后期 |
| `web/src/scene/Env.tsx`、`photorealMaterials.ts` | HDR 环境光照（`env.hdr`）与粘土皮肤次表面/微孔材质参数 |
| `web/src/ui/Header.tsx`、`ChapterRail.tsx` | 统一页眉（`EN / 中文` 与 `主页 / Landing` 入口）与右侧章节轨道 |
| `web/src/ui/Resume.tsx` | 五章双语履历清册与章节跳转 |
| `web/src/ui/Works.tsx` | 四板块作品画廊、极简版画、Markdown 详情弹窗、满贴纸谢幕与页尾 |
| `web/src/data/works.ts`、`workDocs.ts`、`focusPoints.ts` | 双语作品清单、Markdown 加载器与 3D 相机聚焦锚点契约 |
| `web/src/content/works/*.md` | 开源项目与光学论文的 Markdown 详情档案 |
| `web/src/utils/scrollGlide.ts` | 平滑滚动缓动包络与滚轮编排 |
| `web/public/` | `models/me.glb`、自托管 `draco/`、`fonts/`、`textures/`、`vendor/THREE-LICENSE.txt`、`licenses.html` |
| `web/scripts/build-stickers.mjs` | 基于 `web/scripts/logos/` 生成两张 2048×2048 模切白底贴纸图集 |
| `blender/` | `wanghao.blend` 及 `build.py`、`build_clay_wanghao.py`、`build_stickers.py`、`build_config.py` |
| `web/tests/site.test.mjs` | 版本一致性、3D 锚点契约、作品档案完整性、同源资产与许可页自动化测试 |

更详细的模块职责、3D 模型契约、贴纸生成管线与中英文排版校准说明见 [docs/architecture.md](docs/architecture.md)。

## 验证

```bash
cd web
npm run typecheck
npm run lint
npm test
npm run build
```

## 部署

推送到 `main` 会自动触发 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，依次运行 `typecheck`、`lint`、`test` 与 `build`，并将 `web/dist` 发布到 GitHub Pages（<https://me.redheartsecretman.top/>）。`vite.config.ts` 采用 `base: './'`，构建产物可直接托管到任意静态服务器或子路径。

## 版本

当前版本 0.1.0，变更见 [更新记录](CHANGELOG.md)。

## 许可

- 站点源码采用 [MIT 许可证](LICENSE)。
- 个人履历、项目与论文文案、预览截图以及 `me.glb` 中定制雕刻的肖像与 18 枚贴纸为王昊个人版权内容（© 2026 王昊，不按 MIT 再分发）。
- 自托管字体（`LXGW Neo ZhiSong` 采用 IPA Font License 1.0、`STIX Two Text` 采用 SIL OFL 1.1）、Google Draco WASM 解码器（Apache 2.0）与 Three.js / React 运行时库（MIT）详见 [NOTICE](NOTICE) 与 [web/public/licenses.html](web/public/licenses.html)。
