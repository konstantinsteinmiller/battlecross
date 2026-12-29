import { monsterAt } from './logic'
import { blend, readFigure, type Figure, type FigureData, type FigureName } from './figures'
import figures from './figures.json'
import { AGAIN, BAR_WIDE, BAR_Y, DYING, FAR, FEET, IMPACT, JOLT, LINE, MONSTER_X, PITCH, REST, SWAY, VIEW, WIDE, breath, heroAt, monsterMove, type Between } from './stage'

/**
 * The mini-game itself: the figures, the drawer, the fight. It touches no page: it is given a canvas and says what happens (`Said`), so it
 * runs just as well on a worker of its own (`index.ts`), where the game's start-up cannot hold up a blow.
 *
 *   · nothing here waits: the shader compiles beside the rest (a cold driver takes a second for it), the figures are read in short steps;
 *   · a blow is drawn as often as the screen can show it; standing about, breathing, gets 12 pictures a second, 8 while its thread is busy;
 *   · where a picture costs too much a blow gets half as many, and if that does not help the game asks to leave.
 */
/** Milliseconds of script a picture may cost, on average over so many of them, before the mini-game gives way: half the pictures, then none. */
const TOO_SLOW = 7
const JUDGED = 24
/** Seconds between two pictures: in a blow (a 120 Hz screen gets every other), in a blow on a slow device, idle, idle on a busy thread. */
const LIVELY = 0.011
const HALF = 0.031
const IDLE = 0.08
const BUSY = 0.12

const SKIN_VS = `attribute vec3 p,n,s,b,c;uniform vec4 m[75];uniform vec4 u,r;uniform vec3 k;uniform float i;varying vec3 C,N;
vec3 B(float f,vec4 v){int j=int(f)*3;return vec3(dot(m[j],v),dot(m[j+1],v),dot(m[j+2],v));}
vec3 S(vec4 v){return mix(B(b.x,v),B(b.y,v),b.z);}
mat2 R(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){vec3 q=S(vec4(p,1.))+S(vec4(s,0.))*i,o=S(vec4(n,0.));q*=u.z;q.xy=R(r.z)*q.xy;o.xy=R(r.z)*o.xy;q.x+=u.x;
q.xz=R(-r.x)*q.xz;o.xz=R(-r.x)*o.xz;q.y-=.7;q.yz=R(r.y)*q.yz;o.yz=R(r.y)*o.yz;q.y+=.7;
float z=k.x-q.z;gl_Position=vec4((q.x+r.w)*k.x/k.y*${(1 / WIDE).toFixed(4)},(q.y-k.z)*k.x/k.y,(z-k.x)*.25*z,z);C=c;N=o;}`
const SKIN_FS = `precision mediump float;varying vec3 C,N;uniform vec3 e;void main(){vec3 n=normalize(N);
vec3 c=C*mix(vec3(.7,.66,.82),vec3(1.12),smoothstep(.1,.16,dot(n,vec3(-.2,.6,.77))));c+=smoothstep(.62,.72,1.-n.z)*smoothstep(0.,.5,n.y)*.16;
gl_FragColor=vec4(mix(mix(c,vec3(1.),e.y),vec3(.06,.047,.1),e.x),1.)*e.z;}`
const FLAT_VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FLAT_FS = 'precision mediump float;uniform vec4 c;void main(){gl_FragColor=vec4(c.rgb,1.)*c.a;}'

type Rgb = readonly [number, number, number]
const INK: Rgb = [0.106, 0.071, 0.188]
const GOLD: Rgb = [1, 0.72, 0.2]
const PALE: Rgb = [1, 0.984, 0.902]
const RED: Rgb = [0.91, 0.263, 0.235]
const DARK: Rgb = [0.29, 0.125, 0.21]

/** A program, its places bound in the order given. */
const program = (gl: WebGLRenderingContext, vs: string, fs: string, places: string): WebGLProgram => {
  const p = gl.createProgram()!
  for (const [kind, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(kind)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(p, s)
  }
  ;[...places].forEach((n, i) => gl.bindAttribLocation(p, i, n))
  gl.linkProgram(p)
  return p
}

/** What the game tells whoever holds it: the graphics chip's name (answered with `false`: not on that one), no way to draw here, first
 *  picture made, better go, context lost. */
export type Said = { gpu: string } | 'no' | 'up' | 'leave' | 'gone'
export interface Start { start: number, calm: boolean, smooth: boolean, w: number, h: number }
export interface Play { tap: () => void, size: (w: number, h: number) => void, stop: () => void }

/** Read once a page: a journey's screen shows the same figures again. */
const read = new Map<FigureName, Figure>()
const figure = (n: FigureName): Figure => {
  let f = read.get(n)
  if (!f) { f = readFigure((figures as unknown as Record<FigureName, FigureData>)[n]); read.set(n, f) }
  return f
}

export const play = (canvas: HTMLCanvasElement | OffscreenCanvas, o: Start, say: (what: Said) => unknown): Play => {
  let gl!: WebGLRenderingContext
  let over = false
  const { calm } = o

  let n = o.start
  let mon = monsterAt(n)
  let hp = mon.hp
  let shown = 1 // what the life bar shows, following hp
  let t = 0
  let blowAt = -9
  let from = 0 // the pose a new blow starts out of
  let struck = true
  let owed = 0 // taps not yet paid out as damage
  let hitAt = -9
  let deadAt = -9
  let bornAt = -9
  let raf = 0
  let step: ReturnType<typeof setTimeout> | undefined
  let last = 0
  let acc = 0
  let due = false // a tap wants its picture now
  let pace = 0.016
  let cost = 0
  let pictures = 0
  let light = false // half the pictures

  let skin: WebGLProgram, flat: WebGLProgram
  let place: Record<'m' | 'u' | 'r' | 'k' | 'i' | 'e' | 'c', WebGLUniformLocation | null>
  let loose: WebGLBuffer
  const loaded = new Map<FigureName, { buffer: WebGLBuffer, bones: Float32Array, f: Figure }>()
  const load = (name: FigureName) => {
    let l = loaded.get(name)
    if (!l) {
      const f = figure(name)
      l = { f, buffer: gl.createBuffer()!, bones: new Float32Array(f.bones * 12) }
      gl.bindBuffer(gl.ARRAY_BUFFER, l.buffer)
      gl.bufferData(gl.ARRAY_BUFFER, f.corners, gl.STATIC_DRAW)
      loaded.set(name, l)
    }
    return l
  }

  const drawFigure = (name: FigureName, pose: Between, at: { x: number, size?: number, lean?: number, white?: number, alpha?: number, cam: number, shake: number }): void => {
    const { f, buffer, bones } = load(name)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 60, i * 12) }
    gl.uniform4fv(place.m, blend(f.poses[pose[0]]!, f.poses[pose[1]]!, pose[2], bones))
    gl.uniform4f(place.u, at.x, 0, at.size ?? 1, 0)
    gl.uniform4f(place.r, at.cam, PITCH, at.lean ?? 0, at.shake)
    gl.uniform3f(place.k, FAR, VIEW / 2, VIEW * (0.5 - FEET))
    // The ink: the same figure a little fatter, seen from behind; then the figure itself.
    for (const ink of [1, 0]) {
      gl.cullFace(ink ? gl.FRONT : gl.BACK)
      gl.uniform1f(place.i, ink * LINE)
      gl.uniform3f(place.e, ink, at.white ?? 0, at.alpha ?? 1)
      gl.drawArrays(gl.TRIANGLES, 0, f.count)
    }
  }
  /** A flat shape over the figures, in the stage's metres (0 is the middle, up from the feet). */
  const drawFlat = (points: number[], [r, g, b]: Rgb, a: number, mode: number = gl.TRIANGLE_FAN): void => {
    const xy = new Float32Array(points)
    for (let i = 0; i < xy.length; i += 2) { xy[i]! *= 2 / VIEW / WIDE; xy[i + 1] = (xy[i + 1]! / VIEW + FEET) * 2 - 1 }
    gl.bufferData(gl.ARRAY_BUFFER, xy, gl.DYNAMIC_DRAW)
    gl.uniform4f(place.c, r, g, b, a)
    gl.drawArrays(mode, 0, xy.length / 2)
  }
  const pill = (x: number, y: number, w: number, h: number): number[] => {
    const out: number[] = []
    for (let i = 0; i < 18; i++) { const a = (i / 17) * Math.PI * 2 - Math.PI / 2, right = i < 9; out.push((right ? x + w - h / 2 : x + h / 2) + Math.cos(a) * h / 2, y + Math.sin(a) * h / 2) }
    return out
  }

  const draw = (): void => {
    const since = t - blowAt
    const hurt = t - hitAt
    const dead = t - deadAt
    const hero = heroAt(t, since, from)
    const m = monsterMove(hurt, dead, t - bornAt)
    const cam = calm ? 0 : Math.sin(t * 0.7) * SWAY + m.back * JOLT
    const shake = hurt < 0.18 && !calm ? Math.sin(hurt * 90) * (1 - hurt / 0.18) * 0.03 : 0

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.useProgram(skin)
    drawFigure(mon.kind, breath(t + 0.67), { x: m.x, size: m.size, lean: m.lean, white: m.white, alpha: m.alpha, cam, shake })
    drawFigure('hero', hero.pose, { x: hero.x, cam, shake })

    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.CULL_FACE)
    gl.useProgram(flat)
    gl.bindBuffer(gl.ARRAY_BUFFER, loose)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    // The blade's path, then the spark where it lands: ink, gold, pale.
    if (since > IMPACT - 0.03 && since < IMPACT + 0.14) {
      const k = (since - IMPACT + 0.03) / 0.17
      for (const [wide, c] of [[0.16, INK], [0.12, GOLD], [0.06, PALE]] as const) {
        const band: number[] = []
        for (let i = 0; i <= 14; i++) {
          const a = 1.5 - k * 1.2 - (i / 14) * 1.4, w = wide * (1 - k * 0.6) * Math.sin((i / 14) * Math.PI) / 2
          for (const r of [0.66 - w, 0.66 + w]) band.push(hero.x + 0.2 + Math.cos(a) * r, 0.66 + Math.sin(a) * r * 0.62)
        }
        drawFlat(band, c, 1 - k * k, gl.TRIANGLE_STRIP)
      }
    }
    if (hurt < 0.26) {
      const k = hurt / 0.26
      for (const [r, c] of [[0.42, INK], [0.36, GOLD], [0.2, PALE]] as const) {
        const star = [MONSTER_X - 0.12, 0.72]
        for (let i = 0; i <= 16; i++) { const R = r * (i % 2 ? 0.38 : 1) * (0.5 + k * 0.8) * (1 - k * k * 0.7), a = i * Math.PI / 8 + 0.2; star.push(MONSTER_X - 0.12 + Math.cos(a) * R, 0.72 + Math.sin(a) * R) }
        drawFlat(star, c, 1)
      }
    }
    if (dead >= DYING) {
      const y = BAR_Y[mon.kind], w = BAR_WIDE, x = MONSTER_X - w / 2
      drawFlat(pill(x - 0.035, y, w + 0.07, 0.17), INK, 1)
      drawFlat(pill(x, y, w, 0.1), DARK, 1)
      if (shown > 0.02) drawFlat(pill(x, y, Math.max(0.1, w * shown), 0.1), RED, 1)
    }
  }

  const advance = (d: number): void => {
    t += d
    if (!struck && t - blowAt >= IMPACT) {
      struck = true
      hp -= owed
      owed = 0
      hitAt = t
      if (hp <= 0) deadAt = t
    }
    // Taps that came while the blade was already through the monster: the next blow.
    if (struck && owed && hp > 0 && t - blowAt >= AGAIN) swing()
    if (hp <= 0 && t - deadAt >= DYING) { mon = monsterAt(++n); hp = mon.hp; owed = 0; shown = 1; bornAt = t; deadAt = -9 }
    shown += (Math.max(0, hp) / mon.hp - shown) * Math.min(1, d * 14)
  }
  const swing = (): void => {
    from = t - blowAt < 0.5 ? 9 : 0
    blowAt = t
    struck = false
  }
  const tap = (): void => {
    if (over || !raf || hp <= 0) return
    // The time since the last picture is the breath's, not the blow's: a blow begins at its beginning.
    advance(acc)
    acc = 0
    if (hp <= 0) return
    owed++
    if (t - blowAt >= AGAIN) { swing(); due = true }
    // Somebody plays: the second monster will be wanted.
    if (!loaded.has('treant')) step = setTimeout(() => { if (!over) load('treant') }, 60)
  }

  const lively = (): boolean => t - blowAt < REST || t - deadAt < DYING || t - bornAt < 0.3 || Math.abs(shown - Math.max(0, hp) / mon.hp) > 0.01
  const loop = (now: number): void => {
    raf = requestAnimationFrame(loop)
    // (A thread that stood still for longer than this goes on from where it was.)
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000))
    last = now
    acc += dt
    // How long a frame takes here just now: long, when the game's own start is at work on the same thread.
    pace += (dt - pace) * 0.1
    if (!due && acc < (lively() ? light ? HALF : LIVELY : pace > 0.04 ? BUSY : IDLE)) return
    due = false
    const began = performance.now()
    advance(acc)
    acc = 0
    draw()
    cost += performance.now() - began
    if (++pictures < JUDGED) return
    if (cost / pictures > TOO_SLOW) { if (light) say('leave'); else light = true }
    pictures = cost = 0
  }

  /** Whether the shader is ready, asked without waiting for it (`COMPLETION_STATUS_KHR`); a browser that cannot say gets a moment. */
  let beside: unknown = null
  let patience = 4
  const compiled = (): boolean => (beside ? [skin, flat].every(p => gl.getProgramParameter(p, 0x91B1)) : --patience < 0)

  // Made in short steps, so that a page it shares its thread with gets its turns in between. A step that says no is asked again.
  const steps: (() => boolean | void)[] = [
    () => {
      // `failIfMajorPerformanceCaveat` is the browser's own word for "no graphics chip, all on the processor".
      let c: WebGLRenderingContext | null = null
      try { c = canvas.getContext('webgl', { alpha: true, antialias: o.smooth, failIfMajorPerformanceCaveat: true }) as WebGLRenderingContext | null } catch { /* no WebGL to ask */ }
      if (!c || typeof requestAnimationFrame !== 'function') { over = true; say('no'); return }
      gl = c
      const info = gl.getExtension('WEBGL_debug_renderer_info')
      const wanted = say({ gpu: String((info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null) ?? gl.getParameter(gl.RENDERER) ?? '') })
      if (wanted === false) { over = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); return }
      canvas.addEventListener('webglcontextlost', () => { if (!over) say('gone') })
      beside = gl.getExtension('KHR_parallel_shader_compile')
      skin = program(gl, SKIN_VS, SKIN_FS, 'pnsbc')
      flat = program(gl, FLAT_VS, FLAT_FS, 'p')
    },
    () => { figure('hero') },
    () => { figure(mon.kind) },
    () => compiled(),
    () => {
      if (!gl.getProgramParameter(skin, gl.LINK_STATUS) || !gl.getProgramParameter(flat, gl.LINK_STATUS)) { say('gone'); return }
      const at = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name)
      place = { m: at(skin, 'm[0]'), u: at(skin, 'u'), r: at(skin, 'r'), k: at(skin, 'k'), i: at(skin, 'i'), e: at(skin, 'e'), c: at(flat, 'c') }
      loose = gl.createBuffer()!
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      load('hero')
      load(mon.kind)
    },
    () => {
      last = performance.now()
      canvas.width = o.w
      canvas.height = o.h
      draw()
      raf = requestAnimationFrame(loop)
      say('up')
    }
  ]
  const nextStep = (): void => {
    const again = steps[0]!() === false
    if (over) return
    if (!again) steps.shift()
    if (steps.length) step = setTimeout(nextStep, again ? 40 : 0)
  }
  nextStep()

  return {
    tap,
    size: (w, h) => {
      o.w = w; o.h = h
      if (over || !raf || (canvas.width === w && canvas.height === h)) return
      canvas.width = w; canvas.height = h
      draw()
    },
    stop: () => {
      over = true
      if (raf) cancelAnimationFrame(raf)
      clearTimeout(step)
      // The game's own context gets the memory back now, not when the collector comes by.
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
}
