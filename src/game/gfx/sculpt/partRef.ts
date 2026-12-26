import type { Col } from '../archKit'

/** Which sculpted part a drawn shape has (roadmap #311), and the colours the shape was asked for in, by the part's roles. */
export interface PartRef { id: string; a?: Col; b?: Col; c?: Col; glows?: boolean }
export type Sculptable<T> = (() => T) & { part?: PartRef }

/** Name a shape's sculpted part beside its drawn builder. */
export const as = <T>(id: string, cols: readonly Col[], build: () => T, glows = false): Sculptable<T> =>
  Object.assign(build, { part: { id, a: cols[0], b: cols[1], c: cols[2], glows } })
