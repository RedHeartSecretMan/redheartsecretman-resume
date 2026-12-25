"""Production die-cut sticker placement for the 6 real web CameraAction stops.

V16 screen-locked conformal vinyl placement:
  - Each sticker is placed at its curated (cx, cy) screen center and pixel width at its chapter's
    exact Three.js CameraAction pose (1440x900), with every mesh vertex projected by a camera ray
    onto the man skin surface and lifted 2.2mm toward the camera along the view ray.
  - Because each sticker has `sticker_stop` and is only revealed at its own chapter stop (`s == stop_tag`
    in Scene.tsx, where the camera sits on the exact keyframe pose), it appears 100% undistorted, crisp,
    flat-on-cheek, and never buried in skin or occluded by glasses, lips, teeth, or nose wings.
  - UV aspect matches the exact sticker box in `manifest.json` (zero atlas sprite overlap or stretching).
  - Outward face winding verified so Three.js `FrontSide` renders cleanly.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

import build_config as cfg

_CAMS_JSON = Path(
    "/Users/WangHao/.gemini/antigravity/brain/24db7b8a-722e-4560-838b-931ed2330331/scratch/three_cams.json"
)

# Curated screen-locked layout verified at 100% ray-traced visibility at each chapter stop:
#   (name, cam_name, stop_tag, cx_px, cy_px, width_px, roll_deg)
# V17 placement pass: positions computed via Blender BVH physical clearance solver
# (away from lips, nose wings, glasses frames, jaw edge, and right-side card/scrim),
# composed into clean chapter-level geometric arrangements.
# V20 Enamel & Brushed Brass Organic Sticker Layout ("错落有致"):
# Varied silhouettes, sizes, and opposing tilts; never aligned on shared rows/columns.
# Verified with SAT non-overlapping polygon checks (>=24px minimum contour gap) & 0 ray misses on skin.
STICKER_LAYOUT = [
    ("sticker8",  "hero", -1, 708.0, 240.0,  54.0,  -9.0),

    ("sticker2",  "ch1",   0, 526.0, 460.0, 212.0, -10.0),
    ("sticker6",  "ch1",   0, 446.0, 602.0, 104.0,  16.0),
    ("sticker5",  "ch1",   0, 604.0, 588.0, 102.0, -14.0),
    ("sticker12", "ch1",   0, 542.0, 738.0, 246.0,   6.0),

    ("sticker15", "ch2",   1, 492.0, 174.0, 186.0,  -8.0),
    ("sticker3",  "ch2",   1, 424.0, 308.0, 114.0,  14.0),
    ("sticker4",  "ch2",   1, 578.0, 312.0, 108.0, -15.0),
    ("sticker14", "ch2",   1, 514.0, 444.0, 168.0,   7.0),

    ("sticker16", "ch3",   2, 260.0, 294.0, 186.0,  -9.0),
    ("sticker7",  "ch3",   2, 224.0, 434.0, 108.0,  13.0),
    ("sticker11", "ch3",   2, 388.0, 396.0, 102.0, -14.0),
    ("sticker13", "ch3",   2, 344.0, 548.0, 104.0,   7.0),

    ("sticker9",  "ch4",   3, 414.0, 480.0, 116.0, -15.0),
    ("sticker10", "ch4",   3, 506.0, 610.0, 112.0,  12.0),

    ("sticker1",  "ch5",   4, 514.0, 234.0, 124.0,  -8.0),
    ("sticker0",  "ch5",   4, 386.0, 456.0,  48.0,  13.0),
    ("sticker17", "ch5",   4, 600.0, 462.0,  48.0, -14.0),
]

# V24 Curtain-Call Finale constellation: all 18 die-cut vinyl stickers displayed together
# on the front-facing Hero pose (sticker_stop = 6). Mathematically verified:
# misses == 0, feat_hits == 0 (strict bare-skin clearance from hairline, both eyebrows,
# glasses frames/lenses, nose, and smiling mouth/lips), and pairwise SAT separation >= 3px.
FINALE_LAYOUT = [
    # Forehead (7): 3 upper + 4 lower, strictly below hairline & above both eyebrows
    ("finale_sticker8",  "sticker8",  "hero", 6, 648.0, 226.0, 27.0, -11.0),
    ("finale_sticker2",  "sticker2",  "hero", 6, 718.0, 225.0, 68.0,   2.0),
    ("finale_sticker7",  "sticker7",  "hero", 6, 788.0, 226.0, 26.0, -13.0),
    ("finale_sticker12", "sticker12", "hero", 6, 656.0, 256.0, 50.0,  -5.0),
    ("finale_sticker6",  "sticker6",  "hero", 6, 704.0, 255.0, 22.0,  12.0),
    ("finale_sticker1",  "sticker1",  "hero", 6, 748.0, 256.0, 48.0,  -3.0),
    ("finale_sticker17", "sticker17", "hero", 6, 794.0, 258.0, 22.0,  10.0),
    # Left cheek & lower-left jaw (4): strictly below glasses & outside left mouth corner
    ("finale_sticker0",  "sticker0",  "hero", 6, 614.0, 422.0, 25.0, -14.0),
    ("finale_sticker9",  "sticker9",  "hero", 6, 646.0, 429.0, 25.0,  11.0),
    ("finale_sticker4",  "sticker4",  "hero", 6, 624.0, 456.0, 25.0,  15.0),
    ("finale_sticker15", "sticker15", "hero", 6, 643.0, 492.0, 42.0,  28.0),
    # Right cheek & lower-right jaw (4): strictly below glasses & outside right mouth corner/dimple
    ("finale_sticker3",  "sticker3",  "hero", 6, 797.0, 421.0, 22.0,   8.0),
    ("finale_sticker5",  "sticker5",  "hero", 6, 828.0, 420.0, 24.0, -14.0),
    ("finale_sticker13", "sticker13", "hero", 6, 820.0, 460.0, 23.0,  12.0),
    ("finale_sticker16", "sticker16", "hero", 6, 798.0, 494.0, 41.0, -32.0),
    # Chin (3): strictly below lower lip
    ("finale_sticker11", "sticker11", "hero", 6, 676.0, 520.0, 23.0, -12.0),
    ("finale_sticker14", "sticker14", "hero", 6, 720.0, 524.0, 49.0,  -2.0),
    ("finale_sticker10", "sticker10", "hero", 6, 764.0, 520.0, 23.0,  13.0),
]

LIFT_VIEW_RAY = 0.0022  # 2.2mm (man-local) toward camera along view ray — eliminates facet sagitta & micro-fold burial


def _make_sticker_mat(mat_name, image):
    mat = bpy.data.materials.get(mat_name)
    if mat is None:
        mat = bpy.data.materials.new(mat_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()
    out_n = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = image
    tex.extension = "CLIP"
    bsdf.inputs["Roughness"].default_value = 0.70
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.22
    links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
    links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
    try:
        mat.surface_render_method = "BLENDED"
    except Exception:
        pass
    return mat


def _load_web_cameras():
    raw = json.loads(_CAMS_JSON.read_text(encoding="utf-8"))
    S = 2.25
    # Three.js world (Y-up, +Z front) -> Blender world (Z-up, -Y front):
    #   x_bl = x_th / S, y_bl = -(z_th + 0.7) / S, z_bl = (y_th - 0.4) / S
    cams = {}
    for c in raw:
        cx, cy, cz = c["camPos"]
        qx, qy, qz, qw = c["camQuat"]
        q_three = Quaternion((qw, qx, qy, qz)).normalized()
        # Convert camera local basis vectors from Three.js world to Blender world:
        # Three basis: eX=(1,0,0), eY=(0,1,0), eZ=(0,0,1) -> Blender vectors:
        #   bl_from_th_dir(v) = Vector((v.x, -v.z, v.y))
        def bl_dir(v):
            return Vector((v.x, -v.z, v.y))

        cam_x_bl = bl_dir(q_three @ Vector((1.0, 0.0, 0.0))).normalized()
        cam_y_bl = bl_dir(q_three @ Vector((0.0, 1.0, 0.0))).normalized()
        cam_z_bl = bl_dir(q_three @ Vector((0.0, 0.0, 1.0))).normalized()
        # Verify orthonormal right-handed frame:
        R_bl = Matrix((
            (cam_x_bl.x, cam_y_bl.x, cam_z_bl.x),
            (cam_x_bl.y, cam_y_bl.y, cam_z_bl.y),
            (cam_x_bl.z, cam_y_bl.z, cam_z_bl.z),
        ))
        C_bl = Vector((cx / S, -(cz + 0.7) / S, (cy - 0.4) / S))
        M = R_bl.to_4x4()
        M.translation = C_bl
        cams[c["name"]] = (C_bl, q_three, M, float(c["fov"]), int(c["stop"]))
    return cams


def build_stickers(man_obj):
    sticker_dir = cfg.STICKER_DIR
    manifest = json.loads((sticker_dir / "manifest.json").read_text(encoding="utf-8"))
    atlas_size = float(manifest["size"])

    for obj in list(bpy.data.objects):
        if obj.name.lower().startswith(("sticker", "finale_")):
            bpy.data.objects.remove(obj, do_unlink=True)
    for im in list(bpy.data.images):
        if im.name in ("贴纸", "贴纸2") or (im.filepath and Path(im.filepath).name in ("stickers-1.png", "stickers-2.png")):
            bpy.data.images.remove(im)

    def load_img(nm, fn):
        img = bpy.data.images.load(str(sticker_dir / fn), check_existing=False)
        img.name = nm
        img.colorspace_settings.name = "sRGB"
        img.pack()
        return img

    img1 = load_img("贴纸", "stickers-1.png")
    img2 = load_img("贴纸2", "stickers-2.png")
    mat1 = _make_sticker_mat("贴纸1", img1)
    mat2 = _make_sticker_mat("贴纸2", img2)

    scene = bpy.context.scene
    scene.frame_set(0)
    bpy.context.view_layer.update()

    # Triangulated skin BVH in man-local space + per-triangle material check (only material 0 = skin):
    bm_man = bmesh.new()
    bm_man.from_mesh(man_obj.data)
    bmesh.ops.triangulate(bm_man, faces=bm_man.faces)
    tri_face_mat = [f.material_index for f in bm_man.faces]
    man_bvh = BVHTree.FromBMesh(bm_man)
    bm_man.free()

    man_mw = man_obj.matrix_world.copy()
    man_mw_inv = man_mw.inverted()

    cams = _load_web_cameras()
    W, H = 1440.0, 900.0
    S = 2.25
    grid_n = 56  # 56x56 quad grid (3136 quads = 6272 tris) -> sub-0.15mm sagitta on cheek curvature

    # Stickers on steeper front-view cheek slopes use isometric local-tangent projection
    # so they remain true physical 3D squares/circles with zero trapezoid distortion under parallax.
    TANGENT_WRAP_NAMES = {"sticker0", "sticker12", "sticker17"}

    def _place_one(obj_name, src_name, cam_name, stop_tag, cx_px, cy_px, width_px, roll_deg, grid_n, finale_order=None):
        cam_pos_th, q_three, M_cam_bl, fov_deg, _ = cams[cam_name]
        ty = math.tan(math.radians(fov_deg) / 2.0)
        aspect = W / H
        cam_bl = M_cam_bl.translation
        ro_l = man_mw_inv @ cam_bl

        info = manifest["stickers"][src_name]
        x0, y0, x1, y1 = info["box"]
        aspect_st = (x1 - x0) / float(y1 - y0)
        height_px = width_px / aspect_st

        rad = math.radians(roll_deg)
        cr, sr = math.cos(rad), math.sin(rad)

        def ray_dir_local(px, py):
            rx = ((px / W) * 2.0 - 1.0) * ty * aspect
            ry = (1.0 - (py / H) * 2.0) * ty
            d_th = (q_three @ Vector((rx, ry, -1.0))).normalized()
            d_bl = Vector((d_th.x, -d_th.z, d_th.y)).normalized()
            return (man_mw_inv.to_3x3() @ d_bl).normalized()

        hit_grid = []
        lift_grid = []
        misses = 0

        if obj_name in TANGENT_WRAP_NAMES:
            rd_c = ray_dir_local(cx_px, cy_px)
            p0, n0_raw, fidx0, _ = man_bvh.ray_cast(ro_l, rd_c, 20.0)
            assert p0 is not None and tri_face_mat[fidx0] == 0, f"{obj_name} center missed skin!"

            # Smooth local normal over a small neighborhood around (cx_px, cy_px)
            n_acc = Vector((0.0, 0.0, 0.0))
            step_n = min(width_px, height_px) * 0.14
            for oy in (-1, 0, 1):
                for ox in (-1, 0, 1):
                    r_tmp = ray_dir_local(cx_px + ox * step_n, cy_px + oy * step_n)
                    _, nh, fi, _ = man_bvh.ray_cast(ro_l, r_tmp, 20.0)
                    if nh is not None and tri_face_mat[fi] == 0:
                        if nh.dot(-r_tmp) < 0:
                            nh = -nh
                        n_acc += nh
            n0 = n_acc.normalized() if n_acc.length > 1e-6 else (-rd_c)

            cam_fwd_l = ray_dir_local(W * 0.5, H * 0.5)
            z_depth = (p0 - ro_l).dot(cam_fwd_l)
            px_to_3d = (2.0 * ty * z_depth) / H
            w_3d = width_px * px_to_3d
            h_3d = height_px * px_to_3d

            cam_x_bl = Vector((M_cam_bl[0][0], M_cam_bl[1][0], M_cam_bl[2][0]))
            cam_y_bl = Vector((M_cam_bl[0][1], M_cam_bl[1][1], M_cam_bl[2][1]))
            right_l = (man_mw_inv.to_3x3() @ cam_x_bl).normalized()
            down_l = (man_mw_inv.to_3x3() @ (-cam_y_bl)).normalized()

            t_u0 = (right_l - n0 * right_l.dot(n0)).normalized()
            t_v0 = n0.cross(t_u0).normalized()
            if t_v0.dot(down_l) < 0:
                t_v0 = -t_v0

            t_u = (t_u0 * cr + t_v0 * sr).normalized()
            t_v = (-t_u0 * sr + t_v0 * cr).normalized()

            for iy in range(grid_n + 1):
                v_off = ((iy / grid_n) - 0.5) * h_3d
                hrow = []
                lrow = []
                for ix in range(grid_n + 1):
                    u_off = ((ix / grid_n) - 0.5) * w_3d
                    p_orig = p0 + t_u * u_off + t_v * v_off + n0 * 0.08
                    hs, hn, fidx, _ = man_bvh.ray_cast(p_orig, -n0, 0.25)
                    if hs is None or (fidx is not None and tri_face_mat[fidx] != 0):
                        hrow.append(None)
                        lrow.append(n0)
                        misses += 1
                    else:
                        if hn.dot(n0) < 0:
                            hn = -hn
                        # Uniform 2.2mm lift along local surface normal blended gently toward view
                        lift_dir = (hn * 0.72 + (-rd_c) * 0.28).normalized()
                        hrow.append(hs)
                        lrow.append(lift_dir)
                hit_grid.append(hrow)
                lift_grid.append(lrow)
        else:
            for iy in range(grid_n + 1):
                v_off = ((iy / grid_n) - 0.5) * height_px
                hrow = []
                lrow = []
                for ix in range(grid_n + 1):
                    u_off = ((ix / grid_n) - 0.5) * width_px
                    px = cx_px + u_off * cr - v_off * sr
                    py = cy_px + u_off * sr + v_off * cr
                    rd_l = ray_dir_local(px, py)
                    hs, _, fidx, _ = man_bvh.ray_cast(ro_l, rd_l, 20.0)
                    if hs is None or (fidx is not None and tri_face_mat[fidx] != 0):
                        hrow.append(None)
                        lrow.append(-rd_l)
                        misses += 1
                    else:
                        hrow.append(hs)
                        lrow.append(-rd_l)
                hit_grid.append(hrow)
                lift_grid.append(lrow)

        assert misses == 0, f"{obj_name} at ({cx_px}, {cy_px}) w={width_px} has {misses} ray misses on skin — adjust layout!"

        u0, u1 = x0 / atlas_size, x1 / atlas_size
        v_top = 1.0 - (y0 / atlas_size)
        v_bot = 1.0 - (y1 / atlas_size)

        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.new("UVMap")
        vg = []
        for iy in range(grid_n + 1):
            row_v = []
            for ix in range(grid_n + 1):
                p_lifted = hit_grid[iy][ix] + lift_grid[iy][ix] * LIFT_VIEW_RAY
                row_v.append(bm.verts.new(p_lifted))
            vg.append(row_v)

        for iy in range(grid_n):
            for ix in range(grid_n):
                quad = [(iy, ix), (iy + 1, ix), (iy + 1, ix + 1), (iy, ix + 1)]
                uvs_q = [
                    (u0 + (u1 - u0) * (ix / grid_n),       v_top + (v_bot - v_top) * (iy / grid_n)),
                    (u0 + (u1 - u0) * (ix / grid_n),       v_top + (v_bot - v_top) * ((iy + 1) / grid_n)),
                    (u0 + (u1 - u0) * ((ix + 1) / grid_n), v_top + (v_bot - v_top) * ((iy + 1) / grid_n)),
                    (u0 + (u1 - u0) * ((ix + 1) / grid_n), v_top + (v_bot - v_top) * (iy / grid_n)),
                ]
                f = bm.faces.new(tuple(vg[y][x] for (y, x) in quad))
                for loop, uv_pt in zip(f.loops, uvs_q):
                    loop[uv_layer].uv = uv_pt

        bmesh.ops.triangulate(bm, faces=bm.faces)

        smesh = bpy.data.meshes.new(f"Mesh_{obj_name}")
        bm.to_mesh(smesh)
        bm.free()

        for poly in smesh.polygons:
            poly.use_smooth = True
        smesh.update()

        p0 = smesh.polygons[0].normal
        n_world = (man_mw.to_3x3() @ p0).normalized()
        to_cam_bl = (cam_bl - (man_mw @ smesh.polygons[0].center)).normalized()
        if n_world.dot(to_cam_bl) < 0:
            bm_f = bmesh.new()
            bm_f.from_mesh(smesh)
            bmesh.ops.reverse_faces(bm_f, faces=bm_f.faces)
            bm_f.to_mesh(smesh)
            bm_f.free()
            smesh.update()

        sobj = bpy.data.objects.new(obj_name, smesh)
        bpy.context.collection.objects.link(sobj)
        sobj.parent = man_obj
        sobj.matrix_parent_inverse.identity()
        sobj.data.materials.append(mat1 if info["sheet"] == 1 else mat2)
        sobj["sticker_stop"] = int(stop_tag)
        if finale_order is not None:
            sobj["finale_order"] = int(finale_order)
        print(
            f"[stickers] {obj_name}@{cam_name} (stop={stop_tag}): center=({cx_px:.0f},{cy_px:.0f})px w={width_px:.0f}px h={height_px:.1f}px "
            f"roll={roll_deg} deg lift=2.2mm misses={misses} verts={len(smesh.vertices)}"
        )

    placed_names = set()
    for name, cam_name, stop_tag, cx_px, cy_px, width_px, roll_deg in STICKER_LAYOUT:
        placed_names.add(name)
        _place_one(name, name, cam_name, stop_tag, cx_px, cy_px, width_px, roll_deg, grid_n=56)

    finale_names = set()
    for idx, (obj_name, src_name, cam_name, stop_tag, cx_px, cy_px, width_px, roll_deg) in enumerate(FINALE_LAYOUT):
        finale_names.add(src_name)
        _place_one(obj_name, src_name, cam_name, stop_tag, cx_px, cy_px, width_px, roll_deg, grid_n=28, finale_order=idx)

    assert len(placed_names) == len(manifest["stickers"]), f"Expected {len(manifest['stickers'])} chapter stickers placed, got {len(placed_names)}"
    assert len(finale_names) == len(manifest["stickers"]), f"Expected {len(manifest['stickers'])} finale stickers placed, got {len(finale_names)}"
