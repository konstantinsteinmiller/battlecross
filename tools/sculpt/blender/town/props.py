"""
What else stands in the fight locations (roadmap #311): the way out of a level, caves, bridges, cages and ore, the sieges' gates and engines. Measures,
places and colours are the drawn ones' (`exitGateProp.ts`, `levelProps.ts`, `siegeProps.ts`, `assaultProps.ts`, `arenaWaveProps.ts`, `rebelProps.ts`,
`undercroftProps.ts`), which put them together (`propDraw.ts`). Loaded after pieces.py. The unit pieces (`u…`) are 1 m each way and stretched to size.
"""
OAK, OAK2, OAK3, HULL_IRON, SROCK, SROCK2 = '#7a5434', '#5d3e24', '#8c6540', '#4a4648', '#8a8278', '#6e675f'

# ─── Units, stretched to size ───────────────────────────────────────────

@thing('uBeam', 12, on='air', a=OAK)
def _(T): bar(T, (-0.5, 0, 0), (0.5, 0, 0), 1.0, 1.0, OAK, role='a', layer='toon', r=0.05, crook=0.012, deep=0.03)
@thing('uPlank', 12, on='air', a=OAK3)
def _(T): bar(T, (-0.5, 0, 0), (0.5, 0, 0), 1.0, 1.0, OAK3, role='a', layer='toon', r=0.04, crook=0.030, deep=0.03)
@thing('uPole', 18, on='air', a=OAK2)
def _(T): turned_(T, [(0, 1.0), (1.0, 0.90)], OAK2, 6, cap=True, layer='toon', role='a', soft_lo=30)
@thing('uIron', 12, on='air', a='#7a808c')
def _(T): turned_(T, [(0, 1.0), (1.0, 1.0)], '#7a808c', 5, cap=False, layer='toon', role='a', skin=None, soft_lo=60)
@thing('uStake', 30, a=OAK)
def _(T): chisel(T, [(0, 0, 0, 0.98), (0.02, 0.84, 0.0, 0.94), (0, 1.0, 0, 0.004)], 7, OAK, 'a', seed=4, jag=0.05, chips=0.0, tone=lambda P, N: 0.86 + 0.16 * (P[:, 1] > 0.84) + 0.10 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 9) * (P[:, 1] < 0.84))
@thing('uStone', 28, on='air', a=SROCK)
def _(T): bar(T, (-0.5, 0, 0), (0.5, 0, 0), 1.0, 1.0, SROCK, role='a', skin='stone', layer='toon', r=0.05, crook=0.030, bevel=0.10)

# ─── The way out of a level ─────────────────────────────────────────────

@thing('gateTree', 330, a='#5f9a48', b='#86c060')
def _(T):
    trunk_(T, [(-0.10, 0, 0, 0.44), (-0.02, 1.2, 0.03, 0.34), (-0.06, 2.4, 0, 0.32), (0.10, 3.2, 0, 0.30)], '#6a4a30', 84, roots=5, r=0.22, l=0.62, seed=5, limbs=[((0, 2.3, 0), (0.85, 3.5, 0.1), 0.17, 0.11)])
    for i, (x, y, z, r, k, n) in enumerate(((0.30, 3.85, 0, 1.52, 'a', 56), (1.30, 4.35, 0.25, 1.15, 'b', 42), (0.25, 4.78, -0.5, 0.98, 'b', 42), (0.42, 2.98, 0.80, 0.82, 'a', 36))): clump(T, (x, y, z), r, '#5f9a48' if k == 'a' else '#86c060', n, role=k, turn=i * 0.7, vary=0.12, tone=1 + 0.03 * i)
@thing('gateBank', 170, a='#8a7a6a', b='#6a5c50')
def _(T): crag(T, (0.12, 0.75, 0), (1.18, 1.48, 1.22), '#8a7a6a', 60, 'a', 12); crag(T, (0.30, 0.30, 0.86), (0.58, 0.48, 0.44), '#6a5c50', 28, 'b', 15); crag(T, (0.86, 0.12, 0.70), (0.26, 0.22, 0.24), '#8a7a6a', 14, 'a', 17)
@thing('gateFrame', 300)
def _(T):
    px = 1.70
    for s in (-1, 1):
        bar(T, (s * px, -0.08, 0), (s * px, 2.92, 0), 0.36, 0.36, '#7a5634', (0, 0, 1), layer='toon', skip='x', r=0.04, deep=0.012, crook=0.014); bar(T, (s * (px - 0.05), 1.95, 0.03), (s * (px - 0.86), 2.86, 0.03), 0.20, 0.19, '#5c3f26', (0, 0, 1), layer='toon', skip='xX')
        for y in (0.42, 2.44): box(T, s * px - 0.20, y - 0.06, -0.20, s * px + 0.20, y + 0.06, 0.20, IRON_L, skin=None, skip='yY', crook=0.002)
        stone(T, (s * px, 0.04, 0.02), (0.62, 0.26, 0.60), '#7a7068', skip='y', crook=0.05)
    bar(T, (-px - 0.45, 3.0, 0), (px + 0.45, 3.03, 0), 0.42, 0.38, '#8a6238', layer='toon', r=0.04, deep=0.012, crook=0.014)
    bent_rod(T, [(0, 2.82, 0.25), (0, 2.42, 0.25)], 0.025, IRON, 3, caps=False)
@thing('gateLamp', 60, on='air', reach=0.2)
def _(T):
    turned_(T, [(0.13, 0.17), (0.26, 0.04)], '#3a3440', 4, cap=True, foot=True, layer='toon', skin=None, soft_lo=20); turned_(T, [(-0.19, 0.13), (-0.13, 0.15)], '#3a3440', 4, cap=True, layer='toon', skin=None, soft_lo=20)
    for x in (-1, 1):
        for z in (-1, 1): bar(T, (x * 0.088, -0.14, z * 0.088), (x * 0.088, 0.14, z * 0.088), 0.026, 0.026, '#3a3440', (0, 0, 1), skin=None, skip='xX') if x * z > 0 else None
    turned_(T, [(-0.13, 0.095), (0.13, 0.105)], '#ffd27a', 4, cap=False, layer='glow', skin=None)
@thing('gatePier', 170, a='#8a9a92', b='#6a7a74')
def _(T):
    stone(T, (0.20, 0.17, 0), (1.70, 0.50, 1.70), '#6a7a74', role='b', skip='y', crook=0.012, bevel=0.06); y = 0.42
    for i, h in enumerate((0.66, 0.60, 0.64, 0.58)): stone(T, (0, y + h / 2, 0), (0.80 + 0.03 * (i % 2), h - 0.012, 0.80 + 0.03 * ((i + 1) % 2)), '#8a9a92', role='a', skip='yY', crook=0.018, tone=(1.0, 0.92, 1.05, 0.96)[i]); y += h
    stone(T, (0, 3.02, 0), (1.04, 0.27, 1.04), '#6a7a74', role='b', crook=0.012, bevel=0.05); stone(T, (0.72, 0.52, 0.62), (0.40, 0.26, 0.34), '#8a9a92', role='a', ry=24, crook=0.07, skip='y')
@thing('gateRing', 260, on='air', a='#8a9a92', b='#6a7a74')
def _(T):
    R, n = 2.05, 7
    for i in range(n):
        if i == n // 2: continue
        am = math.pi * (i + 0.5) / n; h = math.pi / n / 2 * 0.99; t = 0.33 + 0.02 * (i % 2); y = R * math.cos(h)
        P = lambda r, q: (math.sin(q) * r, math.cos(q) * r - R)
        with T.at(math.cos(am) * R, math.sin(am) * R, 0, rz=math.degrees(am) - 90): slab(T, [P(R - t, -h), P(R - t, h), P(R + t, h), P(R + t, 0), P(R + t, -h)], 0.33 - 0.015 * (i % 2), 0.66 - 0.03 * (i % 2), '#8a9a92', 'toon', 'a', skin='stone', tone=0.93 + 0.05 * (i * 2 % 3), seed=i + 2)
    with T.at(0, R, 0): slab(T, [(-0.36, -0.42), (0.36, -0.42), (0.52, 0.46), (-0.52, 0.46)], 0.44, 0.88, '#6a7a74', 'toon', 'b', skin='stone')
@thing('gateMonolith', 190, a='#5a4a44', b='#463a36')
def _(T):
    chisel(T, [(0.05, -0.05, 0, 0.98), (0.10, 1.2, 0.02, 1.02), (0.16, 2.9, 0, 0.84), (0.10, 3.85, -0.04, 0.44)], 8, '#5a4a44', 'a', seed=11, jag=0.09, vary=0.14, chips=0.05); crag(T, (0.50, 0.30, 0.72), (0.64, 0.50, 0.58), '#463a36', 30, 'b', 21); crag(T, (0.42, 0.25, -0.70), 0.48, '#463a36', 22, 'b', 24); crag(T, (-0.42, 0.14, 0.88), (0.26, 0.20, 0.24), '#5a4a44', 14, 'a', 26)
@thing('gateHinge', 50, a='#5c3f26')
def _(T): turned_(T, [(-0.10, 0.125), (1.46, 0.105)], '#5c3f26', 7, cap=False, layer='toon', role='a'); turned_(T, [(1.44, 0.15), (1.52, 0.15), (1.68, 0.03)], '#5c3f26', 7, foot=True, cap=True, layer='toon', role='a', soft_lo=24)
def leaf_(T, L, iron):
    w, d = ('#55505e', '#3a3440') if iron else ('#8a6238', '#5c3f26')
    for y in (0.38, 0.86): bar(T, (0, y, 0), (L, y, 0), 0.07, 0.10, d, role='b', layer='toon', skip='z', skin=None if iron else 'wood')
    for q in range(5):
        x = 0.13 + q * (L - 0.26) / 4
        if iron: chisel(T, [(x, 0.10, 0.045, 0.036), (x, 0.98, 0.045, 0.036), (x, 1.16, 0.045, 0.004)], 4, w, 'a', seed=q, jag=0.0, chips=0.0)
        else: h = 1.02 - (q % 2) * 0.08 - (q == 4) * 0.05; slab(T, [(x - 0.085, 0.12), (x + 0.085, 0.12), (x + 0.085, 0.06 + h), (x, 0.14 + h), (x - 0.085, 0.06 + h)], 0.072, 0.05, w, 'toon', 'a', seed=q, tone=(0.94, 1.06)[q % 2])
    bar(T, (0.05, 0.38, -0.034), (L - 0.04, 0.88, -0.034), 0.07, 0.04, d, (0, 0, 1), role='b', layer='flat', skip='xX')
@thing('gateLeaf', 190, a='#8a6238', b='#5c3f26')
def _(T): leaf_(T, 1.34, False)
@thing('gateBars', 190, a='#55505e', b='#3a3440')
def _(T): leaf_(T, 1.34, True)
@thing('caveHole', 470, a='#8a7a6a', b='#6a5c50', c='#241c1c')
def _(T):
    W, H = 2.7, 2.35; box(T, -W / 2 - 0.25, -0.08, -1.40, W / 2 + 0.25, H, -0.30, '#241c1c', role='c', skin=None, skip='yYz', layer='flat', crook=0.0, tone=lambda P, N: 1.7 - 0.5 * P[:, 1])
    crag(T, (-0.92, 0.10, -0.24), (0.28, 0.18, 0.21), '#6a5c50', 14, 'b', 59); crag(T, (0.78, 0.08, -0.26), (0.24, 0.15, 0.17), '#8a7a6a', 14, 'a', 61)
    for s in (-1, 1): crag(T, (s * (W / 2 + 0.62), 1.25, -0.72), (0.84, 1.78, 0.95), '#8a7a6a', 54, 'a', 31 + s); crag(T, (s * (W / 2 + 0.75), 0.30, -0.05), (0.56, 0.50, 0.40), '#6a5c50', 24, 'b', 41 + s)
    crag(T, (0.1, H + 0.42, -0.95), (W / 2 + 1.0, 0.78, 0.82), '#6a5c50', 50, 'b', 47); crag(T, (-0.15, 1.5, -1.95), (W / 2 + 1.25, 2.3, 1.15), '#8a7a6a', 70, 'a', 53)

# ─── On the way ─────────────────────────────────────────────────────

@thing('caveJamb', 110)
def _(T): chisel(T, [(0, -0.05, 0, 0.80), (0.02, 0.9, 0, 0.64), (0, 2.12, 0, 0.38)], 7, '#4a4458', seed=3, jag=0.10, vary=0.14, chips=0.03); crag(T, (0.40, 0.30, 0.20), (0.50, 0.44, 0.48), '#3c3848', 26, seed=6); crag(T, (-0.50, 0.12, 0.34), (0.22, 0.18, 0.20), '#4a4458', 12, seed=8)
@thing('caveHorn', 40, on='air')
def _(T): chisel(T, [(0, -0.12, 0, 0.38), (0.02, 0.75, 0.04, 0.24), (0, 1.5, 0.10, 0.03)], 6, '#5e586e', seed=7, jag=0.08, vary=0.14, chips=0.02)
@thing('fordStone', 40, a='#b6bcc0', b='#8a9296')
def _(T): chisel(T, [(0, -0.42, 0, 0.98), (0, 0.18, 0, 1.0)], 8, '#8a9296', 'b', seed=5, jag=0.09, cap=False, chips=0.04); chisel(T, [(0, 0.17, 0, 0.99), (0, 0.36, 0, 0.84)], 8, '#b6bcc0', 'a', seed=5, jag=0.09, chips=0.04)
@thing('skullPost', 380)
def _(T):
    pole(T, (0.06, 0, 0), (-0.05, 1.98, 0), 0.10, '#6a4a30', 0.08, 6, mid=(0.05, 1.0, 0, 0.09)); [bent_rod(T, [(0.02 - s * 0.42, 1.32, -0.05, 0.05), (0.02 + s * 0.42, 1.94, -0.05, 0.05)], 0.05, '#efe8d6', 4, 'toon') for s in (-1, 1)]
    for s in (-1, 1): [orb(T, (0.02 + s * q * 0.44 + 0.03 * k, 1.63 + q * 0.33 + 0.03 * k * s * q, -0.05), 0.075, '#efe8d6', 8, hi=60) for q in (-1, 1) for k in (0,)]
    skull(T, (0.02, 2.05, 0.03), 0.84, '#f6f0e0'); [stone(T, (math.cos(a) * 0.24, 0.05, math.sin(a) * 0.24), (0.26, 0.18, 0.22), '#7a7068', ry=a * 57, skip='y', crook=0.08) for a in (0.4, 2.3, 4.4)]
    pole(T, (-0.46, 1.46, 0.02), (0.46, 1.44, 0.02), 0.052, '#7a5636', n=5); hang(T, 0.50, 0.86, 1.46, 0.085, '#d2342c', 0.03, ragged=0.16, lo=(4, 2)); hoop_(T, 1.45, 0.105, 0.10, ROPE, 0.02, 6)
@thing('forkPost', 60, a='#8a6238')
def _(T): turned_(T, [(0, 0.10), (2.04, 0.082), (2.14, 0.03)], '#8a6238', 6, cap=True, layer='toon', role='a'); crag(T, (0, 0.10, 0), (0.42, 0.20, 0.40), '#8b8478', 26, seed=3)
@thing('forkArrow', 44, on='air', a='#c89a5a')
def _(T):
    with T.at(0, 1.62, 0, ry=-90): slab(T, [(-0.10, -0.17), (0.55, -0.18), (0.86, 0.0), (0.55, 0.18), (-0.13, 0.16), (-0.07, 0.01)], 0.09, 0.18, '#c89a5a', 'toon', 'a'); slab(T, [(0.0, 0.015), (0.42, 0.010), (0.42, 0.065), (0.0, 0.07)], 0.10, 0.20, '#3a2a1e', back=True, skin=None)
@thing('forkSkull', 90, on='air')
def _(T): skull(T, (0, 2.28, 0.0), 0.50, '#f2ead8')
@thing('cageRoof', 44, on='air', a='#7a4c2c')
def _(T): [bar(T, (-0.5, 0.0, -0.5 + (i + 0.5) / 4), (0.5, 0.0, -0.5 + (i + 0.5) / 4), 0.240, 1.0, '#7a4c2c', role='a', layer='toon', r=0.02, crook=0.010, tone=(1.0, 0.88, 1.08, 0.94)[i], skip='y') for i in range(4)]
@thing('oreStone', 100, a='#8c8a86')
def _(T): crag(T, (0, 0.42, 0), (0.82, 0.62, 0.70), '#8c8a86', 48, 'a', 11); crag(T, (0.40, 0.20, 0.18), (0.42, 0.30, 0.38), '#7a7874', 22, seed=5); crag(T, (-0.62, 0.10, 0.38), (0.20, 0.15, 0.18), '#8c8a86', 12, 'a', 9)
@thing('oreLump', 16, on='air', a='#e0a040')
def _(T): crag(T, (0, 0, 0), (1.0, 1.0, 1.0), '#e0a040', 16, 'a', 31)

# ─── The siege's yard ────────────────────────────────────────────────

def tower_(T, x, w, h, c1, c2):
    stone(T, (x, 0.25, 0), (w + 0.16, 0.54, w + 0.16), c2, skip='y', crook=0.012, bevel=0.05); box(T, x - w / 2, 0.45, -w / 2, x + w / 2, h, w / 2, c1, grain='y', skin='stone', skip='xX', layer='toon', crook=0.006, r=0.06); rn = _rng(int(h * 10 + (x > 0) * 3))
    for i in range(6): y = 0.80 + i * (h - 1.1) / 6; s = 1 if i % 2 else -1; stone(T, (x + s * w * 0.22, y, w / 2 - 0.005), (w * rn.uniform(0.34, 0.50), 0.30, 0.10), c1 if i % 3 else c2, layer='flat', crook=0.03, tone=rn.uniform(0.92, 1.12), skip='z')
    stone(T, (x, h - 0.02, 0), (w + 0.12, 0.26, w + 0.12), c2, crook=0.010, bevel=0.04)
@thing('siegeGate', 620)
def _(T):
    for s in (-1, 1):
        tower_(T, s * 2.32, 1.30, 4.92, SROCK, SROCK2); [stone(T, (s * 2.32 + dx, 5.26, 0.22), (0.44, 0.48, 0.50), SROCK2, skip='y', crook=0.03) for dx in (-0.39, 0.39)]
        for i in range(4): x = s * (0.24 + i * 0.395); bar(T, (x, 0.03, 0.12), (x, 3.72, 0.12), 0.38, 0.44, ('#6a4a2e', '#57391f', '#74522f', '#614327')[(i + (s > 0)) % 4], (0, 0, 1), layer='toon', skip='xX', crook=0.004)
        for y in (0.7, 1.9, 3.1): box(T, s * 0.83 - 0.76, y - 0.07, 0.30, s * 0.83 + 0.76, y + 0.07, 0.43, HULL_IRON, skin=None, skip='z'); stud(T, *[(s * 0.83 + q * 0.38, y, 0.435) for q in (-1.5, -0.5, 0.5, 1.5)], r=0.035)
        hoop_(T, 0, 0.13, 0.04, IRON_L, 0.03, 8, M=LIE_Z, c=(s * 0.24, 1.55, 0.44)); slab(T, [(s * 2.32 - 0.08, 3.12), (s * 2.32 + 0.08, 3.12), (s * 2.32 + 0.08, 3.58), (s * 2.32, 3.72), (s * 2.32 - 0.08, 3.58)], 0.735, 0.04, '#ffb04a', 'glow', back=False, skin=None, edges=False)
    course(T, 3.74, 4.56, 3.44, 1.0, (0.21, 0.40, 0.60, 0.79), 'fixed', SROCK2, seed=4, cz=0.02)
@thing('siegeBell', 340)
def _(T):
    stone(T, (0, 0.15, 0), (1.36, 0.32, 1.36), SROCK2, skip='y', crook=0.02, bevel=0.05)
    for s in (-1, 1): bar(T, (s * 0.5, 0.28, 0), (s * 0.5, 2.90, 0), 0.20, 0.20, '#6a4a2e', (0, 0, 1), layer='toon', skip='xX'); [bar(T, (s * 0.5, 0.30, z * 0.44), (s * 0.5, 0.98, z * 0.08), 0.11, 0.11, '#57391f', (1, 0, 0), layer='toon', skip='xX') for z in (-1, 1)]; bar(T, (s * 0.47, 2.44, 0), (s * 0.20, 2.88, 0), 0.10, 0.10, '#57391f', (0, 0, 1), layer='toon', skip='xX')
    bar(T, (-0.74, 2.97, 0), (0.74, 2.97, 0), 0.26, 0.21, '#57391f', layer='toon'); turned_(T, [(2.70, 0.05), (2.88, 0.05)], IRON_L, 5, cap=False, skin=None)
    turned_(T, [(2.06, 0.32), (2.06, 0.385), (2.14, 0.35), (2.34, 0.255), (2.58, 0.20), (2.70, 0.09)], '#c8943a', 10, lo=[0, 1, 2, 3, 4, 5], cap=True, layer='toon', skin=None, soft_lo=40); hoop_(T, 2.23, 0.31, 0.05, '#e0b050', 0.015, 10); orb(T, (0, 2.02, 0), 0.085, '#7a5a1e', 10)
@thing('siegePlatform', 130)
def _(T):
    for i, (x, z) in enumerate(((-0.35, -0.35), (0.35, -0.35), (0.35, 0.35), (-0.35, 0.35))): stone(T, (x, 0.20, z), (0.69, 0.44, 0.69), SROCK, crook=0.02, skip='y', tone=(1.0, 0.92, 1.06, 0.96)[i])
    [box(T, -0.60, 0.40, -0.60 + i * 0.30, 0.60, 0.51, -0.31 + i * 0.30, ('#6a4a2e', '#7a5636')[i % 2], layer='toon', skip='y') for i in range(4)]
@thing('cauldron', 330)
def _(T):
    ring_stones(T, 0, 0.27, 0.62, 9, SROCK2, 0.2, 0.0, vary=0.16); disc_(T, 0.13, 0.46, '#2e2624', 9); [crag(T, (x, 0.16, z), (0.13, 0.09, 0.12), '#3a3236', 10, seed=70 + i, layer='flat', hi=200) for i, (x, z) in enumerate(((0.1, 0.12), (-0.16, -0.02), (0.08, -0.18)))]
    for q in range(3): a = q * 2.0944 + 0.5; bent_rod(T, [(math.cos(a) * 0.55, 0.12, math.sin(a) * 0.55), (math.cos(a) * 0.42, 1.50, math.sin(a) * 0.42)], 0.05, HULL_IRON, 4, 'toon', caps=False)
    turned_(T, [(1.14, 0.20), (1.22, 0.36), (1.44, 0.46), (1.62, 0.44), (1.66, 0.52), (1.74, 0.52), (1.74, 0.42), (1.60, 0.38)], '#34302f', 10, lo=[0, 1, 2, 3, 4, 5, 6, 7], cap=True, foot=True, layer='toon', skin=None, capcol='#c8641e', soft_lo=30)
@thing('ballista', 250)
def _(T):
    turned_(T, [(0, 0.22), (0.08, 0.20), (0.10, 0.145), (0.50, 0.135)], '#57391f', 7, cap=False, layer='toon'); hoop_(T, 0.44, 0.15, 0.09, IRON_L, 0.02, 7); bar(T, (0, 0.62, -0.66), (0, 0.62, 0.84), 0.30, 0.25, '#6a4a2e', layer='toon', r=0.03)
    for s in (-1, 1): bar(T, (s * 0.06, 0.73, 0.68), (s * 0.55, 0.74, 0.58), 0.18, 0.16, '#57391f', layer='toon', skip='xX'); bar(T, (s * 0.52, 0.74, 0.60), (s * 0.90, 0.75, 0.34), 0.14, 0.13, '#57391f', layer='toon', taper=0.7, skip='x'); bent_rod(T, [(s * 0.88, 0.76, 0.36), (0, 0.80, -0.34)], 0.014, '#e8dcc0', 3, caps=False)
    box(T, -0.19, 0.50, 0.56, 0.19, 0.86, 0.78, HULL_IRON, skin=None, layer='toon', skip='') ; pole(T, (0, 0.82, -0.48), (0, 0.82, 1.0), 0.036, '#c8b890', 0.036, 5, layer='flat'); chisel(T, [(0, 0.82, 0.98, 0.075), (0, 0.82, 1.24, 0.004)], 4, '#9a9ca6', layer='flat', jag=0.0, foot=True); hoop_(T, 0, 0.12, 0.05, IRON_L, 0.02, 7, M=LIE_X, c=(0.20, 0.62, -0.50))
@thing('siegeRam', 520)
def _(T):
    bar(T, (0, 0.52, -1.15), (0, 0.52, 1.15), 1.08, 0.23, '#57391f', layer='toon'); turned_(T, [(-1.22, 0.22), (1.45, 0.235)], '#6a4a2e', 8, M=LIE_Z, c=(0, 0.95, 0), cap=False, foot=True, layer='toon', capcol='#b08a58'); [hoop_(T, z, 0.235, 0.10, HULL_IRON, 0.02, 8, M=LIE_Z, c=(0, 0.95, 0)) for z in (-0.95, 0.95)]
    chisel(T, [(0, 0.95, 1.40, 0.30), (0, 0.95, 1.62, 0.29), (0, 0.95, 1.84, 0.12)], 7, HULL_IRON, jag=0.02, foot=True)
    for s in (-1, 1):
        for z in (-0.8, 0.8):
            with T.at(s * 0.64, 0.30, z, ry=90): turned_(T, [(-0.06, 0.30), (0.06, 0.30)], '#4a3422', 9, foot=True, cap=True, M=LIE_Z, layer='toon', capcol='#6a4a2e', soft_lo=20); turned_(T, [(-0.09, 0.07), (0.09, 0.07)], HULL_IRON, 6, cap=True, foot=True, M=LIE_Z, skin=None)
        [pole(T, (s * 0.42, 0.60, z), (s * 0.44, 1.38, z), 0.052, '#57391f', n=4) for z in (-0.86, 0.86)]
        def S(u, v): k = u if s > 0 else 1 - u; return np.stack([s * (0.74 - 0.70 * v), 1.30 + 0.70 * v - 0.05 * np.sin(v * 3.14) - 0.05 * (np.abs(np.sin(k * 12)) > 0.6) * (v < 0.02), -0.1 + (0.5 - k) * 2.36], axis=1)
        cloth(T, S, '#8a6440', (28, 12), (4, 2), 0.04, 'toon', uvtone=lambda u, v: 0.90 + 0.12 * np.sin(u * 22) * (1 - v), tone=1.0 if s > 0 else 0.92)
    pole(T, (0, 1.99, -1.32), (0, 1.99, 1.12), 0.06, '#6a4a2e', n=5)

# ─── The besieged gate before the Hollows ────────────────────────────────

@thing('towerFoot', 90)
def _(T):
    for i, (x, z) in enumerate(((-0.8, -0.8), (0.8, -0.8), (0.8, 0.8), (-0.8, 0.8))): stone(T, (x, 0.17, z), (1.60, 0.36, 1.60), '#5b554f', crook=0.018, skip='y', tone=(1.0, 0.90, 1.08, 0.96)[i])
@thing('towerRoof', 150, on='air')
def _(T):
    def S(u, v): a = -u * 2 * math.pi + math.pi / 4; q = np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a))); r = (1.80 * (1 - v) + 0.10 * v) / q; return np.stack([r * np.cos(a), -0.58 + 1.18 * v - 0.10 * np.sin(v * 3.14) - 0.09 * (np.sin(a * 6) > 0.2) * (v < 0.02), r * np.sin(a)], axis=1)
    cloth(T, S, '#9a7a52', (64, 12), (16, 2), 0.05, 'toon', both=True, uvtone=lambda u, v: 0.88 + 0.14 * (np.abs(((u * 8) % 1) - 0.5) > 0.08), soft_lo=30); turned_(T, [(0.52, 0.16), (0.74, 0.04)], OAK2, 6, cap=True, layer='toon')
@thing('towerFlag', 60, on='air')
def _(T): hang(T, 0.72, -0.22, 0.24, 0.0, '#4a8a3a', 0.36, ragged=0.14, lo=(4, 1), thick=0.03)
@thing('towerRail', 60, on='air')
def _(T): [bar(T, (-1.5, y, 0), (1.5, y + d, 0), 0.10, 0.17, OAK3, layer='toon', tone=t) for y, d, t in ((-0.22, 0.02, 0.94), (0.04, -0.02, 1.05), (0.29, 0.01, 1.0))]; [bar(T, (x, -0.38, -0.07), (x, 0.42, -0.07), 0.13, 0.07, OAK2, (0, 0, 1), skip='x') for x in (-1.2, 0, 1.2)]
@thing('towerDeck', 100, on='air')
def _(T): [bar(T, (-1.6, 0.03, -1.6 + (i + 0.5) * 0.533), (1.6, 0.03, -1.6 + (i + 0.5) * 0.533), 0.515, 0.20, (OAK, OAK3)[i % 2], layer='toon', skip='y') for i in range(6)]; [bar(T, (x, -0.10, -1.55), (x, -0.10, 1.55), 0.18, 0.10, OAK2, skip='Y') for x in (-1.1, 1.1)]
@thing('wreckBeam', 40, on='air')
def _(T): bar(T, (0, -0.62, 0), (0, 0.55, 0), 0.22, 0.20, OAK2, (0, 0, 1), layer='toon', skip='X'); splinter(T, (0.03, 0.50, 0.02), (0.06, 0.88, 0.03), 0.11, OAK3, 3, 'toon', seed=2)
@thing('caveArch', 520)
def _(T):
    for s in (-1, 1):
        tower_(T, s * 4.9, 1.5, 4.5, '#77706a', '#5b554f'); pole(T, (s * 3.95, 0, 0.95), (s * 3.95, 2.0, 0.95), 0.055, OAK2, n=5); hoop_(T, 1.93, 0.07, 0.14, HULL_IRON, 0.03, 6, c=(s * 3.95, 0, 0.95))
        chisel(T, [(s * 3.95, 1.98, 0.95, 0.12), (s * 3.97, 2.14, 0.95, 0.19), (s * 3.93, 2.50, 0.95, 0.004)], 6, '#ffb02a', layer='glow', jag=0.12, seed=3 + s); crag(T, (s * 3.9, 0.14, 0.55), (0.34, 0.26, 0.30), '#5b554f', 16, seed=30 + s)
    course(T, 4.50, 5.55, 11.6, 1.7, (0.14, 0.27, 0.42, 0.58, 0.73, 0.86), 'fixed', '#5b554f', seed=9, crook=0.016); box(T, -4.0, 0.0, -0.61, 4.0, 4.5, -0.49, '#0b0907', skin=None, layer='flat', skip='yYxXz')
@thing('lintelBeam', 130, on='air')
def _(T):
    bar(T, (-4.2, 0.10, 0), (4.2, 0.10, 0), 0.78, 0.62, OAK, layer='toon', r=0.05, deep=0.02, crook=0.012); [box(T, x - 0.10, -0.24, -0.42, x + 0.10, 0.44, 0.42, HULL_IRON, skin=None, crook=0.002) for x in (-2.6, 2.6)]
    hang(T, 1.50, -1.18, -0.10, 0.44, '#b0302c', 0, ragged=0.18, lo=(4, 1)); skull(T, (0, -0.52, 0.40), 0.56, '#d8cfae')
@thing('catapult', 520)
def _(T):
    for x in (-0.95, 0.95): bar(T, (x, 0.62, -1.5), (x, 0.62, 1.5), 0.30, 0.30, OAK2, layer='toon')
    [bar(T, (-0.95, 0.62, z), (0.95, 0.62, z), 0.28, 0.24, OAK, layer='toon', skip='xX') for z in (-1.2, 0.2, 1.25)]
    for s in (-1, 1): bar(T, (s * 0.9, 0.70, 0.2), (s * 0.9, 2.16, 0.2), 0.28, 0.28, OAK, (0, 0, 1), layer='toon', skip='x'); [bar(T, (s * 0.9, 0.75, z), (s * 0.9, 1.68, 0.2 + 0.1 * (1 if z > 0 else -1)), 0.15, 0.15, OAK3, (1, 0, 0), layer='toon', skip='xX') for z in (-0.95, 1.2)]
    bar(T, (-1.12, 2.1, 0.2), (1.12, 2.1, 0.2), 0.26, 0.23, OAK3, layer='toon'); turned_(T, [(-0.9, 0.11), (0.9, 0.11)], OAK3, 6, M=LIE_X, c=(0, 0.95, 1.2), cap=False, layer='toon'); [hoop_(T, x, 0.13, 0.10, ROPE, 0.02, 6, M=LIE_X, c=(0, 0.95, 1.2)) for x in (-0.3, 0, 0.3)]
    for s in (-1, 1):
        for z in (-0.9, 0.9):
            with T.at(s * 1.24, 0.5, z, ry=90): turned_(T, [(-0.10, 0.50), (0.10, 0.50)], '#4a3422', 10, foot=True, cap=True, M=LIE_Z, layer='toon', capcol='#6a4a2e', soft_lo=20); turned_(T, [(-0.14, 0.11), (0.14, 0.11)], HULL_IRON, 6, cap=True, foot=True, M=LIE_Z, skin=None)
@thing('catapultArm', 170, on='air')
def _(T):
    bar(T, (0, 0, 0.72), (0, 0, -2.45), 0.24, 0.26, OAK3, layer='toon', r=0.03, taper=0.75); turned_(T, [(-0.10, 0.22), (0.06, 0.40), (0.24, 0.45), (0.24, 0.36), (0.10, 0.24)], '#6a4a2e', 9, lo=[0, 1, 2, 3, 4], c=(0, 0.06, -2.58), cap=True, foot=True, layer='toon', soft_lo=30); hoop_(T, 0.20, 0.445, 0.06, IRON_L, 0.015, 9, c=(0, 0.06, -2.58))
    stone(T, (0, 0, 0.78), (0.54, 0.54, 0.52), '#4a4440', crook=0.05, bevel=0.05); [box(T, -0.285, -0.285, z - 0.035, 0.285, 0.285, z + 0.035, IRON_L, skin=None, skip='zZ') for z in (0.62, 0.94)]
@thing('leverPost', 120)
def _(T):
    stone(T, (0, 0.10, 0), (0.50, 0.22, 0.50), '#5b554f', skip='y', crook=0.03, bevel=0.03); bent_rod(T, [(0, 0.16, 0, 0.066), (0, 1.16, 0.32, 0.052)], 0.06, HULL_IRON, 5, 'toon'); orb(T, (0, 1.243, 0.347), 0.145, '#c83a34', 20, layer='toon'); [box(T, s * 0.13 - 0.03, 0.18, -0.12, s * 0.13 + 0.03, 0.42, 0.16, IRON_L, skin=None, skip='y') for s in (-1, 1)]
@thing('ramFrame', 520)
def _(T):
    for s in (-1, 1): bar(T, (s * 0.60, 0.55, -1.45), (s * 0.60, 0.55, 1.45), 0.24, 0.24, OAK2, layer='toon'); [bar(T, (s * 0.78, 0.86 + i * 0.29, -1.25), (s * 0.78, 0.86 + i * 0.29, 1.25), 0.08, 0.28, (OAK3, OAK)[i % 2], layer='toon') for i in range(3)]; [bar(T, (s * 0.66, 0.60, z), (s * 0.42, 2.44, z), 0.14, 0.14, OAK, (0, 0, 1), layer='toon', skip='xX') for z in (-0.55, 0.55)]
    [bar(T, (-0.58, 0.54, z), (0.58, 0.54, z), 0.20, 0.18, OAK2, skip='xX') for z in (-1.2, 1.2)]; [bar(T, (-0.60, 2.42, z), (0.60, 2.42, z), 0.16, 0.16, OAK, layer='toon') for z in (-0.55, 0.55)]; bar(T, (0, 2.50, -0.75), (0, 2.50, 0.75), 0.14, 0.13, OAK2, layer='toon'); pole(T, (-0.72, 1.0, -1.47), (0.72, 1.0, -1.47), 0.055, OAK, n=5); [bar(T, (s * 0.55, 0.60, -1.36), (s * 0.55, 1.0, -1.46), 0.09, 0.09, OAK2, (1, 0, 0), skip='xX') for s in (-1, 1)]
    for s in (-1, 1):
        for z in (-0.95, 0.95):
            with T.at(s * 0.90, 0.34, z, ry=90): turned_(T, [(-0.07, 0.34), (0.07, 0.34)], '#4a3422', 9, foot=True, cap=True, M=LIE_Z, layer='toon', capcol='#6a4a2e', soft_lo=20); turned_(T, [(-0.10, 0.08), (0.10, 0.08)], HULL_IRON, 6, cap=True, foot=True, M=LIE_Z, skin=None)
@thing('ramLog', 150, on='air')
def _(T):
    turned_(T, [(-1.35, 0.20), (1.55, 0.215)], OAK, 8, M=LIE_Z, c=(0, -1.0, 0), cap=False, foot=True, layer='toon', capcol='#b08a58'); [hoop_(T, z, 0.215, 0.10, HULL_IRON, 0.02, 8, M=LIE_Z, c=(0, -1.0, 0)) for z in (-0.45, 0.65)]; [bent_rod(T, [(0, -0.80, z), (0, 0.10, z)], 0.028, IRON_L, 3, caps=False) for z in (-0.45, 0.65)]
    chisel(T, [(0, -1.0, 1.50, 0.27), (0, -1.0, 1.74, 0.31), (0, -1.0, 2.02, 0.15)], 7, HULL_IRON, jag=0.02, foot=True)
@thing('rebelBanner', 240)
def _(T):
    pole(T, (0, 0, 0), (0, 3.20, 0), 0.055, OAK2, n=5); orb(T, (0, 3.25, 0), 0.095, '#e8b73a', 16); pole(T, (-0.05, 3.10, 0), (1.10, 3.12, 0), 0.035, OAK2, n=4); hang(T, 1.0, 1.86, 3.12, 0.0, '#b0302c', 0.56, ragged=0.14, lo=(4, 3), wave=0.02, thick=0.04)
    slab(T, [(0.30, 2.31), (0.80, 2.31), (0.86, 2.72), (0.69, 2.54), (0.55, 2.78), (0.41, 2.54), (0.24, 2.72)], 0.075, 0.05, '#e8b73a', back=False, skin=None)
    with T.at(0.55, 2.50, 0, rz=36): slab(T, [(-0.56, -0.05), (0.56, -0.05), (0.56, 0.05), (-0.56, 0.05)], 0.105, 0.03, '#16110f', back=False, skin=None)
@thing('shotStone', 44, on='air', a='#8a847c')
def _(T): crag(T, (0, 0, 0), (1.0, 1.0, 1.0), '#8a847c', 44, 'a', 3)

# ─── The colosseum, the chain gang, the thieves' cave ────────────────────────

@thing('sandCatapult', 400)
def _(T):
    for s in (-1, 1): bar(T, (s * 0.75, 0.20, -1.2), (s * 0.75, 0.20, 1.2), 0.21, 0.20, '#5a3c22', layer='toon'); bar(T, (s * 0.6, 0.30, 0.1), (s * 0.6, 1.58, 0.1), 0.20, 0.20, '#7a5230', (0, 0, 1), layer='toon', skip='x'); [bar(T, (s * 0.6, 0.36, z), (s * 0.6, 1.12, 0.1 + 0.06 * (1 if z > 0 else -1)), 0.11, 0.12, '#5a3c22', (1, 0, 0), layer='toon', skip='xX') for z in (-0.66, 0.86)]; hoop_(T, 1.45, 0.155, 0.13, IRON_L, 0.012, 4, c=(s * 0.6, 0, 0.1))
    [bar(T, (-0.85, 0.36, z), (0.85, 0.36, z), 0.19, 0.17, '#7a5230', layer='toon') for z in (-0.8, 0.8)]; turned_(T, [(-0.88, 0.07), (0.88, 0.07)], IRON_L, 6, M=LIE_X, c=(0, 1.45, 0.1), cap=True, foot=True, skin=None)
    for i, (x, y, z, r) in enumerate(((1.25, 0.20, 0.70, 0.22), (1.50, 0.19, 0.40, 0.20), (1.35, 0.50, 0.55, 0.20))): crag(T, (x, y, z), r, '#8f8a82', 20, seed=60 + i)
@thing('sandArm', 200, on='air')
def _(T):
    bar(T, (0, 0, 0.75), (0, 0, -1.55), 0.17, 0.17, '#7a5230', layer='toon', taper=0.8); stone(T, (0, -0.10, 0.80), (0.60, 0.50, 0.60), '#8f8a82', crook=0.04, bevel=0.05); box(T, -0.315, -0.365, 0.74, 0.315, 0.165, 0.86, IRON_L, skin=None, skip='zZ')
    [box(T, -0.30 + i * 0.20, -0.03, -1.75, -0.105 + i * 0.20, 0.07, -1.15, '#5a3c22', layer='toon', skip='y') for i in range(3)]; bar(T, (-0.33, 0.14, -1.75), (0.33, 0.14, -1.75), 0.08, 0.22, '#7a5230', layer='toon'); [bar(T, (s * 0.30, 0.14, -1.72), (s * 0.30, 0.14, -1.18), 0.08, 0.20, '#7a5230', layer='toon', skip='x') for s in (-1, 1)]
@thing('chainPost', 120)
def _(T):
    stone(T, (0, 0.08, 0), (0.58, 0.18, 0.58), '#5b554f', skip='y', crook=0.04, bevel=0.03); turned_(T, [(0.12, 0.145), (1.24, 0.12), (1.34, 0.07)], OAK, 7, cap=True, layer='toon', capcol='#b08a58')
@thing('digHeap', 260)
def _(T):
    crag(T, (0, 0.12, 0), (0.71, 0.39, 0.62), '#77706a', 40, seed=80); crag(T, (0.42, 0.14, 0.30), (0.40, 0.28, 0.36), '#5b554f', 26, seed=81); crag(T, (-0.40, 0.10, -0.30), (0.34, 0.24, 0.34), '#5b554f', 22, seed=82); crag(T, (0.10, 0.50, -0.10), (0.20, 0.16, 0.20), '#d08a3a', 14, seed=83); crag(T, (-0.24, 0.40, 0.24), 0.11, '#d08a3a', 12, seed=84)
    for x, z, l in ((-0.55, 0.55, -1), (0.62, 0.50, 1)):
        a, b = np.array([x - l * 0.16, 0.08, z + 0.24]), np.array([x + l * 0.20, 1.10, z - 0.02]); pole(T, a, b, 0.036, OAK, 0.034, 5); o = a + (b - a) * 0.93
        for q in (-1, 1): splinter(T, o, o + np.array([q * 0.32, -0.10 - 0.02 * q, 0.10 * q]), 0.055, IRON_L, 4, 'toon')
@thing('caveBarrel', 150)
def _(T): barrel_(T, 1.48)
@thing('caveBrazier', 300)
def _(T):
    stone(T, (0, 0.14, 0), (0.76, 0.30, 0.76), '#6a6258', skip='y', crook=0.02, bevel=0.04); stone(T, (0, 0.35, 0), (0.56, 0.15, 0.56), '#7a7064', skip='y', crook=0.02); turned_(T, [(0.40, 0.10), (0.62, 0.06), (0.94, 0.09)], HULL_IRON, 6, cap=False, layer='toon', skin=None)
    for k in range(3): a = k * 2.0944 + 0.4; bent_rod(T, [(math.cos(a) * 0.26, 0.42, math.sin(a) * 0.26), (math.cos(a) * 0.17, 0.74, math.sin(a) * 0.17), (math.cos(a) * 0.40, 1.10, math.sin(a) * 0.40)], 0.034, HULL_IRON, 4, 'toon', caps=False)
    turned_(T, [(0.92, 0.18), (1.05, 0.38), (1.20, 0.45), (1.27, 0.47), (1.27, 0.38), (1.17, 0.34)], '#46424a', 10, lo=[0, 1, 2, 3, 4, 5], foot=True, cap=True, layer='toon', skin=None, capcol='#3a2622', soft_lo=30); [crag(T, (x, 1.20, z), (0.13, 0.09, 0.12), ('#c84a1e', '#3a2a28')[i % 2], 10, seed=95 + i, layer='flat', hi=200) for i, (x, z) in enumerate(((0.12, 0.10), (-0.14, 0.08), (0.02, -0.16)))]

# ─── The colosseum's crowd: a few hundred of them, so each is a figure of some two hundred triangles ───
# Coat (a), skin (b) and hair (c) are painted by the seat; `up`: an arm in the air.

def fan_(T, kind, up):
    C, K, H, D = '#4a8ad8', '#f0c8a0', '#7a4a2a', '#4a3a34'
    if kind == 'f': turned_(T, [(0.02, 0.235), (0.44, 0.165), (0.60, 0.150), (0.84, 0.120)], C, 7, cap=False, layer='toon', role='a', skin=None, soft_lo=50, sx=1.08, tone=lambda P, N: 0.92 + 0.10 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 7) * (P[:, 1] < 0.42))
    else:
        for s in (-1, 1): bar(T, (s * 0.105, 0.0, 0.01), (s * 0.095, 0.44, 0), 0.150, 0.160, D, (0, 0, 1), layer='toon', skin=None, skip='xX', crook=0.004, r=0.03)
        for s in (-1, 1): box(T, s * 0.108 - 0.085, 0.0, -0.09, s * 0.108 + 0.085, 0.10, 0.17, '#33241c', skin=None, skip='y', crook=0.004, r=0.03, layer='toon')
        turned_(T, [(0.34, 0.205), (0.58, 0.180), (0.84, 0.130)], C, 7, cap=False, foot=True, layer='toon', role='a', skin=None, soft_lo=50, sx=1.10)
    hoop_(T, 0.50, 0.170 if kind == 'f' else 0.192, 0.055, '#5a3a22', 0.010, 7, sx=1.09)
    for s in (-1, 1):
        a = np.array((s * 0.165, 0.78, 0.0)); b = np.array((s * 0.31, 1.00, 0.10) if up and s > 0 else (s * 0.300, 0.60, 0.05)); c = np.array((s * 0.36, 1.27, 0.12) if up and s > 0 else (s * 0.305, 0.44, 0.10))
        bar(T, a, b, 0.115, 0.115, C, (0, 0, 1), layer='toon', role='a', skin=None, skip='xX', crook=0.003, r=0.03, tone=1.06); bar(T, b, c, 0.100, 0.100, K, (0, 0, 1), layer='toon', role='b', skin=None, skip='x', crook=0.003, r=0.03)
    # The head: a face, eyes, a mouth (open in a cheer) and the hair over it.
    turned_(T, [(0.80, 0.13), (0.92, 0.285), (1.14, 0.315), (1.34, 0.235)], K, 8, cap=False, foot=True, layer='toon', role='b', skin=None, soft_lo=50)
    for s in (-1, 1): slab_eye(T, s * 0.105, 1.115, 0.305, 0.034, 0.058, '#1e1a22')
    slab_eye(T, 0, 0.99, 0.302, 0.05 if up else 0.038, 0.034 if up else 0.010, '#7a2e2a')
    if kind == 'h':
        turned_(T, [(1.250, 0.330), (1.275, 0.45), (1.30, 0.225), (1.50, 0.150)], '#d8b050', 8, cap=True, layer='toon', skin=None, soft_lo=30); hoop_(T, 1.33, 0.222, 0.06, '#a8442e', 0.008, 8)
        with T.at(0, 0, -0.045): turned_(T, [(0.98, 0.270), (1.27, 0.315)], H, 8, cap=False, layer='toon', role='c', skin=None, soft_lo=50)
        return
    # Hair: a cap set back from the face, its fringe in front.
    with T.at(0, 0, -0.055): turned_(T, [(0.90 if kind == 'f' else 0.98, 0.290), (1.16, 0.342), (1.38, 0.280), (1.52, 0.10)], H, 8, cap=True, layer='toon', role='c', skin=None, soft_lo=46, tone=lambda P, N: 0.92 + 0.12 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 9))
    with T.at(0, 1.295, 0.225, rx=-24): box(T, -0.170, -0.050, -0.09, 0.170, 0.065, 0.045, H, role='c', skin=None, skip='zy', crook=0.012, r=0.03, layer='toon', tone=1.08)
    if kind == 'f': orb(T, (0, 1.50, -0.16), 0.125, H, 16, layer='toon', role='c')
def slab_eye(T, x, y, z, w, h, col):
    slab(T, [(x - w, y), (x, y - h), (x + w, y), (x, y + h)], z + 0.012, 0.012, col, back=False, edges=False, skin=None)
for fan_kind, fan_n in (('m', 300), ('f', 300), ('h', 300)):
    for fan_up in (False, True): thing(f"fan{fan_kind.upper()}{'Up' if fan_up else ''}", fan_n, on='air', reach=0.35, a='#4a8ad8', b='#f0c8a0', c='#7a4a2a')(lambda T, k=fan_kind, u=fan_up: fan_(T, k, u))
