"""Renders the hero still life, one transparent picture per object, so the page can move them apart.

Run with Blender's Python module: python art/still-life.py OUT_DIR TEXTURE_DIR [scale] [samples] [object ...]
TEXTURE_DIR holds poster.png, screen.png and wire.png, taken from the page itself.
"""
import math
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

out, textures = sys.argv[1], sys.argv[2]
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1
samples = int(sys.argv[4]) if len(sys.argv) > 4 else 160
only = sys.argv[5:]

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = samples
scene.cycles.use_denoising = True
scene.cycles.adaptive_threshold = 0.025
scene.render.use_border = True
scene.cycles.max_bounces = 6
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = int(1400 * scale), int(1500 * scale)
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'


def linear(hex_):
    parts = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in parts], 1)


def material(name, color='#ffffff', image=None, rough=0.6, metal=0.0, coat=0.0, bump=0.0, specular=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    surface = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    surface.inputs['Base Color'].default_value = linear(color)
    surface.inputs['Roughness'].default_value = rough
    surface.inputs['Metallic'].default_value = metal
    surface.inputs['Coat Weight'].default_value = coat
    surface.inputs['Coat Roughness'].default_value = 0.04
    surface.inputs['Specular IOR Level'].default_value = specular
    if image:
        picture = nodes.new('ShaderNodeTexImage')
        picture.image = bpy.data.images.load(f'{textures}/{image}.png')
        links.new(picture.outputs[0], surface.inputs['Base Color'])
    if bump:
        noise, dent = nodes.new('ShaderNodeTexNoise'), nodes.new('ShaderNodeBump')
        noise.inputs['Scale'].default_value = 38
        noise.inputs['Detail'].default_value = 8
        dent.inputs['Strength'].default_value = bump
        dent.inputs['Distance'].default_value = 0.02
        links.new(noise.outputs[0], dent.inputs['Height'])
        links.new(dent.outputs[0], surface.inputs['Normal'])
    return m


def add(mesh_or_curve, name, *materials):
    thing = bpy.data.objects.new(name, mesh_or_curve)
    scene.collection.objects.link(thing)
    for m in materials:
        thing.data.materials.append(m)
    return thing


def sheet(name, width, height, curl, front, back, thickness=0.02):
    """Paper with a real edge. curl(u, v) gives the height at each point, u and v from 0 to 1."""
    nx, ny = 60, 80
    verts = [((u / nx - 0.5) * width, (v / ny - 0.5) * height, curl(u / nx, v / ny)) for v in range(ny + 1) for u in range(nx + 1)]
    faces = [(i, i + 1, i + nx + 2, i + nx + 1) for v in range(ny) for i in range(v * (nx + 1), v * (nx + 1) + nx)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    uv = mesh.uv_layers.new()
    for loop in mesh.loops:
        i = loop.vertex_index
        uv.data[loop.index].uv = (i % (nx + 1) / nx, i // (nx + 1) / ny)
    mesh.shade_smooth()
    thing = add(mesh, name, front, back)
    solid = thing.modifiers.new('thickness', 'SOLIDIFY')
    solid.thickness, solid.offset = thickness, -1
    solid.material_offset = solid.material_offset_rim = 1
    return thing


def slab(name, width, height, depth, radius, bevel, *materials):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions, curve.fill_mode = '2D', 'BOTH'
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = depth / 2 - bevel, bevel, 5
    points = []
    x, y = width / 2 - bevel, height / 2 - bevel
    for cx, cy, start in ((x - radius, y - radius, 0), (radius - x, y - radius, 90), (radius - x, radius - y, 180), (x - radius, radius - y, 270)):
        points += [(cx + radius * math.cos(math.radians(start + a)), cy + radius * math.sin(math.radians(start + a))) for a in range(0, 91, 6)]
    line = curve.splines.new('POLY')
    line.points.add(len(points) - 1)
    line.use_cyclic_u = True
    for point, (px, py) in zip(line.points, points):
        point.co = (px, py, 0, 1)
    return add(curve, name, *materials)


def place(thing, x, y, z, rx=0, ry=0, rz=0):
    thing.location = (x, y, z)
    thing.rotation_euler = [math.radians(a) for a in (rx, ry, rz)]
    return thing


paper = material('paper', '#f4f1ea', rough=0.85, bump=0.12)
groups = {}

# A wireframe, half hidden under the poster
wire = sheet('wire', 4.6, 6.6, lambda u, v: 0.35 * max(0, u - 0.72) ** 2 * 3, material('wire', image='wire', rough=0.85, bump=0.12), paper, 0.012)
groups['wireframe'] = [place(wire, 1.75, 1.35, 0.02, rz=-16)]

# The poster, with one corner lifting
corner = lambda u, v: 1.5 * max(0, (1 - v) + (1 - u) - 1.52) ** 1.9 + 0.5 * max(0, u + v - 1.6) ** 2
poster = sheet('poster', 5.4, 7.8, corner, material('print', image='poster', rough=0.5, bump=0.1, specular=0.35), paper, 0.028)
groups['poster'] = [place(poster, -0.75, 0.35, 0.05, rz=8)]

# Colour swatches, fanned out
chips = []
for i, color in enumerate(('#101114', '#f5e69b', '#dfe8ff', '#d6ceff', '#304ffe')):
    turn = math.radians(-34 + i * 11)
    card = slab('card', 1.0, 2.5, 0.035, 0.03, 0.006, material('card', '#fbfaf7', rough=0.55))
    tint = slab('tint', 0.985, 1.9, 0.004, 0.028, 0.001, material(color, color, rough=0.42))
    for part, up, lift in ((card, 1.0, 0.0), (tint, 1.29, 0.0195)):
        place(part, -2.95 - math.sin(turn) * up, -4.35 + math.cos(turn) * up, 0.06 + i * 0.038 + lift, rz=math.degrees(turn))
    chips += [card, tint]
groups['swatches'] = chips

# The phone, resting at an angle above the poster
body = slab('body', 2.86, 6.0, 0.3, 0.42, 0.07, material('metal', '#8d9097', rough=0.24, metal=1))
glass = slab('glass', 2.74, 5.88, 0.02, 0.4, 0.008, material('glass', '#050506', rough=0.06, coat=1))
face_mesh = bpy.data.meshes.new('face')
outline = []
w, h, r = 1.31, 1.31 * 780 / 360, 0.36
for cx, cy, start in ((w - r, h - r, 0), (r - w, h - r, 90), (r - w, r - h, 180), (w - r, r - h, 270)):
    outline += [(cx + r * math.cos(math.radians(start + a)), cy + r * math.sin(math.radians(start + a)), 0) for a in range(0, 91, 5)]
face_mesh.from_pydata(outline, [], [list(range(len(outline)))])
uv = face_mesh.uv_layers.new()
for loop in face_mesh.loops:
    px, py, _ = outline[loop.vertex_index]
    uv.data[loop.index].uv = (px / w / 2 + 0.5, py / h / 2 + 0.5)
lit = material('screen', image='screen', rough=0.1, coat=0.6)
surface = next(n for n in lit.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
picture = next(n for n in lit.node_tree.nodes if n.type == 'TEX_IMAGE')
lit.node_tree.links.new(picture.outputs[0], surface.inputs['Emission Color'])
surface.inputs['Emission Strength'].default_value = 0.42
face = add(face_mesh, 'face', lit)
keys = []
for size in (0.7, 0.42, 0.42):
    bpy.ops.mesh.primitive_cube_add(size=1)
    key = bpy.context.object
    key.scale = (0.06, size, 0.1)
    key.data.materials.append(body.data.materials[0])
    soften = key.modifiers.new('soft', 'BEVEL')
    soften.width, soften.segments = 0.02, 3
    keys.append(key)
holder = bpy.data.objects.new('phone', None)
scene.collection.objects.link(holder)
for part, spot in ((body, (0, 0, 0)), (glass, (0, 0, 0.145)), (face, (0, 0, 0.158)), (keys[0], (1.44, 0.9, 0)), (keys[1], (-1.44, 1.3, 0)), (keys[2], (-1.44, 0.75, 0))):
    part.location, part.parent = spot, holder
place(holder, 1.95, -1.5, 0.75, rx=5, ry=-7, rz=-11)
groups['phone'] = [body, glass, face, *keys]

# A glossy asterisk
bars = []
for i in range(3):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.215)
    bar = bpy.context.object
    for vert in bar.data.vertices:
        vert.co.x += math.copysign(0.8, vert.co.x) if abs(vert.co.x) > 1e-5 else 0
    bar.rotation_euler.z = math.radians(i * 60 + 12)
    bars.append(bar)
bpy.ops.object.select_all(action='DESELECT')
for bar in bars:
    bar.select_set(True)
bpy.context.view_layer.objects.active = bars[0]
bpy.ops.object.join()
star = bars[0]
bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
remesh = star.modifiers.new('one', 'REMESH')
remesh.mode, remesh.voxel_size, remesh.use_smooth_shade = 'VOXEL', 0.022, True
smooth = star.modifiers.new('soft', 'SMOOTH')
smooth.factor, smooth.iterations = 0.5, 7
star.data.materials.append(material('lavender', '#b9abff', rough=0.16, coat=1))
groups['asterisk'] = [place(star, -3.35, 3.5, 0.5, rx=14, ry=-12)]

# A chrome ball
bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=0.72)
ball = bpy.context.object
bpy.ops.object.shade_smooth()
ball.data.materials.append(material('chrome', '#eef0f4', rough=0.025, metal=1))
groups['ball'] = [place(ball, 3.35, 2.75, 0.74)]

# A metal pencil
steel, wood, lead = material('steel', '#b9bcc4', rough=0.26, metal=1), material('wood', '#e6c9a0', rough=0.7), material('lead', '#1b1b1d', rough=0.35)
pencil = bpy.data.objects.new('pencil', None)
scene.collection.objects.link(pencil)
parts = []
for x, length, r1, r2, sides, m in ((0, 4.3, 0.13, 0.13, 6, steel), (2.32, 0.34, 0.125, 0.045, 32, wood), (2.55, 0.12, 0.045, 0.006, 32, lead), (-2.25, 0.22, 0.128, 0.128, 32, material('cap', '#304ffe', rough=0.3))):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r1, radius2=r2, depth=length)
    part = bpy.context.object
    if sides > 6:
        bpy.ops.object.shade_auto_smooth()
    part.data.materials.append(m)
    part.rotation_euler, part.location, part.parent = (0, math.pi / 2, 0), (x, 0, 0), pencil
    parts.append(part)
place(pencil, -0.6, -5.0, 0.17, rz=9)
groups['pencil'] = parts

# Light: one large window, a soft fill, and dark cards for the metal to reflect
def lamp(x, y, z, size, power, color='#ffffff'):
    light = bpy.data.lights.new('lamp', 'AREA')
    light.size, light.energy, light.color = size, power, linear(color)[:3]
    thing = bpy.data.objects.new('lamp', light)
    scene.collection.objects.link(thing)
    thing.location = (x, y, z)
    thing.rotation_euler = (Vector((0, 0, 0)) - thing.location).to_track_quat('-Z', 'Y').to_euler()


lamp(-8, 7, 10, 5, 1350, '#fffaf2')
lamp(9, -3, 9, 8, 330, '#eef2ff')
world = bpy.data.worlds.new('room')
scene.world = world
world.use_nodes = True
background = next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND')
background.inputs[0].default_value = linear('#f3f2ef')
background.inputs[1].default_value = 0.62


def glossy_only(thing):
    thing.visible_camera = thing.visible_diffuse = thing.visible_shadow = thing.visible_transmission = False
    return thing


for x, y, z, w_, h_ in ((7, 5, 4, 2.2, 9), (-9, -4, 5, 2, 9), (1, 9.5, 4, 9, 1.6)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z))
    card = glossy_only(bpy.context.object)
    card.scale = (w_, h_, 1)
    card.rotation_euler = (-Vector((x, y, z - 1))).to_track_quat('Z', 'Y').to_euler()
    card.data.materials.append(material('dark', '#0c0d10', rough=1, specular=0))
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.01))
table = glossy_only(bpy.context.object)
table.data.materials.append(material('table', '#f8f7f4', rough=0.9))
bpy.ops.mesh.primitive_plane_add(size=60)
ground = bpy.context.object
ground.is_shadow_catcher = True

camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
scene.collection.objects.link(camera)
scene.camera = camera
camera.data.lens, camera.data.sensor_width = 70, 36
camera.data.sensor_fit = 'HORIZONTAL'
camera.location = (0.9, -11.6, 20.2)
camera.rotation_euler = (Vector((0.0, -0.35, 0.2)) - camera.location).to_track_quat('-Z', 'Y').to_euler()



def frame(group):
    """Limits the render to the object and its shadow."""
    bpy.context.view_layer.update()
    seen = [
        world_to_camera_view(scene, camera, part.matrix_world @ Vector(corner_) + Vector((dx, dy, 0)))
        for part in group
        for corner_ in part.bound_box
        for dx, dy in ((-0.7, 0.4), (1.6, -1.6))
    ]
    render = scene.render
    render.border_min_x, render.border_max_x = max(0, min(p.x for p in seen)), min(1, max(p.x for p in seen))
    render.border_min_y, render.border_max_y = max(0, min(p.y for p in seen)), min(1, max(p.y for p in seen))


everything = [part for group in groups.values() for part in group]
# Shadows of things that lie on the poster fall at the poster's height.
heights = {'wireframe': 0, 'poster': 0, 'swatches': 0.0, 'phone': 0.05, 'asterisk': 0.05, 'ball': 0, 'pencil': 0.0}
for name, group in groups.items():
    if only and name not in only:
        continue
    for part in everything:
        mine = part in group
        part.visible_camera = part.visible_shadow = part.visible_diffuse = mine
        part.visible_glossy = True
    ground.location.z = heights[name]
    frame(group)
    scene.render.filepath = f'{out}/{name}.png'
    bpy.ops.render.render(write_still=True)
