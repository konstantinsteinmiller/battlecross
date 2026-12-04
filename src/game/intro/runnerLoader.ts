/**
 * The intro's runner, a lazy chunk (#189), fetched through this tiny module and nowhere else.
 *
 * The production obfuscator rewrites every string of the files it covers, a dynamic import's path included, and the bundler
 * can then no longer point it at the hashed chunk: `flow.ts`'s `import('./intro/runner')` shipped as the literal
 * `./intro/runner`, a 404, and every obfuscated build lost the intro built under the loader (the film's whole scene was
 * built live after the hero pick instead: 3 fps on a weak phone). The obfuscator is now off in every build;
 * this stays the one way in.
 */
export const loadIntroRunner = (): Promise<typeof import('./runner')> => import('./runner')
