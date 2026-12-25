"""Rebuild Wang Hao's stop-motion handmade clay 3D portrait (`wanghao.blend` / `portrait.blend` & `web/public/models/me.glb`).

Run from the blender/ folder:
    /Applications/Blender.app/Contents/MacOS/Blender -b wanghao.orig.blend --python-exit-code 1 -P build.py

Delegates directly to `build_clay_wanghao.py` (single-image stop-motion clay base mesh with smooth
wrinkle-free forehead, chunky solid clay high-back man bun, full relaxed long-sleeved dark charcoal
sweatshirt + cursor-tracking expressive clay eyeballs & optical corneas + thin brushed dark-titanium
rounded-squircle glasses + crisp 4K Tiger-'王' chest print + 13 zero-overlap official-logo face stickers).
"""
from __future__ import annotations

import sys
from pathlib import Path

folder = Path(__file__).resolve().parent
if str(folder) not in sys.path:
    sys.path.insert(0, str(folder))

import build_clay_wanghao  # noqa: E402


def main():
    build_clay_wanghao.main()


if __name__ == "__main__":
    main()
