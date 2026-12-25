"""Shared constants for the Wang Hao portrait rebuild.

All spatial coordinates are in the Blender scene's character space:
    +X = viewer's right (character's left)
    -Y = front (towards the studio camera)
    +Z = up
"""

from pathlib import Path

BLENDER_DIR = Path(__file__).resolve().parent
REPO_DIR = BLENDER_DIR.parent
WEB_DIR = REPO_DIR / "web"
TEX_DIR = BLENDER_DIR / "textures"
ASSET_DIR = BLENDER_DIR / "assets"
STICKER_DIR = WEB_DIR / ".sticker-build"

# Local reference photograph used to project Wang Hao's facial likeness.
# The raw photo is never copied into the repository; only derived textures are kept.
REF_PHOTO = Path(
    "/Users/WangHao/Pictures/我的图库/人文/身份证照片.jpg"
)
# Also checked in case the workspace is moved to another profile.
REF_PHOTO_FALLBACKS = [
    Path.home() / "Pictures/我的图库/人文/身份证照片.jpg",
]

# ---------------------------------------------------------------- face UV map
# Two planar charts: front hemisphere on the left of the atlas, back on the right.
FACE_X0, FACE_X1 = -0.36, 0.36
FACE_Z0, FACE_Z1 = -0.18, 0.82

FACE_U_FRONT = (0.012, 0.612)
FACE_U_BACK = (0.628, 0.988)
FACE_V = (0.015, 0.985)

# ------------------------------------------------------- photo <-> model space
# 2048px analysis grid of the 3994x3994 ID portrait.
PHOTO_SIZE = 2048
PHOTO_CX = 1016.0        # eye-midline x in 2048 photo pixels
PHOTO_CY_EYE = 761.0     # eye-line y in 2048 photo pixels
PHOTO_PPU = 1500.0       # photo pixels per model unit (isotropic)
EYE_Z = 0.486            # model z of the eye center line
EYE_X = 0.112            # model |x| of eye centers

# ------------------------------------------------------------- cloth UV map
CLOTH_X0, CLOTH_X1 = -0.72, 0.72
CLOTH_Z0, CLOTH_Z1 = -0.98, -0.05

# Front chart occupies the top half of the atlas, back chart the bottom half,
# giving both nearly full horizontal resolution for the fabric weave.
CLOTH_U_FRONT = (0.010, 0.990)
CLOTH_V_FRONT = (0.510, 0.990)
CLOTH_U_BACK = (0.010, 0.990)
CLOTH_V_BACK = (0.010, 0.495)

# Tiger-'王' screen print on the wearer's left chest (+X, viewer's right).
LOGO_CENTER_X = 0.195
LOGO_CENTER_Z = -0.385
LOGO_HALF_SIZE = 0.100

TEX_SIZE = 2048

# ------------------------------------------------------------- mouth shape
MOUTH_Z = 0.2325
MOUTH_HALF_W = 0.081


def mouth_env(x):
    """Smooth 1->0 envelope across the mouth half-width."""
    import numpy as np
    s = np.abs(x) / MOUTH_HALF_W
    return np.clip(1.0 - s * s, 0.0, 1.0)


def mouth_line_z(x):
    """Height of the closed lip seam across the mouth."""
    import numpy as np
    s = np.clip(x / MOUTH_HALF_W, -1.0, 1.0)
    return MOUTH_Z - 0.0022 * s * s


def lip_upper_height(x):
    """Vertical height of the upper vermilion above the lip seam."""
    import numpy as np
    e = mouth_env(x)
    s = np.abs(x) / MOUTH_HALF_W
    bow = 0.0042 * np.exp(-((s - 0.30) / 0.19) ** 2)
    dip = 0.0032 * np.exp(-((x / 0.011) ** 2))
    return (e ** 0.55) * (0.0222 + bow - dip)


def lip_lower_height(x):
    """Vertical height of the lower vermilion below the lip seam."""
    import numpy as np
    e = mouth_env(x)
    return (e ** 0.55) * (0.0275 + 0.0024 * np.exp(-((x / 0.032) ** 2)))


def lip_region_mask(x, z):
    """Soft mask of the lip vermilion (used by both geometry and textures)."""
    import numpy as np
    zm = mouth_line_z(x)
    hu = lip_upper_height(x)
    hl = lip_lower_height(x)
    env = mouth_env(x)
    above = np.clip((z - zm) / np.maximum(hu, 1e-5), 0.0, 1.0)
    below = np.clip((zm - z) / np.maximum(hl, 1e-5), 0.0, 1.0)
    # 1 inside vermilion, 0 outside; corners pinch shut
    top = np.clip((zm + hu - z) / 0.004, 0.0, 1.0)
    bot = np.clip((z - (zm - hl)) / 0.004, 0.0, 1.0)
    corner = np.clip(env / 0.08, 0.0, 1.0)
    return np.clip(top * bot * corner, 0.0, 1.0)


def face_uv(x, z, back=False):
    """Planar front/back atlas UV for a head point."""
    u0, u1 = FACE_U_BACK if back else FACE_U_FRONT
    u = u0 + (x - FACE_X0) / (FACE_X1 - FACE_X0) * (u1 - u0)
    v = FACE_V[0] + (z - FACE_Z0) / (FACE_Z1 - FACE_Z0) * (FACE_V[1] - FACE_V[0])
    return (u, v)


def face_uv_front_bounds():
    """Pixel bounds (x0, x1) of the front chart in a square face atlas."""
    u0, u1 = FACE_U_FRONT
    v0, v1 = FACE_V
    W = H = TEX_SIZE
    x0 = u0 * W
    x1 = u1 * W
    y_top = (1.0 - v1) * H
    y_bot = (1.0 - v0) * H
    return x0, x1, y_top, y_bot


def cloth_uv(x, z, back=False):
    u0, u1 = CLOTH_U_BACK if back else CLOTH_U_FRONT
    v0, v1 = CLOTH_V_BACK if back else CLOTH_V_FRONT
    u = u0 + (x - CLOTH_X0) / (CLOTH_X1 - CLOTH_X0) * (u1 - u0)
    v = v0 + (z - CLOTH_Z0) / (CLOTH_Z1 - CLOTH_Z0) * (v1 - v0)
    return (u, v)


def model_to_photo(x, z):
    px = PHOTO_CX + x * PHOTO_PPU
    py = PHOTO_CY_EYE + (EYE_Z - z) * PHOTO_PPU
    return px, py


def resolve_ref_photo():
    for candidate in (Path(REF_PHOTO), *REF_PHOTO_FALLBACKS):
        if candidate.exists():
            return candidate
    raise FileNotFoundError("Reference ID photo not found")
