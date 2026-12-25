# CLAUDE.md

Conventions for AI coding assistants working in this repository. This is Wang Hao's scroll-driven 3D résumé (`me.redheartsecretman.top`), built with React Three Fiber, TypeScript, and Vite.

## Layout

- Front-end app: [`web/`](web) (run all `npm` commands inside `web/`).
- 3D source & build scripts: [`blender/`](blender) (`wanghao.blend`, `build.py`, `build_clay_wanghao.py`, `build_stickers.py`, `build_config.py`).
- Docs & metadata at repo root: `README.md`, `README.zh-CN.md`, `CHANGELOG.md`, `VERSION`, `LICENSE`, `NOTICE`, `docs/architecture.md`.

## Commands

```bash
cd web
npm ci
npm run dev        # http://localhost:5173
npm run typecheck  # tsc -b
npm run lint       # eslint .
npm test           # node --test tests/*.test.mjs
npm run build      # tsc -b && vite build -> dist/
npm run preview    # preview dist/
```

Run `typecheck`, `lint`, `test`, and `build` after edits, and visually verify UI / 3D changes in a browser.

## Architecture & Conventions

- Detailed architecture, 3D GLB naming contract, sticker build pipeline, and font metrics live in [`docs/architecture.md`](docs/architecture.md).
- Keep all assets first-party under `web/public/` (models, Draco WASM, fonts, textures, licences) with zero external CDN dependencies.
- Keep `FOCUS_POINTS` (`web/src/data/focusPoints.ts`) in 1:1 parity with `RESUME` entries (`web/src/ui/Resume.tsx`), and every `slug` in `web/src/data/works.ts` backed by `web/src/content/works/<slug>.md`.
- Maintain symmetric cross-site naming: `主页 / Landing` (`redheartsecretman.top`) and `简历 / Résumé` (`me.redheartsecretman.top`), with browser title `RedHeartSecretMan Résumé` on both `web/index.html` and `web/public/licenses.html`.
- Keep `VERSION`, `web/package.json` (`version`), `CHANGELOG.md`, and READMEs in sync on every release.
