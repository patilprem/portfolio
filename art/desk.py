"""Renders the desk in the Playground, once for wide screens and once for phones.

Run with Blender's Python module: python art/desk.py OUT_DIR [scale] [samples] [wide|tall ...]
Writes OUT_DIR/desk-*.png and desk.json, which says where each project's object is.
"""
import json
import math
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

out = sys.argv[1]
scale = float(sys.argv[2]) if len(sys.argv) > 2 else 1
samples = int(sys.argv[3]) if len(sys.argv) > 3 else 110
only = sys.argv[4:]

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = samples
scene.cycles.use_denoising = True
scene.cycles.adaptive_threshold = 0.03
scene.cycles.max_bounces = 6
scene.view_settings.view_transform = 'Standard'


def linear(hex_):
    parts = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in parts], 1)


def material(color, rough=0.5, metal=0.0, coat=0.0, glow=0.0, grain=False):
    m = bpy.data.materials.new(color)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    surface = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    for name, value in (('Base Color', linear(color)), ('Roughness', rough), ('Metallic', metal), ('Coat Weight', coat), ('Emission Color', linear(color)), ('Emission Strength', glow)):
        surface.inputs[name].default_value = value
    if grain:
        where, stretch = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeMapping')
        noise, ramp = nodes.new('ShaderNodeTexNoise'), nodes.new('ShaderNodeValToRGB')
        stretch.inputs['Scale'].default_value = (0.5, 9, 9)
        noise.inputs['Scale'].default_value, noise.inputs['Detail'].default_value = 2.2, 6
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.3, linear('#d9b483')
        ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.75, linear('#ecd0a6')
        links.new(where.outputs['Object'], stretch.inputs['Vector'])
        links.new(stretch.outputs[0], noise.inputs['Vector'])
        links.new(noise.outputs[0], ramp.inputs[0])
        links.new(ramp.outputs[0], surface.inputs['Base Color'])
    return m


cobalt, ink, white = material('#304ffe', 0.35, coat=0.4), material('#17181c', 0.4), material('#faf9f5', 0.45)
cream, lavender, butter = material('#efe6d6', 0.55), material('#b3a4f6', 0.6), material('#f3da72', 0.5)
wood, leaf, steel = material('#e4c495', 0.5, grain=True), material('#3f8f5f', 0.5), material('#c3c6ce', 0.28, metal=1)


def smooth(thing, m):
    thing.data.materials.append(m)
    thing.data.shade_smooth()
    return thing


def box(size, at, m, soft=0.05, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=[math.radians(a) for a in turn])
    thing = bpy.context.object
    thing.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = thing.modifiers.new('soft', 'BEVEL')
    bevel.width, bevel.segments = soft, 6
    return smooth(thing, m)


def tube(radius, height, at, m, top=None, soft=0.03, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=72, radius1=radius, radius2=top or radius, depth=height, location=at, rotation=[math.radians(a) for a in turn])
    thing = bpy.context.object
    bevel = thing.modifiers.new('soft', 'BEVEL')
    bevel.width, bevel.segments, bevel.limit_method = soft, 5, 'ANGLE'
    return smooth(thing, m)


def flat(points, depth, m, soft=0.02, closed=True, line=0.0):
    """A shape cut from a sheet, or a line drawn through the points. Faces the viewer."""
    curve = bpy.data.curves.new('flat', 'CURVE')
    curve.dimensions = '3D' if line else '2D'
    if line:
        curve.bevel_depth, curve.bevel_resolution, curve.use_fill_caps = line, 4, True
    else:
        curve.fill_mode, curve.extrude, curve.bevel_depth, curve.bevel_resolution = 'BOTH', depth / 2, soft, 5
    path = curve.splines.new('POLY')
    path.points.add(len(points) - 1)
    path.use_cyclic_u = closed
    for point, (x, y) in zip(path.points, points):
        point.co = (x, y, 0, 1)
    thing = bpy.data.objects.new('flat', curve)
    scene.collection.objects.link(thing)
    thing.data.materials.append(m)
    thing.rotation_euler.x = math.pi / 2
    return thing


def under(name, parts, at, turn=(0, 0, 0)):
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    for part in parts:
        part.parent = holder
    holder.location, holder.rotation_euler = at, [math.radians(a) for a in turn]
    return holder


def rounded(w, h, r, n=8):
    return [
        (cx + r * math.cos(math.radians(s + a * 90 / n)), cy + r * math.sin(math.radians(s + a * 90 / n)))
        for cx, cy, s in ((w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180), (w / 2 - r, r - h / 2, 270))
        for a in range(n + 1)
    ]


def put(thing, x, y, z):
    thing.location = (x, y, z)
    return thing


# The room: floor and wall in one colour
room = material('#ddd6ff', 0.95)
box((60, 0.2, 40), (0, 3.2, 10), room, 0.01)
box((60, 40, 0.2), (0, -10, -3.1), room, 0.01)

# The desk
box((8.6, 3.0, 0.22), (0, 0.9, -0.11), wood, 0.09)
for x in (-3.8, 3.8):
    for y in (-0.2, 2.0):
        tube(0.09, 2.85, (x, y, -1.6), white, top=0.12)
box((2.3, 2.3, 0.62), (2.55, 0.95, -0.56), white, 0.06)
box((0.5, 0.08, 0.06), (2.55, -0.24, -0.5), cobalt, 0.025)

spots = {}

# OptionsLab: a monitor with a strategy's profit line
panel = [
    box((3.3, 0.14, 2.0), (0, 0, 0), white, 0.07),
    put(flat(rounded(3.1, 1.8, 0.06), 0.01, ink, 0.002), 0, -0.08, 0),
    put(flat([(-1.25, 0), (1.25, 0)], 0, material('#5c6070', 0.6), closed=False, line=0.008), 0, -0.1, -0.1),
    put(flat([(-1.25, -0.42), (-0.35, -0.42), (0.35, 0.5), (1.25, 0.5)], 0, material('#5a73ff', 0.4, glow=1.1), closed=False, line=0.028), 0, -0.11, -0.1),
]
for x in (-0.75, 0, 0.75):
    panel.append(put(flat([(x, -0.6), (x, 0.62)], 0, material('#33363f', 0.6), closed=False, line=0.005), 0, -0.095, 0))
panel += [box((0.26, 0.1, 0.9), (0, 0.16, -0.95), steel, 0.04), box((1.1, 0.7, 0.07), (0, 0.1, -1.4), steel, 0.03)]
spots['OptionsLab'] = (under('monitor', panel, (-0.5, 1.5, 1.45), (0, 0, 3)), 3.3)
box((1.75, 0.6, 0.08), (-0.55, 0.1, 0.05), white, 0.035)
for row in range(3):
    for key in range(10):
        box((0.135, 0.13, 0.05), (-0.55 + (key - 4.5) * 0.162, 0.27 - row * 0.165, 0.11), cream if (row, key) != (0, 9) else cobalt, 0.02)
box((0.3, 0.46, 0.13), (0.72, 0.08, 0.075), white, 0.06)

# Easy Chat Maker: a phone on a stand, showing a chat
chat = [box((0.86, 0.09, 1.74), (0, 0, 0), ink, 0.044), put(flat(rounded(0.78, 1.66, 0.1), 0.004, material('#eef1ff', 0.4, glow=0.25), 0.001), 0, -0.047, 0)]
for w, x, z, m in ((0.44, -0.12, 0.52, white), (0.5, 0.1, 0.27, cobalt), (0.34, 0.18, 0.05, cobalt), (0.52, -0.09, -0.2, white), (0.4, 0.15, -0.45, cobalt)):
    chat.append(put(flat(rounded(w, 0.17, 0.07), 0.02, m, 0.008), x, -0.062, z))
spots['Easy Chat Maker'] = (under('chat', chat, (1.75, 0.55, 0.93), (-14, 0, -12)), 1.15)
box((0.62, 0.55, 0.09), (1.77, 0.66, 0.05), butter, 0.04, (0, 0, -12))

# Inviyo: a wedding invitation with an arch and a flower
arch = [(-0.42, -0.62), (0.42, -0.62), (0.42, 0.18)] + [(0.42 * math.cos(math.radians(a)), 0.18 + 0.46 * math.sin(math.radians(a))) for a in range(10, 171, 10)] + [(-0.42, 0.18)]
gold = material('#c9973f', 0.3, metal=1)
invitation = [
    box((1.2, 0.035, 1.62), (0, 0, 0), material('#fbf3e2', 0.7), 0.012),
    put(flat(arch, 0.012, material('#a3263c', 0.6), 0.004), 0, -0.025, -0.02),
    put(flat(rounded(1.06, 1.48, 0.03), 0, gold, line=0.009), 0, -0.022, 0),
    put(flat([(x * 1.09, y * 1.07) for x, y in arch], 0, gold, line=0.012), 0, -0.028, 0),
]
for petal in range(8):
    a = math.radians(petal * 45)
    invitation.append(put(flat([(0.1 * math.cos(a) + 0.085 * math.cos(b) * math.cos(a) - 0.042 * math.sin(b) * math.sin(a), 0.1 * math.sin(a) + 0.085 * math.cos(b) * math.sin(a) + 0.042 * math.sin(b) * math.cos(a)) for b in [math.radians(t) for t in range(0, 360, 20)]], 0.012, material('#f6c445', 0.5), 0.004), 0, -0.045, 0.1))
invitation.append(put(flat([(0.045 * math.cos(math.radians(t)), 0.045 * math.sin(math.radians(t))) for t in range(0, 360, 20)], 0.02, white, 0.006), 0, -0.06, 0.1))
invitation.append(box((1.2, 0.035, 1.62), (0, 0.27, -0.02), material('#f3e8d2', 0.7), 0.012, (18, 0, 0)))
spots['Inviyo'] = (under('invitation', invitation, (3.15, 0.75, 0.84), (-7, 0, -16)), 1.15)

# Free Tee Mockup: a T-shirt on a hanger
half = [(0.0, 0.62), (0.2, 0.66), (0.3, 0.8), (0.62, 0.7), (1.12, 0.28), (0.86, -0.02), (0.6, 0.18), (0.62, -0.95)]
tee = half + [(-x, y) for x, y in reversed(half[1:])]
shirt = [
    put(flat(tee, 0.1, white, 0.05), 0, 0, 0),
    put(flat([(-0.24, 0.24), (0.24, 0.24), (0.24, -0.24), (-0.24, -0.24)], 0.012, cobalt, 0.004), 0, -0.105, 0.12),
    put(flat([(0.17 * math.cos(math.radians(t)) + 0.1, 0.17 * math.sin(math.radians(t)) - 0.1) for t in range(0, 360, 12)], 0.012, ink, 0.004), 0, -0.125, 0.12),
    put(flat([(-0.5, 0.78), (0, 0.98), (0.5, 0.78)], 0, wood, closed=False, line=0.035), 0, 0.02, 0),
    put(flat([(0, 0.98), (0, 1.12)] + [(0.09 * math.sin(math.radians(t)) - 0.0, 1.21 - 0.09 * math.cos(math.radians(t))) for t in range(0, 230, 15)], 0, steel, closed=False, line=0.016), 0, 0.02, 0),
]
spots['Free Tee Mockup'] = (under('shirt', shirt, (-3.5, 2.85, 2.1)), 1.7)
tube(0.045, 0.4, (-3.5, 2.95, 3.3), wood, turn=(90, 0, 0))

# Things that make it a desk
mug = tube(0.27, 0.56, (-2.05, 0.2, 0.29), cobalt)
tube(0.225, 0.02, (-2.05, 0.2, 0.572), material('#3a2417', 0.2), soft=0.004)
bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.045, location=(-2.36, 0.2, 0.3), rotation=(math.pi / 2, 0, 0), major_segments=48, minor_segments=20)
smooth(bpy.context.object, cobalt)
tube(0.24, 0.5, (-3.6, 1.35, 0.26), butter, top=0.33)
for i in range(13):
    a, lean = i * 2.4, 14 + (i % 4) * 13
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=16)
    blade = smooth(bpy.context.object, leaf)
    blade.scale = (0.12, 0.022, 0.4 + (i % 3) * 0.07)
    blade.rotation_euler = (math.radians(lean), 0, a)
    blade.location = Vector((-3.6, 1.35, 0.5)) + blade.rotation_euler.to_matrix() @ Vector((0, 0, blade.scale.z * 0.92))
box((1.15, 0.82, 0.09), (-3.0, 0.02, 0.05), ink, 0.03, (0, 0, 12))
box((1.07, 0.76, 0.07), (-2.985, 0.02, 0.08), white, 0.015, (0, 0, 12))
tube(0.032, 0.95, (-2.95, 0.02, 0.15), butter, soft=0.004, turn=(0, 90, 40))
tube(0.2, 0.5, (2.4, 1.85, 0.26), lavender)
for i, m in enumerate((cobalt, butter, ink, white)):
    tube(0.028, 0.8, (2.33 + i * 0.05, 1.8 + (i % 2) * 0.08, 0.68), m, soft=0.004, turn=(8 - i * 5, i * 7 - 10, 0))

# The chair, pushed aside so it hides nothing
chair = [box((1.45, 1.35, 0.26), (0, 0, 0), lavender, 0.12), box((1.4, 0.22, 1.25), (0, -0.62, 0.8), lavender, 0.1, (8, 0, 0)), tube(0.07, 0.95, (0, 0, -0.55), steel)]
for i in range(5):
    a = math.radians(i * 72 + 18)
    chair.append(box((0.7, 0.1, 0.09), (0.34 * math.cos(a), 0.34 * math.sin(a), -1.05), white, 0.035, (0, 0, i * 72 + 18)))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.08, location=(0.68 * math.cos(a), 0.68 * math.sin(a), -1.14))
    chair.append(smooth(bpy.context.object, ink))
under('chair', chair, (-1.4, -1.9, -1.78), (0, 0, 152))


def lamp(at, size, power, color, aim=(0, 1, 0.6)):
    light = bpy.data.lights.new('lamp', 'AREA')
    light.size, light.energy, light.color = size, power, linear(color)[:3]
    thing = bpy.data.objects.new('lamp', light)
    scene.collection.objects.link(thing)
    thing.location = at
    thing.rotation_euler = (Vector(aim) - thing.location).to_track_quat('-Z', 'Y').to_euler()


lamp((-6.5, -6, 8), 4, 980, '#fff6e8')
lamp((7, -7, 5), 7, 260, '#e6eaff')
scene.world = bpy.data.worlds.new('room')
scene.world.use_nodes = True
background = next(n for n in scene.world.node_tree.nodes if n.type == 'BACKGROUND')
background.inputs[0].default_value, background.inputs[1].default_value = linear('#f4f1ff'), 0.62

camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
scene.collection.objects.link(camera)
scene.camera = camera
camera.data.sensor_fit = 'HORIZONTAL'
views = {
    'wide': ((2400, 1400), 62, (0.6, -19, 5.4), (0, 1, 0.72)),
    'tall': ((1200, 1260), 73, (0.6, -19.5, 5.6), (0, 1, 0.75)),
}
places = {}
for name, (size, lens, at, aim) in views.items():
    scene.render.resolution_x, scene.render.resolution_y = (int(side * scale) for side in size)
    camera.data.lens = lens
    camera.location = at
    camera.rotation_euler = (Vector(aim) - camera.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.view_layer.update()
    places[name] = {}
    for spot, (holder, across) in spots.items():
        centre = world_to_camera_view(scene, camera, holder.location)
        edge = world_to_camera_view(scene, camera, holder.location + Vector((across / 2, 0, 0)))
        places[name][spot] = {'x': round(centre.x * 100, 1), 'y': round((1 - centre.y) * 100, 1), 'width': round((edge.x - centre.x) * 200, 1)}
    if only and name not in only:
        continue
    scene.render.filepath = f'{out}/desk-{name}.png'
    bpy.ops.render.render(write_still=True)
with open(f'{out}/desk.json', 'w') as file:
    json.dump(places, file, indent=2)
    file.write('\n')
