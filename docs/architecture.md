# 架构说明

本站点是基于 React 18、TypeScript、Three.js（`@react-three/fiber` / `@react-three/drei` / `@react-three/postprocessing`）与 Vite 构建的纯前端单页应用。前端代码位于 `web/`，3D 资产构建脚本位于 `blender/`。全部模型、Draco 解码器、环境贴图与字体均从本站同源加载，不依赖外部 CDN。

## 整体结构与滚动运镜

入口流程为 `web/index.html` → `web/src/main.tsx` → `web/src/App.tsx`，全局状态由 `web/src/store.ts`（Zustand）管理，滚动缓动与章节跳转由 `web/src/utils/scrollGlide.ts` 协调。

页面纵向分为四段连续体验：

1. **概览（Hero）**：展示 3D 肖像、虎纹「王」字首发贴纸与双语简介，镜头停靠在 `CameraAction` 第 0 帧（焦点 `focus-0`）。
2. **履历（`Resume.tsx`）**：共 5 个章节，与 `web/src/data/focusPoints.ts` 中的 `FOCUS_POINTS`（`focus-1` 至 `focus-5`）一一对应。滚动时 `Scene.tsx` 按 `FRAMES_PER_NODE = 50` 帧步长插值 `CameraAction`，同步逐批揭晓对应章节的模切贴纸。
3. **作品（`Works.tsx`）**：4 个板块（推理与集群服务、Agent 协作与工具链、计算光学论文、实用工具）及 12 份 Markdown 详情档案（位于 `web/src/content/works/*.md`，由 `web/src/data/workDocs.ts` 按 `slug` 加载）。
4. **谢幕与页尾（Finale & Footer）**：离开第 4 板块后，肖像以与进入作品区镜像对称的轨迹返回舞台并呈现全部 18 枚贴纸，随后落位到联络清单与页脚。

## 3D 舞台与材质

- **暗房无影墙（`StudioCyclorama`）**：针对肖像相机长焦视角（`fov = 22.895°`）在相机视角空间内标定非对称暖钨丝柔光与冷靛青背影，叠加世界空间手绘背景布质感与 IGN 抖动，避免色带并保持纯净光影氛围。
- **粘土肖像与材质（`photorealMaterials.ts`、`Env.tsx`）**：加载自托管 `web/public/models/me.glb`（经 `web/public/draco/` 本地 WASM 解码）与 `web/public/textures/env.hdr` IBL 光照，叠加 `skin_sss_map.webp` 与 `skin_pores_normal.webp` 修饰温暖粘土皮肤质感，后期管线按 DepthOfField → Bloom → SMAA 顺序合成。
- **GLB 命名契约**：`Scene.tsx` 通过对象名称绑定交互，重建或替换 `me.glb` 时需保持：
  - 24 fps 相机动画剪辑 `CameraAction`；
  - 聚焦空对象 `focus-0`（首页）、`focus-1`…`focus-5`（与 `FOCUS_POINTS` 一致）、`focus-works`（作品区）；
  - 名称包含 `eye` 的眼球网格（驱动光标视线追踪）；
  - 18 枚章节贴纸与 18 枚谢幕贴纸网格（按 `sticker0`…`sticker17` 映射）。

## 贴纸与 Blender 资产管线

- **2D 模切贴纸图集**：`web/scripts/build-stickers.mjs` 读取 `web/scripts/logos/` 中的 7 份矢量/位图品牌素材，结合内联 SVG 矢量绘稿与 ImageMagick 欧氏膨胀（`Disk:R`）生成两张 2048×2048 哑光白底模切图集到 `web/.sticker-build/`（已 gitignore）。
- **3D 装配与导出**：`blender/build.py` 调用 `build_clay_wanghao.py`、`build_stickers.py` 与 `build_config.py`，结合 `blender/textures/`（`clay_eye_atlas.png`、`logo_print.png`）完成五官避让贴片投影、眼镜与材质装配，输出 `blender/wanghao.blend` 与压缩后的 `web/public/models/me.glb`。

## 双语、字体与许可页

- **语言同步**：默认语言与切换状态保存在 `localStorage['landing-language']`，支持 `?lang=zh|en` 覆盖，并与主页 `redheartsecretman.top` 共享同一键名；跨站入口在两站间对称命名为 `主页 / Landing` 与 `简历 / Résumé`。
- **中英文光学基线校准**：自托管 `STIX Two Text`（正体、斜体，`size-adjust: 108%`）与按用字裁剪的 `LXGW Neo ZhiSong`（`size-adjust: 95%`、`ascent-override: 93%`、`descent-override: 25%`），使中英文及数字在页眉、标签与列表项中天然保持视觉中心对齐。
- **许可与 IPA 字体源切换**：`web/public/licenses.html` 与 `redheartsecretman-landing/licenses.html` 采用同一套三章版记模板（I 资产 · II 运行时 · III 字体），提供切回本机 IPA 原始字体（`IPAexMincho` / `IPAmjMincho`）的开关并通过 `localStorage['landing-font-source']` 在全站生效。

## 验证与部署

`web/tests/site.test.mjs` 使用 Node 原生 `node:test` 验证版本号一致性、文档与预览图完备性、3D 锚点与履历数量匹配、作品 Markdown 档案零缺失/零孤立、同源资产与许可页链接有效性以及工作流检查项。`.github/workflows/deploy.yml` 在每次推送 `main` 时依次执行 `typecheck`、`lint`、`test`、`build` 并发布 `web/dist` 至 GitHub Pages。
