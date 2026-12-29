"""
Load the sculpting tools into the calling namespace (each Blender MCP call starts with a fresh one):

    exec(open(r'C:/Users/konst/Documents/__p/battlecross/tools/sculpt/blender/run.py', encoding='utf8').read())
    build_fine('hero-m'); build_low('hero-m')
"""
import os as _os, time
_R = _os.path.join(globals().get('KIT_ROOT') or r'C:\Users\konst\Documents\__p\battlecross', 'tools', 'sculpt', 'blender')
for _f in ('kit.py', 'paint.py', 'held.py', 'props.py', 'solid.py', 'parts.py', 'fine.py', 'people.py', 'beasts.py', 'low.py', 'rogues.py', 'townsfolk.py', 'assembly.py', 'shields.py', 'critters.py', 'monsters.py', 'hounds.py', 'serpents.py', 'trees.py', 'golems.py', 'spiders.py', 'spirits.py', 'drakes.py', 'bigbeasts.py', 'mule.py', 'machines.py', 'pets.py', 'invaders.py', 'giants.py'):
    if _os.path.exists(_os.path.join(_R, _f)): exec(open(_os.path.join(_R, _f), encoding='utf8').read(), globals())
