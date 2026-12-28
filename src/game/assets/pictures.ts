import { UI_ART } from './overrides'

/**
 * Painted pictures for a component's styles: `{ '--scene': 'cups-counter' }` becomes `{ '--scene': "url('…')" }`. Undefined unless every
 * one of them is there, so a look without the paintings keeps its drawing whole.
 */
export const pictureVars = (names: Record<string, string>): Record<string, string> | undefined => {
  const out: Record<string, string> = {}
  for (const [key, name] of Object.entries(names)) {
    const src = UI_ART.get(name)
    if (!src) return undefined
    out[key] = `url('${src}')`
  }
  return out
}
