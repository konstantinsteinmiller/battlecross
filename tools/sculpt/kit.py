"""
Build the kit's parts without an open Blender (roadmap #300, blender/assembly.py):

    blender --background --factory-startup --python tools/sculpt/kit.py -- <folder> cut look:bandit kit:smith ...
    blender --background --factory-startup --python tools/sculpt/kit.py -- <folder> join
    blender --background --factory-startup --python tools/sculpt/kit.py -- <folder> list

`cut`: each figure's parts into <folder> (a scratch folder; up to three runs side by side); `join`: every one of them into
art-3d/sculpt/kit/high.glb and low.glb. After a change to one figure: cut that one, then join.
"""
import os, sys, time, json, traceback
argv = sys.argv[sys.argv.index('--') + 1:]
KIT_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
try:
    exec(open(os.path.join(KIT_ROOT, 'tools', 'sculpt', 'blender', 'run.py'), encoding='utf8').read())
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    folder, what, *ids = argv
    os.makedirs(folder, exist_ok=True)
    if what == 'list': print('FIGURES', ' '.join(kit_figures()))
    elif what == 'join': kit_export(folder)
    else:
        for c in ids: kit_figure(c, folder)
except Exception:
    traceback.print_exc()
    sys.exit(1)
