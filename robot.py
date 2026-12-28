"""Generate the spider's glTF body, with independent optical gimbal."""
import bpy
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
root = Path(__file__).parent
bpy.context.preferences.filepaths.save_version = 0


def linear(byte):
    s = byte / 255
    return s / 12.92 if s <= .04045 else ((s + .055) / 1.055) ** 2.4


def material(name, color, metal=0, glow=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    rgba = (*map(linear, bytes.fromhex(color)), 1)
    m.diffuse_color = rgba
    shader.inputs['Base Color'].default_value = rgba
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = .6
    if glow:
        shader.inputs['Emission Color'].default_value = rgba
        shader.inputs['Emission Strength'].default_value = glow
    return m


shell = material('Glacier enamel', 'e1ebfa', .04)
rim = material('Porcelain', 'f8fbff')
dark = material('Carbon', '181425', .13)
alloy = material('Brushed titanium', '8895b2', .13)
red = material('Anodized scarlet', 'bc1233', .08)
lens = material('Lens bezel', 'ff061b', 0, .6)
eye = material('Emitter', 'ffac55', 0, 1.45)


def box(name, loc, size, mat, bevel=.012, parent=None):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    part = bpy.context.object
    part.name = name
    part.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    part.data.materials.append(mat)
    part.parent = parent
    chamfer = part.modifiers.new('Edge break', 'BEVEL')
    chamfer.width = bevel
    chamfer.segments = 1
    return part


# Blender +Y points forward. The origin lies between the hip sockets.
box('Underbody', (0, 0, -.06), (.73, .94, .34), alloy, .08)
box('Deck', (0, 0, .108), (.92, 1.08, .18), shell, .035)
box('Yaw bearing', (0, 0, .202), (.5, .53, .09), dark, .04)
for side in (-1, 1):
    for end in (-1, 1):
        box('Hip', (side * .415, end * .29, 0), (.24, .255, .265), shell, .032)
        box('Spindle', (side * .54, end * .29, 0), (.047, .19, .19), red)
        box('Damper', (side * .568, end * .29, 0), (.036, .13, .13), dark)

bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, .24))
head = bpy.context.object
head.name = 'HeadRig'
head.empty_display_size = .19


def panel(name, loc, size, mat, bevel=.012):
    return box(name, loc, size, mat, bevel, head)


# A continuous U-channel across the top and an inset aperture on the nose.
panel('Camera casting', (0, .018, .4), (.866, 1.44, .796), shell, .026)
panel('Chin', (0, .22, .017), (.82, 1.035, .063), rim)
panel('Optical socket', (0, .742, .39), (.515, .048, .515), dark)
panel('Crimson surround', (0, .77, .39), (.436, .037, .436), red)
panel('Lens gasket', (0, .795, .39), (.374, .027, .374), lens, .006)
panel('Light', (0, .817, .39), (.316, .026, .316), eye, .004)
for side in (-1, 1):
    panel('Crown', (side * .286, .018, .844), (.294, 1.437, .135), shell)
    panel('Crown edge', (side * .426, .018, .84), (.027, 1.43, .14), rim, .005)
    panel('Cheek', (side * .451, .323, .385), (.045, .82, .79), rim)
    panel('Isolator', (side * .51, .286, .32), (.083, .56, .622), dark)
    panel('Outrigger', (side * .596, .076, .57), (.24, .81, .235), shell)
    panel('Outrigger lip', (side * .596, .461, .68), (.245, .05, .054), rim)
    panel('Slide', (side * .582, .212, .238), (.064, .62, .438), shell)
    panel('Rear joint', (side * .475, -.444, .36), (.104, .375, .564), alloy)
    panel('Rear casing', (side * .54, -.45, .417), (.08, .344, .41), shell)
    panel('Service latch', (side * .592, -.45, .406), (.031, .17, .225), red)
    panel('Rear light', (side * .31, -.719, .168), (.139, .043, .065), lens)
panel('Aerial base', (.175, -.405, .841), (.106, .109, .131), alloy)
panel('Aerial', (.175, -.405, 1.117), (.022, .022, .456), rim, .003)
panel('Cooling grille', (0, -.712, .467), (.585, .043, .293), alloy)
for i in range(3):
    panel('Vent', (0, -.736, .381 + i * .084), (.47, .018, .034), dark, .003)

bpy.ops.object.select_all(action='DESELECT')
head.select_set(True)
bpy.context.view_layer.objects.active = head
bpy.ops.export_scene.gltf(filepath=str(root / 'public/robot.glb'), export_format='GLB', export_apply=True)
bpy.ops.wm.save_as_mainfile(filepath=str(root / 'robot.blend'), compress=True)
