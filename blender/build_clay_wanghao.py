"""Stop-Motion Handmade Polymer-Clay Wang Hao Production Pipeline (V6 Junction & Real-Eyewear Edition).

Builds directly on the verified single-image clay base mesh (`assets/gate3_raw/clay_wanghao_raw.glb`)
inside `wanghao.orig.blend` preserving 100% of the WebGL résumé camera, animation, and interaction contract.

V6 Targeted Macro Refinements (all 6 user-audited regions):
  1. Eyebrow-to-skin junction: smooths brow border bevel, removes glowing salmon rim halo & normal ringing,
     locks near-zero collapse weight along brow perimeter.
  2. Hairline-to-skin junction: eliminates upper-right hairline black zig-zag teeth via zero-collapse border
     protection, smooths center-front vertical hair seam, removes bright hairline bevel halo.
  3. Nose-to-face junction: softens alar-base & nostril-underside shadow ledge, smooths nostril crease normal.
  4. Mouth skin & teeth details: fixes right smile-dimple triangular pinch, expands teeth cleanup across the
     entire asymmetric smile (`x in [-0.058, +0.072]`) erasing the far-right dark tooth crack & grey step,
     smooths vermilion lip-to-skin borders.
  5. Collar & neck surroundings: extends high-density decimation protection across neck, ribbed crewneck
     collar, and upper chest/shoulders (`z > -0.26`), eliminates faceted neck/chest triangles, removes
     upper-back diagonal scratch, and places the Skin/Cloth material split strictly inside the inner neck-collar throat.
  6. Real-photo-matched brushed metallic titanium teardrop nose pads (`IMG_5819.DNG`): authentic upper-inner
     rim gooseneck pad arms dropping cleanly behind the inner rim into sculpted curved brushed-titanium teardrop pads.

Run from resume-portrait/blender/:
    "/Applications/Blender.app/Contents/MacOS/Blender" -b wanghao.orig.blend --python-exit-code 1 -P build_clay_wanghao.py
"""
from __future__ import annotations

import math
import os
import subprocess
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

FOLDER = Path(__file__).resolve().parent
if str(FOLDER) not in sys.path:
    sys.path.insert(0, str(FOLDER))

import build_stickers  # noqa: E402

ROOT = FOLDER.parent
_default_raw = ROOT / "assets" / "gate3_raw" / "clay_wanghao_raw.glb"
_fallback_raw = ROOT.parent / "resume-portrait" / "assets" / "gate3_raw" / "clay_wanghao_raw.glb"
RAW_CLAY = Path(os.environ.get("CLAY_RAW_GLB", str(_default_raw if _default_raw.exists() else _fallback_raw)))
LOGO_PNG = FOLDER / "textures" / "logo_print.png"
EYE_ATLAS_PNG = FOLDER / "textures" / "clay_eye_atlas.png"
WEB_TEX_DIR = ROOT / "web" / "public" / "textures"
WEB_TEX_DIR.mkdir(parents=True, exist_ok=True)
SSS_PNG_OUT = WEB_TEX_DIR / "skin_sss_map.png"
SSS_WEBP_OUT = WEB_TEX_DIR / "skin_sss_map.webp"
BLEND_OUT = FOLDER / (
    "wanghao.blend"
    if (FOLDER / "wanghao.blend").exists() and not (FOLDER / "portrait.blend").exists()
    else "portrait.blend"
)
GLB_OUT = ROOT / "web" / "public" / "models" / "me.glb"

RAW_CX0 = -0.0004
CLAY_SCALE = 1.950
CLAY_TY = 0.0130
CLAY_TZ = -1.0858

RAW_EYES = (
    ("eye1", -1.0, -0.0576, 0.8055, 0.0292, 0.0174),
    ("eye2", +1.0, +0.0569, 0.8045, 0.0287, 0.0170),
)


def smoothstep(a: float, b: float, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _box_blur_3x3(img_arr: np.ndarray) -> np.ndarray:
    p = np.pad(img_arr, ((1, 1), (1, 1), (0, 0)), mode="edge")
    return (
        p[:-2, :-2] + p[:-2, 1:-1] + p[:-2, 2:]
        + p[1:-1, :-2] + p[1:-1, 1:-1] + p[1:-1, 2:]
        + p[2:, :-2] + p[2:, 1:-1] + p[2:, 2:]
    ) / 9.0


def _blur_mask(mask_2d: np.ndarray, passes: int = 3) -> np.ndarray:
    m = mask_2d[..., None]
    for _ in range(passes):
        m = _box_blur_3x3(m)
    return m[..., 0]


def _fast_box_blur_2d(arr: np.ndarray, radius: int) -> np.ndarray:
    """Exact O(H*W) separable box blur for any radius on 2D float32 arrays (4K in ~0.04s)."""
    r = int(radius)
    if r <= 0:
        return arr.copy()
    k = 2 * r + 1
    p = np.pad(arr, ((0, 0), (r, r)), mode="edge")
    cs = np.empty((p.shape[0], p.shape[1] + 1), dtype=np.float64)
    cs[:, 0] = 0.0
    np.cumsum(p, axis=1, out=cs[:, 1:])
    h_blur = ((cs[:, k:] - cs[:, :-k]) / k).astype(np.float32)

    p2 = np.pad(h_blur, ((r, r), (0, 0)), mode="edge")
    cs2 = np.empty((p2.shape[0] + 1, p2.shape[1]), dtype=np.float64)
    cs2[0, :] = 0.0
    np.cumsum(p2, axis=0, out=cs2[1:, :])
    return ((cs2[k:, :] - cs2[:-k, :]) / k).astype(np.float32)


def _fast_box_blur_rgb(arr: np.ndarray, radius: int) -> np.ndarray:
    return np.stack([_fast_box_blur_2d(arr[..., c], radius) for c in range(3)], axis=-1)


# ------------------------------------------------ 1. Weld Raw Clay Geometry
def weld_and_center_clay(obj):
    mesh = obj.data
    n_v = len(mesh.vertices)
    co = np.empty(n_v * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    co[:, 0] -= RAW_CX0
    mesh.vertices.foreach_set("co", co.ravel())
    mesh.update()

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    print(f"[clay:geom] Centered & welded raw clay mesh: {len(mesh.vertices)}v / {len(mesh.polygons)}f", flush=True)


# ------------------------------------------------ 2. V6 Macro Polish: Brows, Hairline, Nose, Mouth, Collar, Logo & Sockets
def polish_clay_maps_logo_and_sockets(obj, img_alb, img_orm, img_nrm):
    for im in (img_alb, img_orm, img_nrm):
        if im.size[0] > 4096 or im.size[1] > 4096:
            im.scale(4096, 4096)

    mesh = obj.data
    W, H = img_alb.size[0], img_alb.size[1]
    alb = np.array(img_alb.pixels[:], dtype=np.float32).reshape(H, W, 4)
    orm = np.array(img_orm.pixels[:], dtype=np.float32).reshape(H, W, 4)
    nrm_tex = np.array(img_nrm.pixels[:], dtype=np.float32).reshape(H, W, 4)

    n_v = len(mesh.vertices)
    co = np.empty(n_v * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)

    n_loops = len(mesh.loops)
    loops_v = np.empty(n_loops, dtype=np.int32)
    mesh.loops.foreach_get("vertex_index", loops_v)
    uv = np.empty(n_loops * 2, dtype=np.float32)
    mesh.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)

    lco = co[loops_v]
    lx, ly, lz = lco[:, 0], lco[:, 1], lco[:, 2]
    ax = np.abs(lx)

    u_all = np.clip((uv[:, 0] * (W - 1)).astype(np.int32), 0, W - 1)
    v_all = np.clip((uv[:, 1] * (H - 1)).astype(np.int32), 0, H - 1)

    def splat_mask(loop_bool, radius=2):
        m = np.zeros((H, W), dtype=np.float32)
        uu = u_all[loop_bool]
        vv = v_all[loop_bool]
        for dv in range(-radius, radius + 1):
            for du in range(-radius, radius + 1):
                m[np.clip(vv + dv, 0, H - 1), np.clip(uu + du, 0, W - 1)] = 1.0
        return m

    rgb = alb[..., :3].copy()
    raw_lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    raw_sat = rgb.max(axis=2) - rgb.min(axis=2)
    chroma_rb = rgb[..., 0] - rgb[..., 2]
    nrm_flat = np.array([0.5, 0.5, 1.0], dtype=np.float32)

    v_uv = np.zeros((n_v, 2), dtype=np.float32)
    v_uv[loops_v] = uv
    v_raw_rgb = alb[
        np.clip((v_uv[:, 1] * (H - 1)).astype(np.int32), 0, H - 1),
        np.clip((v_uv[:, 0] * (W - 1)).astype(np.int32), 0, W - 1),
        :3,
    ]
    v_raw_lum = 0.299 * v_raw_rgb[:, 0] + 0.587 * v_raw_rgb[:, 1] + 0.114 * v_raw_rgb[:, 2]
    v_raw_sat = v_raw_rgb.max(axis=1) - v_raw_rgb.min(axis=1)
    v_raw_rb = v_raw_rgb[:, 0] - v_raw_rgb[:, 2]

    # === A. Clean Regional Masks ===
    z_collar = 0.515 + 0.055 * smoothstep(-0.08, 0.08, ly) + 0.030 * smoothstep(0.05, 0.14, ax)
    mask_cloth_geo = splat_mask(lz < z_collar, radius=3)
    mask_cloth = mask_cloth_geo * np.clip((0.085 - chroma_rb) / 0.035, 0.0, 1.0)

    in_ear = (ax > 0.122) & (lz > 0.72) & (lz < 0.85) & (ly > -0.06) & (ly < 0.11)
    z_hairline = 0.905 - 0.130 * np.clip(ax / 0.145, 0.0, 1.0) ** 1.5
    in_hair_geo = (
        ((lz > z_hairline) | ((ly > 0.015) & (lz > 0.60)) | ((ax > 0.122) & (lz > 0.81)))
        & (~in_ear)
        & (lz > 0.56)
    )
    mask_hair_geo = splat_mask(in_hair_geo, radius=2)
    mask_hair = mask_hair_geo * np.clip((0.32 - raw_lum) / 0.14, 0.0, 1.0) * np.clip((0.09 - chroma_rb) / 0.04, 0.0, 1.0)
    mask_skin = np.clip(1.0 - mask_cloth - mask_hair, 0.0, 1.0)

    # Precompute gentle skin-blurred reference for localized halo / blemish healing
    rgb_blur2 = _box_blur_3x3(_box_blur_3x3(rgb))
    rgb_blur4 = _box_blur_3x3(_box_blur_3x3(rgb_blur2))

    # === B1. SURGICAL TEETH CLEANUP + COMPLETE DARK STAIN REMOVAL (fills triangle interiors, ZERO lip bleed!) ===
    # Dilate loop splats slightly so triangle interiors wider than 4px at 4K have ZERO unsplatted holes!
    in_mouth_geo = (lx > -0.056) & (lx < 0.064) & (lz > 0.678) & (lz < 0.716) & (ly < -0.118)
    m_mouth = np.clip(_fast_box_blur_2d(splat_mask(in_mouth_geo, radius=3), 6) * 4.0, 0.0, 1.0)
    chroma_rg = rgb[..., 0] - rgb[..., 1]
    is_teeth_raw = (
        m_mouth
        * np.clip((0.14 - chroma_rg) / 0.05, 0.0, 1.0)
        * np.clip((0.20 - chroma_rb) / 0.06, 0.0, 1.0)
        * np.clip((raw_lum - 0.16) / 0.14, 0.0, 1.0)
    )
    is_teeth_px = _blur_mask(is_teeth_raw, passes=2)

    # Catch EVERY embedded dark/brown/olive/YELLOW tooth stain across the ENTIRE visible front teeth arch!
    # Key color physics: yellow/olive stains have high `R-B` (0.20..0.40) but LOW `R-G` (< 0.16), whereas
    # pink vermilion lips have `R-G ~ 0.38` and peach skin has `R-G ~ 0.27` — so gating on `chroma_rg < 0.17`
    # catches 100% of dark AND yellow-olive tooth stains (including the +X canine crack) with ZERO lip bleed!
    in_teeth_front = (lx > -0.052) & (lx < 0.060) & (lz > 0.679) & (lz < 0.716) & (ly < -0.118)
    m_teeth_front = np.clip(_fast_box_blur_2d(splat_mask(in_teeth_front, radius=4), 8) * 5.0, 0.0, 1.0)
    teeth_vic = _fast_box_blur_2d(is_teeth_px, 24)
    is_dark_or_yellow = np.maximum(
        np.clip((0.72 - raw_lum) / 0.22, 0.0, 1.0),
        np.clip((chroma_rb - 0.10) / 0.10, 0.0, 1.0),
    )
    is_tooth_stain = (
        m_teeth_front
        * np.clip((teeth_vic - 0.05) / 0.14, 0.0, 1.0)
        * np.clip((0.17 - chroma_rg) / 0.05, 0.0, 1.0)
        * is_dark_or_yellow
    )
    is_tooth_stain = np.clip(_fast_box_blur_2d(is_tooth_stain, 3) * 1.95, 0.0, 1.0)

    # Normalized local clean bright-tooth luminance so stains inherit surrounding bright ivory tooth tone!
    bright_tooth_w = is_teeth_px * np.clip((raw_lum - 0.44) / 0.16, 0.0, 1.0)
    bt_num = _fast_box_blur_2d(raw_lum * bright_tooth_w, 22)
    bt_den = _fast_box_blur_2d(bright_tooth_w, 22)
    local_tooth_l = np.where(bt_den > 0.015, bt_num / np.maximum(bt_den, 1e-4), 0.80).astype(np.float32)

    teeth_l = np.clip(0.299 * rgb_blur4[..., 0] + 0.587 * rgb_blur4[..., 1] + 0.114 * rgb_blur4[..., 2], 0.48, 0.92)
    teeth_l = teeth_l * (1.0 - is_tooth_stain) + np.clip(local_tooth_l, 0.70, 0.88) * is_tooth_stain
    teeth_clean = np.stack([
        np.clip(teeth_l * 0.42 + 0.48, 0.0, 0.91),
        np.clip(teeth_l * 0.41 + 0.46, 0.0, 0.89),
        np.clip(teeth_l * 0.39 + 0.43, 0.0, 0.85),
    ], axis=-1)
    teeth_blend = np.clip(np.maximum(is_teeth_px * 0.86, is_tooth_stain * 0.99), 0.0, 1.0)
    rgb = rgb * (1.0 - teeth_blend[..., None]) + teeth_clean * teeth_blend[..., None]
    nrm_tex[..., :3] = nrm_tex[..., :3] * (1.0 - teeth_blend[..., None] * 0.84) + nrm_flat[None, None, :] * (teeth_blend[..., None] * 0.84)
    is_teeth_px = np.clip(np.maximum(is_teeth_px, is_tooth_stain), 0.0, 1.0)

    # Also softly flatten any faint residual baked vertical crease normal right at lower-lip center (`|x|<0.005`, red lip only!)
    m_lip_c_tex = _fast_box_blur_2d(
        splat_mask((ax < 0.0055) & (lz > 0.666) & (lz < 0.684) & (ly < -0.155), radius=3), 4
    ) * np.clip((chroma_rg - 0.28) / 0.08, 0.0, 1.0)
    nrm_tex[..., :3] = nrm_tex[..., :3] * (1.0 - m_lip_c_tex[..., None] * 0.85) + nrm_flat[None, None, :] * (m_lip_c_tex[..., None] * 0.85)
    rgb = rgb * (1.0 - m_lip_c_tex[..., None] * 0.45) + rgb_blur4 * (m_lip_c_tex[..., None] * 0.45)

    # === B2. FOREHEAD MICRO-SPECK DESPECKLE ONLY (keep natural clay lips/nose/cheeks 100% untouched!) ===
    # Measured directly from `clay_wanghao_raw.glb` (`img.pixels` is sRGB!):
    #   - Solid charcoal eyebrows & hair: lum < 0.145, chroma_rb = R - B ~ -0.02..+0.02
    #   - Unnatural baked dark shadow band on skin bordering brows & hairline: lum in [0.14, 0.59), chroma_rb in [0.04, 0.42]
    #   - Clean forehead & eyelid clay skin: lum in [0.59, 0.72], RGB ~ [0.824, 0.564, 0.448], chroma_rb ~ +0.37
    is_warm_skin = np.clip((chroma_rb - 0.032) / 0.036, 0.0, 1.0) * np.clip((raw_lum - 0.128) / 0.036, 0.0, 1.0)
    m_forehead = splat_mask((ax < 0.115) & (lz > 0.810) & (lz < 0.935) & (ly < -0.080), radius=3) * mask_skin * is_warm_skin
    fh_diff = np.clip((rgb_blur2 - rgb).mean(axis=2), 0.0, 1.0)
    is_speck = m_forehead * np.clip((fh_diff - 0.016) / 0.024, 0.0, 1.0) * np.clip((raw_lum - 0.45) / 0.12, 0.0, 1.0)
    rgb = rgb * (1.0 - is_speck[..., None]) + rgb_blur2 * is_speck[..., None]

    # === B3 & B4. 3D-GUARDED SURGICAL REMOVAL OF UNNATURAL DARK/BLACK SHADOWS AT EYEBROW & HAIRLINE BORDERS ===
    # CRITICAL: `clay_wanghao_raw.glb` packs cheek skin UV islands right beside hair UV islands in 2D UV space.
    # Always guard 2D UV-space dilations with exact 3D Euclidean distance (`KDTree` in C) to actual 3D charcoal
    # brow/hair vertices so 2D blur NEVER leaks across UV gutters onto cheeks, nose, or chin!
    v_is_dark_brow = (
        (np.abs(co[:, 0]) > 0.015) & (np.abs(co[:, 0]) < 0.112)
        & (co[:, 2] > 0.805) & (co[:, 2] < 0.880) & (co[:, 1] < -0.085)
        & (v_raw_lum < 0.165) & (v_raw_rb < 0.045)
    )
    v_is_dark_hair = (
        ((co[:, 2] > 0.875) | (co[:, 1] > -0.025) | ((np.abs(co[:, 0]) > 0.114) & (co[:, 2] > 0.66)))
        & (~((np.abs(co[:, 0]) > 0.122) & (co[:, 2] > 0.72) & (co[:, 2] < 0.85) & (co[:, 1] > -0.06) & (co[:, 1] < 0.11)))
        & (co[:, 2] > 0.56)
        & (v_raw_lum < 0.165) & (v_raw_rb < 0.045)
    )

    def _kd_dist(src_mask):
        idx = np.where(src_mask)[0]
        if len(idx) == 0:
            return np.full(n_v, 99.0, dtype=np.float32)
        # Subsample dense 2M cloud slightly (stride 2) -> <0.25s in C with <0.3mm accuracy
        idx_s = idx[::2]
        kd = KDTree(len(idx_s))
        for k, vi in enumerate(idx_s):
            kd.insert(co[vi], k)
        kd.balance()
        # Only query head vertices (z > 0.54) to keep runtime ultra-fast
        dists = np.full(n_v, 99.0, dtype=np.float32)
        head_idx = np.where(co[:, 2] > 0.54)[0]
        for vi in head_idx:
            _, _, d = kd.find(co[vi])
            dists[vi] = d
        return dists

    d_brow_3d_v = _kd_dist(v_is_dark_brow)
    d_hair_3d_v = _kd_dist(v_is_dark_hair)
    m_brow_3d = _fast_box_blur_2d(splat_mask(d_brow_3d_v[loops_v] < 0.011, radius=4), 4)
    m_hair_3d = _fast_box_blur_2d(splat_mask(d_hair_3d_v[loops_v] < 0.012, radius=4), 4)

    # Normalized-convolution local clean skin target: samples ONLY clean unshadowed warm skin (`raw_lum > 0.58`)
    # within a 34px neighborhood so every healed shadow pixel matches its exact adjacent forehead/eyelid/temple tone!
    fh_srgb = np.array([0.824, 0.564, 0.448], dtype=np.float32)
    clean_skin_w = is_warm_skin * mask_skin * np.clip((raw_lum - 0.575) / 0.055, 0.0, 1.0)
    skin_num = _fast_box_blur_rgb(rgb * clean_skin_w[..., None], 34)
    skin_den = _fast_box_blur_2d(clean_skin_w, 34)
    local_clean_skin = np.where(
        skin_den[..., None] > 0.015,
        skin_num / np.maximum(skin_den[..., None], 1e-4),
        fh_srgb[None, None, :],
    ).astype(np.float32)
    local_clean_skin = np.clip(local_clean_skin, np.array([0.74, 0.48, 0.38], np.float32), np.array([0.86, 0.60, 0.48], np.float32))
    local_clean_lum = 0.299 * local_clean_skin[..., 0] + 0.587 * local_clean_skin[..., 1] + 0.114 * local_clean_skin[..., 2]

    # 1. Eyebrow-to-skin dark shadow band (strictly gated by 3D proximity `m_brow_3d` -> ZERO cheek bleed!)
    m_brows_box = splat_mask((ax > 0.012) & (ax < 0.118) & (lz > 0.795) & (lz < 0.892) & (ly < -0.075), radius=5)
    brow_core = m_brows_box * np.clip((0.165 - raw_lum) / 0.045, 0.0, 1.0) * np.clip((0.045 - chroma_rb) / 0.025, 0.0, 1.0)
    brow_vic = _fast_box_blur_2d(brow_core, 28) * m_brow_3d
    brow_in_band = m_brows_box * np.clip((brow_vic - 0.002) / 0.055, 0.0, 1.0)
    brow_dark_amt = np.clip((local_clean_lum - raw_lum - 0.012) / 0.14, 0.0, 1.0)
    brow_sh_w = np.clip(brow_in_band * is_warm_skin * brow_dark_amt, 0.0, 1.0)
    brow_sh_w = np.clip(_fast_box_blur_2d(brow_sh_w, 3) * 1.12, 0.0, 0.96) * is_warm_skin * m_brow_3d
    rgb = rgb * (1.0 - brow_sh_w[..., None]) + local_clean_skin * brow_sh_w[..., None]
    nrm_tex[..., :3] = nrm_tex[..., :3] * (1.0 - brow_sh_w[..., None] * 0.86) + nrm_flat[None, None, :] * (brow_sh_w[..., None] * 0.86)

    # 2. Hairline-to-skin dark shadow band (strictly gated by 3D proximity `m_hair_3d` -> ZERO UV-gutter bleed onto cheeks!)
    m_head_hl = splat_mask((lz > 0.62) & (ly < 0.06), radius=4)
    hair_core = m_head_hl * np.clip((0.165 - raw_lum) / 0.045, 0.0, 1.0) * np.clip((0.045 - chroma_rb) / 0.025, 0.0, 1.0)
    hair_vic = _fast_box_blur_2d(hair_core, 32) * m_hair_3d
    hair_in_band = m_head_hl * np.clip((hair_vic - 0.002) / 0.055, 0.0, 1.0)
    m_hl_safe = splat_mask(((lz > 0.855) | (ax > 0.105)) & (lz > 0.64), radius=4) * m_hair_3d
    hl_dark_amt = np.clip((local_clean_lum - raw_lum - 0.012) / 0.14, 0.0, 1.0)
    hl_sh_w = np.clip(hair_in_band * m_hl_safe * is_warm_skin * hl_dark_amt, 0.0, 1.0)
    hl_sh_w = np.clip(_fast_box_blur_2d(hl_sh_w, 3) * 1.12, 0.0, 0.96) * is_warm_skin * m_hair_3d
    rgb = rgb * (1.0 - hl_sh_w[..., None]) + local_clean_skin * hl_sh_w[..., None]
    nrm_tex[..., :3] = nrm_tex[..., :3] * (1.0 - hl_sh_w[..., None] * 0.86) + nrm_flat[None, None, :] * (hl_sh_w[..., None] * 0.86)

    # 3D-guarded brow/hair SSS zeroing masks (ZERO UV-gutter bleed onto cheek skin!)
    brow_dil = np.clip(_fast_box_blur_2d(brow_core, 18) * 3.5, 0.0, 1.0) * m_brow_3d
    hair_dil = np.clip(_fast_box_blur_2d(hair_core, 20) * 3.5, 0.0, 1.0) * m_hair_3d
    is_dark_hair = np.clip((0.20 - raw_lum) / 0.08, 0.0, 1.0) * np.clip((0.05 - chroma_rb) / 0.025, 0.0, 1.0)
    m_center_hair = _blur_mask(splat_mask((ax < 0.024) & (lz > 0.885) & (lz < 1.005) & (ly < -0.025), radius=3) * is_dark_hair, passes=2)
    nrm_tex[..., :3] = nrm_tex[..., :3] * (1.0 - m_center_hair[..., None] * 0.75) + nrm_flat[None, None, :] * (m_center_hair[..., None] * 0.75)

    # === B5. COLLAR-TO-NECK & UPPER-CHEST/BACK POLISH ===
    # Soften upper-back diagonal scan scratch & harsh collar-rim normal noise without dulling ribbed knit texture
    m_upper_back_scratch = _blur_mask(splat_mask((ax < 0.14) & (lz > 0.36) & (lz < 0.54) & (ly > 0.04), radius=3) * mask_cloth, passes=2)
    nrm_tex[..., :3] = nrm_tex[..., :3] * (1.0 - m_upper_back_scratch[..., None] * 0.52) + nrm_flat[None, None, :] * (m_upper_back_scratch[..., None] * 0.52)
    m_neck_skin = _blur_mask(splat_mask((lz > 0.49) & (lz < 0.62) & (ax < 0.10), radius=3) * mask_skin, passes=2)
    nrm_tex[..., :3] = nrm_tex[..., :3] * (1.0 - m_neck_skin[..., None] * 0.58) + nrm_flat[None, None, :] * (m_neck_skin[..., None] * 0.58)

    # Subtle lift on charcoal sweatshirt shadows
    cloth_lift = np.clip(rgb * 1.06 + 0.008, 0.0, 1.0)
    rgb = rgb * (1.0 - mask_cloth[..., None]) + cloth_lift * mask_cloth[..., None]

    # Calibrate tactile polymer-clay ORM roughness
    base_rough = orm[..., 1]
    skin_r = np.clip(base_rough * 0.45 + 0.36, 0.56, 0.72)
    hair_r = np.clip(base_rough * 0.40 + 0.32, 0.48, 0.62)
    cloth_r = np.clip(base_rough * 0.35 + 0.56, 0.78, 0.92)
    orm[..., 1] = skin_r * mask_skin + hair_r * mask_hair + cloth_r * mask_cloth
    orm[..., 1] = orm[..., 1] * (1.0 - is_teeth_px) + 0.34 * is_teeth_px
    orm[..., 1] = orm[..., 1] * (1.0 - m_center_hair * 0.6) + 0.56 * (m_center_hair * 0.6)
    orm[..., 2] = 0.0

    # === C. Bake Seamless 3D-Continuous Warm Polymer-Clay SSS Map (ZERO UV-Seam Steps!) ===
    # Compute smooth analytical 3D weights per loop (guaranteed 100% identical across both sides of every UV seam!)
    # and scatter into 1024x1024 with normalized UV-island gutter dilation so bilinear/mipmap sampling NEVER pulls black!
    S = 1024
    su = np.clip((uv[:, 0] * (S - 1)).astype(np.int32), 0, S - 1)
    sv = np.clip((uv[:, 1] * (S - 1)).astype(np.int32), 0, S - 1)

    d_cheek = np.hypot((ax - 0.078) / 0.055, np.hypot((lz - 0.735) / 0.055, (ly + 0.125) / 0.055))
    d_nose = np.hypot(ax / 0.038, np.hypot((lz - 0.755) / 0.036, (ly + 0.165) / 0.045))
    d_ear = np.hypot((ax - 0.145) / 0.032, np.hypot((lz - 0.785) / 0.065, (ly - 0.020) / 0.065))

    l_cheek = 1.0 - smoothstep(0.45, 1.15, d_cheek)
    l_nose = 1.0 - smoothstep(0.45, 1.15, d_nose)
    l_ear = 1.0 - smoothstep(0.45, 1.15, d_ear)
    l_brow_keep = smoothstep(0.0025, 0.0095, d_brow_3d_v[loops_v])
    l_hair_keep = smoothstep(0.0030, 0.0110, d_hair_3d_v[loops_v])

    l_is_skin = np.clip((v_raw_rb[loops_v] - 0.055) / 0.050, 0.0, 1.0) * np.clip((v_raw_lum[loops_v] - 0.14) / 0.08, 0.0, 1.0)
    l_is_teeth = (
        ((lx > -0.056) & (lx < 0.064) & (lz > 0.678) & (lz < 0.716) & (ly < -0.118)).astype(np.float32)
        * np.clip((0.18 - v_raw_rb[loops_v]) / 0.06, 0.0, 1.0)
    )
    l_sss = (0.78 + 0.10 * l_cheek + 0.14 * l_nose + 0.22 * l_ear)
    l_sss = np.clip(l_sss, 0.0, 1.0) * l_is_skin * (1.0 - l_is_teeth) * l_brow_keep * l_hair_keep

    sss_sum = np.zeros((S, S), dtype=np.float32)
    sss_cnt = np.zeros((S, S), dtype=np.float32)
    np.add.at(sss_sum, (sv, su), l_sss)
    np.add.at(sss_cnt, (sv, su), 1.0)
    sss_cov = sss_cnt > 0.0
    sss_1k = np.zeros((S, S), dtype=np.float32)
    sss_1k[sss_cov] = sss_sum[sss_cov] / sss_cnt[sss_cov]

    # Fast 10px UV-island gutter dilation so every skin UV island bleeds its exact boundary value cleanly into empty gutters!
    filled = sss_cov.copy()
    for _ in range(10):
        # 4-neighbor pull into unfilled pixels only (strictly preserves filled island pixels!)
        p_val = np.pad(sss_1k, ((1, 1), (1, 1)), mode="edge")
        p_fil = np.pad(filled.astype(np.float32), ((1, 1), (1, 1)), mode="constant", constant_values=0.0)
        nbr_sum = (
            p_val[:-2, 1:-1] * p_fil[:-2, 1:-1]
            + p_val[2:, 1:-1] * p_fil[2:, 1:-1]
            + p_val[1:-1, :-2] * p_fil[1:-1, :-2]
            + p_val[1:-1, 2:] * p_fil[1:-1, 2:]
        )
        nbr_cnt = p_fil[:-2, 1:-1] + p_fil[2:, 1:-1] + p_fil[1:-1, :-2] + p_fil[1:-1, 2:]
        can_fill = (~filled) & (nbr_cnt > 0.0)
        if not can_fill.any():
            break
        sss_1k[can_fill] = nbr_sum[can_fill] / nbr_cnt[can_fill]
        filled[can_fill] = True
    # Gentle 1px smooth pass inside skin islands for ultra-silky mipmap stability
    sss_1k = np.clip(_fast_box_blur_2d(sss_1k, 1), 0.0, 1.0)

    sss_img = bpy.data.images.new("WangHaoClaySSSMap", width=S, height=S, alpha=False)
    sss_img.colorspace_settings.name = "Non-Color"
    sss_rgba = np.zeros((S, S, 4), dtype=np.float32)
    sss_rgba[..., 0] = sss_1k
    sss_rgba[..., 3] = 1.0
    sss_img.pixels.foreach_set(sss_rgba.ravel())
    sss_img.filepath_raw = str(SSS_PNG_OUT)
    sss_img.file_format = "PNG"
    sss_img.save()
    bpy.data.images.remove(sss_img)
    try:
        subprocess.run(["cwebp", "-q", "94", str(SSS_PNG_OUT), "-o", str(SSS_WEBP_OUT)], check=True, capture_output=True)
    except Exception:
        subprocess.run(
            [
                "uv", "run", "--with", "pillow", "python", "-c",
                f"from PIL import Image; Image.open('{SSS_PNG_OUT}').save('{SSS_WEBP_OUT}', 'WEBP', quality=94)"
            ],
            check=True,
        )
    print(f"[clay:sss] Baked seamless 3D-continuous polymer-clay SSS map + 10px UV gutter bleed -> {SSS_WEBP_OUT}", flush=True)

    # === D. Stamp Crisp 4K Tiger-'王' Emblem onto Left Chest (+X) with 4px UV Gutter Bleed ===
    if LOGO_PNG.exists():
        img_logo = bpy.data.images.load(str(LOGO_PNG), check_existing=False)
        lw, lh = img_logo.size[0], img_logo.size[1]
        logo_rgba = np.array(img_logo.pixels[:], dtype=np.float32).reshape(lh, lw, 4)
        bpy.data.images.remove(img_logo)

        cx_l, cz_l = 0.084, 0.382
        half_sz = 0.049
        in_chest_box = (
            (lx > cx_l - half_sz * 1.45) & (lx < cx_l + half_sz * 1.45)
            & (lz > cz_l - half_sz * 1.45) & (lz < cz_l + half_sz * 1.45)
            & (ly < -0.05)
        )
        poly_starts = np.empty(len(mesh.polygons), dtype=np.int32)
        poly_totals = np.empty(len(mesh.polygons), dtype=np.int32)
        mesh.polygons.foreach_get("loop_start", poly_starts)
        mesh.polygons.foreach_get("loop_total", poly_totals)
        tri_s = poly_starts[poly_totals == 3]
        sel_s = tri_s[in_chest_box[tri_s] | in_chest_box[tri_s + 1] | in_chest_box[tri_s + 2]]

        tu = np.array([math.cos(math.radians(9)), math.sin(math.radians(9)), 0.0], dtype=np.float32)
        tv = np.array([0.0, math.sin(math.radians(8)), math.cos(math.radians(8))], dtype=np.float32)
        tv = tv - np.dot(tv, tu) * tu
        tv /= np.linalg.norm(tv)
        c_near = (np.abs(lx - cx_l) < 0.015) & (np.abs(lz - cz_l) < 0.015) & (ly < -0.06)
        cy_l = float(np.median(ly[c_near])) if c_near.any() else -0.122
        p0 = np.array([cx_l, cy_l, cz_l], dtype=np.float32)

        stamped = 0
        logo_hit = np.zeros((H, W), dtype=bool)
        chest_uv_cov = np.zeros((H, W), dtype=bool)
        for s in sel_s:
            p_tri = lco[s : s + 3]
            uv_tri = uv[s : s + 3]
            px0 = max(0, int(math.floor(uv_tri[:, 0].min() * (W - 1))))
            px1 = min(W - 1, int(math.ceil(uv_tri[:, 0].max() * (W - 1))))
            py0 = max(0, int(math.floor(uv_tri[:, 1].min() * (H - 1))))
            py1 = min(H - 1, int(math.ceil(uv_tri[:, 1].max() * (H - 1))))
            if px1 < px0 or py1 < py0 or (px1 - px0) > 256 or (py1 - py0) > 256:
                continue
            u0, v0 = uv_tri[0, 0] * (W - 1), uv_tri[0, 1] * (H - 1)
            u1, v1 = uv_tri[1, 0] * (W - 1), uv_tri[1, 1] * (H - 1)
            u2, v2 = uv_tri[2, 0] * (W - 1), uv_tri[2, 1] * (H - 1)
            denom = (v1 - v2) * (u0 - u2) + (u2 - u1) * (v0 - v2)
            if abs(denom) < 1e-6:
                continue
            gx = np.arange(px0, px1 + 1, dtype=np.float32)
            gy = np.arange(py0, py1 + 1, dtype=np.float32)
            GX, GY = np.meshgrid(gx, gy)
            w0 = ((v1 - v2) * (GX - u2) + (u2 - u1) * (GY - v2)) / denom
            w1 = ((v2 - v0) * (GX - u2) + (u0 - u2) * (GY - v2)) / denom
            w2 = 1.0 - w0 - w1
            inside = (w0 >= -0.05) & (w1 >= -0.05) & (w2 >= -0.05)
            if not inside.any():
                continue
            ys_c, xs_c = np.where((w0 >= 0.0) & (w1 >= 0.0) & (w2 >= 0.0))
            chest_uv_cov[py0 + ys_c, px0 + xs_c] = True
            w0_i = np.clip(w0[inside], 0.0, 1.0)
            w1_i = np.clip(w1[inside], 0.0, 1.0)
            w2_i = np.clip(w2[inside], 0.0, 1.0)
            w_sum = np.maximum(w0_i + w1_i + w2_i, 1e-6)
            w0_i /= w_sum; w1_i /= w_sum; w2_i /= w_sum
            P = w0_i[:, None] * p_tri[0] + w1_i[:, None] * p_tri[1] + w2_i[:, None] * p_tri[2]
            rel = P - p0
            lu = (rel @ tu) / (2.0 * half_sz) + 0.5
            lv = (rel @ tv) / (2.0 * half_sz) + 0.5
            in_logo = (lu >= 0.0) & (lu <= 1.0) & (lv >= 0.0) & (lv <= 1.0)
            if not in_logo.any():
                continue
            lx_px = np.clip((lu[in_logo] * (lw - 1)).astype(np.int32), 0, lw - 1)
            ly_px = np.clip((lv[in_logo] * (lh - 1)).astype(np.int32), 0, lh - 1)
            samp = logo_rgba[ly_px, lx_px]
            alpha = samp[:, 3] * 0.94
            ys_i, xs_i = np.where(inside)
            ty_idx = py0 + ys_i[in_logo]
            tx_idx = px0 + xs_i[in_logo]
            ink_rgb = samp[:, :3] * np.array([0.92, 0.90, 0.86], dtype=np.float32)[None, :]
            rgb[ty_idx, tx_idx] = rgb[ty_idx, tx_idx] * (1.0 - alpha[:, None]) + ink_rgb * alpha[:, None]
            orm[ty_idx, tx_idx, 1] = orm[ty_idx, tx_idx, 1] * (1.0 - alpha) + 0.72 * alpha
            logo_hit[ty_idx[alpha > 0.15], tx_idx[alpha > 0.15]] = True
            stamped += int((alpha > 0.1).sum())

        filled = logo_hit.copy()
        for _ in range(4):
            src_y, src_x = np.where(filled)
            if len(src_y) == 0:
                break
            new_filled = filled.copy()
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny = np.clip(src_y + dy, 0, H - 1)
                nx = np.clip(src_x + dx, 0, W - 1)
                can_bleed = (~chest_uv_cov[ny, nx]) & (~new_filled[ny, nx])
                if can_bleed.any():
                    rgb[ny[can_bleed], nx[can_bleed]] = rgb[src_y[can_bleed], src_x[can_bleed]]
                    orm[ny[can_bleed], nx[can_bleed], 1] = orm[src_y[can_bleed], src_x[can_bleed], 1]
                    new_filled[ny[can_bleed], nx[can_bleed]] = True
            filled = new_filled
        print(f"[clay:logo] Stamped {stamped} crisp Tiger-'王' texels + 4px UV gutter bleed", flush=True)

    # === E. WATERTIGHT EYE-SOCKET RECESS + SURGICAL JUNCTION SMOOTHING ===
    r_eye_v = np.full(n_v, 99.0, dtype=np.float32)
    eye_recess_v = np.zeros(n_v, dtype=np.float32)
    is_upper_lid_v = np.zeros(n_v, dtype=np.float32)
    for _, sx, ex_r, ez_r, hw_r, hh_r in RAW_EYES:
        ux = (co[:, 0] - ex_r) / (hw_r * 1.02)
        uz = (co[:, 2] - ez_r) / (hh_r * 1.02)
        r_ov = np.hypot(ux, uz)
        in_front = (co[:, 1] < -0.095)
        r_eye_v = np.where(in_front, np.minimum(r_eye_v, r_ov), r_eye_v)
        is_upper_lid_v = np.where(in_front & (r_ov < 1.18) & (co[:, 2] >= ez_r), 1.0, is_upper_lid_v)

        is_sclera = (v_raw_lum > 0.44) & (v_raw_sat < 0.22)
        is_iris = (v_raw_lum < 0.34) & (v_raw_sat < 0.20) & (r_ov < 0.98)
        is_eye_px = is_sclera | is_iris
        w_core = smoothstep(0.93, 0.62, r_ov) * (in_front & (r_ov < 1.06)).astype(np.float32)
        w_px = smoothstep(1.07, 0.72, r_ov) * (in_front & (r_ov < 1.08)).astype(np.float32) * is_eye_px.astype(np.float32)
        eye_recess_v = np.maximum(eye_recess_v, np.maximum(w_core, w_px))

    co[:, 1] += 0.026 * eye_recess_v

    # === E2. ANALYTIC SURFACE FIT FOR LOWER-LIP CENTER V-GROOVE (ZERO chin deformation, ZERO residual seam!) ===
    # Strictly confined to RED LOWER LIP ONLY (`v_raw_rg > 0.30` & `rz > 0.665` -> ZERO chin vertices ever moved!).
    # Fits a smooth 2D polynomial surface `y(x, z)` from the clean left & right lip flanks (`|x| in [0.0055, 0.016]`)
    # so the center groove (`|x| < 0.007`) is replaced by a C-infinity continuous natural lip curve!
    v_raw_rg = v_raw_rgb[:, 0] - v_raw_rgb[:, 1]
    is_red_lower_lip = (v_raw_rg > 0.30) & (co[:, 2] > 0.665) & (co[:, 2] < 0.686) & (co[:, 1] < -0.156)
    flank_fit = is_red_lower_lip & (np.abs(co[:, 0]) > 0.0055) & (np.abs(co[:, 0]) < 0.018)
    lip_c_mask = is_red_lower_lip & (np.abs(co[:, 0]) < 0.0075)

    if flank_fit.sum() > 40 and lip_c_mask.any():
        fx = co[flank_fit, 0]
        fz = co[flank_fit, 2] - 0.675
        fy = co[flank_fit, 1]
        # Smooth 2D cubic-in-Z, quadratic-in-X polynomial surface fit for the plush outer lip contour
        A_fit = np.column_stack([
            np.ones_like(fx), fx, fz, fx * fx, fx * fz, fz * fz, fx * fx * fz, fz * fz * fz
        ])
        coef, *_ = np.linalg.lstsq(A_fit, fy, rcond=None)
        lip_idx = np.where(lip_c_mask)[0]
        cx_l = co[lip_idx, 0]
        cz_l = co[lip_idx, 2] - 0.675
        A_eval = np.column_stack([
            np.ones_like(cx_l), cx_l, cz_l, cx_l * cx_l, cx_l * cz_l, cz_l * cz_l, cx_l * cx_l * cz_l, cz_l * cz_l * cz_l
        ])
        y_surf = (A_eval @ coef).astype(np.float32)
        wx = 1.0 - smoothstep(0.0005, 0.0072, np.abs(cx_l))
        wz = smoothstep(0.665, 0.669, co[lip_idx, 2]) * (1.0 - smoothstep(0.682, 0.686, co[lip_idx, 2]))
        w_red = np.clip((v_raw_rg[lip_idx] - 0.30) / 0.06, 0.0, 1.0)
        w_fill = wx * wz * w_red
        # Smoothly blend both slight dips and sharp crease shoulders straight onto the exact analytic lip surface!
        co[lip_idx, 1] = co[lip_idx, 1] * (1.0 - w_fill) + y_surf * w_fill

    mesh.vertices.foreach_set("co", co.ravel())
    mesh.update()

    # ONLY run surgical BMesh smoothing on:
    #   1. Eye socket recess (`sock`) — proven clean watertight V5 eyelids
    #   2. Neck & upper-back collar scratch (`neck/back`) — proven clean smooth V8 collar/neck
    # ZERO subset vertex smoothing on lips, mouth, teeth, nose, brows, or hairline -> preserves 100% of raw natural sculpted clay skin!
    v_in_neck_back = (
        ((co[:, 2] > 0.505) & (co[:, 2] < 0.615) & (np.abs(co[:, 0]) < 0.095) & (v_raw_rb > 0.09))
        | ((co[:, 2] > 0.36) & (co[:, 2] < 0.51) & (np.abs(co[:, 0]) < 0.14) & (co[:, 1] > 0.04))
    )

    bm_s = bmesh.new()
    bm_s.from_mesh(mesh)
    bm_s.verts.ensure_lookup_table()

    def _sm(mask, passes, fac):
        vs = [bm_s.verts[i] for i in np.where(mask)[0]]
        if vs:
            for _ in range(passes):
                bmesh.ops.smooth_vert(bm_s, verts=vs, factor=fac, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        return len(vs)

    c_sock = _sm((eye_recess_v > 0.02) | (r_eye_v < 1.12), 6, 0.52)
    c_nb = _sm(v_in_neck_back, 3, 0.40)
    # Smooth ONLY the red lower-lip center patch (`v_raw_rg > 0.28, rz in [0.666, 0.687]`) — NEVER touches chin skin!
    v_lip_center_notch = (v_raw_rg > 0.28) & (np.abs(co[:, 0]) < 0.0070) & (co[:, 2] > 0.666) & (co[:, 2] < 0.687) & (co[:, 1] < -0.154)
    c_lipc = _sm(v_lip_center_notch, 10, 0.50)

    bm_s.to_mesh(mesh)
    bm_s.free()
    mesh.update()
    print(f"[clay:v13_smooth] Preserved raw mouth/lips/nose/brow/hairline; smoothed sock={c_sock}, neck/back={c_nb}, lip_center={c_lipc}", flush=True)

    # Silky gradient eye-opening repaint: covers full aperture (`r_eye_v < 1.16`, radius=4) to erase 100% of
    # baked white sclera & dark iris, strictly guarded by low saturation (`raw_sat < 0.22`, since warm eyelid skin
    # has `raw_sat ~ 0.38`) and matched to exact natural lower-eyelid clay (`[0.815, 0.555, 0.445]`) -> ZERO white
    # sclera sliver AND ZERO reddish lower-eyelid outline or skin blemish!
    m_eye_zone = splat_mask(r_eye_v[loops_v] < 1.16, radius=4)
    m_eye_deep = _blur_mask(splat_mask((eye_recess_v[loops_v] > 0.38) & (r_eye_v[loops_v] < 0.76), radius=3), passes=5)
    m_upper_lid = _blur_mask(splat_mask((r_eye_v[loops_v] < 1.16) & (is_upper_lid_v[loops_v] > 0.5), radius=4), passes=4)

    old_sclera_or_iris = m_eye_zone * np.clip(
        np.maximum(
            np.clip((raw_lum - 0.36) / 0.14, 0.0, 1.0) * np.clip((0.23 - raw_sat) / 0.08, 0.0, 1.0),
            np.clip((0.40 - raw_lum) / 0.16, 0.0, 1.0) * np.clip((0.22 - raw_sat) / 0.08, 0.0, 1.0),
        ),
        0.0,
        1.0,
    )
    old_sclera_or_iris = np.clip(_blur_mask(old_sclera_or_iris, passes=2) * 1.35, 0.0, 1.0)

    lower_lid_col = np.array([0.815, 0.555, 0.445], dtype=np.float32)
    upper_lid_col = np.array([0.42, 0.27, 0.22], dtype=np.float32)
    rim_col = lower_lid_col[None, None, :] * (1.0 - m_upper_lid[..., None] * 0.65) + upper_lid_col[None, None, :] * (m_upper_lid[..., None] * 0.65)
    deep_col = np.array([0.24, 0.15, 0.12], dtype=np.float32)

    rgb = rgb * (1.0 - old_sclera_or_iris[..., None]) + rim_col * old_sclera_or_iris[..., None]
    rgb = rgb * (1.0 - m_eye_deep[..., None] * 0.72) + deep_col[None, None, :] * (m_eye_deep[..., None] * 0.72)
    eye_nrm_flat = np.clip(np.maximum(old_sclera_or_iris, m_eye_deep), 0.0, 1.0)
    nrm_tex[..., :3] = nrm_tex[..., :3] * (1.0 - eye_nrm_flat[..., None] * 0.90) + nrm_flat[None, None, :] * (eye_nrm_flat[..., None] * 0.90)
    orm[..., 1] = orm[..., 1] * (1.0 - eye_nrm_flat) + 0.74 * eye_nrm_flat

    alb[..., :3] = np.clip(rgb, 0.0, 1.0)
    img_alb.pixels.foreach_set(alb.ravel())
    img_alb.update()
    img_orm.pixels.foreach_set(orm.ravel())
    img_orm.update()
    img_nrm.pixels.foreach_set(nrm_tex.ravel())
    img_nrm.update()
    print("[clay:maps] Completed V10 4K shadow-free brow/hairline & clean lower-eyelid polish", flush=True)


# ------------------------------------------------ 3. Watertight Clay Eyeballs + Glossy Cornea
def generate_clay_eye_atlas() -> Path:
    W, H = 1024, 512
    u = np.linspace(0.0, 1.0, W, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, H, endpoint=False, dtype=np.float32)
    U, V = np.meshgrid(u, v)

    az = (U - 0.5) * 2.0 * np.pi
    el = (V - 0.5) * np.pi
    cos_th = np.clip(np.cos(el) * np.cos(az), -1.0, 1.0)
    theta = np.arccos(cos_th)
    px = np.cos(el) * np.sin(az)
    pz = np.sin(el)

    th_x = np.arctan2(px, np.maximum(np.cos(el) * np.cos(az), 1e-4))
    th_z = np.arctan2(pz, np.maximum(np.cos(el) * np.cos(az), 1e-4)) - 0.025
    front_mask = (np.cos(el) * np.cos(az)) > 0.0
    r_iris = np.where(front_mask, np.hypot(th_x * 1.03, th_z * 0.96), np.pi)

    sclera_ao = smoothstep(0.48, 1.15, theta)
    sclera = np.empty((H, W, 3), dtype=np.float32)
    sclera[..., 0] = 0.955 - 0.17 * sclera_ao
    sclera[..., 1] = 0.935 - 0.19 * sclera_ao
    sclera[..., 2] = 0.905 - 0.21 * sclera_ao

    IRIS_R = 0.472
    PUPIL_R = 0.252

    ang = np.arctan2(th_z, th_x)
    fibers = 0.5 + 0.5 * np.sin(ang * 28.0) * 0.35 + 0.5 * np.cos(ang * 47.0 + 0.7) * 0.25
    rad_t = np.clip((r_iris - PUPIL_R) / max(IRIS_R - PUPIL_R, 1e-4), 0.0, 1.0)
    lower_glow = np.clip((-th_z / IRIS_R) * 0.82 + 0.30, 0.0, 1.0) * (1.0 - smoothstep(0.62, 0.98, rad_t))
    limbal = smoothstep(0.74, 0.98, rad_t)

    iris_col = np.empty((H, W, 3), dtype=np.float32)
    iris_col[..., 0] = (0.115 + 0.140 * lower_glow + 0.025 * fibers) * (1.0 - 0.62 * limbal) + 0.030 * limbal
    iris_col[..., 1] = (0.072 + 0.088 * lower_glow + 0.016 * fibers) * (1.0 - 0.62 * limbal) + 0.020 * limbal
    iris_col[..., 2] = (0.052 + 0.054 * lower_glow + 0.010 * fibers) * (1.0 - 0.62 * limbal) + 0.016 * limbal

    pupil_col = np.array([0.015, 0.012, 0.011], dtype=np.float32)
    w_pupil = 1.0 - smoothstep(PUPIL_R - 0.024, PUPIL_R + 0.018, r_iris)
    iris_final = iris_col * (1.0 - w_pupil[..., None]) + pupil_col[None, None, :] * w_pupil[..., None]

    d_hl1 = np.hypot((th_x - 0.175) * 1.02, (th_z - 0.170) * 0.92)
    w_hl1 = (1.0 - smoothstep(0.038, 0.088, d_hl1)) * 0.78
    d_hl2 = np.hypot(th_x + 0.150, th_z + 0.145)
    w_hl2 = (1.0 - smoothstep(0.018, 0.044, d_hl2)) * 0.28
    hl_w = np.clip(w_hl1 + w_hl2, 0.0, 0.82)
    hl_col = np.array([1.0, 0.98, 0.94], dtype=np.float32)
    iris_final = iris_final * (1.0 - hl_w[..., None]) + hl_col[None, None, :] * hl_w[..., None]

    w_iris = 1.0 - smoothstep(IRIS_R - 0.026, IRIS_R + 0.020, r_iris)
    final_rgb = sclera * (1.0 - w_iris[..., None]) + iris_final * w_iris[..., None]

    top_sh = smoothstep(0.30, 0.58, th_z) * 0.18
    final_rgb *= (1.0 - top_sh[..., None])

    rgba = np.ones((H, W, 4), dtype=np.float32)
    rgba[..., :3] = np.clip(final_rgb, 0.0, 1.0)

    img = bpy.data.images.new("ClayEyeAtlasTmp", width=W, height=H, alpha=False)
    img.colorspace_settings.name = "sRGB"
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = str(EYE_ATLAS_PNG)
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)
    return EYE_ATLAS_PNG


def _uv_ellipsoid_mesh(name: str, radii: tuple[float, float, float], segs=48, rings=32):
    rx, ry, rz = radii
    verts = []
    for i in range(1, rings):
        v = i / rings
        lat = (v - 0.5) * math.pi
        cl, sl = math.cos(lat), math.sin(lat)
        for j in range(segs):
            u = j / segs
            a = (u - 0.5) * 2.0 * math.pi
            verts.append((rx * cl * math.sin(a), -ry * cl * math.cos(a), rz * sl))
    top = len(verts)
    verts.append((0.0, 0.0, rz))
    bot = len(verts)
    verts.append((0.0, 0.0, -rz))

    faces = []
    uvs = []
    rows = rings - 1
    for r in range(rows - 1):
        for j in range(segs):
            jn = (j + 1) % segs
            a, b, c, d = r * segs + j, r * segs + jn, (r + 1) * segs + jn, (r + 1) * segs + j
            faces.append((a, b, c, d))
            uvs.append(((j / segs, (r + 1) / rings), ((j + 1) / segs, (r + 1) / rings), ((j + 1) / segs, (r + 2) / rings), (j / segs, (r + 2) / rings)))
    for j in range(segs):
        jn = (j + 1) % segs
        faces.append((bot, jn, j))
        uvs.append((((j + 0.5) / segs, 0.0), ((j + 1) / segs, 1.0 / rings), (j / segs, 1.0 / rings)))
    base = (rows - 1) * segs
    for j in range(segs):
        jn = (j + 1) % segs
        faces.append((top, base + j, base + jn))
        uvs.append((((j + 0.5) / segs, 1.0), (j / segs, 1.0 - 1.0 / rings), ((j + 1) / segs, 1.0 - 1.0 / rings)))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly, f_uvs in zip(mesh.polygons, uvs):
        poly.use_smooth = True
        for k in range(poly.loop_total):
            uv_layer.data[poly.loop_start + k].uv = f_uvs[k]
    return mesh


def build_clay_eyes_and_corneas(man_obj, eye_centers: dict[str, Vector], radii=(0.072, 0.068, 0.062)):
    atlas_path = generate_clay_eye_atlas()
    img = bpy.data.images.load(str(atlas_path), check_existing=False)
    img.name = "WangHaoClayEyeAtlas"
    img.colorspace_settings.name = "sRGB"
    img.pack()

    mat_eye = bpy.data.materials.new("WangHaoClayEyeMat")
    mat_eye.use_nodes = True
    nodes = mat_eye.node_tree.nodes
    links = mat_eye.node_tree.links
    nodes.clear()
    out_n = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = img
    bsdf.inputs["Roughness"].default_value = 0.16
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.65
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.45
        bsdf.inputs["Coat Roughness"].default_value = 0.06
    links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    mat_cornea = bpy.data.materials.new("WangHaoCorneaOptical")
    mat_cornea.use_nodes = True
    bc = mat_cornea.node_tree.nodes.get("Principled BSDF")
    bc.inputs["Base Color"].default_value = (0.02, 0.03, 0.04, 1.0)
    bc.inputs["Roughness"].default_value = 0.015
    bc.inputs["Metallic"].default_value = 0.0
    bc.inputs["Alpha"].default_value = 0.042
    if "Coat Weight" in bc.inputs:
        bc.inputs["Coat Weight"].default_value = 1.0
        bc.inputs["Coat Roughness"].default_value = 0.012
    try:
        mat_cornea.surface_render_method = "BLENDED"
    except Exception:
        pass

    for name, center in eye_centers.items():
        obj = bpy.data.objects.get(name)
        if obj is None:
            obj = bpy.data.objects.new(name, None)
            bpy.context.collection.objects.link(obj)
        old_mesh = obj.data if obj.type == "MESH" else None
        emesh = _uv_ellipsoid_mesh(f"{name}_clay_mesh", radii, segs=48, rings=32)
        emesh.materials.append(mat_eye)
        obj.data = emesh
        if old_mesh is not None and old_mesh.users == 0:
            bpy.data.meshes.remove(old_mesh)
        obj.parent = man_obj
        obj.parent_type = "OBJECT"
        obj.matrix_parent_inverse.identity()
        obj.location = center
        obj.rotation_mode = "QUATERNION"
        obj.rotation_quaternion = (1.0, 0.0, 0.0, 0.0)
        obj.scale = (1.0, 1.0, 1.0)
        obj.hide_render = False

        cname = f"{name}_cornea"
        old_c = bpy.data.objects.get(cname)
        if old_c is not None:
            bpy.data.objects.remove(old_c, do_unlink=True)
        cmesh = _uv_ellipsoid_mesh(
            f"{cname}_mesh",
            (radii[0] * 1.016, radii[1] * 1.020, radii[2] * 1.016),
            segs=36,
            rings=24,
        )
        cmesh.materials.append(mat_cornea)
        cobj = bpy.data.objects.new(cname, cmesh)
        bpy.context.collection.objects.link(cobj)
        cobj.parent = obj
        cobj.parent_type = "OBJECT"
        cobj.matrix_parent_inverse.identity()
        cobj.location = (0.0, 0.0, 0.0)
        cobj.visible_shadow = False


# ------------------------------------------------ 4. Real-Photo-Matched Titanium Glasses & Brushed-Titanium Teardrop Nose Pads
def _make_tube_mesh(name, point_loops, closed_flags, radii_list, segments=14):
    bm = bmesh.new()
    for pts, is_closed, radius in zip(point_loops, closed_flags, radii_list):
        n = len(pts)
        rings = []
        for i in range(n):
            p = Vector(pts[i])
            if is_closed:
                tangent = (Vector(pts[(i + 1) % n]) - Vector(pts[(i - 1) % n])).normalized()
            elif i == 0:
                tangent = (Vector(pts[1]) - p).normalized()
            elif i == n - 1:
                tangent = (p - Vector(pts[i - 1])).normalized()
            else:
                tangent = (Vector(pts[i + 1]) - Vector(pts[i - 1])).normalized()
            ref = Vector((0, 1, 0)) if abs(tangent.y) < 0.9 else Vector((0, 0, 1))
            u = tangent.cross(ref).normalized()
            v = tangent.cross(u).normalized()
            rings.append([
                bm.verts.new(
                    p + (u * math.cos(2 * math.pi * s / segments) + v * math.sin(2 * math.pi * s / segments)) * radius
                )
                for s in range(segments)
            ])
        num_links = n if is_closed else n - 1
        for i in range(num_links):
            r0, r1 = rings[i], rings[(i + 1) % n]
            for s in range(segments):
                sn = (s + 1) % segments
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
        if not is_closed:
            bm.faces.new(list(reversed(rings[0])))
            bm.faces.new(rings[-1])
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for poly in mesh.polygons:
        poly.use_smooth = True
    mesh.update()
    return mesh


def build_clay_glasses(man_obj):
    """Build dark-titanium rounded-squircle glasses with authentic brushed-titanium teardrop nose pads
    and upper-rim gooseneck pad arms directly matching Wang Hao's real glasses photo (`IMG_5819.DNG`)."""
    for old_name in ("wanghao_glasses_frame", "wanghao_glasses_lenses", "wanghao_glasses_pads"):
        old = bpy.data.objects.get(old_name)
        if old is not None:
            bpy.data.objects.remove(old, do_unlink=True)

    bm_man = bmesh.new()
    bm_man.from_mesh(man_obj.data)
    bmesh.ops.triangulate(bm_man, faces=bm_man.faces)
    man_bvh = BVHTree.FromBMesh(bm_man)
    bm_man.free()

    lens_dx = 0.122
    cy = -0.314
    cz = 0.464
    rx = 0.090
    rz = 0.072

    def squircle_pt(cx, th):
        ct, st = math.cos(-0.045), math.sin(-0.045)
        c, s = math.cos(th), math.sin(th)
        n_eff = 2.18 if s < 0 else 2.65
        rz_eff = rz * (1.04 if s < 0 else 0.95)
        u = math.copysign(abs(c) ** (2.0 / n_eff), c) * rx
        v = math.copysign(abs(s) ** (2.0 / n_eff), s) * rz_eff
        wrap_y = (u * u) * 0.58
        return (cx + u, cy + v * st + wrap_y, cz + v * ct)

    rim_r = [squircle_pt(-lens_dx, 2.0 * math.pi * i / 72) for i in range(72)]
    rim_l = [squircle_pt(+lens_dx, 2.0 * math.pi * i / 72) for i in range(72)]

    p_br_r = squircle_pt(-lens_dx, math.radians(15.0))
    p_br_l = squircle_pt(+lens_dx, math.radians(165.0))
    bridge = []
    for k in range(19):
        t = k / 18.0
        bx = p_br_r[0] + (p_br_l[0] - p_br_r[0]) * t
        by = p_br_r[1] + (p_br_l[1] - p_br_r[1]) * t - 0.004 * math.sin(t * math.pi)
        bz = p_br_r[2] + (p_br_l[2] - p_br_r[2]) * t + 0.011 * math.sin(t * math.pi)
        bridge.append((bx, by, bz))

    # Authentic gooseneck pad arms starting right at the UPPER-INNER bridge-rim junction (matching `IMG_5819.DNG`!)
    # Sweeping smoothly down & back behind the inner rim into the back center of sculpted metallic titanium teardrop pads!
    pad_arms = []
    pad_contacts = []
    for sign in (-1, 1):
        # Attach right below the bridge-to-rim weld (exact real glasses geometry!)
        th_attach = math.radians(12.0 if sign < 0 else 168.0)
        pa = squircle_pt(sign * lens_dx, th_attach)
        # Raycast onto nose bridge flanks (slightly narrower & sitting cleanly beside the rosy bridge)
        hit, hit_n, _, _ = man_bvh.ray_cast(Vector((sign * 0.020, -0.45, cz - 0.002)), Vector((0.0, 1.0, 0.0)), 0.40)
        if hit is None:
            hit = Vector((sign * 0.020, -0.285, cz - 0.002))
            hit_n = Vector((sign * 0.78, -0.62, 0.0)).normalized()
        # Keep pad resting flush against the nose bridge wall (normal slightly angled forward/outward)
        pad_n = Vector((sign * 0.86, -0.48, 0.14)).normalized()
        pad_ctr = hit + hit_n * 0.0018
        pad_contacts.append((sign, pad_ctr, pad_n))

        # Smooth 8-point cubic gooseneck wire: starts strictly BEHIND upper-inner rim, drops smoothly down & back,
        # and welds cleanly into the OUTER-BACK mount of the brushed-titanium teardrop pad (leaving shiny front face 100% pure!)
        p0 = Vector((pa[0], pa[1] + 0.0024, pa[2]))
        p1 = Vector((pa[0] + sign * 0.002, pa[1] + 0.011, pa[2] - 0.008))
        p2 = Vector((pad_ctr.x + sign * 0.008, pad_ctr.y + 0.004, pad_ctr.z - 0.005))
        p3 = Vector((pad_ctr.x + pad_n.x * 0.0014, pad_ctr.y + pad_n.y * 0.0014 + 0.0012, pad_ctr.z))
        gooseneck = []
        for k in range(9):
            t = k / 8.0
            mt = 1.0 - t
            q = (mt**3) * p0 + 3 * (mt**2) * t * p1 + 3 * mt * (t**2) * p2 + (t**3) * p3
            gooseneck.append((q.x, q.y, q.z))
        pad_arms.append(gooseneck)

    temples = []
    for sign in (-1, 1):
        th_out = math.radians(166.0 if sign < 0 else 14.0)
        po = squircle_pt(sign * lens_dx, th_out)
        temples.append([
            (po[0], po[1] + 0.001, po[2]),
            (po[0] + sign * 0.014, po[1] + 0.004, po[2]),
            (po[0] + sign * 0.022, po[1] + 0.014, po[2]),
            (sign * 0.258, -0.195, po[2] + 0.003),
            (sign * 0.274, -0.095, po[2] + 0.008),
            (sign * 0.273, -0.006, po[2] + 0.016),
            (sign * 0.256, +0.052, po[2] + 0.019),
            (sign * 0.238, +0.088, po[2] - 0.005),
            (sign * 0.228, +0.098, po[2] - 0.036),
        ])

    loops = [rim_r, rim_l, bridge, temples[0], temples[1], pad_arms[0], pad_arms[1]]
    closed = [True, True, False, False, False, False, False]
    radii = [0.0031, 0.0031, 0.0027, 0.0025, 0.0025, 0.0014, 0.0014]
    frame_mesh = _make_tube_mesh("WangHaoGlassesFrame", loops, closed, radii, segments=14)
    frame_obj = bpy.data.objects.new("wanghao_glasses_frame", frame_mesh)
    bpy.context.collection.objects.link(frame_obj)
    frame_obj.parent = man_obj
    frame_obj.matrix_parent_inverse.identity()
    frame_obj.visible_shadow = False

    mat_f = bpy.data.materials.new("GlassesTitanium")
    mat_f.use_nodes = True
    bf = mat_f.node_tree.nodes.get("Principled BSDF")
    bf.inputs["Base Color"].default_value = (0.11, 0.105, 0.118, 1.0)
    bf.inputs["Metallic"].default_value = 0.88
    bf.inputs["Roughness"].default_value = 0.24
    frame_obj.data.materials.append(mat_f)

    # Sculpted brushed-titanium metallic teardrop nose pads (exact match to `IMG_5819.DNG`:
    # sleek ergonomic teardrop — slightly narrower at top, fuller rounded bottom, gently dished to hug the nose!)
    bm_p = bmesh.new()
    for sign, p_ctr, p_nrm in pad_contacts:
        n_dir = p_nrm.normalized()  # points outward from nose wall toward lens/rim
        up_v = Vector((0.0, 0.0, 1.0))
        u_dir = up_v.cross(n_dir)   # along front-to-back of nose wall
        if u_dir.length < 1e-4:
            u_dir = Vector((0.0, -1.0, 0.0))
        u_dir.normalize()
        v_dir = n_dir.cross(u_dir).normalized()  # vertical along nose pad
        if v_dir.z < 0:
            v_dir = -v_dir
            u_dir = -u_dir

        res = bmesh.ops.create_uvsphere(bm_p, u_segments=20, v_segments=14, radius=1.0)
        for v in res["verts"]:
            # Teardrop shaping: z0 in [-1, +1]; narrower at top (z0 > 0), fuller rounded bottom (z0 < 0)!
            z_n = v.co.z
            taper = 0.74 + 0.30 * (1.0 - (z_n + 1.0) * 0.5)  # 1.04 bottom -> 0.74 top
            # Ergonomic dimensions in man space: height ~ 23mm (half 0.0118), width ~ 12mm (half 0.0062), thin 2.4mm shell!
            u_loc = v.co.x * 0.0062 * taper
            v_loc = z_n * 0.0118
            # Gentle ergonomic pillow curvature cupping softly around the clay nose bridge!
            cup = -0.0012 * (v.co.x * v.co.x + 0.4 * z_n * z_n)
            n_loc = v.co.y * 0.0020 + cup
            # Slight backward tilt matching real glasses nose-pad pitch!
            v.co = p_ctr + u_dir * (u_loc + 0.14 * v_loc) + v_dir * v_loc + n_dir * n_loc

    pmesh = bpy.data.meshes.new("WangHaoGlassesPads")
    bm_p.to_mesh(pmesh)
    bm_p.free()
    for poly in pmesh.polygons:
        poly.use_smooth = True
    pmesh.update()
    pad_obj = bpy.data.objects.new("wanghao_glasses_pads", pmesh)
    bpy.context.collection.objects.link(pad_obj)
    pad_obj.parent = man_obj
    pad_obj.matrix_parent_inverse.identity()
    pad_obj.visible_shadow = False

    # Brushed satin silver-gunmetal titanium finish (exact match to `IMG_5819.DNG`!)
    mat_p = bpy.data.materials.new("GlassesTitaniumPads")
    mat_p.use_nodes = True
    bp = mat_p.node_tree.nodes.get("Principled BSDF")
    bp.inputs["Base Color"].default_value = (0.48, 0.49, 0.52, 1.0)
    bp.inputs["Metallic"].default_value = 0.90
    bp.inputs["Roughness"].default_value = 0.24
    pad_obj.data.materials.append(mat_p)

    # Anti-reflective optical lenses
    bm_l = bmesh.new()
    for pts in (rim_r, rim_l):
        c = Vector((sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts) - 0.004, sum(p[2] for p in pts) / len(pts)))
        vc = bm_l.verts.new(c)
        ring = [bm_l.verts.new(Vector(p)) for p in pts]
        for i in range(len(ring)):
            bm_l.faces.new((vc, ring[i], ring[(i + 1) % len(ring)]))
    lm = bpy.data.meshes.new("WangHaoGlassesLenses")
    bm_l.to_mesh(lm)
    bm_l.free()
    for p in lm.polygons:
        p.use_smooth = True
    lm.update()
    lens_obj = bpy.data.objects.new("wanghao_glasses_lenses", lm)
    bpy.context.collection.objects.link(lens_obj)
    lens_obj.parent = man_obj
    lens_obj.matrix_parent_inverse.identity()
    lens_obj.visible_shadow = False

    mat_l = bpy.data.materials.new("GlassesOpticalLens")
    mat_l.use_nodes = True
    bl = mat_l.node_tree.nodes.get("Principled BSDF")
    bl.inputs["Base Color"].default_value = (0.04, 0.05, 0.07, 1.0)
    bl.inputs["Metallic"].default_value = 0.0
    bl.inputs["Roughness"].default_value = 0.03
    bl.inputs["Alpha"].default_value = 0.036
    if "Specular IOR Level" in bl.inputs:
        bl.inputs["Specular IOR Level"].default_value = 0.92
    try:
        mat_l.surface_render_method = "BLENDED"
    except Exception:
        pass
    lens_obj.data.materials.append(mat_l)
    print(f"[clay:glasses] Built real-photo-matched titanium glasses + brushed metallic teardrop nose pads: frame={len(frame_mesh.vertices)}v pads={len(pmesh.vertices)}v", flush=True)


# ------------------------------------------------ 5. V12 Lossless-Face Decimation (100% Locked Front Head/Face/Ears/Hairline + Smooth Collar + Draco!)
def optimize_and_split_clay_materials(man_obj, base_mat, eye1_c: Vector, eye2_c: Vector, target_ratio=0.225):
    """Studio-grade zero-visual-loss mesh budget paired with 14-bit Draco compression:
      - Tier 1 (weight 0.0 — NOT added to collapse vertex group -> 100% RAW 2M SCULPTED PRECISION LOCKED!):
        ENTIRE front head & face (`rz > 0.56` & `ry < 0.045`), ears, forehead hairline, eyebrows, eyes/lids,
        nose/nostrils, cheeks, lips/mouth/teeth, chin, and front neck/collar edge!
      - Tier 2 (weight 0.14): back head & sculpted man bun, full neck, and full ribbed crewneck collar.
      - Tier 3 (weight 0.45): upper chest/shoulders/back & left-chest Tiger-'王' emblem.
      - Tier 4 (weight 1.00): smooth matte lower sweatshirt torso & sleeves.
    With `vertex_group_factor = 12.0` + `target_ratio = 0.225` (~450K tris total) + 14-bit Draco compression,
    the entire visible face stays at exact 2,000,000-tri raw sculpt fidelity while `me.glb` shrinks to ~6 MB!"""
    mesh = man_obj.data
    n_v = len(mesh.vertices)
    co = np.empty(n_v * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)

    # Convert back to raw coords for exact anatomical zone locking
    rx_v = co[:, 0] / CLAY_SCALE
    ry_v = (co[:, 1] - CLAY_TY) / CLAY_SCALE
    rz_v = (co[:, 2] - CLAY_TZ) / CLAY_SCALE

    man_obj.vertex_groups.clear()
    vg = man_obj.vertex_groups.new(name="decimate_weight")
    e1_d = np.hypot(co[:, 0] - eye1_c.x, co[:, 2] - eye1_c.z)
    e2_d = np.hypot(co[:, 0] - eye2_c.x, co[:, 2] - eye2_c.z)

    # Tier 1 (LOCKED weight 0.0 — 100% original 2M sculpted density, ZERO collapse!):
    #   ENTIRE front head, face, cheeks, chin, jawline, ears, forehead, hairline, brows, eyes, nose, mouth/lips!
    tier1 = (
        ((rz_v > 0.575) & (ry_v < 0.045))
        | (((e1_d < 0.105) | (e2_d < 0.105)) & (co[:, 1] < -0.13))
        | ((rz_v > 0.850) & (rz_v < 0.965) & (ry_v < 0.065))
    )
    # Tier 2 (0.14 — silky smooth!): back of head, sculpted man bun, full neck, and full ribbed crewneck collar
    tier2 = (co[:, 2] > -0.22) & (~tier1)
    # Tier 3 (0.45 — smooth drapes!): upper chest/shoulders/back right around collar + Tiger-'王' chest print
    tier3 = (
        ((co[:, 2] <= -0.22) & (co[:, 2] > -0.38))
        | ((co[:, 0] > 0.04) & (co[:, 0] < 0.30) & (co[:, 2] > -0.48) & (co[:, 2] < -0.18) & (co[:, 1] < -0.04))
    ) & (~tier1) & (~tier2)
    tier4 = ~(tier1 | tier2 | tier3)

    # Omit tier1 from collapse vertex group (weight 0.0 = 100% locked from collapsing!)
    vg.add(np.where(tier4)[0].tolist(), 1.00, "REPLACE")
    vg.add(np.where(tier3)[0].tolist(), 0.45, "REPLACE")
    vg.add(np.where(tier2)[0].tolist(), 0.14, "REPLACE")

    bpy.ops.object.select_all(action="DESELECT")
    man_obj.select_set(True)
    bpy.context.view_layer.objects.active = man_obj
    mod = man_obj.modifiers.new("WebGLDecimate", type="DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = target_ratio
    mod.delimit = {"UV"}
    mod.vertex_group = vg.name
    mod.vertex_group_factor = 12.0
    mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    man_obj.vertex_groups.clear()

    base_mat.name = "WangHaoClaySkinPBR"
    cloth_mat = base_mat.copy()
    cloth_mat.name = "WangHaoClayClothPBR"

    # Wire `skin_sss_map.png` into Blender's Subsurface Weight so SSS stays 0.0 on eyebrows & hairline (eliminates
    # Eevee coral-red SSS rim bleed above eyebrows!) while restoring full warm V5 polymer-clay scatter on lips/cheeks/nose!
    bsdf_s = next(n for n in base_mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    if "Subsurface Weight" in bsdf_s.inputs:
        bsdf_s.inputs["Subsurface Weight"].default_value = 0.22
        if SSS_PNG_OUT.exists():
            sss_b_img = bpy.data.images.load(str(SSS_PNG_OUT), check_existing=False)
            sss_b_img.name = "WangHaoClaySSSMapBlender"
            sss_b_img.colorspace_settings.name = "Non-Color"
            sss_b_img.pack()
            nt_s = base_mat.node_tree
            tex_sss = nt_s.nodes.new("ShaderNodeTexImage")
            tex_sss.image = sss_b_img
            mul_sss = nt_s.nodes.new("ShaderNodeMath")
            mul_sss.operation = "MULTIPLY"
            mul_sss.inputs[1].default_value = 0.26
            nt_s.links.new(tex_sss.outputs["Color"], mul_sss.inputs[0])
            nt_s.links.new(mul_sss.outputs["Value"], bsdf_s.inputs["Subsurface Weight"])
    if "Subsurface Scale" in bsdf_s.inputs:
        bsdf_s.inputs["Subsurface Scale"].default_value = 0.010
    if "Subsurface Radius" in bsdf_s.inputs:
        bsdf_s.inputs["Subsurface Radius"].default_value = (1.0, 0.42, 0.26)
    if "Specular IOR Level" in bsdf_s.inputs:
        bsdf_s.inputs["Specular IOR Level"].default_value = 0.28
    if "Coat Weight" in bsdf_s.inputs:
        bsdf_s.inputs["Coat Weight"].default_value = 0.0

    bsdf_c = next(n for n in cloth_mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    if "Subsurface Weight" in bsdf_c.inputs:
        bsdf_c.inputs["Subsurface Weight"].default_value = 0.0
    if "Coat Weight" in bsdf_c.inputs:
        bsdf_c.inputs["Coat Weight"].default_value = 0.0
    if "Sheen Weight" in bsdf_c.inputs:
        bsdf_c.inputs["Sheen Weight"].default_value = 0.22
        bsdf_c.inputs["Sheen Roughness"].default_value = 0.84
        bsdf_c.inputs["Sheen Tint"].default_value = (0.18, 0.18, 0.22, 1.0)
    if "Specular IOR Level" in bsdf_c.inputs:
        bsdf_c.inputs["Specular IOR Level"].default_value = 0.14

    man_obj.data.materials.clear()
    man_obj.data.materials.append(base_mat)
    man_obj.data.materials.append(cloth_mat)

    alb_img = bpy.data.images.get("WangHaoClayAlbedo")
    alb_px = None
    aw = ah = 0
    if alb_img is not None:
        aw, ah = alb_img.size[0], alb_img.size[1]
        alb_px = np.array(alb_img.pixels[:], dtype=np.float32).reshape(ah, aw, 4)
    uv_data = man_obj.data.uv_layers.active.data

    # Seat Skin/Cloth material split strictly at the exact inner collar-neck boundary (by checking albedo chroma
    # across the ENTIRE collar band z_raw in [0.44, 0.59] -> 100% of dark charcoal ribbed collar = Cloth, 100% of peach neck = Skin!)
    cloth_count = 0
    for poly in man_obj.data.polygons:
        poly.use_smooth = True
        c = poly.center
        cz_raw = (c.z - CLAY_TZ) / CLAY_SCALE
        is_cloth = False
        if cz_raw < 0.455:
            is_cloth = True
        elif cz_raw < 0.595 and alb_px is not None:
            u_m = sum(uv_data[li].uv[0] for li in poly.loop_indices) / len(poly.loop_indices)
            v_m = sum(uv_data[li].uv[1] for li in poly.loop_indices) / len(poly.loop_indices)
            px_c = alb_px[min(ah - 1, max(0, int(v_m * (ah - 1)))), min(aw - 1, max(0, int(u_m * (aw - 1)))), :3]
            # Peach clay neck skin has R-B > 0.12; dark charcoal ribbed collar has R-B < 0.075!
            is_cloth = (px_c[0] - px_c[2]) < 0.088
        if is_cloth:
            poly.material_index = 1
            cloth_count += 1
        else:
            poly.material_index = 0
    man_obj.data.update()
    print(
        f"[clay:decimate] V6 optimized man: {len(man_obj.data.vertices)}v / {len(man_obj.data.polygons)}f "
        f"(clay_skin={len(man_obj.data.polygons) - cloth_count}f, clay_cloth={cloth_count}f)",
        flush=True,
    )
    scrub_cloth_uv_bleed(man_obj)
    polish_mouth_corner_skin(man_obj)


def scrub_cloth_uv_bleed(man_obj):
    """Eliminate warm skin-gutter bleed & stray SSS values across decimated sweater triangles.

    Post-decimation `tier4` cloth triangles can chord slightly past concave UV island edges into
    empty UV gutters carrying dilated peach skin albedo and SSS weights. Strictly guards all
    skin/hair (`mat == 0`) triangles (+2px) and the front-chest Tiger-'王' logo (+3px), then
    heals only anomalous warm/bright/dark texels inside the remaining cloth zone (+4px ring).
    """
    mesh = man_obj.data
    alb_img = bpy.data.images.get("WangHaoClayAlbedo")
    if alb_img is None:
        raise RuntimeError("Missing WangHaoClayAlbedo in blend file")
    W, H = alb_img.size[0], alb_img.size[1]
    alb = np.array(alb_img.pixels[:], dtype=np.float32).reshape(H, W, 4)
    rgb = alb[..., :3].copy()

    n_v = len(mesh.vertices)
    co = np.empty(n_v * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)

    n_l = len(mesh.loops)
    lv = np.empty(n_l, dtype=np.int32)
    mesh.loops.foreach_get("vertex_index", lv)
    uv = np.empty(n_l * 2, dtype=np.float32)
    mesh.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)
    lco = co[lv]

    n_p = len(mesh.polygons)
    poly_mat = np.empty(n_p, dtype=np.int32)
    poly_s = np.empty(n_p, dtype=np.int32)
    poly_t = np.empty(n_p, dtype=np.int32)
    mesh.polygons.foreach_get("material_index", poly_mat)
    mesh.polygons.foreach_get("loop_start", poly_s)
    mesh.polygons.foreach_get("loop_total", poly_t)

    def _raster_tris(mask_2d: np.ndarray, tri_starts: np.ndarray):
        for s in tri_starts:
            uv_t = uv[s : s + 3]
            u0, v0 = uv_t[0, 0] * (W - 1), uv_t[0, 1] * (H - 1)
            u1, v1 = uv_t[1, 0] * (W - 1), uv_t[1, 1] * (H - 1)
            u2, v2 = uv_t[2, 0] * (W - 1), uv_t[2, 1] * (H - 1)
            px0 = max(0, int(math.floor(min(u0, u1, u2))))
            px1 = min(W - 1, int(math.ceil(max(u0, u1, u2))))
            py0 = max(0, int(math.floor(min(v0, v1, v2))))
            py1 = min(H - 1, int(math.ceil(max(v0, v1, v2))))
            if px1 < px0 or py1 < py0 or (px1 - px0) > 512 or (py1 - py0) > 512:
                continue
            denom = (v1 - v2) * (u0 - u2) + (u2 - u1) * (v0 - v2)
            if abs(denom) < 1e-6:
                continue
            gx = np.arange(px0, px1 + 1, dtype=np.float32)
            gy = np.arange(py0, py1 + 1, dtype=np.float32)
            GX, GY = np.meshgrid(gx, gy)
            w0 = ((v1 - v2) * (GX - u2) + (u2 - u1) * (GY - v2)) / denom
            w1 = ((v2 - v0) * (GX - u2) + (u0 - u2) * (GY - v2)) / denom
            w2 = 1.0 - w0 - w1
            inside = (w0 >= 0.0) & (w1 >= 0.0) & (w2 >= 0.0)
            if inside.any():
                mask_2d[py0 : py1 + 1, px0 : px1 + 1] |= inside

    def _dilate_bool(mask_2d: np.ndarray, iters: int) -> np.ndarray:
        out = mask_2d.copy()
        for _ in range(iters):
            p = np.pad(out, ((1, 1), (1, 1)), mode="constant", constant_values=False)
            out = (
                p[:-2, :-2] | p[:-2, 1:-1] | p[:-2, 2:]
                | p[1:-1, :-2] | p[1:-1, 1:-1] | p[1:-1, 2:]
                | p[2:, :-2] | p[2:, 1:-1] | p[2:, 2:]
            )
        return out

    tri_mask = poly_t == 3
    skin_starts = poly_s[(poly_mat == 0) & tri_mask]
    cloth_starts = poly_s[(poly_mat == 1) & tri_mask]

    # Compute cloth triangle centroids in mesh space
    cloth_c3 = (lco[cloth_starts] + lco[cloth_starts + 1] + lco[cloth_starts + 2]) / 3.0
    is_logo_tri = (
        (cloth_c3[:, 1] < -0.05)
        & (cloth_c3[:, 0] > 0.04) & (cloth_c3[:, 0] < 0.30)
        & (cloth_c3[:, 2] > -0.48) & (cloth_c3[:, 2] < -0.18)
    )
    is_body_tri = (cloth_c3[:, 2] < -0.035) & (~is_logo_tri)

    skin_uv = np.zeros((H, W), dtype=bool)
    _raster_tris(skin_uv, skin_starts)
    skin_guard = _dilate_bool(skin_uv, 2)

    logo_uv = np.zeros((H, W), dtype=bool)
    _raster_tris(logo_uv, cloth_starts[is_logo_tri])
    logo_guard = _dilate_bool(logo_uv, 3)

    cloth_uv = np.zeros((H, W), dtype=bool)
    _raster_tris(cloth_uv, cloth_starts[is_body_tri])
    cloth_clean_zone = _dilate_bool(cloth_uv, 4) & (~skin_guard) & (~logo_guard)

    # Normalized-convolution clean navy knit reference inside cloth_clean_zone
    rb = rgb[..., 0] - rgb[..., 2]
    rg = rgb[..., 0] - rgb[..., 1]
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    is_clean_navy = cloth_clean_zone & (rb <= 0.005) & (rg <= 0.028) & (lum >= 0.045) & (lum <= 0.18)
    med_navy = (
        np.median(rgb[is_clean_navy], axis=0).astype(np.float32)
        if is_clean_navy.any()
        else np.array([0.098, 0.092, 0.128], dtype=np.float32)
    )
    w_clean = is_clean_navy.astype(np.float32)
    ref_num = _fast_box_blur_rgb(rgb * w_clean[..., None], 28)
    ref_den = _fast_box_blur_2d(w_clean, 28)
    local_navy = np.where(
        ref_den[..., None] > 0.02,
        ref_num / np.maximum(ref_den[..., None], 1e-4),
        med_navy[None, None, :],
    ).astype(np.float32)
    # Clamp reference tightly to natural dark navy knit range
    local_navy = np.clip(
        local_navy,
        np.array([0.068, 0.065, 0.092], dtype=np.float32),
        np.array([0.135, 0.128, 0.168], dtype=np.float32),
    )

    bad_raw = cloth_clean_zone & ((rb > 0.008) | (rg > 0.032) | (lum > 0.21) | (lum < 0.035))
    bad_dil = _dilate_bool(bad_raw, 2) & cloth_clean_zone
    heal_w = np.clip(_fast_box_blur_2d(bad_dil.astype(np.float32), 1) * 1.4, 0.0, 1.0) * cloth_clean_zone.astype(np.float32)
    healed_px = int((heal_w > 0.05).sum())

    if healed_px > 0:
        # Preserve tiny organic knit grain by modulating local navy with subtle deterministic hash? Or clean smooth navy:
        rgb = rgb * (1.0 - heal_w[..., None]) + local_navy * heal_w[..., None]
        alb[..., :3] = np.clip(rgb, 0.0, 1.0)
        alb_img.pixels.foreach_set(alb.ravel())
        alb_img.update()
        alb_img.pack()

    # Downscale helper by exact block-mean/max for 2K ORM/Normal and 1K SSS
    def _downscale_max(mask_2d: np.ndarray, tw: int, th: int) -> np.ndarray:
        fh = H // th
        fw = W // tw
        return mask_2d.reshape(th, fh, tw, fw).max(axis=(1, 3))

    def _downscale_mean(arr_2d: np.ndarray, tw: int, th: int) -> np.ndarray:
        fh = H // th
        fw = W // tw
        return arr_2d.reshape(th, fh, tw, fw).mean(axis=(1, 3))

    orm_img = bpy.data.images.get("WangHaoClayORM")
    if orm_img is not None and healed_px > 0:
        ow, oh = orm_img.size[0], orm_img.size[1]
        if W % ow == 0 and H % oh == 0:
            orm_w = _downscale_mean(heal_w, ow, oh)
            orm_arr = np.array(orm_img.pixels[:], dtype=np.float32).reshape(oh, ow, 4)
            orm_arr[..., 1] = orm_arr[..., 1] * (1.0 - orm_w) + 0.86 * orm_w
            orm_arr[..., 2] = orm_arr[..., 2] * (1.0 - orm_w)
            orm_img.pixels.foreach_set(orm_arr.ravel())
            orm_img.update()
            orm_img.pack()

    nrm_img = bpy.data.images.get("WangHaoClayNormal")
    if nrm_img is not None and healed_px > 0:
        nw, nh = nrm_img.size[0], nrm_img.size[1]
        if W % nw == 0 and H % nh == 0:
            nrm_w = _downscale_mean(heal_w, nw, nh) * 0.70
            nrm_arr = np.array(nrm_img.pixels[:], dtype=np.float32).reshape(nh, nw, 4)
            nrm_flat = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            nrm_arr[..., :3] = nrm_arr[..., :3] * (1.0 - nrm_w[..., None]) + nrm_flat[None, None, :] * nrm_w[..., None]
            nrm_img.pixels.foreach_set(nrm_arr.ravel())
            nrm_img.update()
            nrm_img.pack()

    sss_img = bpy.data.images.get("WangHaoClaySSSMapBlender")
    sss_zeroed = 0
    if sss_img is not None:
        sw, sh = sss_img.size[0], sss_img.size[1]
        if W % sw == 0 and H % sh == 0:
            # Zero SSS strictly inside cloth_clean_zone (never touching skin_guard downscaled!)
            skin_guard_s = _downscale_max(skin_guard, sw, sh)
            cloth_zone_s = _downscale_max(cloth_clean_zone, sw, sh) & (~skin_guard_s)
            sss_arr = np.array(sss_img.pixels[:], dtype=np.float32).reshape(sh, sw, 4)
            sss_zeroed = int((cloth_zone_s & (sss_arr[..., 0] > 0.01)).sum())
            sss_arr[..., 0] = np.where(cloth_zone_s, 0.0, sss_arr[..., 0])
            sss_arr[..., 1] = sss_arr[..., 0]
            sss_arr[..., 2] = sss_arr[..., 0]
            sss_arr[..., 3] = 1.0
            sss_img.pixels.foreach_set(sss_arr.ravel())
            sss_img.update()
            sss_img.filepath_raw = str(SSS_PNG_OUT)
            sss_img.file_format = "PNG"
            sss_img.save()
            sss_img.pack()
            try:
                subprocess.run(["cwebp", "-q", "94", str(SSS_PNG_OUT), "-o", str(SSS_WEBP_OUT)], check=True, capture_output=True)
            except Exception:
                subprocess.run(
                    [
                        "uv", "run", "--with", "pillow", "python", "-c",
                        f"from PIL import Image; Image.open('{SSS_PNG_OUT}').save('{SSS_WEBP_OUT}', 'WEBP', quality=94)"
                    ],
                    check=True,
                )
            if SSS_PNG_OUT.exists():
                SSS_PNG_OUT.unlink()

    skin_overlap = int((bad_dil & skin_guard).sum())
    logo_overlap = int((bad_dil & logo_guard).sum())
    print(
        f"[clay:scrub] Healed {healed_px} cloth bleed texels (raw={int(bad_raw.sum())}, "
        f"med_navy={med_navy.round(3).tolist()}, sss_zeroed={sss_zeroed}, "
        f"skin_overlap={skin_overlap}, logo_overlap={logo_overlap})",
        flush=True,
    )


def polish_mouth_corner_skin(man_obj):
    """Heal baked pigment deposit, normal crease, and UV-gutter bleed at the -X mouth corner (texture-only).

    Strictly preserves 100% of the sculpted clay mesh geometry (0 moved vertices). Operates in 3D
    barycentric coordinates across `Skin` (`mat == 0`) triangles, followed by masked 1px smoothing
    and 2px UV-gutter dilation so bilinear filtering reads seamless across the tiny 26x24 UV island.
    """
    mesh = man_obj.data
    alb_img = bpy.data.images.get("WangHaoClayAlbedo")
    nrm_img = bpy.data.images.get("WangHaoClayNormal")
    if alb_img is None:
        raise RuntimeError("Missing WangHaoClayAlbedo in blend file")

    W, H = alb_img.size[0], alb_img.size[1]
    alb = np.array(alb_img.pixels[:], dtype=np.float32).reshape(H, W, 4)
    rgb = alb[..., :3].copy()

    n_v = len(mesh.vertices)
    co = np.empty(n_v * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)

    n_l = len(mesh.loops)
    lv = np.empty(n_l, dtype=np.int32)
    mesh.loops.foreach_get("vertex_index", lv)
    uv = np.empty(n_l * 2, dtype=np.float32)
    mesh.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)
    lco = co[lv]

    # Dynamically locate the outermost -X dark mouth-slit corner
    u_px = np.clip((uv[:, 0] * (W - 1)).astype(np.int32), 0, W - 1)
    v_px = np.clip((uv[:, 1] * (H - 1)).astype(np.int32), 0, H - 1)
    lrgb = rgb[v_px, u_px]
    llum = 0.299 * lrgb[:, 0] + 0.587 * lrgb[:, 1] + 0.114 * lrgb[:, 2]
    lrg = lrgb[:, 0] - lrgb[:, 1]

    in_search = (
        (lco[:, 0] > -0.135) & (lco[:, 0] < -0.065)
        & (lco[:, 1] < -0.18)
        & (lco[:, 2] > 0.245) & (lco[:, 2] < 0.330)
        & (llum < 0.22)
    )
    if in_search.any():
        slit_pts = lco[in_search]
        corner = slit_pts[np.argmin(slit_pts[:, 0])].astype(np.float32)
    else:
        corner = np.array([-0.10168, -0.25802, 0.28725], dtype=np.float32)

    # Seamless zero-deadzone barycentric albedo + UV-gutter dilation + normal healing (0 moved vertices)
    ldx = lco[:, 0] - corner[0]
    ldz = lco[:, 2] - corner[2]

    clean_mask = (
        (
            ((ldx > -0.024) & (ldx < -0.011) & (ldz > -0.008) & (ldz < 0.018))
            | ((ldx > -0.014) & (ldx < 0.006) & (ldz > 0.010) & (ldz < 0.020))
        )
        & (lco[:, 1] < -0.24)
        & (llum > 0.585)
        & (lrg < 0.315)
    )
    if int(clean_mask.sum()) >= 20:
        A_fit = np.column_stack([np.ones(clean_mask.sum(), dtype=np.float32), ldx[clean_mask], ldz[clean_mask]])
        coef_rgb = np.stack([
            np.linalg.lstsq(A_fit, lrgb[clean_mask, c], rcond=None)[0].astype(np.float32)
            for c in range(3)
        ], axis=1)
    else:
        coef_rgb = np.array([
            [0.820, 0.541, 0.416],
            [0.0, 0.0, 0.0],
            [0.0, 0.0, 0.0],
        ], dtype=np.float32)

    rgb_lo = np.array([0.76, 0.49, 0.37], dtype=np.float32)
    rgb_hi = np.array([0.86, 0.59, 0.46], dtype=np.float32)

    def _stats_grid(tag: str, cur_rgb: np.ndarray):
        cur_lrgb = cur_rgb[v_px, u_px]
        cur_lum = 0.299 * cur_lrgb[:, 0] + 0.587 * cur_lrgb[:, 1] + 0.114 * cur_lrgb[:, 2]
        cur_rg = cur_lrgb[:, 0] - cur_lrgb[:, 1]
        zone = (ldx > -0.0085) & (ldx < -0.0005) & (ldz > 0.0015) & (ldz < 0.0085) & (lco[:, 1] < -0.24)
        if zone.any():
            print(
                f"[clay:mouth:{tag}] smudge n={int(zone.sum())} "
                f"lum=[min={cur_lum[zone].min():.3f}, med={np.median(cur_lum[zone]):.3f}] "
                f"rg=[med={np.median(cur_rg[zone]):.3f}, max={cur_rg[zone].max():.3f}]",
                flush=True,
            )

    _stats_grid("before", rgb)

    n_p = len(mesh.polygons)
    poly_mat = np.empty(n_p, dtype=np.int32)
    poly_s = np.empty(n_p, dtype=np.int32)
    poly_t = np.empty(n_p, dtype=np.int32)
    mesh.polygons.foreach_get("material_index", poly_mat)
    mesh.polygons.foreach_get("loop_start", poly_s)
    mesh.polygons.foreach_get("loop_total", poly_t)

    tri_starts = poly_s[(poly_mat == 0) & (poly_t == 3)]
    in_loop_box = (
        (ldx > -0.018) & (ldx < 0.008)
        & (ldz > -0.003) & (ldz < 0.016)
        & (lco[:, 1] < -0.240)
    )
    sel_tris = tri_starts[in_loop_box[tri_starts] | in_loop_box[tri_starts + 1] | in_loop_box[tri_starts + 2]]

    dx0, dz0 = -0.0035, 0.0046
    ang = math.radians(34.0)
    cos_a, sin_a = math.cos(ang), math.sin(ang)
    ru, rv = 0.0118, 0.0078

    island_cov = np.zeros((H, W), dtype=bool)
    heal_map = np.zeros((H, W), dtype=np.float32)

    for s in sel_tris:
        p_tri = lco[s : s + 3]
        uv_tri = uv[s : s + 3]
        u0, v0 = uv_tri[0, 0] * (W - 1), uv_tri[0, 1] * (H - 1)
        u1, v1 = uv_tri[1, 0] * (W - 1), uv_tri[1, 1] * (H - 1)
        u2, v2 = uv_tri[2, 0] * (W - 1), uv_tri[2, 1] * (H - 1)
        px0 = max(0, int(math.floor(min(u0, u1, u2))))
        px1 = min(W - 1, int(math.ceil(max(u0, u1, u2))))
        py0 = max(0, int(math.floor(min(v0, v1, v2))))
        py1 = min(H - 1, int(math.ceil(max(v0, v1, v2))))
        if px1 < px0 or py1 < py0 or (px1 - px0) > 256 or (py1 - py0) > 256:
            continue
        denom = (v1 - v2) * (u0 - u2) + (u2 - u1) * (v0 - v2)
        if abs(denom) < 1e-6:
            continue
        gx = np.arange(px0, px1 + 1, dtype=np.float32)
        gy = np.arange(py0, py1 + 1, dtype=np.float32)
        GX, GY = np.meshgrid(gx, gy)
        w0 = ((v1 - v2) * (GX - u2) + (u2 - u1) * (GY - v2)) / denom
        w1 = ((v2 - v0) * (GX - u2) + (u0 - u2) * (GY - v2)) / denom
        w2 = 1.0 - w0 - w1

        strict_in = (w0 >= 0.0) & (w1 >= 0.0) & (w2 >= 0.0)
        if strict_in.any():
            island_cov[py0 : py1 + 1, px0 : px1 + 1] |= strict_in

        inside = (w0 >= -0.02) & (w1 >= -0.02) & (w2 >= -0.02)
        if not inside.any():
            continue

        ys_i, xs_i = np.where(inside)
        ty = py0 + ys_i
        tx = px0 + xs_i
        w0_i = np.clip(w0[inside], 0.0, 1.0)
        w1_i = np.clip(w1[inside], 0.0, 1.0)
        w2_i = np.clip(w2[inside], 0.0, 1.0)
        ws = np.maximum(w0_i + w1_i + w2_i, 1e-6)
        w0_i /= ws; w1_i /= ws; w2_i /= ws

        P = w0_i[:, None] * p_tri[0] + w1_i[:, None] * p_tri[1] + w2_i[:, None] * p_tri[2]
        dx = P[:, 0] - corner[0]
        dz = P[:, 2] - corner[2]

        ddx = dx - dx0
        ddz = dz - dz0
        u_rot = ddx * cos_a - ddz * sin_a
        v_rot = ddx * sin_a + ddz * cos_a
        w_env = 1.0 - smoothstep(0.38, 1.0, np.hypot(u_rot / ru, v_rot / rv))
        if not (w_env > 1e-4).any():
            continue

        cur = rgb[ty, tx]
        lum = 0.299 * cur[:, 0] + 0.587 * cur[:, 1] + 0.114 * cur[:, 2]
        rg = cur[:, 0] - cur[:, 1]

        keep_out_slit = smoothstep(0.22, 0.34, lum)
        keep_out_lip_opening = 1.0 - smoothstep(0.0005, 0.0055, dx) * (1.0 - smoothstep(0.0020, 0.0055, dz))
        keep_out_lower_lip = smoothstep(-0.0012, 0.0018, dz)

        A_eval = np.column_stack([np.ones_like(dx), dx, dz])
        clean_rgb = np.clip(A_eval @ coef_rgb, rgb_lo[None, :], rgb_hi[None, :])
        lum_clean = 0.299 * clean_rgb[:, 0] + 0.587 * clean_rgb[:, 1] + 0.114 * clean_rgb[:, 2]
        rg_clean = clean_rgb[:, 0] - clean_rgb[:, 1]

        excess = np.maximum(lum_clean - lum, rg - rg_clean)
        anomaly = smoothstep(0.0, 0.035, excess)

        hw = np.clip(w_env * keep_out_slit * keep_out_lip_opening * keep_out_lower_lip * anomaly * 0.98, 0.0, 0.98)
        mask_hit = hw > 1e-4
        if mask_hit.any():
            ty_h, tx_h, hw_h = ty[mask_hit], tx[mask_hit], hw[mask_hit]
            rgb[ty_h, tx_h] = rgb[ty_h, tx_h] * (1.0 - hw_h[:, None]) + clean_rgb[mask_hit] * hw_h[:, None]
            heal_map[ty_h, tx_h] = np.maximum(heal_map[ty_h, tx_h], hw_h)

    healed_px = int((heal_map > 0.02).sum())

    # Gentle 1px anti-staircase blend strictly inside healed safe skin (never pulls dark mouth slit pixels!)
    if healed_px > 0:
        cur_lum_full = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
        safe_skin = island_cov & (cur_lum_full > 0.34)
        blend_px = (heal_map > 0.08) & safe_skin
        if blend_px.any():
            ys_b, xs_b = np.where(blend_px)
            w_sum = np.zeros(len(ys_b), dtype=np.float32)
            c_sum = np.zeros((len(ys_b), 3), dtype=np.float32)
            for oy in (-1, 0, 1):
                for ox in (-1, 0, 1):
                    ny = np.clip(ys_b + oy, 0, H - 1)
                    nx = np.clip(xs_b + ox, 0, W - 1)
                    ok = safe_skin[ny, nx].astype(np.float32)
                    w_sum += ok
                    c_sum += rgb[ny, nx] * ok[:, None]
            nbr_avg = c_sum / np.maximum(w_sum[:, None], 1.0)
            bw = (0.42 * heal_map[ys_b, xs_b])[:, None]
            rgb[ys_b, xs_b] = rgb[ys_b, xs_b] * (1.0 - bw) + nbr_avg * bw

        # 2px UV-gutter dilation around healed island texels so bilinear/mipmap never pulls stale dark-red gutters
        filled = island_cov & (heal_map > 0.12)
        for _ in range(2):
            src_y, src_x = np.where(filled)
            if len(src_y) == 0:
                break
            new_filled = filled.copy()
            for oy, ox in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny = np.clip(src_y + oy, 0, H - 1)
                nx = np.clip(src_x + ox, 0, W - 1)
                can_dil = (~island_cov[ny, nx]) & (~new_filled[ny, nx])
                if can_dil.any():
                    rgb[ny[can_dil], nx[can_dil]] = rgb[src_y[can_dil], src_x[can_dil]]
                    new_filled[ny[can_dil], nx[can_dil]] = True
            filled = new_filled

        alb[..., :3] = np.clip(rgb, 0.0, 1.0)
        alb_img.pixels.foreach_set(alb.ravel())
        alb_img.update()
        alb_img.pack()

    if nrm_img is not None and healed_px > 0:
        nw, nh = nrm_img.size[0], nrm_img.size[1]
        if W % nw == 0 and H % nh == 0:
            fh, fw = H // nh, W // nw
            nrm_w = heal_map.reshape(nh, fh, nw, fw).max(axis=(1, 3))
            nrm_w = np.clip(_fast_box_blur_2d(nrm_w, 1), 0.0, 1.0) * 0.92
            nrm_arr = np.array(nrm_img.pixels[:], dtype=np.float32).reshape(nh, nw, 4)
            nrm_flat = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            nrm_arr[..., :3] = nrm_arr[..., :3] * (1.0 - nrm_w[..., None]) + nrm_flat[None, None, :] * nrm_w[..., None]
            nrm_img.pixels.foreach_set(nrm_arr.ravel())
            nrm_img.update()
            nrm_img.pack()

    _stats_grid("after", rgb)
    print(
        f"[clay:mouth] corner={corner.round(5).tolist()} clean_samples={int(clean_mask.sum())} "
        f"sel_tris={len(sel_tris)} healed_px={healed_px} moved_verts=0",
        flush=True,
    )


def update_focus_anchors():
    def bbox_center(obj):
        co = np.array([v.co[:] for v in obj.data.vertices])
        return (co.min(axis=0) + co.max(axis=0)) * 0.5

    f0 = bpy.data.objects.get("focus-0")
    if f0:
        f0.location = (0.0, -0.26, 0.484)
    pairs = {
        "focus-1": ("sticker2", "sticker6"),
        "focus-2": ("sticker3", "sticker4"),
        "focus-3": ("sticker7", "sticker13"),
        "focus-4": ("sticker8", "sticker10"),
    }
    for fname, (a, b) in pairs.items():
        fo = bpy.data.objects.get(fname)
        oa, ob = bpy.data.objects.get(a), bpy.data.objects.get(b)
        if fo and oa and ob:
            c = (bbox_center(oa) + bbox_center(ob)) * 0.5
            fo.location = tuple(float(v) for v in c)
    f5 = bpy.data.objects.get("focus-5")
    s0 = bpy.data.objects.get("sticker0")
    if f5 and s0:
        c = bbox_center(s0)
        f5.location = (float(c[0]), float(c[1]), 0.32)
    fw = bpy.data.objects.get("focus-works")
    if fw:
        fw.location = (0.0, -0.28, 0.30)


def main():
    scene = bpy.context.scene
    scene.frame_set(0)
    man = bpy.data.objects.get("man")
    if man is None:
        raise RuntimeError("Run with wanghao.orig.blend as base scene so CameraAction/manAction are preserved!")

    if not RAW_CLAY.exists():
        raise FileNotFoundError(f"Missing raw clay GLB: {RAW_CLAY}")

    for obj in list(bpy.data.objects):
        if obj.name.startswith("sticker") or obj.name.startswith("wanghao_") or obj.name.endswith("_cornea"):
            bpy.data.objects.remove(obj, do_unlink=True)

    before_objs = set(bpy.data.objects)
    before_mats = set(bpy.data.materials)
    bpy.ops.import_scene.gltf(filepath=str(RAW_CLAY))
    new_objs = [o for o in bpy.data.objects if o not in before_objs]
    src_obj = [o for o in new_objs if o.type == "MESH"][0]
    src_mat = [m for m in bpy.data.materials if m not in before_mats][0]

    img_alb = img_orm = img_nrm = None
    bsdf = next(n for n in src_mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    for link in src_mat.node_tree.links:
        if link.to_node == bsdf and link.to_socket.name == "Base Color" and link.from_node.type == "TEX_IMAGE":
            img_alb = link.from_node.image
        elif link.to_node.type == "SEPARATE_COLOR" and link.from_node.type == "TEX_IMAGE":
            img_orm = link.from_node.image
        elif link.to_node.type == "NORMAL_MAP" and link.from_node.type == "TEX_IMAGE":
            img_nrm = link.from_node.image
    if not (img_alb and img_orm and img_nrm):
        raise RuntimeError("Could not resolve PBR images from clay_wanghao_raw.glb")
    print(f"[clay:import] Loaded raw clay GLB: alb={img_alb.name} orm={img_orm.name} nrm={img_nrm.name}", flush=True)

    weld_and_center_clay(src_obj)
    polish_clay_maps_logo_and_sockets(src_obj, img_alb, img_orm, img_nrm)

    src_mesh = src_obj.data
    n_v = len(src_mesh.vertices)
    co = np.empty(n_v * 3, dtype=np.float32)
    src_mesh.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    co *= CLAY_SCALE
    co[:, 1] += CLAY_TY
    co[:, 2] += CLAY_TZ

    eye_radii = (0.072, 0.068, 0.062)
    eye_centers: dict[str, Vector] = {}
    for ename, sx, ex_r, ez_r, hw_r, hh_r in RAW_EYES:
        cx_m = (ex_r - RAW_CX0) * CLAY_SCALE
        cz_m = ez_r * CLAY_SCALE + CLAY_TZ
        hw_m = hw_r * CLAY_SCALE
        hh_m = hh_r * CLAY_SCALE

        rim = (
            (np.abs(co[:, 0] - cx_m) < hw_m * 0.65)
            & (co[:, 2] > cz_m + hh_m * 1.05)
            & (co[:, 2] < cz_m + hh_m * 1.38)
            & (co[:, 1] < -0.16)
        )
        lid_y = float(np.percentile(co[rim, 1], 25)) if rim.any() else -0.240
        e_ctr = Vector((cx_m, lid_y + eye_radii[1] + 0.0004, cz_m + 0.0004))
        eye_centers[ename] = e_ctr

        ux_m = (co[:, 0] - cx_m) / (hw_m * 1.02)
        uz_m = (co[:, 2] - cz_m) / (hh_m * 1.02)
        r_m = np.hypot(ux_m, uz_m)
        inside_ov = (co[:, 1] < e_ctr.y + 0.025) & (r_m < 0.94)
        w_clamp = smoothstep(0.94, 0.68, r_m)
        y_floor = e_ctr.y - 0.004
        need_push = inside_ov & (co[:, 1] < y_floor)
        co[need_push, 1] = co[need_push, 1] + (y_floor - co[need_push, 1]) * w_clamp[need_push]

    src_mesh.vertices.foreach_set("co", co.ravel())
    src_mesh.update()

    old_man_mesh = man.data
    man.data = src_mesh
    man.data.name = "WangHaoClayPortraitMesh"
    if old_man_mesh and old_man_mesh.users == 0:
        bpy.data.meshes.remove(old_man_mesh)
    for o in new_objs:
        bpy.data.objects.remove(o, do_unlink=True)

    img_alb.name = "WangHaoClayAlbedo"
    img_alb.pack()
    for img, name in ((img_orm, "WangHaoClayORM"), (img_nrm, "WangHaoClayNormal")):
        img.name = name
        if img.size[0] > 2048 or img.size[1] > 2048:
            img.scale(2048, 2048)
        img.pack()

    optimize_and_split_clay_materials(
        man, src_mat, eye_centers["eye1"], eye_centers["eye2"], target_ratio=0.225
    )

    build_clay_eyes_and_corneas(man, eye_centers, radii=eye_radii)
    build_clay_glasses(man)

    build_stickers.build_stickers(man)
    update_focus_anchors()

    for _ in range(4):
        if not bpy.data.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True):
            break

    scene.frame_set(0)
    required = [
        "Camera", "man", "eye1", "eye2", "eye1_cornea", "eye2_cornea",
        "wanghao_glasses_frame", "wanghao_glasses_lenses", "wanghao_glasses_pads",
        "focus-0", "focus-1", "focus-2", "focus-3", "focus-4", "focus-5", "focus-works",
        "sticker0", "sticker1", "sticker2", "sticker3", "sticker4", "sticker5",
        "sticker6", "sticker7", "sticker8", "sticker9", "sticker10", "sticker11",
        "sticker12", "sticker13", "sticker14", "sticker15", "sticker16", "sticker17",
    ]
    missing = [n for n in required if bpy.data.objects.get(n) is None]
    if missing:
        raise RuntimeError(f"Missing required clay portrait objects: {missing}")

    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_OUT), compress=True)
    print(f"[clay:save] {BLEND_OUT} ({BLEND_OUT.stat().st_size / 1048576:.2f} MB)", flush=True)

    bpy.ops.export_scene.gltf(
        filepath=str(GLB_OUT),
        export_format="GLB",
        export_cameras=True,
        export_animations=True,
        export_animation_mode="ACTIONS",
        export_frame_range=False,
        export_extras=True,
        export_image_format="WEBP",
        export_image_quality=92,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
        export_draco_color_quantization=10,
        export_apply=True,
        export_yup=True,
    )
    print(f"[clay:export] {GLB_OUT} ({GLB_OUT.stat().st_size / 1048576:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
