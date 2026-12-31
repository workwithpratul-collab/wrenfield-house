"""Wrenfield House: one sunlit room, and six things from her own home. entries {items:[...], only?:mask, cam:d|p, w,h,spp,out}
Each thing is rendered alone in the empty room. The page lays the pictures over each other, shadows included."""
exec(compile(open(D + "/base.py", encoding="utf8").read(), "base", "exec"))
def leafy(at, size, n, m, seed, name="bush"):
    r = random.Random(seed); v = []
    for _ in range(n):
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * (.55 + .45 * r.random()); c = Vector(at) + Vector((d.x * size[0], d.y * size[1], d.z * size[2])); u = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * .16; w = u.cross(Vector((r.gauss(0, 1), r.gauss(0, 1), 1))).normalized() * .07; v += [c - u, c + w, c + u, c - w]
    return add(name, v, [(i, i + 1, i + 2, i + 3) for i in range(0, len(v), 4)], m)
def shell(q):
    reset(); W, B, F, H = 3.7, 4.4, -3.4, 6.4; wall = mat("wall", (.72, .78, .80), .92, bump=.08, bs=60); wh = mat("white", (.86, .86, .82), .4, coat=.2); fl = mat("floor", (1, .93, .80), .38, tex="oak_wood_planks", ts=.42, tint=1.55)
    add("floor", [(-W, F, 0), (W, F, 0), (W, B + .3, 0), (-W, B + .3, 0)], [(0, 1, 2, 3)], fl); box(-W, W, F, B + .3, H, H + .1, wh, 0); box(-W - .15, -W, F, B, 0, H, wall, 0); box(W, W + .15, F, B, 0, H, wall, 0); box(-W, W, F - .15, F, 0, H, wall, 0)
    x0, x1, z0, z1 = -1.02, .92, .32, 2.46
    for a in ((-W, x0, 0, H), (x1, W, 0, H), (x0, x1, 0, z0), (x0, x1, z1, H)): box(a[0], a[1], B, B + .28, a[2], a[3], wall, 0)
    for a in ((x0 - .11, x0, z0, z1), (x1, x1 + .11, z0, z1), (x0 - .11, x1 + .11, z1, z1 + .13)): box(a[0], a[1], B - .025 - .002 * (a[2] > 2), B, a[2], a[3], wh, .005)
    box(x0 - .16, x1 + .16, B - .09, B + .1, z0 - .05, z0, wh, .008); xm = (x0 + x1) / 2
    for a in ((x0, x0 + .06), (xm - .045, xm + .045), (x1 - .06, x1)): box(a[0], a[1], B + .12, B + .19, z0, z1, wh, .004)
    for zz in (z0, (z0 + z1) / 2 - .02, z1 - .06): box(x0 + .001, x1 - .001, B + .117, B + .193, zz, zz + .06, wh, .004)
    for xx in ((x0 + xm) / 2, (x1 + xm) / 2): box(xx - .012, xx + .012, B + .13, B + .17, z0, z1, wh, 0)
    for zz in (z0 + .55, z1 - .52): box(x0 + .002, x1 - .002, B + .127, B + .173, zz - .012, zz + .012, wh, 0)
    box(-W, W, B - .02, B, 0, .16, wh, .005); [box(s * W - .02 if s > 0 else -W, W if s > 0 else -W + .02, F, B, 0, .16, wh, .005) for s in (-1, 1)]
    g = mat("lawn", (.16, .30, .08), .9, bump=.6, bs=30); add("lawn", [(-60, B + .3, -.5), (60, B + .3, -.5), (60, 90, .6), (-60, 90, .6)], [(0, 1, 2, 3)], g); lf = mat("leafa", (.12, .25, .06), .55, trans=.45); lb = mat("leafb", (.20, .33, .10), .55, trans=.45)
    [leafy((x, 21 + 3 * math.sin(x * 1.7), 1.2 + .8 * math.sin(x * 2.3)), (2.2, 1.8, 2.3 + .9 * math.cos(x)), 2600, lf if i % 2 else lb, i) for i, x in enumerate((-14, -10.5, -7.6, -4.6, 2.2, 5.6, 9.4, 13))]; leafy((-3.1, 15, 4.6), (2.6, 2.4, 1.9), 5200, lb, 77); tube([(-3.1, 15, -.4), (-3.0, 15, 2.2), (-3.2, 15.1, 4.6)], .16, mat("bark", (.16, .11, .07), .9))
    if q.get("light") in ("night", "lit"):   # three in the morning, then the light from the hall when somebody opens the door
        hdri("none", .05, 0, (.5, .72, 1.3), (-24, 38, .30, (.55, .72, 1), .6)); area((-.05, B - .06, 1.5), (0, 1.5, .8), 7, (.42, .60, 1), 1.9, 2.1, 0); area((.6, -2.9, 3.3), (0, 3.4, 1.3), 2.2, (.45, .62, 1), 4.4, 1.7, 0)
        if q["light"] == "lit": area((-3.1, -2.6, 1.25), (.5, 3.6, .7), 80, (1, .66, .34), .85, 2.1, 0, rad(120)); area((-1.2, -3.2, 2.4), (0, 3, 1), 16, (1, .72, .45), 2, 1, 0)
    else:
        hdri("qwantani_morning_puresky", 1.5, 200, (1, 1, 1), (-14, 34, 7.5, (1, .86, .68), .7)); area((-.05, B - .06, 1.5), (0, 1.5, .8), 95, (.93, .97, 1), 1.9, 2.1, 0); area((.6, -2.9, 3.3), (0, 3.4, 1.3), 120, (1, .96, .89), 4.4, 1.7, 0)
    if q["cam"] == "p": c = camera((0, -3.0, 1.38), (0, 4, 1.38), 47.5, False, (0, .055))
    elif q.get("wide"): c = camera((0, -3.0, 1.38), (0, 4, 1.38), 65, False, (0, -.008))
    else: c = camera((0, -3.0, 1.38), (0, 4, 1.38), 57, False, (0, .012))
def armchair():
    o = scan("ArmChair_01", 1.02); q = inst(o, (-1.0, 2.75, 0), rad(24))
    for m in o.data.materials:
        n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"].inputs["Base Color"]; src = b.links[0].from_socket; sp = n.new("ShaderNodeSeparateColor"); sp.mode = "HSV"; l.new(src, sp.inputs[0]); r = n.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = .22; r.inputs["From Max"].default_value = .36; l.new(sp.outputs[2], r.inputs[0]); g = n.new("ShaderNodeMix"); g.data_type = "RGBA"; g.blend_type = "MULTIPLY"; l.new(r.outputs[0], g.inputs[0]); l.new(src, g.inputs[6]); g.inputs[7].default_value = (.42, .72, .80, 1); l.new(g.outputs[2], b)   # her chair is blue
    return [q]
def clock():
    o = scan("vintage_grandfather_clock_01", 2.05)
    for m in o.data.materials:
        if "glass" in m.name: n, l = m.node_tree.nodes, m.node_tree.links; t = n.new("ShaderNodeBsdfTransparent"); t.inputs[0].default_value = (.93, .94, .93, 1); l.new(t.outputs[0], n["Material Output"].inputs[0])
    return [inst(o, (-1.52, 4.16, 0), 0)]
def plank(name="oakb", c=(.62, .44, .28)): return mat(name, c, .42, tex="oak_veneer_02", ts=.8, tint=.85, coat=.15)
def books():
    m = plank(); x0, x1, y0, y1, H = -2.96, -1.96, 4.08, 4.375, 1.92; o = [box(x0, x0 + .03, y0, y1, 0, H, m, .003), box(x1 - .03, x1, y0, y1, 0, H, m, .003), box(x0, x1, y1 - .012, y1, 0, H, m, 0), box(x0 - .02, x1 + .02, y0 - .02, y1, H, H + .035, m, .005), box(x0, x1, y0 + .02, y1, 0, .09, m, 0)]
    c = [(.45, .10, .08), (.09, .19, .28), (.62, .52, .34), (.16, .26, .17), (.70, .66, .56), (.30, .16, .10), (.55, .30, .12), (.24, .24, .28), (.50, .42, .46)]; r = random.Random(4); zs = [.09, .47, .83, 1.18, 1.53]
    for j, z in enumerate(zs):
        o.append(box(x0 + .03, x1 - .03, y0 + .004, y1 - .012, z, z + .024, m, .002)); x = x0 + .04; top = (zs + [H])[j + 1]; stop = x1 - .05 - (0, .26, .10, .34, .2)[j]
        while x < stop: w = r.uniform(.018, .05); h = min(top - z - .06, r.uniform(.20, .29)); k = r.randrange(9); o.append(box(x, x + w - .001, y0 + .03 + r.random() * .02, y1 - .03, z + .024, z + .024 + h, mat(f"book{k}", c[k], .65), .002)); x += w + .0015
    va = scan("ceramic_vase_01", .22); o.append(inst(va, (x1 - .17, y0 + .14, zs[1] + .024))); f = box(x1 - .33, x1 - .10, y0 + .10, y0 + .118, zs[3] + .026, zs[3] + .20, mat("fr", (.55, .42, .20), .3, .8), .003); f.rotation_euler = (0, 0, 0); o += [f, box(x1 - .31, x1 - .12, y0 + .098, y0 + .101, zs[3] + .046, zs[3] + .18, mat("photo", (.62, .56, .46), .5), 0)]; return o
def piano():
    w = mat("walnut", (.36, .20, .12), .22, tex="oak_veneer_02", ts=.9, tint=.62, coat=.6); X, Y = 2.02, 4.36; hw = .75; b = lambda a, b_, c, d, e, f, m=w, bv=.006: box(X + a, X + b_, Y - d, Y - c, e, f, m, bv); iv = mat("ivory", (.86, .84, .76), .25, coat=.4); bl = mat("ebony", (.015, .015, .015), .25, coat=.4); br = mat("brass", (.80, .58, .25), .25, 1.)
    o = [b(-hw, hw, 0, .30, .04, 1.24), b(-hw - .02, hw + .02, 0, .34, 1.24, 1.27), b(-hw - .003, -hw + .045, .0, .601, .05, .80), b(hw - .045, hw + .003, .0, .601, .05, .80), b(-hw, hw, .28, .60, .60, .67), b(-hw + .045, hw - .045, .56, .60, .67, .70), b(-hw + .02, hw - .02, .30, .335, .12, .58), b(-hw + .1, hw - .1, .335, .345, .18, .52), b(-hw - .01, hw + .01, .0, .58, 0, .06), b(-.62, .62, .30, .325, .80, 1.18), b(-.52, -.06, .325, .333, .86, 1.12), b(.06, .52, .325, .333, .86, 1.12), b(-hw + .045, hw - .045, .30, .33, .71, .76)]
    n = 52; kw = 1.4 / n
    for i in range(n): o.append(b(-.70 + i * kw + .0006, -.70 + (i + 1) * kw - .0006, .34, .555, .67, .715, iv, .0015))
    for i in range(n - 1):
        if (i % 7) not in (1, 4): o.append(b(-.70 + (i + 1) * kw - .006, -.70 + (i + 1) * kw + .006, .34, .475, .71, .727, bl, .002))
    for x in (-.09, 0, .09): o.append(b(x - .02, x + .02, .33, .50, .055, .07, br, .005))
    o.append(b(-.30, .30, .33, .39, .795, .81)); pg = mat("page", (.84, .82, .74), .8); p1 = b(-.235, -.002, .345, .348, .81, 1.12, pg, 0); p2 = b(.002, .235, .345, .348, .81, 1.12, pg, 0); o += [p1, p2]
    ln = mat("ink", (.12, .11, .10), .8); [o.append(b(s * .118 - .10, s * .118 + .10, .3482, .3487, z, z + .0022, ln, 0)) for s in (-1, 1) for k in range(5) for z in [.845 + k * .052 + j * .006 for j in range(5)]]
    fr = b(-.62, -.40, .10, .118, 1.27, 1.50, br, .004); o += [fr, b(-.60, -.42, .118, .120, 1.29, 1.48, mat("photo", (.62, .56, .46), .5), 0)]
    st = mat("stool", (.36, .20, .12), .3, tex="oak_veneer_02", ts=.9, tint=.62, coat=.4); sx, sy = X - .06, 3.30; o += [box(sx - .33, sx + .33, sy - .17, sy + .17, .40, .46, st, .01), box(sx - .31, sx + .31, sy - .155, sy + .155, .46, .51, mat("seat", (.18, .30, .26), .8, sheen=.5), .02)]; [o.append(box(sx + a * .28 - .022, sx + a * .28 + .022, sy + c * .13 - .022, sy + c * .13 + .022, 0, .40, st, .004)) for a in (-1, 1) for c in (-1, 1)]; return o
def dog():
    cl = mat("dogbed", (.50, .40, .30), .95, bump=.8, bs=120, sheen=.4); inn = mat("dogin", (.80, .76, .66), .98, bump=1., bs=70, sheen=.6); P = []; n = 96; v = []; k = 18; X, Y = .80, 2.45
    for i in range(n):
        a = 2 * pi * i / n; low = 1 - .42 * math.exp(-((a - 1.5 * pi) / .42) ** 2); rr = .115 * (1 + .07 * noise.noise((math.cos(a) * 2, math.sin(a) * 2, 1.)))
        for j in range(k): t = 2 * pi * j / k; q = .37 + rr * math.cos(t); v.append((X + 1.18 * q * math.cos(a), Y + .92 * q * math.sin(a), .10 * low + rr * low * math.sin(t) * 1.05))
    o = [add("ring", v, [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)], cl, True, 3.)]; c = turn([(0, 0), (.36, 0), (.37, .05), (.33, .09), (.2, .105), (0, .10)], inn, (X, Y, .015), 64); c.scale = (1.1, .86, 1); o.append(c)
    r = mat("ball", (.70, .16, .08), .6, bump=.3, bs=60); b = turn([(.033 * math.sin(pi * i / 16), -.033 * math.cos(pi * i / 16)) for i in range(17)], r, (X - .62, Y - .30, .033), 32); o.append(b); return o
def pots():
    s = scan("potted_plant_01", .92); o = []; red = mat("tomato", (.62, .035, .015), .22, coat=.5); gr = mat("green", (.35, .48, .10), .3, coat=.4)
    for x, y, z, k in ((-.52, 4.02, .4, .94), (-.02, 4.06, 2.2, 1.0), (.46, 4.0, 4.1, .88)):
        a = inst(s, (x, y, 0), z, k); o.append(a); vv = [v.co for v in s.data.vertices if v.co.z > .52]; r = random.Random(int(z * 10))
        for i in range(9): c = a.matrix_basis @ r.choice(vv); rad_ = r.uniform(.017, .027); o.append(turn([(rad_ * math.sin(pi * i_ / 14), -rad_ * .92 * math.cos(pi * i_ / 14)) for i_ in range(15)], gr if i % 4 == 0 else red, c - Vector((0, .03, .02)), 24))
    return o
ALL = {"books": books, "clock": clock, "piano": piano, "pots": pots, "chair": armchair, "dog": dog}
def build(q):
    shell(q); objs = [o for k in q["items"] for o in ALL[k]()]
    if q.get("mask"):
        m = bpy.data.materials.new("m"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); e = n.new("ShaderNodeEmission"); e.inputs[0].default_value = (1, 1, 1, 1); l.new(e.outputs[0], n.new("ShaderNodeOutputMaterial").inputs[0])
        for o in list(sc.objects):
            if o.type in ("MESH", "CURVE") and o not in objs: o.hide_render = True
        for o in objs: o.data = o.data.copy(); [o.data.materials.__setitem__(i, m) for i in range(len(o.data.materials))]
        sc.world = None; q = dict(q, spp=24); [bpy.data.objects.remove(o) for o in list(sc.objects) if o.type == "LIGHT"]
    if objs and not q.get("mask") and q.get("part"):
        import bpy_extras.object_utils as bu
        sc.render.resolution_x, sc.render.resolution_y = q["w"], q["h"]; bpy.context.view_layer.update(); P = [bu.world_to_camera_view(sc, sc.camera, o.matrix_world @ Vector(c)) for o in objs for c in o.bound_box]; X, Y = [p.x for p in P], [p.y for p in P]; w, h = max(X) - min(X), max(Y) - min(Y); R_ = sc.render; R_.use_border = True; R_.use_crop_to_border = False; R_.border_min_x, R_.border_max_x = max(0, min(X) - .5 * w - .03), min(1, max(X) + .5 * w + .03); R_.border_min_y, R_.border_max_y = max(0, min(Y) - .45 * h - .05), min(1, max(Y) + .16 * h + .03); log("part", [round(v, 3) for v in (R_.border_min_x, R_.border_max_x, R_.border_min_y, R_.border_max_y)])
    shoot(q)
run(build)
