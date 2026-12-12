"""알프스 LAB — rainy night miniature diorama opening (Blender 5.x, Cycles)."""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector

FONT = "/usr/share/fonts/truetype/nanum/NanumSquareB.ttf"
random.seed(7)

# ---------------------------------------------------------------- reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, 240

world = bpy.data.worlds.new("Night")
scene.world = world
wn = world.node_tree.nodes
wn["Background"].inputs[0].default_value = (0.004, 0.006, 0.012, 1)
wn["Background"].inputs[1].default_value = 1.0


# ---------------------------------------------------------------- helpers
def principled(m):
    return m.node_tree.nodes["Principled BSDF"]


def mat(name, color, rough=0.5, metal=0.0, emit=None, estr=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    p = principled(m)
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = estr
    return m


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def box(name, size, loc, m, bevel=0.0, rot=(0, 0, 0), parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]; v.co.y *= size[1]; v.co.z *= size[2]
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc; o.rotation_euler = rot
    o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new("bev", 'BEVEL'); b.width = bevel; b.segments = 3
        b.limit_method = 'ANGLE'
        for poly in o.data.polygons:
            poly.use_smooth = True
    if parent:
        o.parent = parent
    return o


def cyl(name, r, h, loc, m, rot=(0, 0, 0), verts=32, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc; o.rotation_euler = rot
    o.data.materials.append(m)
    for poly in o.data.polygons:
        poly.use_smooth = True
    if parent:
        o.parent = parent
    return o


def sphere(name, r, loc, m, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=r)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc
    o.data.materials.append(m)
    for poly in o.data.polygons:
        poly.use_smooth = True
    if parent:
        o.parent = parent
    return o


def text(name, body, size, loc, m, extrude=0.01, rot=(math.pi / 2, 0, 0), font=FONT):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.size = size
    cu.extrude = extrude
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    o = link(bpy.data.objects.new(name, cu))
    o.location = loc; o.rotation_euler = rot
    o.data.materials.append(m)
    return o


def light(name, kind, energy, loc, color=(1, 0.8, 0.6), size=0.05, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = color
    if kind in ('POINT', 'SPOT'):
        ld.shadow_soft_size = size
    elif kind == 'AREA':
        ld.size = size
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc; o.rotation_euler = rot
    return o


# ---------------------------------------------------------------- materials
M = {}
M['pedestal'] = mat("Pedestal", (0.006, 0.006, 0.007), rough=0.18, coat=1.0)
M['slab'] = mat("SlabSide", (0.02, 0.018, 0.016), rough=0.6)
M['curb'] = mat("Curb", (0.16, 0.16, 0.16), rough=0.25)
M['concrete'] = mat("Concrete", (0.07, 0.07, 0.075), rough=0.3)
M['facade'] = mat("Facade", (0.025, 0.06, 0.06), rough=0.45)
M['wood'] = mat("Wood", (0.25, 0.12, 0.05), rough=0.45)
M['darkwood'] = mat("DarkWood", (0.03, 0.018, 0.012), rough=0.35)
M['frame'] = mat("Frame", (0.01, 0.01, 0.01), rough=0.3, metal=0.6)
M['gold'] = mat("GoldGlow", (1.0, 0.72, 0.28), rough=0.15, metal=1.0,
                emit=(1.0, 0.4, 0.04), estr=0.0)
M['goldtrim'] = mat("GoldTrim", (1.0, 0.75, 0.35), rough=0.2, metal=1.0)
M['wall_in'] = mat("InteriorWall", (0.42, 0.3, 0.2), rough=0.8)
M['floor_in'] = mat("InteriorFloor", (0.32, 0.18, 0.09), rough=0.35)
M['steel'] = mat("Steel", (0.75, 0.75, 0.78), rough=0.22, metal=1.0)
M['black'] = mat("BlackPlastic", (0.015, 0.015, 0.015), rough=0.35)
M['white'] = mat("Ceramic", (0.85, 0.83, 0.8), rough=0.15)
M['screen'] = mat("LaptopScreen", (0.0, 0.0, 0.0), rough=0.1,
                  emit=(0.55, 0.75, 1.0), estr=6.0)
M['laptop'] = mat("LaptopBody", (0.55, 0.56, 0.6), rough=0.25, metal=0.9)
M['bulb'] = mat("Bulb", (1, 0.8, 0.5), emit=(1.0, 0.72, 0.4), estr=15.0)
M['lampbulb'] = mat("LampBulb", (1, 0.8, 0.5), emit=(1.0, 0.75, 0.45), estr=60.0)
M['chair_leather'] = mat("MassageLeather", (0.36, 0.24, 0.15), rough=0.38, coat=0.3)
M['chair_dark'] = mat("MassageDark", (0.05, 0.045, 0.045), rough=0.3)
M['carpaint'] = mat("CarPaint", (0.32, 0.015, 0.02), rough=0.25, metal=0.4, coat=1.0)
M['tire'] = mat("Tire", (0.01, 0.01, 0.01), rough=0.6)
M['carglass'] = mat("CarGlass", (0.005, 0.007, 0.01), rough=0.03, coat=1.0)
M['taillight'] = mat("TailLight", (0.6, 0.02, 0.02), emit=(1.0, 0.03, 0.02), estr=3.0)
M['headlight'] = mat("HeadLight", (0.9, 0.9, 0.9), rough=0.05, metal=0.5)
M['brick'] = mat("Brick", (0.13, 0.04, 0.03), rough=0.6)
M['plaster2'] = mat("Plaster2", (0.09, 0.085, 0.08), rough=0.55)
M['shutter'] = mat("Shutter", (0.12, 0.12, 0.13), rough=0.4, metal=0.6)
M['win_lit'] = mat("WindowLit", (0.1, 0.07, 0.04), emit=(1.0, 0.38, 0.1), estr=0.45)
M['win_dark'] = mat("WindowDark", (0.004, 0.005, 0.008), rough=0.04)
M['menu'] = mat("MenuBoard", (0.015, 0.02, 0.018), rough=0.7)
M['menutext'] = mat("MenuText", (0.9, 0.85, 0.75), emit=(1.0, 0.9, 0.75), estr=0.6)
M['plant'] = mat("Plant", (0.04, 0.12, 0.04), rough=0.6)
M['pot'] = mat("Pot", (0.35, 0.18, 0.1), rough=0.6)
M['line'] = mat("RoadLine", (0.7, 0.7, 0.65), rough=0.2)


def wet_ground(name, base, rough_dry, scale, puddles=True):
    """Wet asphalt/pavement: noise-driven puddles + animated rain ripples."""
    m = bpy.data.materials.new(name)
    nt = m.node_tree; N = nt.nodes; L = nt.links
    p = N["Principled BSDF"]
    tc = N.new("ShaderNodeTexCoord")
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 6
    L.new(tc.outputs["Object"], nz.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")  # white = dry, black = puddle
    if puddles:
        ramp.color_ramp.elements[0].position = 0.42
        ramp.color_ramp.elements[1].position = 0.5
    else:
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (0.55, 0.55, 0.55, 1)
    L.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    rmap = N.new("ShaderNodeMapRange")
    rmap.inputs["To Min"].default_value = 0.015
    rmap.inputs["To Max"].default_value = rough_dry
    L.new(ramp.outputs["Color"], rmap.inputs["Value"])
    L.new(rmap.outputs["Result"], p.inputs["Roughness"])
    mix = N.new("ShaderNodeMix"); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = (base[0] * 0.45, base[1] * 0.45, base[2] * 0.5, 1)
    mix.inputs[7].default_value = (*base, 1)
    L.new(ramp.outputs["Color"], mix.inputs[0])
    L.new(mix.outputs[2], p.inputs["Base Color"])
    # grain + ripples
    grain = N.new("ShaderNodeTexNoise"); grain.inputs["Scale"].default_value = 120
    L.new(tc.outputs["Object"], grain.inputs["Vector"])
    rip = N.new("ShaderNodeTexNoise"); rip.noise_dimensions = '4D'
    rip.name = "RIPPLE"
    rip.inputs["Scale"].default_value = 28; rip.inputs["Detail"].default_value = 1
    L.new(tc.outputs["Object"], rip.inputs["Vector"])
    inv = N.new("ShaderNodeMath"); inv.operation = 'SUBTRACT'
    inv.inputs[0].default_value = 1.0
    L.new(ramp.outputs["Color"], inv.inputs[1])
    hmix = N.new("ShaderNodeMix"); hmix.data_type = 'FLOAT'
    L.new(inv.outputs[0], hmix.inputs[0])
    L.new(grain.outputs["Fac"], hmix.inputs[2])
    L.new(rip.outputs["Fac"], hmix.inputs[3])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.05
    bump.inputs["Distance"].default_value = 0.004
    L.new(hmix.outputs[0], bump.inputs["Height"])
    L.new(bump.outputs["Normal"], p.inputs["Normal"])
    return m


M['road'] = wet_ground("WetAsphalt", (0.018, 0.018, 0.02), 0.28, 0.9)
M['sidewalk'] = wet_ground("WetSidewalk", (0.07, 0.066, 0.062), 0.25, 1.6, puddles=True)

# glass: mostly see-through with a glossy sheen (cheap, no refraction noise)
g = bpy.data.materials.new("ShopGlass")
gn = g.node_tree.nodes; gl = g.node_tree.links
gn.remove(gn["Principled BSDF"])
tr = gn.new("ShaderNodeBsdfTransparent")
gs = gn.new("ShaderNodeBsdfGlossy"); gs.inputs["Roughness"].default_value = 0.02
lw = gn.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.25
mx = gn.new("ShaderNodeMixShader")
gl.new(lw.outputs["Fresnel"], mx.inputs[0])
gl.new(tr.outputs[0], mx.inputs[1]); gl.new(gs.outputs[0], mx.inputs[2])
gl.new(mx.outputs[0], gn["Material Output"].inputs["Surface"])
M['glass'] = g

# ---------------------------------------------------------------- pedestal + base
box("Pedestal", (7.6, 5.6, 1.3), (0, 0, -0.9), M['pedestal'], bevel=0.06)
box("PedestalTrim", (7.64, 5.64, 0.025), (0, 0, -0.3), M['goldtrim'], bevel=0.005)
box("BaseSlab", (7.0, 5.0, 0.25), (0, 0, -0.1325), M['slab'], bevel=0.01)

# road  (y -2.5 .. -0.35)
box("Road", (7.0, 2.15, 0.02), (0, -1.425, -0.01), M['road'])
for i in range(7):
    box(f"LaneDash{i}", (0.45, 0.06, 0.004), (-3.0 + i * 1.0, -1.55, 0.001), M['line'])
# curb + sidewalk (y -0.35 .. 0.45)
box("Curb", (7.0, 0.1, 0.1), (0, -0.30, 0.03), M['curb'], bevel=0.01)
box("Sidewalk", (7.0, 0.7, 0.08), (0, 0.10, 0.04), M['sidewalk'])
SW = 0.08  # sidewalk top

# ---------------------------------------------------------------- the shop (x -1.6 .. 1.6)
shop_top = 2.75
FY = 0.47  # facade front plane y
# back / side walls & roof (shell)
box("ShopBack", (3.2, 0.1, shop_top), (0, 2.4, SW + shop_top / 2), M['facade'])
box("ShopSideL", (0.1, 1.95, shop_top), (-1.55, 1.45, SW + shop_top / 2), M['facade'])
box("ShopSideR", (0.1, 1.95, shop_top), (1.55, 1.45, SW + shop_top / 2), M['facade'])
box("ShopRoof", (3.3, 2.1, 0.12), (0, 1.45, SW + shop_top + 0.06), M['darkwood'], bevel=0.01)
box("ShopCornice", (3.36, 0.16, 0.08), (0, FY - 0.04, SW + shop_top), M['goldtrim'], bevel=0.01)
# interior finishes
box("InFloor", (3.0, 1.85, 0.02), (0, 1.45, SW + 0.01), M['floor_in'])
box("InBack", (3.0, 0.02, 2.3), (0, 2.34, SW + 1.15), M['wall_in'])
box("InLeft", (0.02, 1.85, 2.3), (-1.49, 1.45, SW + 1.15), M['wall_in'])
box("InRight", (0.02, 1.85, 2.3), (1.49, 1.45, SW + 1.15), M['wall_in'])
box("InCeil", (3.0, 1.85, 0.02), (0, 1.45, SW + 2.3), M['wall_in'])

# facade pieces around door (x -1.45..-0.95) and window (x -0.85..1.45, z .25..1.75)
fz = SW
box("FacadeTop", (3.2, 0.1, 1.0), (0, FY, fz + 2.25), M['facade'])
box("FacadeL", (0.1, 0.1, 1.75), (-1.55, FY, fz + 0.875), M['facade'])
box("FacadeR", (0.1, 0.1, 1.75), (1.55, FY, fz + 0.875), M['facade'])
box("FacadeMid", (0.1, 0.1, 1.75), (-0.9, FY, fz + 0.875), M['facade'])
box("Sill", (2.4, 0.16, 0.25), (0.3, FY, fz + 0.125), M['darkwood'], bevel=0.01)
box("SillTop", (2.44, 0.2, 0.03), (0.3, FY - 0.01, fz + 0.26), M['goldtrim'], bevel=0.005)
# window glass + mullions
box("WindowGlass", (2.3, 0.01, 1.5), (0.3, FY, fz + 1.0), M['glass'])
for x in (-0.25, 0.85):
    box(f"Mullion{x}", (0.03, 0.04, 1.5), (x, FY - 0.01, fz + 1.0), M['frame'])
box("Transom", (2.3, 0.04, 0.03), (0.3, FY - 0.01, fz + 1.75), M['frame'])
# door
box("DoorFrame", (0.5, 0.05, 1.75), (-1.2, FY + 0.05, fz + 0.875), M['frame'])
box("DoorGlass", (0.4, 0.01, 1.55), (-1.2, FY + 0.02, fz + 0.9), M['glass'])
cyl("DoorHandle", 0.012, 0.35, (-1.03, FY - 0.03, fz + 0.95), M['goldtrim'])
box("DoorStep", (0.6, 0.12, 0.03), (-1.2, FY - 0.08, fz + 0.015), M['concrete'])

# ---- SIGN: 알프스 LAB
sign_z = fz + 2.22
box("SignBoard", (2.9, 0.08, 0.56), (0, FY - 0.08, sign_z), M['darkwood'], bevel=0.015)
box("SignFrameT", (2.96, 0.1, 0.025), (0, FY - 0.09, sign_z + 0.29), M['goldtrim'])
box("SignFrameB", (2.96, 0.1, 0.025), (0, FY - 0.09, sign_z - 0.29), M['goldtrim'])
box("SignFrameL", (0.025, 0.1, 0.6), (-1.47, FY - 0.09, sign_z), M['goldtrim'])
box("SignFrameR", (0.025, 0.1, 0.6), (1.47, FY - 0.09, sign_z), M['goldtrim'])
sign_text = text("SignText", "알프스 LAB", 0.36, (0, FY - 0.125, sign_z), M['gold'], extrude=0.012)
sign_glow = light("SignGlow", 'AREA', 0.0, (0, FY - 0.45, sign_z - 0.15),
                  color=(1.0, 0.68, 0.3), size=2.4, rot=(math.radians(-65), 0, 0))
# small blade sign "COFFEE" hanging by the door
box("BladeArm", (0.02, 0.35, 0.02), (-1.6, FY - 0.18, fz + 1.95), M['frame'])
box("Blade", (0.03, 0.32, 0.32), (-1.6, FY - 0.25, fz + 1.75), M['darkwood'], bevel=0.008)
text("BladeTxt1", "COFFEE", 0.07, (-1.618, FY - 0.25, fz + 1.75), M['gold'], extrude=0.003,
     rot=(math.pi / 2, 0, -math.pi / 2))
text("BladeTxt2", "COFFEE", 0.07, (-1.582, FY - 0.25, fz + 1.75), M['gold'], extrude=0.003,
     rot=(math.pi / 2, 0, math.pi / 2))

# ---- interior: coffee counter (back-left)
box("Counter", (1.25, 0.5, 0.95), (-0.75, 2.05, SW + 0.475), M['wood'], bevel=0.01)
box("CounterTop", (1.3, 0.55, 0.04), (-0.75, 2.04, SW + 0.97), M['darkwood'], bevel=0.005)
box("EspressoMachine", (0.5, 0.32, 0.36), (-0.85, 2.12, SW + 1.17), M['steel'], bevel=0.02)
box("EspressoTop", (0.5, 0.3, 0.04), (-0.85, 2.12, SW + 1.37), M['black'], bevel=0.005)
for i, x in enumerate((-0.98, -0.72)):
    cyl(f"GroupHead{i}", 0.03, 0.06, (x, 1.95, SW + 1.06), M['steel'])
    cyl(f"Cup{i}", 0.025, 0.05, (x, 1.95, SW + 1.015), M['white'])
cyl("Grinder", 0.07, 0.26, (-0.35, 2.12, SW + 1.12), M['black'])
cyl("GrinderHopper", 0.09, 0.14, (-0.35, 2.12, SW + 1.32), M['glass'])
for i in range(4):
    cyl(f"StackCup{i}", 0.03, 0.06, (-1.3 + i * 0.07, 2.0, SW + 1.02), M['white'])
# menu board on back wall
box("MenuBoard", (1.05, 0.03, 0.55), (-0.75, 2.32, SW + 1.75), M['menu'], bevel=0.01)
box("MenuFrame", (1.1, 0.02, 0.6), (-0.75, 2.335, SW + 1.75), M['wood'])
text("MenuTitle", "COFFEE", 0.11, (-0.75, 2.30, SW + 1.92), M['menutext'], extrude=0.002)
for i, (l, r) in enumerate((("AMERICANO", "4.0"), ("LATTE", "4.5"), ("ALPS CREAM", "5.5"))):
    z = SW + 1.78 - i * 0.1
    text(f"MenuL{i}", l, 0.05, (-0.95, 2.30, z), M['menutext'], extrude=0.001)
    text(f"MenuR{i}", r, 0.05, (-0.42, 2.30, z), M['menutext'], extrude=0.001)
# shelf with jars
box("Shelf", (0.9, 0.18, 0.03), (0.35, 2.25, SW + 1.6), M['wood'])
for i in range(5):
    cyl(f"Jar{i}", 0.04, 0.12, (0.0 + i * 0.17, 2.25, SW + 1.675), M['glass'] if i % 2 else M['pot'])

# ---- table with laptop (center)
TX, TY = -0.15, 1.05
cyl("TableTop", 0.38, 0.03, (TX, TY, SW + 0.75), M['darkwood'])
cyl("TableLeg", 0.035, 0.72, (TX, TY, SW + 0.37), M['frame'])
cyl("TableFoot", 0.18, 0.02, (TX, TY, SW + 0.01), M['frame'])
lap = bpy.data.objects.new("Laptop", None); link(lap)
lap.location = (TX + 0.02, TY + 0.03, SW + 0.765)
lap.rotation_euler = (0, 0, math.radians(200))  # screen faces the window / camera
box("LaptopBase", (0.34, 0.24, 0.014), (0, 0, 0.007), M['laptop'], bevel=0.003, parent=lap)
lid = bpy.data.objects.new("LaptopLidPivot", None); link(lid)
lid.parent = lap; lid.location = (0, 0.12, 0.014); lid.rotation_euler = (math.radians(-105), 0, 0)
box("LaptopLid", (0.34, 0.012, 0.23), (0, 0, 0.115), M['laptop'], bevel=0.003, parent=lid)
box("LaptopScreen", (0.31, 0.002, 0.2), (0, -0.007, 0.118), M['screen'], parent=lid)
cyl("Mug", 0.035, 0.08, (TX - 0.22, TY - 0.12, SW + 0.805), M['white'])
cyl("MugCoffee", 0.031, 0.002, (TX - 0.22, TY - 0.12, SW + 0.845), M['darkwood'])
# chairs
for i, (cx, cy) in enumerate(((TX - 0.55, TY + 0.15), (TX + 0.15, TY + 0.55))):
    cyl(f"StoolSeat{i}", 0.17, 0.04, (cx, cy, SW + 0.47), M['wood'])
    cyl(f"StoolLeg{i}", 0.025, 0.45, (cx, cy, SW + 0.24), M['frame'])

# ---- massage chair (right side)
mc = bpy.data.objects.new("MassageChair", None); link(mc)
mc.location = (1.02, 1.45, SW)
mc.rotation_euler = (0, 0, math.radians(-25))   # turned a little toward the window
L_, D_ = M['chair_leather'], M['chair_dark']
box("MC_Base", (0.62, 0.95, 0.22), (0, 0.05, 0.11), D_, bevel=0.04, parent=mc)
box("MC_Seat", (0.5, 0.6, 0.16), (0, 0.0, 0.32), L_, bevel=0.06, parent=mc)
box("MC_ArmL", (0.14, 0.72, 0.42), (-0.32, 0.05, 0.45), D_, bevel=0.06, parent=mc)
box("MC_ArmR", (0.14, 0.72, 0.42), (0.32, 0.05, 0.45), D_, bevel=0.06, parent=mc)
box("MC_ArmPadL", (0.13, 0.6, 0.05), (-0.32, 0.03, 0.68), L_, bevel=0.025, parent=mc)
box("MC_ArmPadR", (0.13, 0.6, 0.05), (0.32, 0.03, 0.68), L_, bevel=0.025, parent=mc)
back = box("MC_Back", (0.56, 0.2, 0.95), (0, 0.42, 0.78), L_, bevel=0.08,
           rot=(math.radians(-22), 0, 0), parent=mc)
box("MC_BackShell", (0.66, 0.12, 1.05), (0, 0.54, 0.80), D_, bevel=0.06,
    rot=(math.radians(-22), 0, 0), parent=mc)
box("MC_Head", (0.44, 0.16, 0.22), (0, 0.6, 1.22), L_, bevel=0.07,
    rot=(math.radians(-22), 0, 0), parent=mc)
box("MC_Leg", (0.42, 0.14, 0.5), (0, -0.42, 0.22), L_, bevel=0.06,
    rot=(math.radians(28), 0, 0), parent=mc)
box("MC_Foot", (0.42, 0.18, 0.1), (0, -0.56, 0.04), D_, bevel=0.04, parent=mc)
box("MC_Panel", (0.08, 0.05, 0.05), (0.32, -0.27, 0.72), M['screen'], parent=mc)

# plant in the corner
cyl("PlantPot", 0.12, 0.25, (-1.25, 0.75, SW + 0.125), M['pot'])
for i in range(9):
    a = i / 9 * math.tau
    s = sphere(f"Leaf{i}", 0.09, (-1.25 + 0.08 * math.cos(a), 0.75 + 0.08 * math.sin(a),
                                  SW + 0.4 + 0.12 * random.random()), M['plant'])
    s.scale = (1, 1, 1.8)

# interior lights: pendants + soft ceiling
for i, (px, py) in enumerate(((TX, TY), (-0.75, 1.75), (0.95, 1.55))):
    cyl(f"Cord{i}", 0.004, 0.55, (px, py, SW + 2.02), M['frame'])
    cyl(f"Shade{i}", 0.09, 0.08, (px, py, SW + 1.72), M['goldtrim'])
    sphere(f"PendantBulb{i}", 0.04, (px, py, SW + 1.66), M['bulb'])
    light(f"PendantLight{i}", 'POINT', 9, (px, py, SW + 1.6), color=(1.0, 0.72, 0.42), size=0.04)
light("CeilingFill", 'AREA', 10, (0, 1.45, SW + 2.25), color=(1.0, 0.78, 0.55), size=2.2)
light("WindowSpill", 'AREA', 3, (0.3, FY + 0.2, SW + 1.0), color=(1.0, 0.75, 0.5), size=1.5,
      rot=(math.radians(-90), 0, 0))

# ---------------------------------------------------------------- neighbours
# left: tall brick building (x -3.45 .. -1.65)
box("LeftBldg", (1.8, 1.95, 3.4), (-2.55, 1.45, SW + 1.7), M['brick'])
box("LeftCornice", (1.86, 2.0, 0.08), (-2.55, 1.45, SW + 3.42), M['concrete'], bevel=0.01)
box("LeftDoor", (0.45, 0.04, 1.2), (-2.55, FY - 0.01, SW + 0.6), M['darkwood'])
lit_map = [[1, 0, 1], [0, 1, 0]]
for r, z in enumerate((1.75, 2.75)):
    for c, x in enumerate((-3.1, -2.55, -2.0)):
        on = lit_map[r][c]
        box(f"LWin{r}{c}", (0.32, 0.03, 0.55), (x, FY - 0.01, SW + z), M['win_lit'] if on else M['win_dark'])
        box(f"LWinSill{r}{c}", (0.38, 0.06, 0.03), (x, FY - 0.03, SW + z - 0.29), M['concrete'])
        box(f"LWinBarV{r}{c}", (0.02, 0.04, 0.55), (x, FY - 0.03, SW + z), M['frame'])
        box(f"LWinBarH{r}{c}", (0.32, 0.04, 0.02), (x, FY - 0.03, SW + z + 0.05), M['frame'])
        if on:
            light(f"LWinLight{r}{c}", 'POINT', 4, (x, FY - 0.15, SW + z), color=(1, 0.65, 0.35), size=0.15)
# right: low shop with closed shutter (x 1.65 .. 3.45)
box("RightBldg", (1.8, 1.95, 2.3), (2.55, 1.45, SW + 1.15), M['plaster2'])
box("RightRoof", (1.86, 2.0, 0.08), (2.55, 1.45, SW + 2.32), M['darkwood'])
for i in range(14):
    box(f"Shutter{i}", (1.3, 0.03, 0.08), (2.55, FY - 0.01, SW + 0.06 + i * 0.09), M['shutter'], bevel=0.01)
box("RWin", (0.6, 0.03, 0.4), (2.55, FY - 0.01, SW + 1.8), M['win_lit'])
light("RWinLight", 'POINT', 3, (2.55, FY - 0.15, SW + 1.8), color=(1, 0.7, 0.4), size=0.15)

# ---------------------------------------------------------------- street lamps
for i, lx in enumerate((-2.15, 2.25)):
    cyl(f"LampBase{i}", 0.05, 0.12, (lx, -0.15, SW + 0.06), M['frame'])
    cyl(f"LampPole{i}", 0.022, 2.0, (lx, -0.15, SW + 1.0), M['frame'])
    cyl(f"LampCap{i}", 0.09, 0.03, (lx, -0.15, SW + 2.08), M['frame'])
    cyl(f"LampHood{i}", 0.06, 0.18, (lx, -0.15, SW + 1.95), M['glass'])
    sphere(f"LampBulb{i}", 0.035, (lx, -0.15, SW + 1.95), M['lampbulb'])
    light(f"LampLight{i}", 'POINT', 90, (lx, -0.15, SW + 1.92), color=(1.0, 0.72, 0.42), size=0.05)

# bench + bin on sidewalk
box("BenchSeat", (0.7, 0.2, 0.04), (1.2, 0.15, SW + 0.25), M['wood'], bevel=0.008)
box("BenchBack", (0.7, 0.03, 0.18), (1.2, 0.25, SW + 0.4), M['wood'], bevel=0.008)
for x in (0.92, 1.48):
    box(f"BenchLeg{x}", (0.03, 0.2, 0.25), (x, 0.15, SW + 0.125), M['frame'])
cyl("Bin", 0.09, 0.3, (-0.4, 0.0, SW + 0.15), M['shutter'])

# ---------------------------------------------------------------- parked car
car = bpy.data.objects.new("Car", None); link(car)
car.location = (-1.25, -0.72, 0.0)
CL, CW = 1.45, 0.66
box("CarBody", (CL, CW, 0.28), (0, 0, 0.26), M['carpaint'], bevel=0.07, parent=car)
box("CarCabin", (0.8, CW - 0.06, 0.25), (-0.08, 0, 0.5), M['carglass'], bevel=0.06, parent=car)
box("CarRoof", (0.7, CW - 0.04, 0.04), (-0.1, 0, 0.62), M['carpaint'], bevel=0.02, parent=car)
for sx in (-1, 1):
    for sy in (-1, 1):
        cyl(f"Wheel{sx}{sy}", 0.12, 0.09, (sx * 0.46, sy * (CW / 2 - 0.02), 0.12), M['tire'],
            rot=(math.pi / 2, 0, 0), parent=car)
        cyl(f"Rim{sx}{sy}", 0.065, 0.095, (sx * 0.46, sy * (CW / 2 - 0.02), 0.12), M['steel'],
            rot=(math.pi / 2, 0, 0), parent=car)
    box(f"HeadL{sx}", (0.02, 0.14, 0.06), (CL / 2 + 0.005, sx * 0.22, 0.3), M['headlight'], parent=car)
    box(f"TailL{sx}", (0.02, 0.14, 0.05), (-CL / 2 - 0.005, sx * 0.22, 0.32), M['taillight'], parent=car)

# ---------------------------------------------------------------- rain
RAIN_TOP, PERIOD = 4.2, 4.2
rain_n = 2600
verts, faces = [], []
for i in range(rain_n):
    x = random.uniform(-3.45, 3.45); y = random.uniform(-2.45, 2.45)
    z0 = random.uniform(0, PERIOD); ln = random.uniform(0.12, 0.22)
    for z in (z0, z0 + PERIOD):        # duplicated → seamless loop
        b = len(verts); r = 0.0022
        for k in range(3):
            a = k / 3 * math.tau
            verts.append((x + r * math.cos(a), y + r * math.sin(a), z))
        for k in range(3):
            a = k / 3 * math.tau
            verts.append((x + r * math.cos(a) + 0.01, y + r * math.sin(a), z + ln))
        for k in range(3):
            faces.append((b + k, b + (k + 1) % 3, b + 3 + (k + 1) % 3, b + 3 + k))
rme = bpy.data.meshes.new("Rain"); rme.from_pydata(verts, [], faces)
rain = link(bpy.data.objects.new("Rain", rme))

rm = bpy.data.materials.new("RainDrops")
n = rm.node_tree.nodes; l = rm.node_tree.links
n.remove(n["Principled BSDF"])
geo = n.new("ShaderNodeNewGeometry"); sep = n.new("ShaderNodeSeparateXYZ")
l.new(geo.outputs["Position"], sep.inputs[0])


def cmp(op, inp, val):
    m_ = n.new("ShaderNodeMath"); m_.operation = op
    l.new(inp, m_.inputs[0]); m_.inputs[1].default_value = val
    return m_.outputs[0]


def mul(a, b):
    m_ = n.new("ShaderNodeMath"); m_.operation = 'MULTIPLY'
    l.new(a, m_.inputs[0]); l.new(b, m_.inputs[1]); return m_.outputs[0]


above = cmp('GREATER_THAN', sep.outputs["Z"], 0.09)
below_top = cmp('LESS_THAN', sep.outputs["Z"], RAIN_TOP)
in_bldg = mul(cmp('GREATER_THAN', sep.outputs["Y"], FY - 0.06), cmp('LESS_THAN', sep.outputs["Z"], 3.6))
not_bldg = n.new("ShaderNodeMath"); not_bldg.operation = 'SUBTRACT'
not_bldg.inputs[0].default_value = 1.0; l.new(in_bldg, not_bldg.inputs[1])
vis = mul(mul(above, below_top), not_bldg.outputs[0])
# fade out near the top so the rain doesn't start at a hard line
fade = n.new("ShaderNodeMapRange")
l.new(sep.outputs["Z"], fade.inputs["Value"])
fade.inputs["From Min"].default_value = RAIN_TOP; fade.inputs["From Max"].default_value = RAIN_TOP - 1.2
vis = mul(vis, fade.outputs["Result"])
op = n.new("ShaderNodeMath"); op.operation = 'MULTIPLY'
l.new(vis, op.inputs[0]); op.inputs[1].default_value = 0.22
em = n.new("ShaderNodeEmission"); em.inputs[0].default_value = (0.75, 0.82, 1.0, 1)
em.inputs[1].default_value = 0.35
gls = n.new("ShaderNodeBsdfGlossy"); gls.inputs["Roughness"].default_value = 0.05
add = n.new("ShaderNodeAddShader"); l.new(em.outputs[0], add.inputs[0]); l.new(gls.outputs[0], add.inputs[1])
tr2 = n.new("ShaderNodeBsdfTransparent")
mx2 = n.new("ShaderNodeMixShader")
l.new(op.outputs[0], mx2.inputs[0]); l.new(tr2.outputs[0], mx2.inputs[1]); l.new(add.outputs[0], mx2.inputs[2])
l.new(mx2.outputs[0], n["Material Output"].inputs["Surface"])
rain.data.materials.append(rm)
rain.visible_shadow = False

light("MoonRim", 'AREA', 60, (2.0, 6.0, 6.0), color=(0.45, 0.6, 1.0), size=6.0,
      rot=(math.radians(-130), 0, math.radians(15)))
# ---------------------------------------------------------------- camera
target = bpy.data.objects.new("CamTarget", None); link(target)
target.location = (0.0, 0.6, 1.0)
cam_d = bpy.data.cameras.new("Cam"); cam_d.lens = 32
cam_d.dof.use_dof = True; cam_d.dof.focus_object = target; cam_d.dof.aperture_fstop = 0.9
cam = link(bpy.data.objects.new("Cam", cam_d))
tc_ = cam.constraints.new('TRACK_TO'); tc_.target = target
tc_.track_axis = 'TRACK_NEGATIVE_Z'; tc_.up_axis = 'UP_Y'
scene.camera = cam

# ---------------------------------------------------------------- render settings
r = scene.render
r.resolution_x, r.resolution_y = 1080, 1920
r.film_transparent = False
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.cycles.transparent_max_bounces = 24
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.cycles.blur_glossy = 1.0
scene.view_settings.view_transform = 'AgX'
try:
    scene.view_settings.look = 'AgX - Punchy'
except Exception as e:
    print('look', e)
scene.view_settings.exposure = 0.3
r.image_settings.file_format = 'PNG'
r.use_persistent_data = True

N_FRAMES = 240


def smooth(t):
    return t * t * (3 - 2 * t)


def sign_level(f):
    """Opening: dark → flicker → glow on."""
    t = f / 24.0
    if t < 1.0:
        return 0.0
    flick = {25: 0.6, 26: 0.0, 27: 0.0, 30: 0.9, 31: 0.2, 32: 0.0, 35: 1.0, 36: 0.4}
    if f in flick:
        return flick[f]
    if t < 1.5:
        return 0.0
    return min(1.0, 0.4 + (t - 1.5) * 1.2)


def set_frame(f):
    t = (f - 1) / (N_FRAMES - 1)
    s = smooth(t)
    ang = math.radians(-32 + 64 * s)              # slow orbit
    dist = 8.4 - 1.3 * s                          # gentle push-in
    elev = 1.55 + 0.2 * math.sin(t * math.pi)
    cam.location = (target.location.x + dist * math.sin(ang),
                    target.location.y - dist * math.cos(ang),
                    target.location.z + elev)
    lv = sign_level(f)
    principled(M['gold']).inputs["Emission Strength"].default_value = 1.5 * lv
    sign_glow.data.energy = 40.0 * lv
    rain.location.z = -((f * 0.19) % PERIOD)
    for mname in ('WetAsphalt', 'WetSidewalk'):
        bpy.data.materials[mname].node_tree.nodes["RIPPLE"].inputs["W"].default_value = f * 0.08
    scene.frame_set(f)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out = argv[0] if argv else "/tmp/alps"
    frames = [int(x) for x in argv[1].split(",")] if len(argv) > 1 else [120]
    pct = int(argv[2]) if len(argv) > 2 else 100
    spp = int(argv[3]) if len(argv) > 3 else 48
    os.makedirs(out, exist_ok=True)
    r.resolution_percentage = pct
    scene.cycles.samples = spp
    if len(argv) > 4 and argv[4] == "save":
        set_frame(1)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "alps_lab_diorama.blend"))
    for f in frames:
        if os.path.exists(os.path.join(out, f"f{f:04d}.png")) and len(frames) > 3:
            continue
        set_frame(f)
        r.filepath = os.path.join(out, f"f{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("DONE", f, flush=True)
