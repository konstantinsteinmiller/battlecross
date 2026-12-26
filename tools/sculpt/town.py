"""
Sculpt the things of the towns (roadmap #310), high poly and low poly in one go:

    blender --background --factory-startup --python tools/sculpt/town.py -- barrel well     (or: street, houses, rooms, all; --part 1/3: every third one)

    ... -- wilds   (or: pieces, or one of theirs with --wilds: `--wilds boulder pine`)      the fight locations' things (#311), into art-3d/wilds

Writes art-3d/town/high/<id>.glb (at most 20,000 triangles) and art-3d/town/low/<id>.glb (about what the drawn one had). Look at them in
/town-lab, or with scripts/town-lab-probe.mjs. The library is blender/town/carve.py, the things are in the files beside it.
"""
import os, sys, time, traceback
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
part = (1, 1)
WILD = any(a in ('--wilds', 'wilds', 'pieces', 'props') for a in argv); argv = [a for a in argv if a != '--wilds']
if '--part' in argv: i = argv.index('--part'); part = tuple(int(q) for q in argv[i + 1].split('/')); del argv[i:i + 2]
KIT_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
bad = 0
try:
    exec(open(os.path.join(KIT_ROOT, 'tools', 'sculpt', 'blender', 'run.py'), encoding='utf8').read())
    GROUPS = {}
    for f in ('carve', 'street') + (('wilds', 'pieces', 'props') if WILD else ('houses', 'rooms')):
        p = os.path.join(KIT_ROOT, 'tools', 'sculpt', 'blender', 'town', f + '.py'); had = set(globals().get('THINGS', {}))
        if f == 'pieces' or f == 'wilds': had = set() if f == 'wilds' else had
        if os.path.exists(p): exec(compile(open(p, encoding='utf8').read(), p, 'exec')); GROUPS[f] = [i for i in THINGS if i not in had]
    ids = [i for a in (argv or ['all']) for i in (list(THINGS) if a == 'all' else GROUPS.get(a, [a]))][part[0] - 1::part[1]]
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for id in ids:
        try:
            t = time.time(); hi, lo = build_thing(id); q = THINGS[id]
            nh, nl = (sum(len(f) - 2 for f in P.faces) for P in (hi, lo))
            export_thing(id, hi, 'high', 'wilds' if WILD else 'town'); export_thing(id, lo, 'low', 'wilds' if WILD else 'town')
            print('TOWN %-14s high %6d  low %4d / %-4d %s %.1fs' % (id, nh, nl, q['budget'], 'OVER' if nl > q['budget'] * 1.25 or nh > 20000 else '', time.time() - t), flush=True)
        except Exception: bad += 1; print('TOWN %s FAILED' % id); traceback.print_exc()
except Exception: bad += 1; traceback.print_exc()
sys.stdout.flush(); os._exit(1 if bad else 0)
