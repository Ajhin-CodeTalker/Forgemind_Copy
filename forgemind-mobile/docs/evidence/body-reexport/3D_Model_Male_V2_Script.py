"""
ForgeMind V2 body rig builder  (Blender 4.x / 5.x, run from Scripting > Text Editor)
MALE VERSION: GENDER = "male", outputs 3D_Model_Male_V2_rigged.glb / 3D_Model_Male_V2_contract.json

Takes the static V2 body mesh and builds the lean skeleton that every garment is
skinned to, then binds, verifies and exports a GLB.

Run ONE stage at a time: set STAGE below, press Run Script (Alt+P), read the
System Console (Window > Toggle System Console on Windows).

  1. prep       clean mesh, set height/origin, cut triangles, name it
  2. skeleton   estimate joints from the mesh and create the armature
                -> THEN FIT BY HAND in Edit Mode (X-Axis Mirror on) and check
  3. bind       automatic weights + limit to 4 influences + normalize
  4. test_pose  bend limbs to eyeball the weights   (reset_pose undoes it)
  5. verify     numeric checks, prints PASS/FAIL
  6. export     verify, then write <name>_rigged.glb + <name>_contract.json

Conventions (the garment contract):
  - Z up in Blender (Y up in glTF), body faces -Y, character's left = +X (.L)
  - origin = floor, centred under the body, height = TARGET_HEIGHT
  - bone names below are fixed; garments must be skinned to the SAME names
  - wig -> "head" bone, shoes -> foot/toe bones

History: this script produced the female V2 rig (verify ALL PASS, exported).
Change vs. the original: verify no longer fails on the "root" bone having no
weights (root is the floor origin bone and is intentionally unweighted).
"""
import json
import os

try:
    import bpy
    import bmesh
    from mathutils import Matrix, Vector
except ImportError:  # lets the pure-math part be unit-tested outside Blender
    bpy = None

# ================================ CONFIG ================================
STAGE = "verify"             # prep | skeleton | bind | test_pose | reset_pose | verify | export
GENDER = "male"            # "female" | "male"  (only used for output file names)
MESH_NAME = "mesh_node"    # body object name in the .blend; falls back to the only mesh
BODY_NAME = "Body"         # name given to the body object/mesh after prep (contract name)
ARMATURE_NAME = "FM_Armature"
TARGET_HEIGHT = 1.9        # metres, same as V1
TARGET_TRIS = 20000        # decimate down to about this
MAX_INFLUENCES = 4         # glTF skin limit per vertex
ADD_DEFAULT_MATERIAL = True
REBUILD_SKELETON = False   # True discards a hand-fitted armature and rebuilds it
OUT_DIR = ""               # "" = folder of the .blend file
# ========================================================================

# Spine joints as fractions of height: pelvis head, then each bone's tail.
SPINE_F = [0.50, 0.56, 0.64, 0.72, 0.80, 0.87]

# (name, parent, head landmark, tail landmark)
CENTER_BONES = [
    ("root", None, "root_h", "root_t"),
    ("pelvis", "root", "sp0", "sp1"),
    ("spine_01", "pelvis", "sp1", "sp2"),
    ("spine_02", "spine_01", "sp2", "sp3"),
    ("spine_03", "spine_02", "sp3", "sp4"),
    ("neck", "spine_03", "sp4", "sp5"),
    ("head", "neck", "sp5", "head_t"),
]
SIDE_BONES = [  # built twice: name.L (+X) and name.R (-X)
    ("clavicle", "spine_03", "clav", "shoulder"),
    ("upperarm", "clavicle", "shoulder", "elbow"),
    ("forearm", "upperarm", "elbow", "wrist"),
    ("hand", "forearm", "wrist", "tip"),
    ("thigh", "pelvis", "hip", "knee"),
    ("shin", "thigh", "knee", "ankle"),
    ("foot", "shin", "ankle", "ball"),
    ("toe", "foot", "ball", "toetip"),
]
SIDED_NAMES = {b[0] for b in SIDE_BONES}


def bone_table():
    """[(bone_name, parent_name or None, head_key, tail_key)] for both sides."""
    rows = list(CENTER_BONES)
    for side in ("L", "R"):
        for name, parent, h, t in SIDE_BONES:
            p = f"{parent}.{side}" if parent in SIDED_NAMES else parent
            rows.append((f"{name}.{side}", p, f"{h}_{side}", f"{t}_{side}"))
    return rows


# ------------------------- pure math (no bpy needed) -------------------------
def _mean(vals):
    vals = list(vals)
    return sum(vals) / len(vals) if vals else None


def estimate_landmarks(pts):
    """pts: [(x, y, z)] of the prepped body (feet at z=0, centred, +X = left,
    front = -Y).  Returns (landmarks, warnings).  Heuristic: every joint is a
    starting guess to be checked by eye and nudged in Edit Mode."""
    warns = []
    zmin = min(p[2] for p in pts)
    zmax = max(p[2] for p in pts)
    H = zmax - zmin

    def z(f):
        return zmin + f * H

    def mid_y(f, half=0.10):
        v = _mean(p[1] for p in pts if abs(p[2] - z(f)) <= 0.015 * H and abs(p[0]) <= half * H)
        return 0.0 if v is None else v

    lm = {}
    sp = [(0.0, mid_y(f), z(f)) for f in SPINE_F]
    for i, p in enumerate(sp):
        lm[f"sp{i}"] = p
    lm["head_t"] = (0.0, mid_y(0.93), zmax)
    lm["root_h"] = (0.0, sp[0][1], zmin)
    lm["root_t"] = (0.0, sp[0][1], z(0.08))

    # ---- shoulder: outer edge of the body at shoulder height, minus deltoid
    zs = z(0.80)
    band = [p[0] for p in pts if abs(p[2] - zs) <= 0.02 * H and p[0] > 0]
    if band and max(band) > 0.30 * H:
        warns.append("Body is wider than 0.30H at shoulder height: T-pose? Check shoulders and arms by hand.")
    xs = (max(band) - 0.035 * H) if band else 0.15 * H
    xs = min(max(xs, 0.08 * H), 0.20 * H)
    S = (xs, mid_y(0.80), zs)
    lm["shoulder_L"] = S
    lm["clav_L"] = (0.02 * H, S[1], zs)

    # ---- legs (+X side only; mirrored later)
    zh, zk, za = z(0.52), z(0.285), z(0.045)
    kn = [p for p in pts if z(0.27) <= p[2] <= z(0.30) and p[0] > 0]
    an = [p for p in pts if z(0.05) <= p[2] <= z(0.09) and p[0] > 0]
    xk = _mean(p[0] for p in kn) or 0.07 * H
    yk = _mean(p[1] for p in kn) or sp[0][1]
    xa = _mean(p[0] for p in an) or 0.07 * H
    ya = _mean(p[1] for p in an) or sp[0][1]
    xh = xk + (xk - xa) / (zk - za) * (zh - zk)
    xh = min(max(xh, 0.04 * H), 0.13 * H)
    lm["hip_L"] = (xh, mid_y(0.52), zh)
    lm["knee_L"] = (xk, yk, zk)
    lm["ankle_L"] = (xa, ya, za)

    foot = [p for p in pts if p[2] <= z(0.07) and p[0] > 0]
    toe_y = min((p[1] for p in foot), default=ya - 0.07 * H)
    heel_y = max((p[1] for p in foot), default=ya + 0.03 * H)
    fwd, back = ya - toe_y, heel_y - ya
    if fwd < back:
        warns.append("Foot extends further toward +Y than -Y: the mesh may face +Y. "
                     "Contract is front = -Y. Rotate the body 180 deg about Z and re-run prep.")
    if fwd < 0.02 * H:
        fwd = 0.06 * H
        toe_y = ya - fwd
    lm["ball_L"] = (xa, ya - 0.62 * fwd, z(0.018))
    lm["toetip_L"] = (xa, toe_y, z(0.012))

    # ---- arm: farthest body point from the shoulder, outside the hips/thighs
    hip_outer = xh + 0.06 * H
    cands = [p for p in pts if p[2] > z(0.30) and p[0] > hip_outer]

    def dist(p):
        return ((p[0] - S[0]) ** 2 + (p[1] - S[1]) ** 2 + (p[2] - S[2]) ** 2) ** 0.5

    tip = max(cands, key=dist) if cands else None
    if tip is None or dist(tip) < 0.30 * H:
        tip = (S[0], S[1], S[2] - 0.44 * H)
        warns.append("Could not find the hand tip (arms hug the body?): arm set straight down. Fit by hand.")
    lm["tip_L"] = tuple(tip)
    for key, f in (("elbow_L", 0.42), ("wrist_L", 0.755)):
        lm[key] = tuple(S[i] + f * (tip[i] - S[i]) for i in range(3))

    # ---- mirror every _L landmark to _R
    for key in [k for k in lm if k.endswith("_L")]:
        x, y, zz = lm[key]
        lm[key[:-2] + "_R"] = (-x, y, zz)
    return lm, warns


# ------------------------------ Blender helpers ------------------------------
def _need_bpy():
    if bpy is None:
        raise RuntimeError("Run this inside Blender (Scripting workspace).")


def ensure_object_mode():
    ob = bpy.context.object
    if ob is not None and ob.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")


def select_only(*objs):
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[-1]


def get_mesh():
    ob = bpy.data.objects.get(MESH_NAME) or bpy.data.objects.get(BODY_NAME)
    if ob is None:
        meshes = [o for o in bpy.data.objects if o.type == "MESH"]
        if len(meshes) != 1:
            raise RuntimeError(f"Mesh '{MESH_NAME}' not found and {len(meshes)} mesh objects exist. Set MESH_NAME.")
        ob = meshes[0]
    return ob


def get_armature():
    arm = bpy.data.objects.get(ARMATURE_NAME)
    if arm is None or arm.type != "ARMATURE":
        raise RuntimeError(f"Armature '{ARMATURE_NAME}' not found. Run the skeleton stage first.")
    return arm


def tri_count(me):
    return sum(len(p.vertices) - 2 for p in me.polygons)


def is_identity(ob, tol=1e-4):
    m = ob.matrix_world
    return all(abs(m[i][j] - (1.0 if i == j else 0.0)) < tol for i in range(4) for j in range(4))


# --------------------------------- stages ---------------------------------
def stage_prep():
    _need_bpy()
    ensure_object_mode()
    ob = get_mesh()
    select_only(ob)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = ob.data

    if me.shape_keys:
        print("[prep] shape keys found and removed (slider is out of scope; they block decimation).")
        ob.shape_key_clear()

    # height + origin (feet centre at world origin)
    zs = [v.co.z for v in me.vertices]
    h = max(zs) - min(zs)
    if abs(h - TARGET_HEIGHT) > 1e-3:
        me.transform(Matrix.Scale(TARGET_HEIGHT / h, 4))
    xs, ys, zs = ([v.co[i] for v in me.vertices] for i in range(3))
    off = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, min(zs)))
    me.transform(Matrix.Translation(-off))
    me.update()

    # cleanup
    bm = bmesh.new()
    bm.from_mesh(me)
    n0 = len(bm.verts)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    loose = [v for v in bm.verts if not v.link_edges]
    if loose:
        bmesh.ops.delete(bm, geom=loose, context="VERTS")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    nonman = sum(1 for e in bm.edges if not e.is_manifold)
    n1 = len(bm.verts)
    bm.to_mesh(me)
    bm.free()
    me.update()

    # triangle budget
    tris = tri_count(me)
    if tris > TARGET_TRIS:
        mod = ob.modifiers.new("FM_Decimate", "DECIMATE")
        mod.ratio = TARGET_TRIS / tris
        mod.use_symmetry = True      # keeps the left/right halves identical for rigging
        mod.symmetry_axis = "X"
        select_only(ob)
        bpy.ops.object.modifier_apply(modifier=mod.name)
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()

    ob.name = BODY_NAME
    me.name = BODY_NAME
    if ADD_DEFAULT_MATERIAL and not me.materials:
        try:
            mat = bpy.data.materials.new("FM_Skin")
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf:
                bsdf.inputs["Base Color"].default_value = (0.80, 0.62, 0.52, 1.0)
            me.materials.append(mat)
        except Exception as e:  # noqa: BLE001
            print("[prep] default material skipped:", e)

    print(f"[prep] verts {n0}->{n1}, tris {tris}->{tri_count(me)}, non-manifold edges {nonman}, "
          f"height {ob.dimensions.z:.3f}, name '{ob.name}'")
    if nonman:
        print("[prep] WARNING: non-manifold edges can make automatic weights fail. "
              "Fix holes/overlaps (Mesh > Clean Up, or Remesh) before bind.")
    print("[prep] Save As a NEW file now (e.g. ..._rigged.blend) so the original V2 stays untouched.")


def stage_skeleton():
    _need_bpy()
    ensure_object_mode()
    ob = get_mesh()
    existing = bpy.data.objects.get(ARMATURE_NAME)
    if existing is not None:
        if not REBUILD_SKELETON:
            raise RuntimeError(f"'{ARMATURE_NAME}' already exists. Rebuilding would discard hand edits. "
                               "Set REBUILD_SKELETON = True to replace it.")
        bpy.data.objects.remove(existing, do_unlink=True)

    pts = [tuple(ob.matrix_world @ v.co) for v in ob.data.vertices]
    lm, warns = estimate_landmarks(pts)

    data = bpy.data.armatures.new(ARMATURE_NAME)
    arm = bpy.data.objects.new(ARMATURE_NAME, data)
    bpy.context.scene.collection.objects.link(arm)
    arm.show_in_front = True
    data.display_type = "OCTAHEDRAL"
    select_only(arm)
    bpy.ops.object.mode_set(mode="EDIT")
    eb = data.edit_bones
    for name, parent, hk, tk in bone_table():
        b = eb.new(name)
        b.head = Vector(lm[hk])
        b.tail = Vector(lm[tk])
        b.use_deform = True
        if parent:
            b.parent = eb[parent]
            if (b.head - eb[parent].tail).length < 1e-6:
                b.use_connect = True
    bpy.ops.object.mode_set(mode="OBJECT")

    print(f"[skeleton] created {len(data.bones)} bones")
    for w in warns:
        print("[skeleton] WARNING:", w)
    print("[skeleton] NEXT: select the armature, Tab into Edit Mode, turn on X-Axis Mirror, "
          "and move joints to sit inside the mesh (shoulders, elbows, wrists, hips, knees, ankles). "
          "Do not rename bones. Then run 'bind'.")


def limit_influences(ob, limit):
    for v in ob.data.vertices:
        gs = sorted(((g.group, g.weight) for g in v.groups), key=lambda t: t[1], reverse=True)
        keep, drop = gs[:limit], gs[limit:]
        for gi, _ in drop:
            ob.vertex_groups[gi].remove([v.index])
        total = sum(w for _, w in keep)
        if total > 0:
            for gi, w in keep:
                ob.vertex_groups[gi].add([v.index], w / total, "REPLACE")


def stage_reset_pose():
    _need_bpy()
    arm = get_armature()
    for pb in arm.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)
        pb.scale = (1.0, 1.0, 1.0)
    print("[reset_pose] done")


def stage_bind():
    _need_bpy()
    ensure_object_mode()
    ob, arm = get_mesh(), get_armature()
    for o in (ob, arm):
        if not is_identity(o):
            raise RuntimeError(f"'{o.name}' has an unapplied transform. Apply it (Ctrl+A > All Transforms) "
                               "so the mesh and rig share one coordinate frame.")
    stage_reset_pose()
    for m in [m for m in ob.modifiers if m.type == "ARMATURE"]:
        ob.modifiers.remove(m)
    ob.vertex_groups.clear()
    ob.parent = None
    select_only(ob, arm)  # armature last = active
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    limit_influences(ob, MAX_INFLUENCES)
    print("[bind] bound with automatic weights, influences limited and renormalized. NEXT: test_pose, then verify.")


TEST_POSE = {
    "upperarm.L": -0.6, "upperarm.R": -0.6, "forearm.L": -0.8, "forearm.R": -0.8,
    "thigh.L": -0.7, "thigh.R": -0.7, "shin.L": 0.9, "shin.R": 0.9,
    "spine_02": 0.3, "neck": 0.3,
}


def stage_test_pose():
    _need_bpy()
    arm = get_armature()
    for name, rx in TEST_POSE.items():
        pb = arm.pose.bones[name]
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (rx, 0.0, 0.0)
    print("[test_pose] limbs bent. Look for stretched skin, collapsed joints, skin dragged between legs/arms. "
          "Run reset_pose when done. (Direction depends on bone roll; only the deformation quality matters.)")


def stage_verify():
    _need_bpy()
    ob, arm = get_mesh(), get_armature()
    results = []

    def check(label, ok, detail=""):
        results.append(ok)
        print(f"  [{'PASS' if ok else 'FAIL'}] {label} {detail}")

    print("[verify]")
    tris = tri_count(ob.data)
    check("triangles <= target", tris <= TARGET_TRIS * 1.05, f"({tris})")
    check("height", abs(ob.dimensions.z - TARGET_HEIGHT) < 0.01, f"({ob.dimensions.z:.3f})")
    check("mesh/armature transforms applied", is_identity(ob) and is_identity(arm))
    check("no shape keys", not ob.data.shape_keys)

    expected = [r[0] for r in bone_table()]
    have = [b.name for b in arm.data.bones]
    check("bone names match contract", sorted(have) == sorted(expected),
          f"(missing {sorted(set(expected) - set(have))}, extra {sorted(set(have) - set(expected))})")
    check("all bones deform", all(b.use_deform for b in arm.data.bones))
    mods = [m for m in ob.modifiers if m.type == "ARMATURE" and m.object == arm]
    check("armature modifier targets rig", len(mods) == 1)
    check("vertex groups == bones", sorted(g.name for g in ob.vertex_groups) == sorted(expected))

    bad_total, over, used = 0, 0, set()
    for v in ob.data.vertices:
        ws = [(g.group, g.weight) for g in v.groups if g.weight > 1e-4]
        if not ws:
            bad_total += 1
        if len(ws) > MAX_INFLUENCES:
            over += 1
        used.update(g for g, _ in ws)
    check("every vertex weighted", bad_total == 0, f"({bad_total} unweighted)")
    check(f"<= {MAX_INFLUENCES} influences per vertex", over == 0, f"({over} over)")
    # "root" is the floor origin bone and is intentionally unweighted, so it is skipped here.
    empty = [g.name for g in ob.vertex_groups if g.index not in used and g.name != "root"]
    check("every bone influences some vertices", not empty, f"(empty: {empty})")

    sym = 0.0
    for n in expected:
        if n.endswith(".L"):
            a, b = arm.data.bones[n], arm.data.bones[n[:-2] + ".R"]
            sym = max(sym, abs(a.head_local.x + b.head_local.x), abs(a.head_local.z - b.head_local.z))
    check("left/right bones symmetric", sym < 1e-3, f"(max error {sym:.4f} m)")

    ok = all(results)
    print("[verify] ALL PASS" if ok else "[verify] FAILED, do not export")
    return ok


def stage_export():
    _need_bpy()
    if not stage_verify():
        raise RuntimeError("verify failed; fix the FAIL lines before exporting")
    ob, arm = get_mesh(), get_armature()
    out_dir = OUT_DIR or os.path.dirname(bpy.data.filepath) or os.getcwd()
    stem = f"3D_Model_{GENDER.capitalize()}_V2_rigged"
    path = os.path.join(out_dir, stem + ".glb")
    select_only(ob, arm)

    wanted = dict(
        filepath=path, export_format="GLB", use_selection=True, export_apply=False,
        export_skins=True, export_def_bones=False, export_morph=False, export_animations=False,
        export_yup=True, export_materials="EXPORT", export_cameras=False, export_lights=False,
    )
    props = {p.identifier for p in bpy.ops.export_scene.gltf.get_rna_type().properties}
    kwargs = {k: v for k, v in wanted.items() if k in props}
    dropped = sorted(set(wanted) - set(kwargs))
    if dropped:
        print("[export] options not in this Blender version, skipped:", dropped)
    bpy.ops.export_scene.gltf(**kwargs)

    contract = {
        "gender": GENDER,
        "units": "metres",
        "height": TARGET_HEIGHT,
        "blender_axes": "Z up, body faces -Y, character left = +X (.L)",
        "gltf_axes": "Y up (exporter conversion)",
        "origin": "floor, centred under the body",
        "body_node": ob.name,
        "armature_node": arm.name,
        "triangles": tri_count(ob.data),
        "attach": {"wig": ["head"], "shoes": ["foot.L", "foot.R", "toe.L", "toe.R"]},
        "bones": [
            {"name": b.name, "parent": b.parent.name if b.parent else None,
             "head": [round(c, 5) for c in b.head_local], "tail": [round(c, 5) for c in b.tail_local]}
            for b in arm.data.bones
        ],
    }
    with open(os.path.join(out_dir, stem.replace("_rigged", "") + "_contract.json"), "w") as f:
        json.dump(contract, f, indent=2)
    print(f"[export] wrote {path}\n[export] NEXT: run glb_inspect.js on it; compare joints (expect {len(arm.data.bones)}), "
          "triangles, size, 0 morph targets. Do NOT copy into the app until it passes.")


STAGES = {
    "prep": stage_prep, "skeleton": stage_skeleton, "bind": stage_bind,
    "test_pose": stage_test_pose, "reset_pose": stage_reset_pose,
    "verify": stage_verify, "export": stage_export,
}

if bpy is not None and __name__ == "__main__":
    STAGES[STAGE]()