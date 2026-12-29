import { classOf } from '../../use/deviceProfile'
import { bindInput, type MonsterKind } from './logic'
import { play, type Play, type Said, type Start } from './play'
import { WIDE } from './stage'

/**
 * The loading-screen mini-game: the hero cuts down monsters, one tap / click / key one slash. Real 3D: the game's own low-poly models
 * (`figures.json`) on one small see-through WebGL canvas, with no ground and no shadows. This file is its place on the page; the game
 * is `play.ts`.
 *
 * It must not hold up the loading it passes the time for, nor the loading it:
 *   · it plays on a worker of its own (`viaWorker`): the game's start-up blocks the page for tenths of a second at a time, and a blow
 *     stood still for as long. Where that cannot be (an old browser, a policy without `worker-src blob:`) it plays on the page;
 *   · a weak device (the game's own table, `deviceProfile.ts`), and one that draws without a graphics chip, gets NOTHING: no figure is
 *     read, no input is heard, and `no-play` on <html> folds its place away, so logo and bar stand alone.
 * It keeps no score and writes no storage. `mountClicker` returns its own teardown.
 */
declare global {
  interface Window {
    /** The graphics chip's name, once the loader has asked for it: `deviceProfile` need not open a context of its own. */
    __bcGpu?: string
  }
}

/** One mini-game at a time. The loader's place takes it over from the static splash's, so nothing jumps between the two screens. */
let live: { stop: () => void, moveTo: (host: HTMLElement) => void } | null = null
export const isRunning = (): boolean => !!live

/** The inline script's own text: a worker made of the same text plays the same game, with no second request. */
let ownText = ''
export const setOwnText = (text: string): void => { ownText = text }

const canWork = (canvas: HTMLCanvasElement): boolean => !!ownText && typeof Worker === 'function' && !!canvas.transferControlToOffscreen

/** The game on a worker, or null where there is none to be had. `say('no')` when it turns out not to run there after all. */
const viaWorker = (canvas: HTMLCanvasElement, o: Start, say: (what: Said) => unknown): Play | null => {
  if (!canWork(canvas)) return null
  try {
    const url = URL.createObjectURL(new Blob([ownText], { type: 'text/javascript' }))
    const w = new Worker(url)
    const off = canvas.transferControlToOffscreen()
    w.onmessage = e => { URL.revokeObjectURL(url); say(e.data as Said) }
    w.onerror = e => { e.preventDefault(); say('no') }
    w.postMessage([off, o], [off])
    return {
      tap: () => w.postMessage(0),
      size: (x, y) => w.postMessage([x, y]),
      // It gives its context back and closes; whatever it is at then, it does not outlive this by much.
      stop: () => { w.onmessage = w.onerror = null; w.postMessage(1); setTimeout(() => w.terminate(), 400) }
    }
  } catch { return null }
}

/** The worker's side of it: `boot.ts` calls this where there is no page. */
export const serve = (scope: { onmessage: ((e: MessageEvent) => void) | null, postMessage: (m: Said) => void, close: () => void }): void => {
  let game: Play | null = null
  scope.onmessage = ({ data }) => {
    if (data === 0) game?.tap()
    else if (data === 1) { game?.stop(); scope.close() }
    else if (typeof data[0] === 'number') game?.size(data[0], data[1])
    else game = play(data[0] as OffscreenCanvas, data[1] as Start, m => scope.postMessage(m))
  }
}

export const mountClicker = (host: HTMLElement, opts: { start?: number } = {}): (() => void) => {
  if (live) { live.moveTo(host); return live.stop }
  const fold = (): void => document.documentElement.classList.add('no-play')
  // Too few cores or too little memory: known without asking the graphics chip, so before the first paint.
  if (classOf('') === 'weak') { fold(); return () => {} }
  let canvas: HTMLCanvasElement | null = null
  let game: Play | null = null
  let up = false
  let step = 0
  let away = 0
  let unbind = (): void => {}

  const size = (): [number, number] => {
    // Whole screen dots, on whole screen dots: anything else is a blurred picture.
    const box = canvas!.parentElement?.getBoundingClientRect()
    if (!box?.width) return [1, 1]
    const dpr = window.devicePixelRatio || 1
    const w = Math.max(1, Math.round(box.width * dpr)), h = Math.round(w / WIDE)
    canvas!.style.width = `${w / dpr}px`
    canvas!.style.height = `${h / dpr}px`
    canvas!.style.left = `${Math.round(box.left * dpr) / dpr - box.left}px`
    canvas!.style.top = `${Math.round(box.top * dpr) / dpr - box.top}px`
    return [w, h]
  }
  const resized = (): void => { if (canvas) { const [w, h] = size(); if (w > 1) game?.size(w, h) } }
  const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(resized) : null

  const begin = (worker: boolean): void => {
    canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:absolute;left:0;top:0;opacity:0;transition:opacity .2s'
    host.appendChild(canvas)
    const [w, h] = size()
    const o: Start = {
      start: opts.start ?? 0, w, h, smooth: (window.devicePixelRatio || 1) < 2.5,
      calm: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    }
    const mine = canvas
    const said = (what: Said): boolean => {
      if (live !== me || canvas !== mine) return false
      if (what === 'up') show()
      else if (what === 'leave') leave()
      else if (what === 'gone') stop()
      else if (what === 'no') {
        if (viaIt) { game?.stop(); mine.remove(); begin(false) } else { stop(); fold() }
      } else {
        window.__bcGpu = what.gpu
        if (classOf(what.gpu) === 'weak') { stop(); fold(); return false }
        // A real chip: the loading screens may move (index.html).
        document.documentElement.classList.add('lively')
      }
      return true
    }
    let viaIt = false
    if (worker) { game = viaWorker(canvas, o, said); viaIt = !!game }
    if (!viaIt) {
      const g = play(canvas, o, said)
      if (live === me) game = g; else g.stop()
    }
  }
  const show = (): void => {
    if (up) return
    up = true
    // Any tap, click or key anywhere: only while this screen is up (the teardown removes it).
    unbind = bindInput(window, () => game?.tap())
    resized()
    canvas!.style.opacity = '1'
    performance.mark('clicker:first-frame')
  }
  // The screen it played on is gone: the next one may take it over, else it stops.
  const guard = window.setInterval(() => { if (!canvas || canvas.isConnected) away = 0; else if (++away > 2) stop() }, 400)

  const stop = (): void => {
    if (live !== me) return
    live = null
    window.clearTimeout(step)
    window.clearInterval(guard)
    watch?.disconnect()
    unbind()
    canvas?.remove()
    game?.stop()
  }
  /** Not cut off in the middle of a blow: it fades, its place stays, nothing on the screen moves. */
  const leave = (): void => {
    unbind()
    canvas!.style.opacity = '0'
    window.clearTimeout(step)
    step = window.setTimeout(stop, 220)
  }
  const moveTo = (to: HTMLElement): void => {
    watch?.disconnect()
    host = to
    if (canvas) { to.appendChild(canvas); resized() }
    watch?.observe(to)
  }
  const me = { stop, moveTo }
  live = me
  moveTo(host)
  // A worker costs the page nothing, and it needs the page once more: a browser opens its WebGL context through the page's thread, which
  // the game's start then holds for seconds. So at once. On the page itself, the page paints first.
  if (canWork(document.createElement('canvas'))) begin(true)
  else requestAnimationFrame(() => { if (live === me) step = window.setTimeout(() => begin(false), 0) })
  return stop
}
export type { MonsterKind }
