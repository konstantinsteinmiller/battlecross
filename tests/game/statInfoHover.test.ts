// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HOVER_MS, closeStatInfo, statInfo, statInfoOn } from '@/components/game/statInfoState'

/** A row with a "+" button in it, as the character page has. */
const mount = () => {
  document.body.innerHTML = '<div id="row"><span id="name">Strength</span><button id="plus" type="button">+</button></div>'
  const row = document.getElementById('row')!
  return { row, name: document.getElementById('name')!, plus: document.getElementById('plus')! }
}

const fire = (on: Record<string, (e: Event) => void>, type: string, row: Element, over: Element, init: Record<string, unknown> = {}): void => {
  // jsdom has no layout: the element under the pointer is the one the test says.
  document.elementFromPoint = () => over
  const e = Object.assign(new Event(type, { bubbles: true }), { pointerType: 'mouse', clientX: 1, clientY: 1 }, init)
  Object.defineProperty(e, 'currentTarget', { value: row })
  Object.defineProperty(e, 'target', { value: over })
  on[type]!(e)
}

describe('the stat info card on a mouse', () => {
  beforeEach(() => { vi.useFakeTimers(); closeStatInfo() })
  afterEach(() => { closeStatInfo(); vi.useRealTimers() })

  it('waits 2.5 seconds of resting on a row', () => {
    const { row, name } = mount()
    const on = statInfoOn('str' as never)
    fire(on, 'pointerenter', row, name)
    vi.advanceTimersByTime(HOVER_MS - 100)
    expect(statInfo.id).toBe('')
    vi.advanceTimersByTime(200)
    expect(statInfo.id).toBe('str')
    expect(HOVER_MS).toBe(2500)
  })

  it('never comes while the pointer is over the + button, and a card already up goes', () => {
    const { row, name, plus } = mount()
    const on = statInfoOn('str' as never)
    fire(on, 'pointerenter', row, plus)
    vi.advanceTimersByTime(HOVER_MS * 2)
    expect(statInfo.id).toBe('')

    fire(on, 'pointerover', row, name)
    vi.advanceTimersByTime(HOVER_MS + 10)
    expect(statInfo.id).toBe('str')
    fire(on, 'pointerover', row, plus)
    expect(statInfo.id).toBe('')
    vi.advanceTimersByTime(HOVER_MS * 2)
    expect(statInfo.id).toBe('')
  })

  it('does not open when the pointer goes to the + before the wait is over', () => {
    const { row, name, plus } = mount()
    const on = statInfoOn('str' as never)
    fire(on, 'pointerenter', row, name)
    vi.advanceTimersByTime(HOVER_MS - 500)
    fire(on, 'pointerover', row, plus)
    vi.advanceTimersByTime(HOVER_MS)
    expect(statInfo.id).toBe('')
  })

  it('leaves Enter and Space on the + button to the button', () => {
    const { row, plus } = mount()
    const on = statInfoOn('str' as never)
    const prevented = vi.fn()
    const e = Object.assign(new Event('keydown', { bubbles: true }), { key: 'Enter' })
    Object.defineProperty(e, 'target', { value: plus })
    Object.defineProperty(e, 'currentTarget', { value: row })
    e.preventDefault = prevented
    on.keydown!(e)
    expect(prevented).not.toHaveBeenCalled()
    expect(statInfo.id).toBe('')
  })
})
