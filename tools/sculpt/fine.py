"""
Build the high-poly sculpts without an open Blender (roadmap #300):

    blender --background --factory-startup --python tools/sculpt/fine.py -- hero-m [--render out.png] [--only head,hair]

Writes art-3d/sculpt/fine/<character>.glb; `--render` draws it from the front, the side and the back as on its sheet (painted
light only). `--only`: some pieces, to look at (nothing is written). `--zoom x,y,size`: one spot from the front, three quarters
and the side. `--draft`: rougher and about three times as fast, to judge the shapes; nothing is written. `--low`: the low-poly figures instead, thinned from the high (low.py, art-3d/sculpt/low/). `--both`: the high and then the low.
"""
import os, sys, time, traceback
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(n, d=None):
    if n not in argv: return d
    i = argv.index(n); v = argv[i + 1]; del argv[i:i + 2]; return v
LOW_ONLY = '--low' in argv
if LOW_ONLY: argv.remove('--low')
BOTH = '--both' in argv                                 # high poly, and the low one thinned from it, in one go
if BOTH: argv.remove('--both')
DRAFT = '--draft' in argv
if DRAFT: argv.remove('--draft')
render, only, zoom = opt('--render'), opt('--only'), opt('--zoom')
KIT_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
try:
    exec(open(os.path.join(KIT_ROOT, 'tools', 'sculpt', 'blender', 'run.py'), encoding='utf8').read())
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    if DRAFT: globals()['DRAFT_H'] = 1.7
    for char, LOW_ONLY in [(c, l) for c in argv for l in ((False, True) if BOTH else (LOW_ONLY,))]:
        P = (build_low if LOW_ONLY else build_fine)(char, only.split(',') if only else None)
        if not render: continue
        Q = posed(P)
        grade_preview(Q.ref, char)
        if not zoom: Q.faces, Q.mats = map(list, zip(*[(f, m) for f, m in zip(Q.faces, Q.mats) if not {'weapon', 'offhand'} & set(Q.w[f[0]])]))
        for o in list(bpy.data.objects): o.hide_render = True
        # Turned as on the sheets (whose left is his own right): the picture is mirrored, as the game mirrors the rig.
        for j, turn in enumerate((0.0, math.radians(40), math.pi / 2) if zoom else (0.0, math.pi / 2, math.pi)):
            ob = to_object(Q, 'view%d' % j)
            # A dragon fits the picture as a goblin does.
            q_ = np.array(Q.p); k_ = 1.0 if zoom else min(1.0, 1.36 / q_[:, 1].max(), 0.98 / np.ptp(q_[:, 0]), 0.98 / np.ptp(q_[:, 2])); ob.scale = (k_,) * 3
            if k_ < 1: ob.delta_location = (0, 0, 0) if not j == 1 else (-k_ * (q_[:, 2].max() + q_[:, 2].min()) / 2, 0, 0)
            ob.location = (-j * (float(zoom.split(',')[2]) if zoom else 1.0), 0, 0); ob.rotation_euler = (0, 0, turn); ob.hide_render = False
        for m in MATS:
            nt = material(m).node_tree
            em = nt.nodes.new('ShaderNodeEmission'); vc = next(n for n in nt.nodes if n.type == 'VERTEX_COLOR')
            if zoom:
                # Close up, lit as the game's sun lights it (from above, a little to one side): a flat face shows only in light.
                ge, dot = nt.nodes.new('ShaderNodeNewGeometry'), nt.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
                dot.inputs[1].default_value = Vector((0.50, -0.55, 0.67)).normalized()
                mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = -0.6, 0.9, 0.42, 1.12
                nt.links.new(ge.outputs['Normal'], dot.inputs[0]); nt.links.new(dot.outputs['Value'], mr.inputs[0]); nt.links.new(mr.outputs[0], em.inputs[1])
            nt.links.new(vc.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
        sc = bpy.context.scene
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
        cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(90), 0, 0)
        if zoom: cx, cy, s = map(float, zoom.split(',')); cam.data.ortho_scale = s * 3; cam.location = (-cx - s, -6 * math.cos(0.14), cy + 6 * math.sin(0.14)); cam.rotation_euler = (math.radians(90) - 0.14, 0, 0); sc.render.resolution_x, sc.render.resolution_y = 2100, 700
        else: cam.data.ortho_scale = 3.15; cam.location = (-1.0, -6, 0.655); sc.render.resolution_x, sc.render.resolution_y = 1950, 830
        w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
        next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (0.62, 0.63, 0.66, 1)
        sc.view_settings.view_transform = 'Standard'
        sc.render.filepath = os.path.abspath(render if not (BOTH and LOW_ONLY) else render.replace('.png', '-low.png'))
        bpy.ops.render.render(write_still=True)
        print('RENDERED', render)
        # As the sheets show them: his own right at the picture's left (the game mirrors a rig too).
        im = bpy.data.images.load(sc.render.filepath)
        w_, h_ = im.size
        px = np.empty(w_ * h_ * 4, dtype=np.float32); im.pixels.foreach_get(px)
        im.pixels.foreach_set(px.reshape(h_, w_, 4)[:, ::-1].ravel()); im.save()
except Exception:
    traceback.print_exc(); sys.exit(1)
