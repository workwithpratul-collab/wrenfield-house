"""Small tools shared by the four sites. +Y runs away from the camera. 1 unit = 1 m."""
import bpy, bmesh, math, random, json, os, sys, time
import numpy as np
from mathutils import Vector, Matrix, noise
ARG = sys.argv[sys.argv.index("--") + 1:]; SC = os.path.join(D, "..", "scans"); OUT = os.path.join(D, "..", "out", "four"); os.makedirs(OUT, exist_ok=True)
R = random.Random(11); pi = math.pi; rad = math.radians
GPU = os.name == "nt"
M = {}; T0 = time.time()
def log(*a): print(round(time.time() - T0), *a, flush=True)

# ---------- small tools
def reset():
    global sc, col
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; M.clear(); LIB.clear(); R.seed(11)
def img(p, data=False):
    i = bpy.data.images.load(p, check_existing=True)
    if data: i.colorspace_settings.name = "Non-Color"
    return i
def mat(name, c=(.5, .5, .5), rough=.5, metal=0, emit=None, power=0, coat=0, bump=0, bs=300, trans=0, sheen=0, tex=None, ts=1., tint=1., var=0):
    if name in M: return M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]
    s = b.inputs; s["Base Color"].default_value = (*c, 1); s["Roughness"].default_value = rough; s["Metallic"].default_value = metal; s["Coat Weight"].default_value = coat; s["Sheen Weight"].default_value = sheen
    if emit: s["Emission Color"].default_value = (*emit, 1); s["Emission Strength"].default_value = power
    P = os.path.join(SC, "tex", (tex or "none") + "_diff.jpg"); co = None
    if tex and os.path.exists(P):
        geo = n.new("ShaderNodeNewGeometry"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (ts, ts, ts); l.new(geo.outputs["Position"], mp.inputs[0])
        def T(k, data):
            t = n.new("ShaderNodeTexImage"); t.image = img(os.path.join(SC, "tex", f"{tex}_{k}.jpg"), data); t.projection = "BOX"; t.projection_blend = .3; l.new(mp.outputs[0], t.inputs[0]); return t
        co = T("diff", False); mul = n.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.inputs[0].default_value = 1; l.new(co.outputs[0], mul.inputs[6]); mul.inputs[7].default_value = tuple(x * tint for x in c) + (1,)
        l.new(mul.outputs[2], s["Base Color"])
        if os.path.exists(P.replace("diff", "rough")): l.new(T("rough", True).outputs[0], s["Roughness"])
        if os.path.exists(P.replace("diff", "nor")): nm = n.new("ShaderNodeNormalMap"); nm.inputs[0].default_value = .8; l.new(T("nor", True).outputs[0], nm.inputs[1]); l.new(nm.outputs[0], s["Normal"])
    elif var:
        oi = n.new("ShaderNodeNewGeometry" if name == "blade" else "ShaderNodeObjectInfo"); hs = n.new("ShaderNodeHueSaturation"); hs.inputs["Color"].default_value = (*c, 1); mr = n.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = 1 - var; mr.inputs["To Max"].default_value = 1 + var; 
        if name == "blade": nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = .55; nz.inputs["Detail"].default_value = 5; l.new(oi.outputs["Position"], nz.inputs[0]); l.new(nz.outputs[0], mr.inputs[0]); mr.inputs["From Min"].default_value = .3; mr.inputs["From Max"].default_value = .7; hr = n.new("ShaderNodeMapRange"); hr.inputs["To Min"].default_value = .485; hr.inputs["To Max"].default_value = .51; l.new(nz.outputs[0], hr.inputs[0]); l.new(hr.outputs[0], hs.inputs["Hue"])
        else: l.new(oi.outputs["Random"], mr.inputs[0])
        l.new(mr.outputs[0], hs.inputs["Value"]); l.new(hs.outputs[0], s["Base Color"])
    if bump:
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = bs; bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .01; tc = n.new("ShaderNodeTexCoord"); l.new(tc.outputs["Object"], t.inputs[0]); l.new(t.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], s["Normal"])
    if trans:   # thin cloth, petals and leaves let light through
        tr = n.new("ShaderNodeBsdfTranslucent"); tr.inputs[0].default_value = (*[min(1, x * 1.15) for x in c], 1); mx = n.new("ShaderNodeMixShader"); mx.inputs[0].default_value = trans; o = n["Material Output"]; l.new(b.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0])
    if emit and power > 20:
        lp = n.new("ShaderNodeLightPath"); mr = n.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = power; mr.inputs["To Max"].default_value = {"bulb": 9., "fairy": 11., "flame": 10., "fire": 4.5}.get(name, 9.); l.new(lp.outputs["Is Camera Ray"], mr.inputs[0]); l.new(mr.outputs[0], s["Emission Strength"])
    M[name] = m; return m
def add(name, v, f, m, smooth=False, ang=.7, link=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in v], [], [tuple(x) for x in f]); me.materials.append(m); me.update()
    if smooth: me.shade_smooth(); me.set_sharp_from_angle(angle=ang)
    o = bpy.data.objects.new(name, me)
    if link: col.objects.link(o)
    return o
def box(x0, x1, y0, y1, z0, z1, m, bev=.006, name="box"):
    o = add(name, [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 2; b.harden_normals = True; o.data.shade_smooth()
    return o
def turn(prof, m, loc=(0, 0, 0), k=32, name="turn", link=True):
    v = [(r * math.cos(2 * pi * i / k), r * math.sin(2 * pi * i / k), z) for r, z in prof for i in range(k)]; n = len(prof)
    o = add(name, v, [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)] + [tuple(range((n - 1) * k, n * k))], m, True, link=link); o.location = loc; return o
def tubev(pts, r, k=8):
    v, f = [], []; pts = [Vector(p) for p in pts]
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.orthogonal().normalized() if abs(d.z) > .99 else d.cross(Vector((0, 0, 1))).normalized(); b = d.cross(a)
        v += [tuple(p + (a * math.cos(2 * pi * j / k) + b * math.sin(2 * pi * j / k)) * r) for j in range(k)]
    for i in range(len(pts) - 1): f += [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for j in range(k)]
    return v, f
def merge(name, parts, m, smooth=True, link=True, ang=.7):
    v, f = [], []
    for pv, pf in parts: b = len(v); v += pv; f += [tuple(i + b for i in q) for q in pf]
    return add(name, v, f, m, smooth, ang, link)
def tube(pts, r, m, k=8, name="tube"): return merge(name, [tubev(pts, r, k)], m)
def inst(o, loc, rz=0, s=1, rx=0, ry=0):
    q = bpy.data.objects.new(o.name, o.data); q.location = loc; q.rotation_euler = (rx, ry, rz); q.scale = (s, s, s) if isinstance(s, (int, float)) else s
    for md in o.modifiers:
        if md.type == "BEVEL": b = q.modifiers.new("b", "BEVEL"); b.width = md.width; b.segments = md.segments; b.harden_normals = True
    col.objects.link(q); return q
def sag(p, q, s, n=20): p, q = Vector(p), Vector(q); return [p.lerp(q, i / n) - Vector((0, 0, s * 4 * (i / n) * (1 - i / n))) for i in range(n + 1)]
def area(loc, aim, e, c, sx, sy, g, spread=pi):
    L = bpy.data.lights.new("a", "AREA"); L.shape = "RECTANGLE"; L.size, L.size_y = sx, sy; L.energy = e; L.color = c; L.spread = spread; o = bpy.data.objects.new("a", L); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); pass; col.objects.link(o); o.visible_camera = False; return o
def point(loc, e, c, r, g):
    L = bpy.data.lights.new("p", "POINT"); L.energy = e; L.color = c; L.shadow_soft_size = r; o = bpy.data.objects.new("p", L); o.location = loc; pass; col.objects.link(o); o.visible_camera = False; return o
def spot(loc, aim, e, c, ang, g, r=.08):
    L = bpy.data.lights.new("s", "SPOT"); L.energy = e; L.color = c; L.spot_size = rad(ang); L.spot_blend = .8; L.shadow_soft_size = r; o = bpy.data.objects.new("s", L); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); pass; col.objects.link(o); return o
LIB = {}
def scan(i, height=None, pick=None, drop=None):
    """A free scan as one mesh, standing on z = 0. None when it is not on this machine."""
    if i in LIB: return LIB[i]
    p = os.path.join(SC, "m", i, i + ".gltf"); LIB[i] = None
    if not os.path.exists(p): p = os.path.join(SC, i, i + ".gltf")
    if not os.path.exists(p): return None
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); new = [o for o in bpy.data.objects if o not in before]; me = [o for o in new if o.type == "MESH"]
    if pick is not None: me = [o for o in me if pick in o.name] or me[:1]
    bm = bmesh.new(); mats = []
    for o in me:
        k = len(mats); b2 = len(bm.faces); mats += [s.material for s in o.material_slots]; tmp = o.data.copy(); tmp.transform(o.matrix_world); bm.from_mesh(tmp); bm.faces.ensure_lookup_table()
        for f in bm.faces[b2:]: f.material_index += k
    out = bpy.data.meshes.new(i); bm.to_mesh(out); bm.free(); [out.materials.append(m) for m in mats]
    for o in new: bpy.data.objects.remove(o)
    z = np.empty(len(out.vertices) * 3, np.float32); out.vertices.foreach_get("co", z); z = z.reshape(-1, 3); lo, hi = z.min(0), z.max(0); s = height / (hi[2] - lo[2]) if height else 1
    out.transform(Matrix.Scale(s, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))); LIB[i] = bpy.data.objects.new(i, out); log("scan", i, len(out.polygons), "size", [round(float(q), 2) for q in (hi - lo) * s]); return LIB[i]

def hidecam(o): o.visible_camera = False; return o
def wallcurve(pts, holes, m, thick, bev=.012, name="wall"):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = thick / 2; cu.bevel_depth = bev; cu.bevel_resolution = 1
    for L in [pts] + holes: s = cu.splines.new("POLY"); s.points.add(len(L) - 1); s.use_cyclic_u = True; [setattr(p, "co", (x, z, 0, 1)) for p, (x, z) in zip(s.points, L)]
    cu.materials.append(m); o = bpy.data.objects.new(name, cu); col.objects.link(o); return o
def upright(o, loc, rz=0): o.rotation_euler = (pi / 2, 0, rz); o.location = loc; return o
def hdri(f, st=1., rz=0, tint=(1, 1, 1), sun=None, cam=None):
    """sun = azimuth from +Y clockwise, elevation, strength, colour, size in degrees"""
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; bg = n["Background"]; p = os.path.join(SC, "hdri", f + "_4k.hdr")
    if os.path.exists(p):
        t = n.new("ShaderNodeTexEnvironment"); t.image = img(p); mp = n.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value[2] = rad(rz); tc = n.new("ShaderNodeTexCoord"); l.new(tc.outputs["Generated"], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0]); mu = n.new("ShaderNodeMix"); mu.data_type = "RGBA"; mu.blend_type = "MULTIPLY"; mu.inputs[0].default_value = 1; l.new(t.outputs[0], mu.inputs[6]); mu.inputs[7].default_value = (*tint, 1); l.new(mu.outputs[2], bg.inputs[0])
    else: bg.inputs[0].default_value = (.35 * tint[0], .5 * tint[1], .8 * tint[2], 1)
    bg.inputs[1].default_value = st
    if sun:
        L = bpy.data.lights.new("sun", "SUN"); L.energy = sun[2]; L.color = sun[3]; L.angle = rad(sun[4] if len(sun) > 4 else .55); o = bpy.data.objects.new("sun", L); az, el = rad(sun[0]), rad(sun[1]); d = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el))); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); col.objects.link(o)
def camera(loc, aim, fov, vertical=False, shift=(0, 0)):
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); col.objects.link(o); sc.camera = o; c.clip_end = 900; c.clip_start = .01; c.sensor_fit = "VERTICAL" if vertical else "HORIZONTAL"; c.angle = rad(fov); c.shift_x, c.shift_y = shift; o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def engine(q):
    sc.render.engine = "CYCLES"; c = sc.cycles; c.samples = q["spp"]; c.use_adaptive_sampling = True; c.adaptive_threshold = q.get("noise", .015); c.use_denoising = False; c.max_bounces = q.get("bounces", 8); c.diffuse_bounces = 4; c.glossy_bounces = 4; c.transmission_bounces = max(8, q.get("bounces", 8)); c.transparent_max_bounces = 32; c.sample_clamp_indirect = 8; c.sample_clamp_direct = 0; c.use_light_tree = True; c.blur_glossy = .5
    sc.render.resolution_x, sc.render.resolution_y = q["w"], q["h"]; sc.render.resolution_percentage = q.get("pct", 100); sc.render.use_persistent_data = False; sc.render.film_transparent = q.get("clear", False)
    if GPU:
        p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "OPTIX"; p.get_devices(); [setattr(d, "use", d.type == "OPTIX") for d in p.devices]; c.device = "GPU"
    vl = sc.view_layers[0]; vl.use_pass_z = True; vl.cycles.denoising_store_passes = True
def nodes(out):
    t = bpy.data.node_groups.new("comp", "CompositorNodeTree"); sc.compositing_node_group = t; sc.render.use_compositing = True; n, l = t.nodes, t.links; rl = n.new("CompositorNodeRLayers")
    fo = n.new("CompositorNodeOutputFile"); fo.directory = out; fo.file_name = "x"; fo.format.media_type = "MULTI_LAYER_IMAGE"; fo.format.color_depth = "32"; fo.format.exr_codec = "ZIP"
    d = n.new("CompositorNodeDenoise"); l.new(rl.outputs["Image"], d.inputs["Image"]); l.new(rl.outputs["Denoising Albedo"], d.inputs["Albedo"]); l.new(rl.outputs["Denoising Normal"], d.inputs["Normal"]); fo.file_output_items.new("RGBA", "c"); l.new(d.outputs[0], fo.inputs["c"])
    fo.file_output_items.new("RGBA", "a"); l.new(rl.outputs["Image"], fo.inputs["a"]); fo.file_output_items.new("FLOAT", "depth"); l.new(rl.outputs["Depth"], fo.inputs["depth"])
def readexr(p):
    import OpenImageIO as oi
    f = oi.ImageInput.open(p); A, N, k = [], [], 0
    while f.seek_subimage(k, 0):
        s = f.spec(); part = s.getattribute("oiio:subimagename") or s.getattribute("name") or ""; A.append(np.asarray(f.read_image(k, 0, 0, s.nchannels, "float")).reshape(s.height, s.width, s.nchannels)); N += [c if "." in c else f"{part}.{c}" for c in s.channelnames]; k += 1
    f.close(); return np.concatenate(A, 2), [".".join(c.split(".")[-2:]) for c in N]
def write(p, a, q=88):
    import OpenImageIO as oi
    a = np.ascontiguousarray(a); s = oi.ImageSpec(a.shape[1], a.shape[0], a.shape[2], "uint8"); s.attribute("Compression", f"webp:{q}" if p.endswith("webp") else f"jpeg:{q}"); s.attribute("CompressionQuality", q); s.attribute("oiio:ColorSpace", "sRGB"); f = oi.ImageOutput.create(p); f.open(p, s); f.write_image(a); f.close()
def tone(c, k0=.72):
    """Khronos neutral: keeps real colours, only rolls off the highlights."""
    c = np.maximum(c, 0); p = c.max(2, keepdims=True); t = np.where(p < k0, p, 1 - (1 - k0) ** 2 / (p + 1 - 2 * k0 + 1e-9)); c = c * t / np.maximum(p, 1e-6); g = 1 - 1 / (.12 * (p - t) + 1); return np.clip(c * (1 - g) + t * g, 0, 1) ** (1 / 2.2)
def shoot(q, look=True, extra=None):
    """Renders the scene as it stands into OUT/<out>.webp, or .png when it needs a clear background."""
    engine(q); name = q["out"]; tmp = os.path.join(OUT, "exr", name); os.path.isfile(tmp) and os.remove(tmp); os.makedirs(tmp, exist_ok=True); [os.remove(os.path.join(tmp, f)) for f in os.listdir(tmp)]; nodes(tmp + os.sep); log("render", name, "objects", len(bpy.data.objects)); sc.render.filepath = os.path.join(tmp, "c.png"); bpy.ops.render.render(write_still=False)
    a, ch = readexr(os.path.join(tmp, "x.exr")); c = np.nan_to_num(a[..., [ch.index("c." + k) for k in "RGB"]]) * q.get("ev", 1.); al = a[..., ch.index("a.A")] if "a.A" in ch else None; rng = np.random.default_rng(3); al = None if al is None else np.clip(al, 0, 1)
    if q.get("clear"): u = c / np.maximum(al[..., None], 1e-3); write(os.path.join(OUT, name + ".png"), np.concatenate([np.clip(tone(u) * 255 + rng.random(c.shape) - .5 + .5, 0, 255), al[..., None] * 255], 2).astype(np.uint8)); 
    else: write(os.path.join(OUT, name + ".webp"), np.clip(tone(c) * 255 + rng.random(c.shape), 0, 255).astype(np.uint8), q.get("q", 90))
    if q.get("linear"): np.savez_compressed(os.path.join(OUT, name + ".npz"), c=c.astype(np.float16), d=a[..., [i for i, k in enumerate(ch) if k.startswith("depth")][0]].astype(np.float32))
    log("done", name, "mean", [round(float(x), 3) for x in c.mean((0, 1))]); return c
def run(build):
    for q in json.load(open(ARG[0] if os.path.isabs(ARG[0]) else os.path.join(D, ARG[0]))): build(q)
