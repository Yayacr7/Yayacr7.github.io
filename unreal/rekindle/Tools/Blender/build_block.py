"""Rekindle: builds the one-block city in Blender, exports it for Unreal, renders previews.

  blender --background --python Tools/Blender/build_block.py -- export
  blender --background --python Tools/Blender/build_block.py -- render [out_folder] [shot] [quick]

Units: 1 Blender unit = 1 metre. Every mesh is centred on its own footprint with its base at
z = 0 and its FRONT facing -Y. Material slot names (MI_...) are what rekindle_setup.py looks for.
"""
import bpy, bmesh, json, math, os, random, sys
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.normpath(os.path.join(HERE, "..", "..", "Art"))

# name: base colour, roughness, metallic, emissive colour, emissive strength, bump scale
MATERIALS = {
    "MI_Brick":      ((0.30, 0.105, 0.07), 0.82, 0.0, None, 0, "brick"),
    "MI_BrickTan":   ((0.42, 0.29, 0.19), 0.80, 0.0, None, 0, "brick"),
    "MI_Limestone":  ((0.52, 0.47, 0.40), 0.70, 0.0, None, 0, "stone"),
    "MI_Concrete":   ((0.30, 0.30, 0.30), 0.78, 0.0, None, 0, "stone"),
    "MI_Trim":       ((0.60, 0.56, 0.49), 0.60, 0.0, None, 0, "stone"),
    "MI_Metal":      ((0.035, 0.04, 0.045), 0.38, 0.9, None, 0, None),
    "MI_Glass":      ((0.02, 0.028, 0.035), 0.06, 0.0, None, 0, None),
    "MI_WindowLit":  ((0.05, 0.045, 0.04), 0.10, 0.0, (1.0, 0.66, 0.34), 2.4, None),
    "MI_WindowCool": ((0.04, 0.045, 0.05), 0.10, 0.0, (0.55, 0.76, 1.0), 1.7, None),
    "MI_Shop":       ((0.05, 0.05, 0.05), 0.08, 0.0, (1.0, 0.74, 0.46), 1.5, None),
    "MI_NeonTeal":   ((0.02, 0.05, 0.05), 0.3, 0.0, (0.05, 0.95, 0.85), 16, None),
    "MI_NeonRose":   ((0.05, 0.02, 0.03), 0.3, 0.0, (1.0, 0.10, 0.28), 16, None),
    "MI_LampHead":   ((0.2, 0.2, 0.2), 0.3, 0.0, (1.0, 0.72, 0.42), 30, None),
    "MI_Asphalt":    ((0.035, 0.036, 0.038), 0.55, 0.0, None, 0, "road"),
    "MI_Sidewalk":   ((0.21, 0.205, 0.195), 0.62, 0.0, None, 0, "stone"),
    "MI_Paint":      ((0.62, 0.60, 0.54), 0.6, 0.0, None, 0, None),
    "MI_AwningRed":  ((0.33, 0.03, 0.03), 0.85, 0.0, None, 0, None),
    "MI_AwningGreen": ((0.03, 0.16, 0.09), 0.85, 0.0, None, 0, None),
    "MI_CarBlue":    ((0.02, 0.07, 0.19), 0.18, 0.55, None, 0, None),
    "MI_CarSand":    ((0.42, 0.36, 0.27), 0.2, 0.5, None, 0, None),
    "MI_CarGraphite": ((0.06, 0.065, 0.07), 0.2, 0.6, None, 0, None),
    "MI_Rubber":     ((0.015, 0.015, 0.015), 0.9, 0.0, None, 0, None),
}


# ---------------------------------------------------------------- mesh building
class Build:
    def __init__(self, name):
        self.name, self.bm, self.slots = name, bmesh.new(), []

    def slot(self, mat):
        if mat not in self.slots:
            self.slots.append(mat)
        return self.slots.index(mat)

    def box(self, x0, x1, y0, y1, z0, z1, mat, skip=()):
        """skip: faces that can never be seen, e.g. ("back", "bottom")."""
        i = self.slot(mat)
        v = [self.bm.verts.new(c) for c in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                                            (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
        for n, f in dict(bottom=(0, 3, 2, 1), top=(4, 5, 6, 7), front=(0, 1, 5, 4), right=(1, 2, 6, 5),
                         back=(2, 3, 7, 6), left=(3, 0, 4, 7)).items():
            if n not in skip:
                self.bm.faces.new([v[k] for k in f]).material_index = i

    def tube(self, a, b, r, mat, sides=12, r2=None):
        i, a, b = self.slot(mat), Vector(a), Vector(b)
        q = (b - a).to_track_quat('Z', 'Y')
        rings = []
        for p, rad in ((a, r), (b, r if r2 is None else r2)):
            rings.append([self.bm.verts.new(p + q @ Vector((math.cos(t) * rad, math.sin(t) * rad, 0)))
                          for t in (2 * math.pi * k / sides for k in range(sides))])
        for k in range(sides):
            f = self.bm.faces.new((rings[0][k], rings[0][(k + 1) % sides], rings[1][(k + 1) % sides], rings[1][k]))
            f.material_index, f.smooth = i, True
        for ring, rev in ((rings[0], True), (rings[1], False)):
            self.bm.faces.new(ring[::-1] if rev else ring).material_index = i

    def loft(self, sections, mat, smooth=True):
        """Closed skin through rings with equal point counts."""
        i = self.slot(mat)
        rings = [[self.bm.verts.new(p) for p in s] for s in sections]
        n = len(rings[0])
        for a, b in zip(rings, rings[1:]):
            for k in range(n):
                f = self.bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
                f.material_index, f.smooth = i, smooth
        self.bm.faces.new(rings[0][::-1]).material_index = i
        self.bm.faces.new(rings[-1]).material_index = i

    def finish(self, bevel=0.0):
        me = bpy.data.meshes.new(self.name)
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        # Box-projected UVs, 1 UV unit = 1 metre, so any tiling texture lands at real size.
        uv = self.bm.loops.layers.uv.new("UVMap")
        for f in self.bm.faces:
            n = f.normal
            ax = max(range(3), key=lambda k: abs(n[k]))
            for l in f.loops:
                c = l.vert.co
                l[uv].uv = (c.y, c.z) if ax == 0 else (c.x, c.z) if ax == 1 else (c.x, c.y)
        self.bm.to_mesh(me)
        self.bm.free()
        for s in self.slots:
            me.materials.append(material(s))
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        if bevel:
            m = ob.modifiers.new("Bevel", "BEVEL")
            m.width, m.segments, m.limit_method = bevel, 2, 'ANGLE'
            m.harden_normals = True
        return ob


# -------------------------------------------------- materials (preview of the Unreal ones)
def memory_group():
    """The same mask as Shaders/WorldMemoryMask.hlsl for one sphere, so previews are honest."""
    g = bpy.data.node_groups.get("WorldMemory")
    if g:
        return g
    g = bpy.data.node_groups.new("WorldMemory", "ShaderNodeTree")
    g.interface.new_socket("Mask", in_out="OUTPUT", socket_type="NodeSocketFloat")
    n, l = g.nodes, g.links
    geo, dist, sub, div, ss, out = (n.new(t) for t in ("ShaderNodeNewGeometry", "ShaderNodeVectorMath", "ShaderNodeMath",
                                    "ShaderNodeMath", "ShaderNodeMapRange", "NodeGroupOutput"))
    dist.operation, dist.name = "DISTANCE", "Centre"
    sub.operation, sub.name = "SUBTRACT", "Radius"
    div.operation = "DIVIDE"
    div.inputs[1].default_value = 3.0
    ss.interpolation_type = "SMOOTHSTEP"
    l.new(geo.outputs["Position"], dist.inputs[0])
    l.new(dist.outputs["Value"], sub.inputs[1])
    l.new(sub.outputs[0], div.inputs[0])
    l.new(div.outputs[0], ss.inputs["Value"])
    l.new(ss.outputs["Result"], out.inputs[0])
    # The travelling ring, as in Shaders/WorldMemoryPulse.hlsl (leading edge only).
    g.interface.new_socket("Ring", in_out="OUTPUT", socket_type="NodeSocketFloat")
    prev = sub.outputs[0]
    for op, a, c in (("DIVIDE", None, 1.1), ("POWER", None, 2.0), ("MULTIPLY", None, -9.0), ("EXPONENT", None, None), ("MULTIPLY", None, 0.0)):
        x = n.new("ShaderNodeMath")
        x.operation = op
        l.new(prev, x.inputs[0])
        if c is not None:
            x.inputs[1].default_value = c
        prev = x.outputs[0]
    x.name = "RingPower"
    l.new(prev, out.inputs[1])
    return g


def set_memory(centre, radius, ring=0.0):
    g = memory_group()
    g.nodes["RingPower"].inputs[1].default_value = ring
    g.nodes["Centre"].inputs[1].default_value = centre
    g.nodes["Radius"].inputs[0].default_value = radius


def material(name):
    m = bpy.data.materials.get(name)
    if m:
        return m
    col, rough, metal, emi, power, detail = MATERIALS[name]
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*col, 1)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    mask = n.new("ShaderNodeGroup")
    mask.node_tree = memory_group()
    tex = n.new("ShaderNodeTexCoord")

    def mix(kind, a, bb, fac=None):
        x = n.new("ShaderNodeMix")
        x.data_type = kind
        k = 6 if kind == "RGBA" else 2
        for sock, val in ((k, a), (k + 1, bb)):
            if hasattr(val, "links"):
                l.new(val, x.inputs[sock])
            else:
                x.inputs[sock].default_value = val
        l.new(fac or mask.outputs[0], x.inputs[0])
        return x.outputs[2 if kind == "RGBA" else 0]

    colour, height, r_out = (*col, 1), None, rough
    if detail:
        noise = n.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 1.3
        noise.inputs["Detail"].default_value = 8
        l.new(tex.outputs["UV"], noise.inputs["Vector"])
        fine = n.new("ShaderNodeTexNoise")
        fine.inputs["Scale"].default_value = 28
        fine.inputs["Detail"].default_value = 5
        l.new(tex.outputs["UV"], fine.inputs["Vector"])
        colour = mix("RGBA", (*(c * 0.6 for c in col), 1), (*(min(1, c * 1.35) for c in col), 1), noise.outputs[0])
        height = fine.outputs[0]
    if detail == "brick":
        br = n.new("ShaderNodeTexBrick")
        for k, v in (("Scale", 1.0), ("Brick Width", 0.22), ("Row Height", 0.075), ("Mortar Size", 0.006), ("Mortar Smooth", 0.3)):
            br.inputs[k].default_value = v
        br.inputs["Color1"].default_value = (*(c * 0.72 for c in col), 1)
        br.inputs["Color2"].default_value = (*(min(1, c * 1.3) for c in col), 1)
        br.inputs["Mortar"].default_value = (0.24, 0.22, 0.20, 1)
        l.new(tex.outputs["UV"], br.inputs["Vector"])
        colour = mix("RGBA", br.outputs["Color"], colour, noise.outputs[0])
        inv = n.new("ShaderNodeMath")
        inv.operation = "SUBTRACT"
        inv.inputs[0].default_value = 1
        l.new(br.outputs["Fac"], inv.inputs[1])
        height = inv.outputs[0]
    if detail == "road":  # rain puddles: only a remembered street reflects
        ramp = n.new("ShaderNodeMapRange")
        ramp.inputs[1].default_value, ramp.inputs[2].default_value = 0.44, 0.58
        ramp.inputs[3].default_value, ramp.inputs[4].default_value = 0.04, 0.42
        l.new(noise.outputs[0], ramp.inputs[0])
        noise.inputs["Scale"].default_value = 0.35
        r_out = ramp.outputs[0]

    # Same rules as M_MemorySurface: dark grey, rough and flat -> true colour, true gloss, full detail.
    grey = sum(c * w for c, w in zip(col, (0.3, 0.59, 0.11))) * 0.45
    l.new(mix("RGBA", (grey * 0.92, grey, grey * 1.1, 1), colour), b.inputs["Base Color"])
    l.new(mix("FLOAT", max(rough, 0.85), r_out), b.inputs["Roughness"])
    b.inputs["Metallic"].default_value = metal
    if height is not None:
        bump = n.new("ShaderNodeBump")
        bump.inputs["Distance"].default_value = 0.012 if detail == "brick" else 0.004
        l.new(height, bump.inputs["Height"])
        l.new(mix("FLOAT", 0.0, 0.06 if detail == "road" else 0.55), bump.inputs["Strength"])
        l.new(bump.outputs[0], b.inputs["Normal"])
    if emi:
        b.inputs["Emission Color"].default_value = (*emi, 1)
        l.new(mix("FLOAT", 0.0, float(power)), b.inputs["Emission Strength"])
    ring, both = n.new("ShaderNodeEmission"), n.new("ShaderNodeAddShader")
    ring.inputs[0].default_value = (.45, .8, 1, 1)
    l.new(mask.outputs[1], ring.inputs[1])
    l.new(b.outputs[0], both.inputs[0])
    l.new(ring.outputs[0], both.inputs[1])
    l.new(both.outputs[0], n["Material Output"].inputs[0])
    return m


# ---------------------------------------------------------------- city pieces
def building(name, w, d, floors, wall, seed, bays, shop=None, escape=False, setback=False, tank=False):
    """Real recessed windows on all four sides, so light and reflections have something to catch."""
    b, rnd = Build(name), random.Random(seed)
    ground, fh, rec, t = 4.6, 3.5, 0.28, 0.45
    top = ground + floors * fh
    hw, hd = w / 2, d / 2

    def side(width, depth, place, front):
        """Draws one wall in local (u, out, z) space; place() turns that into box limits."""
        n = max(2, round(bays * width / w))
        bay = width / n
        win_w, win_h = min(1.55, bay * 0.5), 2.05
        z = ground
        place(-width / 2, width / 2, -t, 0, z, z + 0.35, wall)
        for f in range(floors):
            z0 = ground + f * fh
            sill, head = z0 + 0.8, z0 + 0.8 + win_h
            if f:
                place(-width / 2, width / 2, -t, 0, z0, z0 + 0.35, wall)
            place(-width / 2, width / 2, -t, 0, z0 + 0.35, sill, wall)
            place(-width / 2, width / 2, -t, 0, head, z0 + fh, wall)
            for k in range(n):
                c = -width / 2 + (k + 0.5) * bay
                a0, a1 = c - win_w / 2, c + win_w / 2
                place(c - bay / 2, a0, -t, 0, sill, head, wall)
                place(a1, c + bay / 2, -t, 0, sill, head, wall)
                r = rnd.random()
                pane = "MI_WindowLit" if r < 0.36 else "MI_WindowCool" if r < 0.46 else "MI_Glass"
                place(a0, a1, -rec - 0.04, -rec, sill, head, pane)
                fr = 0.06
                for u0, u1, z1, z2 in ((a0, a0 + fr, sill, head), (a1 - fr, a1, sill, head), (a0, a1, head - fr, head),
                                       (a0, a1, sill, sill + fr), (a0, a1, sill + win_h * .5 - fr / 2, sill + win_h * .5 + fr / 2)):
                    place(u0, u1, -rec, -rec + 0.07, z1, z2, "MI_Metal")
                place(a0 - 0.12, a1 + 0.12, -0.02, 0.13, sill - 0.14, sill, "MI_Trim")
                place(a0 - 0.12, a1 + 0.12, -0.02, 0.07, head, head + 0.22, "MI_Trim")
                if front and f and rnd.random() < 0.13:
                    place(c - 0.36, c + 0.36, -0.15, 0.38, sill, sill + 0.46, "MI_Metal")
        for zc, out, h in ((ground - 0.1, 0.16, 0.34), (top - 0.15, 0.28, 0.28), (top + 0.13, 0.5, 0.3), (top + 0.43, 0.36, 0.55)):
            place(-width / 2 - out, width / 2 + out, -t, out, zc, zc + h, "MI_Trim")
        for k in range(int(width / 0.9)):  # cornice brackets
            u = -width / 2 + 0.45 + k * 0.9
            place(u - 0.09, u + 0.09, 0, 0.42, top - 0.35, top + 0.13, "MI_Trim")
        # Ground floor
        if front and shop:
            piers = max(2, round(width / 5.2))
            pw = width / piers
            for k in range(piers + 1):
                u = -width / 2 + k * pw
                place(max(-width / 2, u - 0.3), min(width / 2, u + 0.3), -t, 0.08, 0, ground, "MI_Trim")
            for k in range(piers):
                u0, u1 = -width / 2 + k * pw + 0.3, -width / 2 + (k + 1) * pw - 0.3
                place(u0, u1, -t, 0, 0, 0.55, "MI_Metal")
                place(u0, u1, -0.36, -0.32, 0.55, 3.3, "MI_Shop")
                place(u0, u1, -t, 0.05, 3.3, ground, "MI_Metal")
                for q in range(int((u1 - u0) / .5)):  # goods and shelves standing in the light
                    u = u0 + .2 + q * .5 + rnd.uniform(0, .15)
                    tall = rnd.choice((.5, .8, 1.2, 1.55))
                    place(u, u + rnd.uniform(.16, .34), -.31, -.24, .55, .55 + tall, rnd.choice(("MI_Metal", "MI_Trim", shop[0], "MI_Concrete")))
                place(u0, u1, -.31, -.25, 2.45, 2.5, "MI_Metal")
                for q in range(1, 4):
                    u = u0 + (u1 - u0) * q / 4
                    place(u - 0.035, u + 0.035, -0.32, -0.22, 0.55, 3.3, "MI_Metal")
                # Sloped awning built from thin steps
                for q in range(9):
                    place(u0, u1, q * 0.15, (q + 1) * 0.15 + 0.01, 3.32 - q * 0.075, 3.38 - q * 0.075, shop[0])
                place(u0, u1, 1.33, 1.37, 2.48, 2.76, shop[0])
            for k, (u, l_) in enumerate(((-width * .27, width * .28), (width * .27, width * .22))):
                place(u - l_ / 2, u + l_ / 2, 0.10, 0.16, 4.02, 4.09, shop[1])
                place(u - l_ / 2, u + l_ / 2, 0.10, 0.16, 3.62, 3.69, shop[1])
        else:
            place(-width / 2, width / 2, -t, 0, 0, ground, wall)
            place(-width / 2 - .1, width / 2 + .1, -t, 0.1, 0, 0.9, "MI_Trim")
            if front:
                place(-1.7, 1.7, -0.1, 0.25, 0, 3.7, "MI_Trim")
                place(-1.1, 1.1, 0.2, 0.28, 0, 3.0, "MI_Shop")
                place(-0.04, 0.04, 0.26, 0.32, 0, 3.0, "MI_Metal")
                place(-1.9, 1.9, 0, 1.6, 3.5, 3.72, "MI_Metal")

    B = b.box
    side(w, d, lambda u0, u1, o0, o1, z0, z1, m: B(u0, u1, -hd - o1, -hd - o0, z0, z1, m), True)
    side(w, d, lambda u0, u1, o0, o1, z0, z1, m: B(-u1, -u0, hd + o0, hd + o1, z0, z1, m), False)
    side(d, w, lambda u0, u1, o0, o1, z0, z1, m: B(hw + o0, hw + o1, u0, u1, z0, z1, m), False)
    side(d, w, lambda u0, u1, o0, o1, z0, z1, m: B(-hw - o1, -hw - o0, -u1, -u0, z0, z1, m), False)
    B(-hw + 0.1, hw - 0.1, -hd + 0.1, hd - 0.1, top - 0.3, top, "MI_Concrete")

    if escape:
        for f in range(1, floors):
            z = ground + f * fh + 0.45
            y0, y1 = -hd - 1.25, -hd - 0.14
            for k in range(8):
                B(-w * .2, w * .2, y0 + k * .15, y0 + k * .15 + .06, z, z + .04, "MI_Metal")
            for zz in (0.5, 1.0):
                b.tube((-w * .2, y0, z + zz), (w * .2, y0, z + zz), .022, "MI_Metal", 6)
            for k in range(13):
                x = -w * .2 + k * w * .4 / 12
                b.tube((x, y0, z), (x, y0, z + 1), .013, "MI_Metal", 6)
            if f < floors - 1:
                sx = 1 if f % 2 else -1
                for yy in (y0 + .15, y0 + .75):
                    b.tube((-sx * w * .13, yy, z), (sx * w * .13, yy, z + fh), .03, "MI_Metal", 6)
                for k in range(1, 14):
                    x = -sx * w * .13 + sx * w * .26 * k / 14
                    B(x - .1, x + .1, y0 + .15, y0 + .75, z + fh * k / 14, z + fh * k / 14 + .025, "MI_Metal")
    if setback:
        hw2, hd2, z2 = hw * .7, hd * .7, top + 10.5
        B(-hw2, hw2, -hd2, hd2, top, z2, wall)
        for f in range(3):
            for sgn in (-1, 1):
                for k in range(5):
                    c = -hw2 + (k + .5) * hw2 * 2 / 5
                    lit = "MI_WindowLit" if rnd.random() < .45 else "MI_Glass"
                    B(c - .7, c + .7, sgn * hd2 - .04, sgn * hd2 + .04, top + 1 + f * fh, top + 3 + f * fh, lit)
                    c = -hd2 + (k + .5) * hd2 * 2 / 5
                    B(sgn * hw2 - .04, sgn * hw2 + .04, c - .6, c + .6, top + 1 + f * fh, top + 3 + f * fh, lit)
        B(-hw2 - .3, hw2 + .3, -hd2 - .3, hd2 + .3, z2, z2 + .6, "MI_Trim")
    if tank:
        cx, cy = w * .2, d * .12
        for sx in (-1, 1):
            for sy in (-1, 1):
                b.tube((cx + sx * 1.1, cy + sy * 1.1, top), (cx + sx, cy + sy, top + 3), .09, "MI_Metal", 8)
        b.tube((cx, cy, top + 3), (cx, cy, top + 6.2), 1.65, "MI_BrickTan", 24)
        b.tube((cx, cy, top + 6.2), (cx, cy, top + 7.4), 1.8, "MI_Metal", 24, r2=.08)
    for k in range(3):
        x, y = rnd.uniform(-hw * .6, 0), rnd.uniform(-hd * .5, hd * .5)
        if not setback:
            B(x, x + 1.8, y, y + 1.3, top, top + 1.2, "MI_Metal")
    return b.finish()


def street():
    """X runs along the main street. The block's buildings stand on two raised pavements."""
    b = Build("SM_Street")
    b.box(-78, 78, -45, 45, -.3, 0, "MI_Asphalt")
    for y0, y1 in ((7, 31), (-31, -7)):
        b.box(-46, 46, y0, y1, -.05, .16, "MI_Sidewalk")
        e = y0 if y0 > 0 else y1
        s = 1 if y0 > 0 else -1
        b.box(-46, 46, min(e, e + s * .18), max(e, e + s * .18), -.05, .175, "MI_Trim")
        for k in range(61):  # pavement joints
            x = -45 + k * 1.5
            b.box(x - .012, x + .012, min(e + s * .2, e + s * 4.4), max(e + s * .2, e + s * 4.4), .15, .1615, "MI_Asphalt")
    for k in range(20):
        b.box(-44 + k * 4.6, -41.7 + k * 4.6, -.08, .08, 0, .006, "MI_Paint")
    for s in (-1, 1):
        for k in range(9):
            b.box(s * 49.5 - 1.5, s * 49.5 + 1.5, -6 + k * 1.4, -5.3 + k * 1.4, 0, .006, "MI_Paint")
    return b.finish()


def lamp():
    b = Build("SM_StreetLamp")
    b.tube((0, 0, 0), (0, 0, .5), .19, "MI_Metal", 16, r2=.12)
    b.tube((0, 0, .5), (0, 0, 5.6), .075, "MI_Metal", 12, r2=.055)
    pts = [Vector((0, -1.5 * math.sin(a), 5.6 + .7 * (1 - math.cos(a)))) for a in (math.pi / 2 * k / 8 for k in range(9))]
    for p, q in zip(pts, pts[1:]):
        b.tube(p, q, .045, "MI_Metal", 10)
    b.tube((0, -1.55, 6.34), (0, -1.55, 6.12), .1, "MI_Metal", 16, r2=.3)
    b.tube((0, -1.55, 6.12), (0, -1.55, 6.05), .25, "MI_LampHead", 16)
    return b.finish()


def car(name, paint):
    b = Build(name)

    def ring(y, w_, z0, z1, taper):
        hw_, n, out = w_ / 2, 5, []
        prof = [(hw_ * .86, z0), (hw_, z0 + .16), (hw_, z0 + (z1 - z0) * .55), (hw_ * taper, z1)]
        for x, z in prof:
            out.append((x, y, z))
        out += [(-x, y, z) for x, z in reversed(prof)]
        return out
    # y = length, front at -Y. Lower body, then cabin.
    b.loft([ring(y, w_, z0, z1, .86) for y, w_, z0, z1 in (
        (-2.28, 1.45, .42, .66), (-2.18, 1.7, .32, .76), (-1.7, 1.82, .27, .88), (-.95, 1.86, .25, .97),
        (.9, 1.86, .25, 1.02), (1.75, 1.82, .27, 1.0), (2.15, 1.7, .34, .93), (2.26, 1.5, .44, .84))], paint)
    b.loft([[(x * w_, y + dy, z) for x, dy, z in ((.5, 0, .93), (.5, 0, 1.0), (.4, .02, z1), (-.4, .02, z1), (-.5, 0, 1.0), (-.5, 0, .93))]
            for y, w_, z1 in ((-1.0, 1.62, 1.02), (-.3, 1.66, 1.40), (.35, 1.66, 1.46), (1.0, 1.62, 1.38), (1.75, 1.52, 1.05))], "MI_Glass")
    b.loft([[(x * w_, y, z + dz) for x, dz in ((.42, 0), (.40, .035), (-.40, .035), (-.42, 0))]
            for y, w_, z in ((-.3, 1.5, 1.395), (.35, 1.55, 1.45), (1.0, 1.5, 1.375))], paint)
    for s in (-1, 1):
        for y in (-1.42, 1.38):
            b.tube((s * .72, y, .33), (s * .945, y, .33), .33, "MI_Rubber", 24)
            b.tube((s * .90, y, .33), (s * .955, y, .33), .21, "MI_Metal", 16)
        b.box(s * .62 - .19, s * .62 + .19, -2.262, -2.2, .60, .70, "MI_Paint")
        b.box(s * .62 - .17, s * .62 + .17, 2.2, 2.262, .70, .79, "MI_AwningRed")
        b.box(s * .95 - .09, s * .95 + .09, -.78, -.6, .98, 1.1, paint)
    return b.finish(.012)


def axis_check():
    """A lopsided box. rekindle_setup.py reads its imported bounds to learn how Unreal turned the axes."""
    b = Build("SM_AxisCheck")
    b.box(1, 3, 1, 6, 0, 4, "MI_Metal")
    return b.finish()


BUILDERS = {
    "SM_BldgCorner":  lambda: building("SM_BldgCorner", 22, 18, 6, "MI_Brick", 3, 7, ("MI_AwningGreen", "MI_NeonTeal"), escape=True, tank=True),
    "SM_BldgHotel":   lambda: building("SM_BldgHotel", 20, 18, 9, "MI_Limestone", 11, 6, ("MI_AwningRed", "MI_NeonRose"), setback=True),
    "SM_BldgWalkup":  lambda: building("SM_BldgWalkup", 16, 18, 5, "MI_BrickTan", 5, 5, ("MI_AwningRed", "MI_NeonTeal"), escape=True),
    "SM_BldgOffice":  lambda: building("SM_BldgOffice", 24, 18, 8, "MI_Concrete", 8, 9),
    "SM_Street": street,
    "SM_StreetLamp": lamp,
    "SM_CarBlue": lambda: car("SM_CarBlue", "MI_CarBlue"),
    "SM_CarSand": lambda: car("SM_CarSand", "MI_CarSand"),
    "SM_CarGraphite": lambda: car("SM_CarGraphite", "MI_CarGraphite"),
    "SM_AxisCheck": axis_check,
}


def layout():
    """[mesh, x, y, z, yaw] in metres and degrees. Buildings face the street in the middle."""
    out = [["SM_Street", 0, 0, 0, 0]]
    y = 7 + 4.6 + 9
    for m, x in (("SM_BldgCorner", -33), ("SM_BldgHotel", -11.5), ("SM_BldgWalkup", 7), ("SM_BldgOffice", 28)):
        out.append([m, x, y, .16, 0])
    for m, x in (("SM_BldgOffice", -32), ("SM_BldgWalkup", -11.5), ("SM_BldgCorner", 8), ("SM_BldgHotel", 30)):
        out.append([m, x, -y, .16, 180])
    # Closed ends: the street stops at buildings, not at empty space.
    for s in (-1, 1):
        out.append(["SM_BldgOffice" if s > 0 else "SM_BldgHotel", s * 66, 11, 0, s * -90])
        out.append(["SM_BldgCorner" if s > 0 else "SM_BldgOffice", s * 66, -14, 0, s * -90])
    for k in range(5):
        out.append(["SM_StreetLamp", -38 + k * 19, 7.6, .16, 0])
        out.append(["SM_StreetLamp", -28.5 + k * 16.5, -7.6, .16, 180])
    for m, x, side, yaw in (("SM_CarBlue", -24, 1, 90), ("SM_CarSand", -15.5, 1, 90), ("SM_CarGraphite", 13, 1, 90), ("SM_CarSand", 24, 1, 90),
                            ("SM_CarGraphite", -19, -1, -90), ("SM_CarBlue", 1.5, -1, -90), ("SM_CarGraphite", 20, -1, -90)):
        out.append([m, x, side * 5.7, 0, yaw])
    return out


def lights(items):
    """[x, y, z, lumens, r, g, b, radius, casts shadows]"""
    out = []
    for m, x, y, z, yaw in items:
        s = 1 if yaw == 0 else -1
        if m == "SM_StreetLamp":
            out.append([x, y - s * 1.55, 5.9, 9000, 1.0, .72, .42, 18, True])
        elif m.startswith("SM_Bldg") and yaw in (0, 180) and m != "SM_BldgOffice":
            for dx in (-5, 5):
                out.append([x + dx, y - s * 11.0, 2.3, 2200, 1.0, .80, .56, 9, False])
    return out


# ---------------------------------------------------------------- commands
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"


def export():
    reset()
    fbx = os.path.join(ART, "FBX")
    os.makedirs(fbx, exist_ok=True)
    counts = {}
    for name, fn in BUILDERS.items():
        ob = fn()
        for o in bpy.context.scene.objects:
            o.select_set(o == ob)
        bpy.context.view_layer.objects.active = ob
        ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        ev.calc_loop_triangles()
        counts[name] = len(ev.loop_triangles)
        bpy.ops.export_scene.fbx(filepath=os.path.join(fbx, name + ".fbx"), use_selection=True, object_types={"MESH"},
                                 use_mesh_modifiers=True, mesh_smooth_type="FACE", bake_anim=False,
                                 axis_forward="-Z", axis_up="Y", add_leaf_bones=False)
        bpy.data.objects.remove(ob)
    items = layout()
    data = {"units": "metres, Blender axes (Z up, right-handed)", "axis_check": [[1, 1, 0], [3, 6, 4]], "meshes": items,
            "lights": lights(items), "triangles": counts,
            "materials": {k: {"color": v[0], "roughness": v[1], "metallic": v[2], "emissive": v[3] or [0, 0, 0],
                              "emissive_strength": v[4], "puddles": v[5] == "road"} for k, v in MATERIALS.items()}}
    with open(os.path.join(ART, "layout.json"), "w") as f:
        json.dump(data, f, indent=1)
    print("EXPORTED", counts, "placed triangles:", sum(counts[m[0]] for m in items))


def render(out, only=None, quick=False):
    reset()
    sc = bpy.context.scene
    protos = {n: fn() for n, fn in BUILDERS.items() if n != "SM_AxisCheck"}
    items = layout()
    for m, x, y, z, yaw in items:
        o = bpy.data.objects.new(m + "_i", protos[m].data)
        for mod in protos[m].modifiers:
            nm = o.modifiers.new(mod.name, mod.type)
            nm.width, nm.segments, nm.limit_method = mod.width, mod.segments, mod.limit_method
        o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, "Z")
        sc.collection.objects.link(o)
    for p in protos.values():
        p.hide_render = True
    lamps = []
    for x, y, z, lm, r, g, b, rad, sh in lights(items):
        d = bpy.data.lights.new("L", "POINT")
        d.color, d.shadow_soft_size = (r, g, b), .15
        o = bpy.data.objects.new("L", d)
        o.location = (x, y, z)
        sc.collection.objects.link(o)
        lamps.append((o, lm / 25.0))
    moon = bpy.data.objects.new("Moon", bpy.data.lights.new("Moon", "SUN"))
    moon.data.energy, moon.data.color, moon.data.angle = .32, (.55, .68, 1), .02
    moon.rotation_euler = (math.radians(44), 0, math.radians(-68))
    sc.collection.objects.link(moon)
    w = bpy.data.worlds.new("Night")
    w.use_nodes = True
    # Dark sky to look at, a little more light from it than you see, so the blackout stays readable.
    n, l = w.node_tree.nodes, w.node_tree.links
    n["Background"].inputs[0].default_value = (.05, .075, .13, 1)
    lp, mr = n.new("ShaderNodeLightPath"), n.new("ShaderNodeMapRange")
    mr.inputs[3].default_value, mr.inputs[4].default_value = 1.5, .14
    l.new(lp.outputs["Is Camera Ray"], mr.inputs[0])
    l.new(mr.outputs[0], n["Background"].inputs[1])
    sc.world = w
    # A stand-in hero for scale: the real one is Phase 4.
    hb = Build("Hero")
    hb.tube((0, 0, 0), (0, 0, 1.45), .2, "MI_Metal", 16, r2=.26)
    hb.tube((0, 0, 1.52), (0, 0, 1.8), .11, "MI_Metal", 16, r2=.09)
    hero = hb.finish(.03)
    hero.location = (-9, -1.6, 0)
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    cam.location, cam.data.lens = (-17.5, -3.6, 1.75), 24
    cam.rotation_euler = (Vector((8, 1.7, 5.2)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(cam)
    sc.camera = cam
    sc.render.engine = "CYCLES"
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces = 12 if quick else 24, True, 4
    sc.cycles.sample_clamp_indirect = 4
    sc.render.resolution_x, sc.render.resolution_y = (640, 360) if quick else (1280, 720)
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.view_settings.exposure = 1.0
    os.makedirs(out, exist_ok=True)
    centre = Vector((-9, -1.6, .9))
    for name, radius in (("1_blackout", 0.0), ("2_surge", 13.5), ("3_remembered", 300.0)):
        if only and only != name:
            continue
        set_memory(centre, radius, 2.5 if name == "2_surge" else 0.0)
        for o, power in lamps:
            o.data.energy = power if (o.location - centre).length < radius - 1.5 else 0.0
        sc.render.filepath = os.path.join(out, name + ".png")
        bpy.ops.render.render(write_still=True)
        print("RENDERED", name)


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    if args[:1] == ["render"]:
        render(args[1] if len(args) > 1 else os.path.join(ART, "Previews"), args[2] if len(args) > 2 else None, "quick" in args)
    else:
        export()
