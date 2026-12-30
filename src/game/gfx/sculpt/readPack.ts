import { prependBaseUrl } from '@/utils/function'

/**
 * ─── Fetching a file of sculpts, however it arrives ──────────────────────────
 *
 * The files are gzipped by us. A host may unpack them on its own and hand the browser the plain bytes: Poki's does. Unpacking those
 * again fails, and the game played with the drawn cast for every player there (found in a playtest, 2026-12-30). So the first two
 * bytes decide, never what the file was when it was uploaded.
 */
const packed = (b: Uint8Array): boolean => b[0] === 0x1f && b[1] === 0x8b

export const unzipped = async (bytes: Uint8Array): Promise<Uint8Array> => {
  if (!packed(bytes)) return bytes
  if (typeof DecompressionStream === 'undefined') throw new Error('gzip cannot be read here')
  return new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}

/** The plain bytes of `public/models/<file>`; rejects when it cannot be had. */
export const readPack = async (file: string): Promise<Uint8Array> => {
  const res = await fetch(prependBaseUrl(`models/${file}`))
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return unzipped(new Uint8Array(await res.arrayBuffer()))
}
