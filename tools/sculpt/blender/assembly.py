"""
The kit (roadmap #300): the parts every person of the game is put together from, so no model is loaded for a new one. A part is
CUT OUT of a sculpted figure (the first level's cast, the archetypes of townsfolk.py) by the names of its pieces, high poly and low,
with its painted light, bones and colour roles. The game's half is `src/game/gfx/sculpt/kit.ts`, which says who wears what.

    KIT[part] = [(figure, 'piece piece ...', {role: other role}, {'mat': ...}), ...]

A part is for the plain rig (no bulk). What rides a weapon's bone is written in that bone's OWN space (its rest differs from weapon to
weapon) and the game puts it into the hand.
"""
KIT_DIR = os.path.join(KIT_ROOT, 'art-3d', 'sculpt', 'kit')
_EYES, _FACE = 'eye iris pupil glint', 'head lash lid brow mouth'
_BELT = ' belt buckle'
_LEATHER = {'leather': 'hand', 'skin': 'hand', 'dark': 'hand'}
_SOFT = {'soft': 0.45}                                   # hands are raised in half the clips: the light painted from above would leave them grey
def _face(name, fig, more='', glow=False):
    """A face, its eyes, and its eyes as two lights."""
    KIT['face_' + name] = [(fig, _FACE + more, {})]
    KIT['eyes_' + name] = [(fig, _EYES, {})]
    if glow: KIT['glow_' + name] = [(fig, 'eye', {'fixed': 'eyeGlow'}, {'mat': 'glow'})]

KIT = {}
_face('stern', 'kit:villager', glow=True); _face('calm', 'kit:farmer'); _face('broad', 'look:bandit', glow=True); _face('old', 'kit:bald', glow=True); _face('bearded', 'kit:smith')
_face('f', 'kit:villagerF'); _face('fStern', 'kit:ponytail'); _face('goblin', 'enemy:goblin', ' ear tusk', glow=True); _face('demon', 'kit:demon', ' ear fang', glow=True); del KIT['eyes_demon']         # (every demon's eyes glow)
_face('hero', 'hero-m')
KIT.update({
    # ── The hero's own clothes: his gear changes any of them (recipes.ts, heroRecipe) ──
    'body_hero': [('hero-m', 'tunic shirt collar sleeve arm belt beltTail buckle hole skirt underskirt strap strapBuckle pad rivet', {})],
    'legs_hero': [('hero-m', 'trousers', {})], 'boots_hero': [('hero-m', 'boot sole cuff', {})], 'gauntlets_hero': [('hero-m', 'gauntlet', {})],
    'face_skull': [('kit:skeleton', 'head jaw socket tooth', {})], 'glow_skull': [('kit:skeleton', 'spark', {}, {'mat': 'glow'})],
    # ── Hair ──
    'hair_short': [('hero-m', 'hair', {})], 'hair_neat': [('look:caravanGuardC', 'hair', {})], 'hair_long': [('kit:long', 'hair', {})], 'hair_smooth': [('kit:trainerSovereign', 'hair', {})], 'hair_spiky': [('kit:spiky', 'hair', {})],
    'hair_bun': [('kit:villagerF', 'hair bun', {})], 'hair_ponytail': [('kit:ponytail', 'hair tail tie', {})],
    'under_short': [('kit:woodsTrader', 'hair', {})], 'under_fringe': [('kit:farmer', 'hair', {})], 'under_long': [('kit:longUnder', 'hair', {})], 'under_ponytail': [('kit:ponyUnder', 'hair tail', {})],
    # ── On the head (a hood brings what is seen of the hair in it) ──
    'hood_plain': [('look:banditArcher', 'hood', {'cape': 'headCol'})], 'hood_trim': [('look:trainerPyro', 'hood hoodTrim', {'cape': 'headCol'})], 'hood_deep': [('look:sfShadow', 'hood', {})],
    'hoodHair_long': [('look:trainerPyro', 'hair', {})], 'hoodHair_short': [('look:sfShadow', 'hair', {})],
    'bandana': [('look:bandit', 'bandana knot', {})], 'cap': [('kit:villager', 'cap capRim', {})], 'leathercap': [('look:caravanGuard', 'cap capRim peak flap2 capStud', {'trim': 'headTrim'})],
    'helm_crest': [('look:trainerAegis', 'helm helmBand nasal earDisc crest', {'metal': 'headCol', 'trim': 'headTrim'})], 'helm_guard': [('kit:royalGuard', 'helm helmBand cheek crest stud', {'metal': 'headCol', 'trim': 'headTrim'})],
    'helm_goblin': [('look:goblinOverseer', 'helm helmBand cheekPlate nasal crest', {'trim': 'headTrim'})], 'helm_miner': [('look:miner', 'helm helmBand nasal cheekPlate crest', {'trim': 'headTrim'})],
    'greathelm': [('kit:warlord', 'greathelm visor helmRim stud void horn', {'metal': 'headCol', 'trim': 'headTrim'})], 'greathelm_glow': [('kit:warlord', 'slitGlow', {}, {'mat': 'glow'})],
    'crown': [('kit:crown', 'crown crownRim gem', {})], 'circlet': [('kit:circlet', 'circlet gem', {})], 'horns': [('kit:demon', 'horn', {})], 'helm_horned': [('look:banditChief', 'helm helmBand stud horn hornRing', {})],
    'wizard': [('look:gnome', 'hat brim hatBand bead', {'belt': 'headTrim'})], 'wizard_torn': [('look:goblinShaman', 'hat brim hatBand bead', {'trim': 'headTrim'})],
    'hat_felt': [('kit:woodsTrader', 'hat brim hatBand feather', {'gold': 'headTrim'})], 'hat_straw': [('kit:farmer', 'hat brim hatBand', {'trim': 'headTrim'})],
    'goggles': [('kit:tinker', 'strapG goggleRim goggleGlass goggleBridge', {})], 
    # ── Beards ──
    'beard_full': [('look:sbMasterIronmonk', 'beard moustache', {'hair': 'beard'})], 'beard_square': [('kit:smith', 'beard moustache', {'hair': 'beard'})], 'beard_long': [('look:gnome', 'beard moustache', {'hair': 'beard'})],
    'beard_short': [('look:caravanGuard', 'beard moustache', {'hair': 'beard'})], 'beard_grey': [('kit:woodsTrader', 'beard moustache', {'hair': 'beard'})],
    # ── Bodies: clothes, arms and belt ──
    'body_shirt': [('kit:villager', 'tunic collar lace sleeve sleeveTrim arm belt buckle pouch flap skirt', {})],
    'body_vest': [('kit:woodsTrader', 'shirt tunic button sleeve sleeveTrim arm strap bag bagFlap bagStud belt buckle skirt', {})],
    'body_tunic': [('look:gnome', 'tunic collar sleeve sleeveTrim arm belt buckle skirt', {})],
    'body_dress': [('kit:villagerF', 'tunic yoke neckline lace collar sleeve sleeveTrim arm belt skirt skirtTrim apron', {})],
    'body_robe': [('kit:elder', 'tunic stole collar sleeve sleeveTrim arm rope ropeEnd skirt stoleEnd', {})],
    'body_mage': [('look:trainerPyro', 'tunic placket mantle mantleTrim brooch stone sleeve sleeveTrim arm belt buckle skirt skirtTrim underskirt underTrim', {})],
    'body_royal': [('kit:trainerSovereign', 'tunic placket mantle mantleTrim collar brooch sleeve sleeveTrim arm belt buckle sash skirt skirtTrim underskirt underTrim', {})],
    'body_shaman': [('look:goblinShaman', 'tunic placket mantle mantleTrim sleeve sleeveTrim arm tooth charm belt ropeEnd vial cork skirt skirtTrim', {})],
    'body_leather': [('look:bandit', 'tunic collar lace armBand strap strapBuckle sleeve arm belt buckle skirt skirtTrim', {})],
    'body_coat': [('look:caravanGuard', 'tunic collar placket armBand strap sleeve belt buckle pouch flap skirt skirtTrim', {})], 'emblem': [('look:caravanGuard', 'sun sunBoss', {})],
    'body_scout': [('look:sfShadow', 'tunic placket strap loopK strapBuckle sleeve arm belt buckle pouch flap sheath hilt skirt skirtTrim', {})],
    'body_hunter': [('look:banditArcher', 'tunic sleeve strap strapBuckle belt buckle pouch flap skirt skirtTrim', {'belt': 'leather'})], 'mantle': [('look:banditArcher', 'mantle', {})], 'quiver': [('look:banditArcher', 'quiver quiverBand shaft fletch', {})],
    'body_plate': [('look:trainerAegis', 'shirt plate belly plateTrim gorget sleeve belt buckle boss tasset', {})], 'body_guard': [('kit:royalGuard', 'shirt plate plateTrim gorget sleeve belt buckle tasset tassetTrim tabard tabardTrim', {})],
    'body_dread': [('kit:warlord', 'shirt plate belly plateTrim gorget sleeve belt buckle spike tasset tabard', {})],
    'body_warden': [('kit:warlord', 'shirt plate belly plateTrim sleeve belt buckle spike', {}), ('kit:warlord', 'gorget', {'trim': 'metal'}), ('kit:warlord', 'tabard', {'trim': 'top'}), ('kit:warden', 'quilt quiltTrim', {})], 'warden_gear': [('kit:warden', 'runeRing rune crack chain keyRing keys browBand', {})],
    'body_smith': [('kit:smith', 'tunic collar bib brace sleeve sleeveTrim arm belt loop skirt flap_', {})], 'body_farmer': [('kit:farmer', 'tunic collar bib brace pocket sleeve sleeveTrim arm belt buckle skirt flap_', {})],
    'body_tinker': [('kit:tinker', 'tunic collar bib brace pocket tools sleeve sleeveTrim arm belt buckle pouch flap skirt flap_', {})],
    'body_rags': [('kit:survivor', 'tunic chest sleeve arm patch bandage rope ropeEnd skirt', {})], 'body_goblin': [('enemy:goblin', 'trunk vest toggle arm sash knot tail pouch tie', {})],
    'body_bare': [('kit:demon', 'trunk arm belt beltRim buckle skirt loin', {})], 'body_bone': [('kit:skeleton', 'ribs spine pelvis collarbone arm fore cloth belt buckle pad padRim padNeck lame', {})],
    'body_king': [('kit:goblinKing', 'tunic placket collar sleeve sleeveTrim arm ring belt buckle skirt skirtTrim', {})],
    # ── Legs and feet ──
    'legs': [('kit:villager', 'trousers', {})], 'boots_cuffed': [('kit:villager', 'boot sole cuff', {})], 'boots_plain': [('look:trainerPyro', 'boot sole', {})], 'boots_plate': [('look:trainerAegis', 'boot sole cuff ankle kneeRim knee', {'trim': 'bootTrim'}, {'grow': {'ankle': 0.0035}})],
    'legs_patched': [('kit:farmer', 'trousers', {})], 'legs_goblin': [('enemy:goblin', 'trousers leg foot linen instep', {})], 
    'legs_rags': [('kit:survivor', 'trousers leg foot wrapLeg', {})], 'legs_demon': [('kit:demon', 'thigh foot claw boot cuff', {})], 'legs_bone': [('kit:skeleton', 'leg foot', {})],
    # ── Hands and what is on the arms ──
    'hand_r': [('kit:villager', 'wristR fist', _LEATHER, _SOFT)], 'hand_l': [('kit:villager', 'handL', _LEATHER, _SOFT)], 'fist_l': [('look:sbMasterIronmonk', 'wristL fistL', _LEATHER, _SOFT)],
    'bones_r': [('kit:skeleton', 'wristR fist', {})], 'bones_l': [('kit:skeleton', 'handL', {})],
    'gauntlets': [('look:bandit', 'gauntlet', {'leather': 'hand'})], 'bracers': [('look:trainerAegis', 'bracer bracerRim', {})], 'bracers_goblin': [('enemy:goblin', 'bracer', {})], 'bracers_dread': [('kit:warlord', 'bracer bracerRim', {})], 'bracers_spiked': [('kit:demon', 'bracer bracerRim bracerSpike', {})],
    # ── Shoulders, back and more ──
    'pads_plate': [('look:trainerAegis', 'pad padRim padNeck lame', {})], 'pads_leather': [('look:sfShadow', 'pad padRim padNeck lame', {})], 'pads_dread': [('kit:warlord', 'pad padRim padNeck lame padSpike', {})],
    'cape_roll': [('hero-m', 'hood drape', {})], 'cape_torn': [('kit:warden', 'hood drape', {})], 'cape_drape': [('look:trainerAegis', 'hood drape clasp', {})], 'cape_cowl': [('look:sfShadow', 'cowl drape brooch', {})], 'cape_fur': [('look:sbMasterBeastcaller', 'drape furCollar', {})], 'cape_royal': [('kit:trainerSovereign', 'drape furCollar clasp', {})],
    'ears_pointy': [('kit:demon', 'ear', {})], 'wings': [('kit:demon', 'wing wingBone', {})], 'tail_demon': [('kit:demon', 'tail tailTip', {})],
})
KIT_HELD = ('sword', 'sabre', 'dagger', 'knife', 'greatsword', 'axe', 'hammer', 'club', 'staff', 'wand', 'scythe', 'bow', 'gun', 'cannon', 'sling', 'flask')
KIT_OFF = {'shield': 'shield', 'dagger': 'dagger', 'tome': 'tome', 'orb': 'orb', 'syringe': 'syringe', 'battery': 'battery', 'gun': 'gun'}

def kit_figures(): return sorted({s[0] for v in KIT.values() for s in v if s[0] in FIGURES})

def _grow(P, v0, f0, by):
    """The piece from vertex v0 and face f0 on, `by` metres thicker: what clears the piece under it on its own figure may not on a broad one."""
    N = {}; key = lambda i: tuple(round(c, 5) for c in P.p[i])
    for t in P.faces[f0:]:
        a, b, c = (np.array(P.p[i]) for i in t); m = np.cross(b - a, c - a)
        for i in t: N[key(i)] = N.get(key(i), 0) + m
    for i in range(v0, len(P.p)):
        m = N.get(key(i))
        if m is not None: P.p[i] = tuple(np.array(P.p[i]) + m / (np.linalg.norm(m) + 1e-12) * by)

def _cut_out(P, spans, part, fig):
    """The Part of one kit part out of a figure's: the pieces it names, their roles changed."""
    out = Part(part, 0, P.ref)
    for f, names, roles, *o in KIT[part]:
        if f != fig: continue
        for n, a, b, fa, fb in spans:
            if n not in names.split(): continue
            k = len(out.p)
            out.p += P.p[a:b]; out.w += P.w[a:b]; out.shade += P.shade[a:b]; out.col += P.col[a:b]
            out.role += [roles.get(r, r) for r in P.role[a:b]]
            if o and 'soft' in o[0]: out.shade[k:] = [1 + (x - 1) * o[0]['soft'] for x in out.shade[k:]]
            out.faces += [tuple(i - a + k for i in t) for t in P.faces[fa:fb]]
            if o and n in o[0].get('grow', {}): _grow(out, k, len(out.faces) - (fb - fa), o[0]['grow'][n])
            out.mats += [o[0].get('mat', m) if o else m for m in P.mats[fa:fb]]
    return out

def _high_part(char):
    """The painted high-poly figure as a Part, and where its pieces lie in it."""
    defs, seen, P, spans = {}, {}, Part(char, 0, ref_of(char)), []
    for q in FIGURES[char]().pieces: defs.setdefault(q['name'], []).append(q)
    for h in _high(char):
        k = seen[h['name']] = seen.get(h['name'], -1) + 1; q = defs[h['name']][k]
        wf = q['w'] if callable(q['w']) else (lambda p, w=q['w']: w)
        a, fa = len(P.p), len(P.faces); half = len(h['p']) // 2
        for i, (p, r, s, c) in enumerate(zip(h['p'], h['role'], h['shade'], h['col'])):
            w = wf((-p[0] if q['mirror'] and i >= half else p[0], p[1], p[2]))
            if q['mirror'] and i >= half: w = {_other(b): v for b, v in w.items()}
            P.vert(p, w, r, s, c)
        for t in h['faces']: P.face(tuple(a + i for i in t), q['mat'])
        spans.append((h['name'], a, len(P.p), fa, len(P.faces)))
    return P, spans

def _other(b): return b[:-1] + ('L' if b[-1] == 'R' else 'R') if b[-1] in 'RL' else b

# What a kit figure's low poly gives up against its own figure's: a look puts several rich parts together, and the whole stays near the drawn one.
KIT_THIN = {'kit:smith': 0.62, 'look:caravanGuard': 0.68, 'kit:farmer': 0.65, 'kit:skeleton': 0.76, 'kit:tinker': 0.68, 'look:trainerPyro': 0.74, 'kit:elder': 0.55, 'look:goblinShaman': 0.74, 'kit:royalGuard': 0.50, 'kit:warlord': 0.47,
            'kit:goblinKing': 0.75, 'kit:trainerSovereign': 0.82, 'kit:villagerF': 0.90, 'look:trainerAegis': 0.76, 'kit:demon': 0.80, 'look:bandit': 0.72, 'look:sfShadow': 0.80, 'kit:survivor': 0.80, 'look:sbMasterBeastcaller': 0.70, 'look:banditChief': 0.85, 'kit:long': 0.85}
# ... and what it keeps or gets: a band painted on a coat needs the coat's triangles, a round head its soft edges.
KIT_OWN = {'kit:goblinKing': {'collar': 60}, 'kit:farmer': {'flap_': 40}, 'kit:smith': {'tunic': 150}, 'kit:villagerF': {'hair': (160, 60)}, 'kit:royalGuard': {'helm': (100, 60), 'helmBand': 24, 'tasset': 64, 'shirt': 36}, 'look:caravanGuard': {'cap': 118, 'capRim': 54, 'peak': 28}, 'kit:warlord': {'tasset': 52, 'shirt': 38}, 'kit:elder': {'tunic': 96}, 'look:trainerAegis': {'knee': 20}, 'look:banditChief': {'helm': 84, 'helmBand': 68}, 'look:sfShadow': {'drape': 60, 'cowl': 72}}
_KEEP_WHOLE = {'eye', 'iris', 'pupil', 'glint', 'lash', 'lid', 'brow', 'mouth', 'fist', 'fistL', 'handL', 'wristR', 'wristL', 'spark', 'socket', 'slitGlow', 'horn', 'bun', 'buckle', 'strapBuckle'}
def _thin(char):
    k = KIT_THIN.get(char, 1.0)
    def f(n, v):
        if n == 'head': return (int((v[0] if isinstance(v, tuple) else v) * min(k, 0.88)), v[1]) if isinstance(v, tuple) else int(v * min(k, 0.88))
        if n in _KEEP_WHOLE or isinstance(v, (str, Tube, Links)) or not v: return v
        return (max(8, int(v[0] * k)), v[1]) if isinstance(v, tuple) else max(8, int(v * k))
    return {**{n: f(n, v) for n, v in LOW[char].items()}, **KIT_OWN.get(char, {})}

def kit_figure(char, folder):
    """Cut every part out of one figure, high and low, into <folder>/<figure>.pickle."""
    t0 = time.time(); H, hs = _high_part(char); full = LOW[char]; LOW[char] = _thin(char); L, _ = low(char); LOW[char] = full; out = {}
    for part in KIT:
        if not any(s[0] == char for s in KIT[part]): continue
        for lvl, (P, sp) in (('high', (H, hs)), ('low', (L, L.spans))):
            Q = _cut_out(P, sp, part, char)
            out.setdefault(part, {})[lvl] = dict(p=Q.p, w=Q.w, role=Q.role, shade=Q.shade, col=Q.col, faces=Q.faces, mats=Q.mats)
        miss = [n for f, names, *_ in KIT[part] if f == char for n in names.split() if n not in {s[0] for s in hs}]
        if not out[part]['high']['p']: print('EMPTY', part)
        elif miss: print('   ', part, 'has no', ' '.join(miss))
    _pickle.dump(out, open(os.path.join(folder, char.replace(':', '-') + '.pickle'), 'wb'))
    print('CUT', char, ' '.join('%s %d/%d' % (k, len(v['high']['faces']), len(v['low']['faces'])) for k, v in out.items()), '%.0f s' % (time.time() - t0))

def _held_part(name, lod, b0):
    out = Part(name, lod, ref_of('look:banditArcher' if name == 'bow' else KIT_REF))          # (only an archer's rig has the string's bones)
    for make, b in ((HELD[name], b0), *EXTRA.get(name, ())):
        P = Part(name, lod, out.ref); make(P, lod)
        for i in range(len(P.w)): P.w[i] = {b: 1.0}
        P.compact(); harden(P, CREASE_DEG)
        paint(P, [P], grad=(1.0, 1.0), sky=0.10, crease=0.35, edge=0.10); out.merge(P)
    return out

def kit_export(folder):
    """Every part in one file a level: art-3d/sculpt/kit/high.glb and low.glb, a skinned mesh each, named as the part."""
    base = Ref(KIT_REF); names = {b['name'] for b in base.data['bones']}
    for f in ('look-trainerAegis', 'look-demon', 'look-banditArcher'):
        for b in json.load(open(os.path.join(REF_DIR, f + '.json'), encoding='utf8'))['bones']:
            if b['name'] not in names: names.add(b['name']); base.data['bones'].append(b)
    cut_ = {}
    for f in sorted(os.listdir(folder)):
        if f.endswith('.pickle'):
            for part, v in _pickle.load(open(os.path.join(folder, f), 'rb')).items():
                if part in KIT: cut_.setdefault(part, []).append(v)
    os.makedirs(KIT_DIR, exist_ok=True)
    for lod, lvl in enumerate(('high', 'low')):
        clear_collection('sculpt-export') if bpy.data.collections.get('sculpt-export') else None
        coll = collection('sculpt-export'); arm = build_armature(base, coll=coll); obs = [arm]; n = {}
        parts = {}
        for part, vs in cut_.items():
            P = Part(part, 0, base)
            for v in vs:
                d = v[lvl]; k = len(P.p)
                P.p += d['p']; P.w += d['w']; P.role += d['role']; P.shade += d['shade']; P.col += d['col']; P.mats += d['mats']; P.faces += [tuple(i + k for i in t) for t in d['faces']]
            if P.p: parts[part] = P
        for h in KIT_HELD: parts['held_' + h] = _held_part(h, lod, 'weapon')
        for o, h in KIT_OFF.items(): parts['off_' + o] = _held_part(h, lod, 'offhand')
        for part, P in parts.items():
            P.ref = base; ob = to_object(P, part, arm=arm, coll=coll); assert ob.name == part, ob.name
            obs.append(ob); n[part] = P.tris()
        bpy.context.view_layer.update()
        for o in bpy.context.view_layer.objects: o.select_set(o in obs)
        bpy.context.view_layer.objects.active = arm
        path = os.path.join(KIT_DIR, lvl + '.glb')
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_skins=True, export_animations=False, export_attributes=True,
            export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_normals=True, export_texcoords=False, export_materials='EXPORT', export_morph=False, export_extras=False, export_image_format='NONE')
        print('KIT', lvl, len(n), 'parts', sum(n.values()), 'triangles', os.path.getsize(path) // 1024, 'kB')
        for o in obs: bpy.data.objects.remove(o, do_unlink=True)
