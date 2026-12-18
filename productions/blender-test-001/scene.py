"""BLENDER TEST 001 - shot 1 of the "rich" test: warm apartment at night, table full of cash,
she jumps for joy, he straightens up and stares at her.  Free/open-source only (Blender + Cycles CPU).

Run:  blender -b -noaudio -P scene.py -- --out DIR [--start 1 --end 150] [--pct 50] [--samples 40]
Builds the whole scene from code (no external assets), keyframes every frame, renders PNG frames.
Characters: black stick figures with an orange fresnel rim (no faces), like the reference look.
"""
import bpy, sys, math, random
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default):
    return type(default)(argv[argv.index(name) + 1]) if name in argv else default
OUT, START, END = arg("--out", "/tmp/frames"), arg("--start", 1), arg("--end", 150)
PCT, SAMPLES = arg("--pct", 50), arg("--samples", 40)
FPS, NF = 30, 150
import os, json
POSE_LOG = [] if os.environ.get("POSE_DUMP") else None

# ------------------------------------------------------------------ reset
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, NF
random.seed(7)

def clamp(v, a, b): return max(a, min(b, v))
def lerp(a, b, t): return a + (b - a) * t
def sm(x): x = clamp(x, 0, 1); return x * x * (3 - 2 * x)
def win(t, a, b): return clamp((t - a) / (b - a), 0, 1)
def eout(x): x = clamp(x, 0, 1); return 1 - (1 - x) ** 3

# ------------------------------------------------------------------ materials
def mat(name, color=None, rough=0.5, spec=0.5, emit=None, estr=0.0, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    if color: b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = estr
    return m

def tex_mat(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; build(nt, nt.nodes["Principled BSDF"]); return m

def brick_build(nt, b):
    n, l = nt.nodes, nt.links
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping")
    br = n.new("ShaderNodeTexBrick")
    br.inputs["Color1"].default_value = (0.30, 0.11, 0.06, 1)
    br.inputs["Color2"].default_value = (0.20, 0.07, 0.04, 1)
    br.inputs["Mortar"].default_value = (0.06, 0.045, 0.035, 1)
    br.inputs["Scale"].default_value = 3.2
    br.inputs["Mortar Size"].default_value = 0.018
    noise = n.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 18
    mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.inputs["Factor"].default_value = 0.25
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35
    l.new(tc.outputs["Object"], mp.inputs["Vector"]); l.new(mp.outputs["Vector"], br.inputs["Vector"])
    l.new(tc.outputs["Object"], noise.inputs["Vector"])
    l.new(br.outputs["Color"], mix.inputs[6]); l.new(noise.outputs["Color"], mix.inputs[7])   # colour A/B sockets
    l.new(mix.outputs[2], b.inputs["Base Color"])
    l.new(br.outputs["Fac"], bump.inputs["Height"]); l.new(bump.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Roughness"].default_value = 0.85

def wood_build(color, rough):
    def f(nt, b):
        n, l = nt.nodes, nt.links
        tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1, 14, 1)
        wave = n.new("ShaderNodeTexWave"); wave.inputs["Scale"].default_value = 2.5; wave.inputs["Distortion"].default_value = 6
        ramp = n.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (color[0] * 0.55, color[1] * 0.55, color[2] * 0.55, 1)
        ramp.color_ramp.elements[1].color = (*color, 1)
        l.new(tc.outputs["Object"], mp.inputs["Vector"]); l.new(mp.outputs["Vector"], wave.inputs["Vector"])
        l.new(wave.outputs["Fac"], ramp.inputs["Fac"]); l.new(ramp.outputs["Color"], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = rough
    return f

def stick_build(nt, b):
    """near-black body + orange rim from a facing/fresnel term (the reference's glowing outline)"""
    n, l = nt.nodes, nt.links
    b.inputs["Base Color"].default_value = (0.008, 0.008, 0.01, 1)
    b.inputs["Roughness"].default_value = 0.45
    lw = n.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.12
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.62; ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = 0.95; ramp.color_ramp.elements[1].color = (1.0, 0.45, 0.12, 1)
    l.new(lw.outputs["Facing"], ramp.inputs["Fac"])
    l.new(ramp.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 2.2

M_BRICK = tex_mat("brick", brick_build)
M_FLOOR = tex_mat("floor", wood_build((0.16, 0.07, 0.03), 0.28))
M_TABLE = tex_mat("table", wood_build((0.22, 0.10, 0.045), 0.4))
M_STICK = tex_mat("stick", stick_build)
M_CASH = mat("cash", (0.20, 0.32, 0.17), 0.7, 0.3)
M_BAND = mat("band", (0.85, 0.80, 0.62), 0.6, 0.3)
M_DARK = mat("dark", (0.03, 0.025, 0.022), 0.6)
M_SHADE = mat("shade", (0.04, 0.035, 0.03), 0.5, 0.5, metal=0.6)
M_BULB = mat("bulb", (1, 0.9, 0.7), 0.5, emit=(1.0, 0.78, 0.45), estr=40)

def window_build(nt, b):
    """night city through rainy glass: dark blue with sparse warm windows (emission)"""
    n, l = nt.nodes, nt.links
    tc = n.new("ShaderNodeTexCoord")
    vor = n.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 26
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (1.0, 0.75, 0.4, 1)
    ramp.color_ramp.elements[1].position = 0.12; ramp.color_ramp.elements[1].color = (0.02, 0.04, 0.10, 1)
    l.new(tc.outputs["Object"], vor.inputs["Vector"]); l.new(vor.outputs["Distance"], ramp.inputs["Fac"])
    l.new(ramp.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 1.4
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
M_WINDOW = tex_mat("window", window_build)

# ------------------------------------------------------------------ helpers
def box(name, size, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size; o.data.materials.append(m)
    return o

def plane(name, size, loc, rot, m):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = (size[0], size[1], 1); o.data.materials.append(m)
    return o

# ------------------------------------------------------------------ set: small apartment
plane("floor", (10, 8), (0, 1, 0), (0, 0, 0), M_FLOOR)
plane("backwall", (10, 5), (0, 1.7, 2.5), (math.radians(90), 0, 0), M_BRICK)
plane("ceiling", (10, 8), (0, 1, 3.4), (math.radians(180), 0, 0), M_DARK)
# window in the back wall (frame + glass + mullions)
box("win_frame", (1.25, 0.08, 1.15), (0.35, 1.66, 1.85), M_DARK)
plane("win_glass", (1.08, 1.0), (0.35, 1.61, 1.85), (math.radians(90), 0, 0), M_WINDOW)
box("mull_v", (0.04, 0.05, 1.0), (0.35, 1.585, 1.85), M_DARK)
box("mull_h", (1.08, 0.05, 0.04), (0.35, 1.585, 1.85), M_DARK)
# table
TOP_Z = 0.78
box("table_top", (1.3, 0.75, 0.05), (0, 0.35, TOP_Z - 0.025), M_TABLE)
for sx in (-0.58, 0.58):
    for sy in (0.05, 0.65):
        box("leg", (0.05, 0.05, TOP_Z - 0.05), (sx, sy, (TOP_Z - 0.05) / 2), M_TABLE)
# cash stacks on the table
for i in range(14):
    x, y = random.uniform(-0.55, 0.55), random.uniform(0.08, 0.62)
    h = random.choice([0.02, 0.03, 0.04, 0.05])
    rz = random.uniform(-0.5, 0.5)
    box("cash", (0.16, 0.07, h), (x, y, TOP_Z + h / 2), M_CASH, (0, 0, rz))
    box("band", (0.03, 0.072, h + 0.002), (x, y, TOP_Z + h / 2), M_BAND, (0, 0, rz))
for i in range(6):   # a few loose bills on the floor
    plane("bill", (0.16, 0.07), (random.uniform(-1.3, 1.3), random.uniform(-0.2, 0.9), 0.003), (0, 0, random.uniform(0, 3)), M_CASH)
# hanging lamp above the table
LAMP = Vector((0.0, 0.35, 2.35))
bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.006, depth=1.05, location=(0, 0.35, 2.9)); bpy.context.active_object.data.materials.append(M_DARK)
bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.24, radius2=0.07, depth=0.2, location=LAMP + Vector((0, 0, 0.05)))
shade = bpy.context.active_object; shade.data.materials.append(M_SHADE)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=LAMP - Vector((0, 0, 0.04))); bpy.context.active_object.data.materials.append(M_BULB)

# ------------------------------------------------------------------ lights
def light(name, kind, loc, energy, color, size=0.1, rot=(0, 0, 0)):
    d = bpy.data.lights.new(name, kind); d.energy = energy; d.color = color
    if kind == "AREA": d.size = size
    elif kind in ("POINT", "SPOT"): d.shadow_soft_size = size
    o = bpy.data.objects.new(name, d); o.location = loc; o.rotation_euler = rot
    sc.collection.objects.link(o); return o
light("lamp", "POINT", LAMP - Vector((0, 0, 0.06)), 180, (1.0, 0.72, 0.42), 0.05)
# warm back/rim light behind the characters (gives real edge light on top of the shader rim)
light("rim", "AREA", (0.0, 1.35, 2.6), 260, (1.0, 0.55, 0.25), 1.6, (math.radians(-60), 0, 0))
# cool moonlight from the window
light("window", "AREA", (0.35, 1.5, 1.85), 40, (0.45, 0.6, 1.0), 1.0, (math.radians(-90), 0, 0))
# very low warm fill from the camera side
light("fill", "AREA", (0, -3.0, 1.6), 25, (1.0, 0.75, 0.55), 3.0, (math.radians(80), 0, 0))
w = bpy.data.worlds.new("world"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.004, 0.004, 0.006, 1)

# ------------------------------------------------------------------ stick figures
R_HEAD, R_TORSO, R_ARM, R_LEG = 0.125, 0.042, 0.024, 0.03
def part_cyl(name, r):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=1.0)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(M_STICK)
    bpy.ops.object.shade_smooth(); o.rotation_mode = "QUATERNION"; return o
def part_sph(name, r, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=32, ring_count=16)
    o = bpy.context.active_object; o.name = name; o.scale = scale; o.data.materials.append(M_STICK)
    bpy.ops.object.shade_smooth(); return o
def place_cyl(o, a, b, f):
    d = b - a; L = max(d.length, 1e-4)
    o.location = (a + b) / 2; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    o.scale = (1, 1, L)
    for p in ("location", "rotation_quaternion", "scale"): o.keyframe_insert(p, frame=f)
def place_sph(o, c, f):
    o.location = c; o.keyframe_insert("location", frame=f)

def ik2(A, T, L1, L2, bend):
    """2-bone IK in a character's local 2D plane (x forward, y up); bend picks the joint side"""
    dx, dy = T[0] - A[0], T[1] - A[1]; d = clamp(math.hypot(dx, dy), abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3)
    a = math.atan2(dy, dx); al = math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1))
    J = (A[0] + math.cos(a + bend * al) * L1, A[1] + math.sin(a + bend * al) * L1)
    g = math.atan2(T[1] - J[1], T[0] - J[0]); E = (J[0] + math.cos(g) * L2, J[1] + math.sin(g) * L2)
    return J, E

def spring(seq, k, z):
    out, x, v, dt = [], seq[0], 0.0, 1 / (FPS * 4)
    for s in seq:
        for _ in range(4):
            acc = -k * (x - s) - 2 * z * math.sqrt(k) * v; v += acc * dt; x += v * dt
        out.append(x)
    return out

class Stick:
    """local frame: x forward, y up, z = lateral (+ toward the camera side)"""
    THIGH, SHIN, UARM, FARM, TORSO, NECK = 0.45, 0.44, 0.3, 0.28, 0.5, 0.07
    def __init__(self, name, base, yaw_deg, ponytail=False, scale=1.0):
        self.base, self.yaw, self.k = Vector(base), math.radians(yaw_deg), scale
        self.parts = {n: part_cyl(f"{name}_{n}", r * scale) for n, r in [
            ("torso", R_TORSO), ("neck", R_ARM), ("uarmN", R_ARM), ("farmN", R_ARM), ("uarmF", R_ARM), ("farmF", R_ARM),
            ("thighN", R_LEG), ("shinN", R_LEG), ("thighF", R_LEG), ("shinF", R_LEG), ("footN", R_LEG * 0.9), ("footF", R_LEG * 0.9)]}
        self.joints = {n: part_sph(f"{name}_{n}", r * scale) for n, r in [
            ("head", R_HEAD), ("elbN", R_ARM), ("elbF", R_ARM), ("kneeN", R_LEG), ("kneeF", R_LEG), ("handN", R_ARM * 1.5),
            ("handF", R_ARM * 1.5), ("hip", R_TORSO), ("chest", R_TORSO)]}
        self.pony = part_sph(f"{name}_pony", 0.07 * scale, (1.0, 0.75, 1.5)) if ponytail else None
    def w(self, x, y, z):   # local (x fwd, y up, z lateral) -> world
        k, c, s = self.k, math.cos(self.yaw), math.sin(self.yaw)
        return self.base + Vector((x * c * k - z * s * k, x * s * k + z * c * k, y * k))
    def key(self, f, P):
        """P: dict of local 2D joint positions + lateral offsets; writes keyframes for frame f"""
        W = lambda p, z=0.0: self.w(p[0], p[1], z)
        if POSE_LOG is not None:   # offline check without Blender (see tools in the README)
            POSE_LOG.append({"f": f, "who": self.parts["torso"].name.split("_")[0],
                             "j": {k: list(W(v)) for k, v in P.items() if isinstance(v, tuple) and len(v) == 2}})
        zN, zF = 0.09, -0.09
        pr = self.parts; jo = self.joints
        place_cyl(pr["torso"], W(P["pelvis"]), W(P["chest"]), f)
        place_cyl(pr["neck"], W(P["chest"]), W(P["neck"]), f)
        place_sph(jo["head"], W(P["head"]), f)
        place_sph(jo["hip"], W(P["pelvis"]), f); place_sph(jo["chest"], W(P["chest"]), f)
        for side, z in (("N", zN), ("F", zF)):
            sh = W(P["shoulder"], z * 0.9)
            place_cyl(pr["uarm" + side], sh, W(P["elb" + side], z), f)
            place_cyl(pr["farm" + side], W(P["elb" + side], z), W(P["hand" + side], z), f)
            place_sph(jo["elb" + side], W(P["elb" + side], z), f); place_sph(jo["hand" + side], W(P["hand" + side], z), f)
            hp = W(P["pelvis"], z * 0.7)
            place_cyl(pr["thigh" + side], hp, W(P["knee" + side], z), f)
            place_cyl(pr["shin" + side], W(P["knee" + side], z), W(P["ank" + side], z), f)
            place_sph(jo["knee" + side], W(P["knee" + side], z), f)
            a = P["ank" + side]; toe = (a[0] + 0.13 * math.cos(P.get("foot" + side, 0)), a[1] - 0.04 + 0.13 * math.sin(P.get("foot" + side, 0)))
            place_cyl(pr["foot" + side], W(a, z), W(toe, z), f)
        if self.pony:
            h = P["head"]; self.pony.location = W((h[0] - 0.15, h[1] + 0.02 + P.get("pony", 0.0)), 0.0)
            self.pony.keyframe_insert("location", frame=f)

def body(pel, lean_deg, head_deg, hands, ankles, feet=(0.0, 0.0), S=Stick):
    """FK spine + IK limbs in local 2D. lean>0 tilts the torso forward. hands/ankles: (near, far) targets"""
    ln = math.radians(lean_deg)
    chest = (pel[0] + math.sin(ln) * S.TORSO, pel[1] + math.cos(ln) * S.TORSO)
    neck = (chest[0] + math.sin(ln * 0.6) * S.NECK, chest[1] + math.cos(ln * 0.6) * S.NECK)
    hd = math.radians(head_deg)
    head = (neck[0] + math.sin(hd) * (R_HEAD + 0.02), neck[1] + math.cos(hd) * (R_HEAD + 0.02))
    shoulder = (chest[0] - math.sin(ln) * 0.03, chest[1] - 0.02)
    P = {"pelvis": pel, "chest": chest, "neck": neck, "head": head, "shoulder": shoulder}
    for side, hand, ank in (("N", hands[0], ankles[0]), ("F", hands[1], ankles[1])):
        P["elb" + side], P["hand" + side] = ik2(shoulder, hand, S.UARM, S.FARM, -1)   # elbows point back/down
        P["knee" + side], P["ank" + side] = ik2(pel, ank, S.THIGH, S.SHIN, 1)        # knees point forward
    P["footN"], P["footF"] = feet
    return P

T = [i / FPS for i in range(NF + 1)]

# ---- HER: shock -> crouch -> jump with arms up -> land -> hop -> excited bounce ----
def her_targets(t):
    crouch = 0.17 * sm(win(t, 0.85, 1.2)) * (1 - sm(win(t, 1.2, 1.3)))
    # ballistic jump 1.25-1.8 (peak 0.26), small hop 2.2-2.55
    j1 = 0.26 * math.sin(math.pi * win(t, 1.25, 1.8)) if 1.25 < t < 1.8 else 0.0
    land = 0.12 * math.sin(math.pi * win(t, 1.8, 2.1)) if 1.8 < t < 2.1 else 0.0
    j2 = 0.11 * math.sin(math.pi * win(t, 2.2, 2.55)) if 2.2 < t < 2.55 else 0.0
    bounce = 0.025 * max(0.0, math.sin(2 * math.pi * 2.6 * t)) * sm(win(t, 2.7, 3.0))
    y = 0.93 - crouch + j1 - land + j2 + bounce
    up = sm(win(t, 1.2, 1.45))                                   # arms go up for the jump and stay up
    shock = 1 - sm(win(t, 0.8, 1.05))
    wave = math.sin(2 * math.pi * 1.6 * t) * sm(win(t, 2.6, 3.0))
    return dict(y=y, up=up, shock=shock, wave=wave, lean=8 * shock + 10 * (crouch / 0.17) - 4 * up,
                head=18 * shock - 14 * up, air=max(0.0, j1 + j2 - 0.03))
HT = [her_targets(t) for t in T]
her_y = spring([h["y"] for h in HT], 900, 0.55)
her_lean = spring([h["lean"] for h in HT], 120, 0.6)
her_head = spring([h["head"] for h in HT], 110, 0.45)
her_pony = spring([h["y"] for h in HT], 60, 0.25)                # ponytail lags behind the head -> bounce
her = Stick("her", (1.0, 0.3, 0), 180 - 8, ponytail=True, scale=0.94)

# ---- HIM: leaning over the cash -> straightens up -> turns to her -> hand on head ----
def him_targets(t):
    rise = sm(win(t, 1.55, 2.25))
    step = sm(win(t, 1.9, 2.4))
    head_hand = sm(win(t, 2.9, 3.5))
    return dict(rise=rise, step=step, hh=head_hand)
MT = [him_targets(t) for t in T]
him_rise = spring([m["rise"] for m in MT], 80, 0.7)
him_hh = spring([m["hh"] for m in MT], 90, 0.6)
him = Stick("him", (-0.95, 0.32, 0), 0 + 10, scale=1.0)

for i, t in enumerate(T[:NF]):
    f = i + 1
    # her
    h = HT[i]; y = her_y[i]
    hip_x = 0.0
    sw = h["wave"] * 0.08
    upN, upF = (0.12 + sw, y + 1.04), (-0.04 - sw, y + 1.02)   # arms fully up in a V
    shockN, shockF = (0.16, y + 0.5), (0.14, y + 0.52)
    downN, downF = (0.08, y - 0.16), (-0.06, y - 0.17)
    def mixp(a, b, c, wa, wb):
        wc = 1 - wa - wb; return (a[0] * wa + b[0] * wb + c[0] * wc, a[1] * wa + b[1] * wb + c[1] * wc)
    wu, ws = h["up"], h["shock"] * (1 - h["up"])
    hn, hf = mixp(upN, shockN, downN, wu, ws), mixp(upF, shockF, downF, wu, ws)
    ank_y = max(0.06, y - 0.86) + 0.1 * h["air"] / 0.26
    P = body((hip_x, y), her_lean[i], her_head[i], (hn, hf), ((0.06, ank_y), (-0.07, ank_y)),
             (-0.6 * h["air"] / 0.26, -0.6 * h["air"] / 0.26))
    P["pony"] = (her_pony[i] - y) * 0.6
    her.key(f, P)
    # him
    r = him_rise[i]; hh = him_hh[i]; m = MT[i]
    px = lerp(0.12, -0.02, m["step"]); py = lerp(0.86, 0.94, r)
    lean = lerp(32, 2, r)
    near = (lerp(0.55, 0.12, r), lerp(TOP_Z + 0.02, py - 0.12, r))
    far = (lerp(0.5, 0.06, r), lerp(TOP_Z + 0.02, py - 0.16, r))
    head_spot = (px + 0.02, py + 0.72)
    near = (lerp(near[0], head_spot[0], hh), lerp(near[1], head_spot[1], hh))
    P = body((px, py), lean, lerp(45, 5, r) - 6 * hh, (near, far), ((0.08, 0.06), (-0.12 - 0.12 * m["step"], 0.06)))
    him.key(f, P)

# linear interpolation so the per-frame keys are followed exactly
for o in bpy.data.objects:
    if o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

# ------------------------------------------------------------------ camera
cd = bpy.data.cameras.new("cam"); cd.lens = 32; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24
cd.dof.use_dof = True; cd.dof.aperture_fstop = 3.2
cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); sc.camera = cam
focus = bpy.data.objects.new("focus", None); focus.location = (0, 0.3, 1.1); sc.collection.objects.link(focus)
cd.dof.focus_object = focus
tr = cam.constraints.new("TRACK_TO"); tr.target = focus; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
for f, y in ((1, -3.9), (NF, -3.45)):       # slow push-in
    cam.location = (0.05, y, 1.25); cam.keyframe_insert("location", frame=f)

# ------------------------------------------------------------------ render
r = sc.render
r.engine = "CYCLES"; sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES; sc.cycles.use_adaptive_sampling = True
sc.cycles.use_denoising = True
try: sc.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception: pass
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, PCT
try:
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    try: sc.view_settings.view_transform = "Filmic"
    except Exception: pass
r.image_settings.file_format = "PNG"
r.filepath = OUT.rstrip("/") + "/f_"
sc.frame_start, sc.frame_end = START, END
if POSE_LOG is not None:
    json.dump(POSE_LOG, open(os.environ["POSE_DUMP"], "w"))
else:
    bpy.ops.render.render(animation=True)
