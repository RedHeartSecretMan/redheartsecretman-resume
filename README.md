# Wang Hao — 3D Résumé

English · [简体中文](README.zh-CN.md)

A scroll-driven 3D résumé and portfolio built with React Three Fiber, TypeScript, and Vite. Scrolling glides the camera across a sculpted clay portrait in a warm-lit darkroom studio — unlocking 18 die-cut vinyl stickers across five career chapters — before transitioning into a four-collection works showcase and a full-sticker finale.

[Résumé](https://me.redheartsecretman.top/) · [Landing](https://redheartsecretman.top/) · [GitHub](https://github.com/RedHeartSecretMan) · [Google Scholar](https://scholar.google.com/citations?user=DSZT_oUAAAAJ&hl=zh-CN)

![Résumé preview](docs/preview.jpg)

## Quick start

The front-end application lives in [`web/`](web) and requires Node.js 20+.

```bash
cd web
npm ci
npm run dev
```

Open <http://localhost:5173/>.

## What the page contains

- **Overview**: a sculpted clay portrait with rimless glasses and cursor-following eyes set against a telephoto-calibrated darkroom cyclorama (`fov = 22.9°`). The landing frame carries the tiger-and-王 crest sticker and bilingual introduction.
- **Résumé**: five scroll-linked chapters paired with smooth camera stops and progressive die-cut vinyl stickers (zero facial-feature overlap):
  - **I · Iluvatar CoreX** — LLM serving verification (`vLLM`, `vllm-dsf-rearguard`, `CUDA`, `Python`, heterogeneous accelerators)
  - **II · Shanghai Tuli Tech** — traffic AI productization (`TensorRT`, `PyTorch`, `Docker`, license-plate & traffic VLM pipelines)
  - **III · Institute of Photonic Chips, USST** — computational optics research & 4 highlighted publications (out of 8 peer-reviewed papers)
  - **IV · Academic Foundations** — MSc Electronic Information (USST) & BEng Measurement and Control (JXUST)
  - **V · Independent Open-Source Systems** — `vllm-oxide` (`Rust` + `Candle` + `CUDA`), `TypeScript` tooling, and verifiable multi-agent workflows
- **Works**: four thematic collections — inference & cluster serving, agent workflows & tooling, computational optics papers (4 interactive detail sheets), and developer utilities — each with custom minimalist plates and full Markdown dossiers.
- **Finale & colophon**: a mirrored camera exit brings the portrait back with all 18 stickers revealed above the contact ledger, footer links, and the unified licences page.
- **Language, typography & accessibility**: bilingual `EN / 中文` switcher synced via `localStorage['landing-language']`; self-hosted `STIX Two Text` and `LXGW Neo ZhiSong` with calibrated CJK-Latin optical baseline alignment, plus a one-click switch back to local IPA original fonts in [web/public/licenses.html](web/public/licenses.html). All models, Draco WASM decoders, environment maps, and fonts are served from the same origin with zero third-party CDN dependencies.

## Files

| Path | Responsibility |
| --- | --- |
| `web/index.html` | Page shell, font preloads, language bootstrap (`RedHeartSecretMan Résumé`) |
| `web/src/App.tsx` | Top-level stage, hero introduction, scroll orchestration, IPA font-source sync |
| `web/src/scene/Scene.tsx` | Three.js portrait stage, scroll camera rig, 18-sticker reveals, darkroom cyclorama, eye tracking, SMAA post-processing |
| `web/src/scene/Env.tsx`, `photorealMaterials.ts` | HDR IBL environment (`env.hdr`) and clay skin SSS / micro-pore material tuning |
| `web/src/ui/Header.tsx`, `ChapterRail.tsx` | Unified site header (`EN / 中文` + `Landing`), right-edge chapter waypoint rail |
| `web/src/ui/Resume.tsx` | Five-chapter bilingual timeline ledger and jump targets |
| `web/src/ui/Works.tsx` | Four-collection works gallery, minimalist plates, Markdown modal reader, finale & footer |
| `web/src/data/works.ts`, `workDocs.ts`, `focusPoints.ts` | Bilingual works catalog, Markdown loader, and 3D camera anchor contract |
| `web/src/content/works/*.md` | Markdown dossiers for repositories and optical publications |
| `web/src/utils/scrollGlide.ts` | Smooth scroll-glide envelopes and wheel choreography |
| `web/public/` | `models/me.glb`, self-hosted `draco/`, `fonts/`, `textures/`, `vendor/THREE-LICENSE.txt`, `licenses.html` |
| `web/scripts/build-stickers.mjs` | Generates the two 2048×2048 die-cut off-white vinyl sticker atlases from `web/scripts/logos/` |
| `blender/` | `wanghao.blend` plus `build.py`, `build_clay_wanghao.py`, `build_stickers.py`, and `build_config.py` |
| `web/tests/site.test.mjs` | Automated checks for release parity, 3D anchor contract, works docs, self-hosted assets, and licences |

Module boundaries, the 3D GLB contract, sticker layout pipeline, and typography calibration are documented in [docs/architecture.md](docs/architecture.md).

## Verification

```bash
cd web
npm run typecheck
npm run lint
npm test
npm run build
```

## Deployment

Pushes to `main` run `.github/workflows/deploy.yml`, which executes `typecheck`, `lint`, `test`, and `build` before publishing `web/dist` to GitHub Pages (`https://me.redheartsecretman.top/`). `vite.config.ts` uses `base: './'`, so the built bundle also runs cleanly under any static host or subpath.

## Version

The current release is 0.1.0. See [CHANGELOG.md](CHANGELOG.md) for what changed.

## Licence

- Source code is licensed under the [MIT License](LICENSE).
- Personal résumé copy, project write-ups, preview screenshots, and the sculpted portrait / 18 bespoke stickers in `me.glb` are © 2026 Wang Hao (not licensed for MIT redistribution).
- Self-hosted fonts (`LXGW Neo ZhiSong` under IPA Font License 1.0, `STIX Two Text` under SIL OFL 1.1), Draco WASM decoder (Apache 2.0), and Three.js / React runtime libraries (MIT) are documented in [NOTICE](NOTICE) and [web/public/licenses.html](web/public/licenses.html).
