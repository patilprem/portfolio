"""Renders the T-shirt in the Playground: white cloth on nothing, so the page can colour it.

Run with Blender's Python module: python art/tee.py OUT.png [size] [samples]
Two cloth panels are sewn at the seams, dropped on a table, and photographed from above.
"""
import math
import sys

import bpy
from mathutils import Vector, geometry, noise

out = sys.argv[1]
size = int(sys.argv[2]) if len(sys.argv) > 2 else 600
samples = int(sys.argv[3]) if len(sys.argv) > 3 else 48

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
STEP = 0.034


def curve(a, b, c, n=14):
    """Points on a bend from a to c, pulled towards b."""
    return [tuple((1 - t) ** 2 * p + 2 * t * (1 - t) * q + t * t * r for p, q, r in zip(a, b, c)) for t in (i / n for i in range(n))]


def outline(neck):
    """The right half, from the middle of the neck round to the middle of the hem, then mirrored."""
    half = (
        curve((0, neck), (0.27, neck + 0.01), (0.33, 1.2))
        + curve((0.33, 1.2), (0.6, 1.13), (0.86, 1.04))
        + curve((0.86, 1.04), (1.12, 0.86), (1.42, 0.42))
        + curve((1.42, 0.42), (1.25, 0.3), (1.08, 0.24))
        + curve((1.08, 0.24), (0.95, 0.4), (0.8, 0.55))
        + curve((0.8, 0.55), (0.76, -0.2), (0.79, -1.3), 40)
        + curve((0.79, -1.3), (0.4, -1.34), (0, -1.34), 18)
    )
    return half + [(0, -1.34)] + [(-x, y) for x, y in reversed(half[1:])]


def panel(neck):
    edge = outline(neck)
    points = [Vector(p) for p in edge]
    for row in range(-40, 40):
        for col in range(-46, 47):
            x, y = (col + (row % 2) / 2) * STEP, row * STEP * 0.87
            if min((Vector((x, y)) - p).length for p in points[: len(edge)]) > STEP * 0.6:
                points.append(Vector((x, y)))
    loop = [(i, (i + 1) % len(edge)) for i in range(len(edge))]
    verts, _, faces, *_ = geometry.delaunay_2d_cdt(points, loop, [list(range(len(edge)))], 1, 1e-5)
    return [tuple(v) for v in verts], [tuple(f) for f in faces], len(edge)


front, front_faces, count = panel(0.86)
back, back_faces, _ = panel(1.1)


def wave(x, y, seed):
    return 0.03 * noise.noise(Vector((x * 1.6, y * 1.6, seed))) + 0.012 * noise.noise(Vector((x * 5, y * 5, seed)))


verts = [(x, y, 0.16 + wave(x, y, 3)) for x, y in front] + [(x, y, 0.07 + wave(x, y, 3)) for x, y in back]
faces = front_faces + [tuple(len(front) + i for i in reversed(f)) for f in back_faces]
# Seams: shoulders, top of the sleeves, under the sleeves and the sides. The neck, cuffs and hem stay open.
half = [*range(14, 43), *range(56, 111)]
total = count
seams = [i for i in half] + [total - i for i in half]
mesh = bpy.data.meshes.new('tee')
mesh.from_pydata(verts, [(i, len(front) + i) for i in seams], faces)
tee = bpy.data.objects.new('tee', mesh)
scene.collection.objects.link(tee)
mesh.shade_smooth()

bpy.ops.mesh.primitive_plane_add(size=8)
table = bpy.context.object
table.modifiers.new('hit', 'COLLISION')
table.collision.thickness_outer = 0.004
table.collision.cloth_friction = 25

cloth = tee.modifiers.new('cloth', 'CLOTH')
s = cloth.settings
s.quality, s.mass, s.air_damping = 8, 0.25, 1.5
s.tension_stiffness = s.compression_stiffness = 18
s.shear_stiffness, s.bending_stiffness = 8, 0.35
s.use_sewing_springs, s.sewing_force_max = True, 6
s.shrink_min = -0.035
cloth.collision_settings.use_self_collision = True
cloth.collision_settings.self_distance_min = 0.008
cloth.collision_settings.distance_min = 0.006
cloth.point_cache.frame_end = 70
for frame in range(1, 71):
    scene.frame_set(frame)
shape = tee.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
rest = [v.co.copy() for v in shape.vertices]

# The simulation leaves the cut edges ragged. Even them out, and the cloth beside them, but keep the corners.
corners = {14, 42, 56, 70, 110}
corners |= {total - i for i in corners}
near = [set() for _ in rest]
for face in faces:
    for i in face:
        near[i].update(k for k in face if k != i)
for start, end in ((0, len(front)), (len(front), len(rest))):
    rim = [rest[start + i].copy() for i in range(count)]
    for _ in range(14):
        edge = [rest[start + i].copy() for i in range(count)]
        for i in range(count):
            if i not in corners:
                rest[start + i] = edge[i] * 0.5 + (edge[i - 1] + edge[(i + 1) % count]) * 0.25
    inner = [i for i in range(start + count, end) if min((rest[i] - p).length for p in rim) < 0.11 and near[i]]
    for _ in range(12):
        for i, spot in [(i, sum((rest[k] for k in near[i]), Vector()) / len(near[i])) for i in inner]:
            rest[i] = rest[i].lerp(spot, 0.6)
    for _ in range(3):
        for i, spot in [(i, sum((rest[k] for k in near[i]), Vector()) / len(near[i])) for i in range(start + count, end) if near[i]]:
            rest[i] = rest[i].lerp(spot, 0.5)
# The back is only seen inside the neck. Keep it from showing past the seams.
for i in range(len(front), len(rest)):
    x, y, z = rest[i]
    rest[i] = Vector((x * 0.985, y if y > 0.8 else y * 0.985, z - 0.06))

# Folds where a worn shirt has them: pulled from the armpits and shoulders, and loose near the hem.
# Each is a soft ridge from one point to another: x, y, x, y, height, width.
FOLDS = [
    (0.76, 0.5, 0.3, 0.12, 0.030, 0.050), (0.78, 0.4, 0.42, -0.2, 0.026, 0.045), (0.8, 0.62, 0.42, 0.62, 0.018, 0.04),
    (0.8, 0.2, 0.56, -0.62, 0.020, 0.05), (0.92, 0.95, 0.86, 0.6, 0.022, 0.04), (1.2, 0.72, 1.0, 0.42, 0.018, 0.035),
    (-0.76, 0.5, -0.26, 0.2, 0.028, 0.050), (-0.78, 0.38, -0.46, -0.28, 0.028, 0.05), (-0.8, 0.6, -0.48, 0.7, 0.016, 0.04),
    (-0.79, 0.0, -0.5, -0.75, 0.018, 0.05), (-0.9, 0.95, -0.84, 0.58, 0.022, 0.04), (-1.22, 0.7, -1.04, 0.4, 0.016, 0.035),
    (0.3, -1.3, 0.12, -0.62, 0.020, 0.055), (-0.22, -1.3, -0.34, -0.7, 0.022, 0.06), (0.62, -1.3, 0.5, -0.85, 0.018, 0.05),
    (-0.6, -1.3, -0.66, -0.9, 0.016, 0.045), (0.5, -0.5, -0.1, -0.78, 0.012, 0.06), (-0.55, -0.35, 0.05, -0.52, 0.012, 0.06),
]


def crease(x, y):
    bend = Vector((noise.noise(Vector((x * 2.2, y * 2.2, 9))), noise.noise(Vector((x * 2.2, y * 2.2, 21))))) * 0.13
    spot, height = Vector((x, y)) + bend, 0.012 * noise.noise(Vector((x * 2.4, y * 1.5, 5)))
    for ax, ay, bx, by, tall, wide in FOLDS:
        a, along = Vector((ax, ay)), Vector((bx - ax, by - ay))
        t = max(0.0, min(1.0, (spot - a).dot(along) / along.length_squared))
        side = (spot - a - along * t).dot(Vector((-along.y, along.x)).normalized())
        far = (spot - a - along * t).length
        fade = (1 - t) ** 0.8 * min(1, t * 6 + 0.35)
        # Steeper on one side, like cloth that has fallen over
        height += tall * fade * math.exp(-((far / (wide * (1.5 if side > 0 else 0.7))) ** 2))
    return height * 1.7


for i in range(len(front)):
    rest[i].z += crease(rest[i].x, rest[i].y)
cloth_mesh = bpy.data.meshes.new('rest')
cloth_mesh.from_pydata(rest, [], faces)
cloth_mesh.shade_smooth()
shirt = bpy.data.objects.new('shirt', cloth_mesh)
scene.collection.objects.link(shirt)
tee.hide_render = True
table.hide_render = True
fine = shirt.modifiers.new('fine', 'SUBSURF')
fine.levels = fine.render_levels = 1
thick = shirt.modifiers.new('thick', 'SOLIDIFY')
thick.thickness = 0.008


def material(name, weave, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    surface = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    surface.inputs['Base Color'].default_value = (0.86, 0.86, 0.86, 1)
    surface.inputs['Roughness'].default_value = 0.95
    surface.inputs['Specular IOR Level'].default_value = 0.1
    surface.inputs['Sheen Weight'].default_value = 0.15
    grain, dent = nodes.new('ShaderNodeTexNoise'), nodes.new('ShaderNodeBump')
    grain.inputs['Scale'].default_value = weave
    dent.inputs['Strength'].default_value = strength
    dent.inputs['Distance'].default_value = 0.004
    links.new(grain.outputs[0], dent.inputs['Height'])
    links.new(dent.outputs[0], surface.inputs['Normal'])
    return m


jersey = material('jersey', 240, 0.25)
cloth_mesh.materials.append(jersey)


def band(name, spots, width, height, closed=False):
    """A flat ribbed edge that follows the cloth."""
    bpy.ops.curve.primitive_bezier_circle_add(radius=1)
    section = bpy.context.object
    section.scale = (width, height, 1)
    bpy.ops.object.transform_apply(scale=True)
    section.hide_render = True
    path = bpy.data.curves.new(name, 'CURVE')
    path.dimensions, path.twist_mode, path.bevel_mode, path.bevel_object = '3D', 'Z_UP', 'OBJECT', section
    line = path.splines.new('NURBS')
    line.points.add(len(spots) - 1)
    line.use_cyclic_u, line.use_endpoint_u, line.order_u = closed, not closed, 4
    for point, spot in zip(line.points, spots):
        point.co = (*spot, 1)
    thing = bpy.data.objects.new(name, path)
    scene.collection.objects.link(thing)
    path.materials.append(jersey)


ring = list(range(0, 15))
neck = [total - i for i in reversed(ring[1:])] + ring
behind = [len(front) + i for i in reversed(neck[1:-1])]
band('collar', [rest[i] + Vector((0, 0, 0.006)) for i in neck] + [rest[i] + Vector((0, 0, 0.05)) for i in behind], 0.034, 0.008, True)


def stitch(ids, inset):
    """A seam just inside an edge."""
    path = []
    for i in ids:
        ahead = rest[(i + 1) % total] - rest[i - 1]
        spot = rest[i] + Vector((-ahead.y, ahead.x, 0)).normalized() * -inset
        close = min(range(len(front)), key=lambda k: (rest[k].xy - spot.xy).length)
        path.append(Vector((spot.x, spot.y, rest[close].z + 0.003)))
    band('stitch', path, 0.0045, 0.003)


for ids in (range(111, total - 110), range(43, 56), range(total - 55, total - 42)):
    stitch(ids, 0.06)

camera_data = bpy.data.cameras.new('camera')
camera_data.type, camera_data.ortho_scale = 'ORTHO', 3.0
camera = bpy.data.objects.new('camera', camera_data)
camera.location = (0, -0.06, 6)
scene.collection.objects.link(camera)
scene.camera = camera


def light(x, y, z, energy, width):
    data = bpy.data.lights.new('light', 'AREA')
    data.energy, data.size = energy, width
    thing = bpy.data.objects.new('light', data)
    thing.location = (x, y, z)
    thing.rotation_euler = (-Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(thing)


light(-3.6, 2.6, 1.9, 190, 1.0)
light(2.5, -1, 4.5, 45, 4)
world = bpy.data.worlds.new('world')
scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[1].default_value = 0.4
world.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)

scene.render.engine = 'CYCLES'
scene.cycles.samples, scene.cycles.use_denoising = samples, True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = size
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format, scene.render.image_settings.color_mode = 'PNG', 'RGBA'
scene.render.filepath = out
bpy.ops.render.render(write_still=True)
