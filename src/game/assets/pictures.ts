import { UI_ART } from './overrides'

/**
 * A picture's address for a style variable, always whole: a portal build's addresses are relative, and one that reaches a style through
 * a variable is looked up beside the stylesheet (`assets/images/…`, which is nowhere), not beside the page.
 */
export const cssUrl = (src: string): string => `url('${new URL(src, document.baseURI).href}')`

/**
 * Painted pictures for a component's styles: `{ '--scene': 'cups-counter' }` becomes `{ '--scene': "url('…')" }`. Undefined unless every
 * one of them is there, so a look without the paintings keeps its drawing whole.
 */
export const pictureVars = (names: Record<string, string>): Record<string, string> | undefined => {
  const out: Record<string, string> = {}
  for (const [key, name] of Object.entries(names)) {
    const src = UI_ART.get(name)
    if (!src) return undefined
    out[key] = cssUrl(src)
  }
  return out
}
