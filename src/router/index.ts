import { createRouter, createWebHashHistory, createMemoryHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'main', component: () => import('@/views/GameScene.vue') },
  // DEV ONLY: every procedural rig on a turntable, for art iteration. The
  // `import.meta.env.DEV` guard lets Rollup drop the chunk from every build.
  // `/art-sheets` is the art pipeline's export bench (reference sheets for a
  // painter, see `src/game/art/artSheet.ts`), under the same guard.
  ...(import.meta.env.DEV
    ? [
        { path: '/models', name: 'models', component: () => import('@/views/ModelLab.vue') },
        { path: '/art-sheets', name: 'art-sheets', component: () => import('@/views/ArtSheets.vue') },
        // Every character and every animation it has, and the first Tripo3D models (#265, #266).
        { path: '/3d-lab', name: '3d-lab', component: () => import('@/views/ThreeLab.vue') },
        // The drawn rig and its sculpted models (low and high poly) side by side (#300).
        { path: '/lab', name: 'lab', component: () => import('@/views/SculptLab.vue') },
        // The things of a town, drawn and sculpted (#310).
        { path: '/town-lab', name: 'town-lab', component: () => import('@/views/TownLab.vue') },
        // Every attack effect as it was and as it is, side by side, with a note for each (#322).
        { path: '/vfx-lab', name: 'vfx-lab', component: () => import('@/views/VfxLab.vue') }
      ]
    : []),
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

// ─── History mode ───────────────────────────────────────────────────────────
//
// MEMORY history on the Playgama build, hash history everywhere else.
//
// That archive is also the YouTube Playables submission, and Playables serves
// the game from a URL whose shape is not ours — something like
// `e2e.playables.usercontent.goog/<id>/…`. A history mode that READS the
// address bar to decide the initial route is therefore reading someone else's
// URL: it can resolve to a route that does not exist and render nothing, with
// the SDK contract fully satisfied. That is not hypothetical — it is how a
// 2026-09 submission failed while every MUST and SHOULD in YouTube's own test
// suite passed, which is the worst possible failure shape because no automated
// check reports it.
//
// Memory history never touches the address bar at all: the initial route is
// always `/`, which is what this app wants anyway — nothing that ships calls
// `useRouter`, `useRoute` or `router.push`, and there is not a single
// `<RouterLink>`. The router exists to mount one component and to keep the
// dev-only bench reachable.
//
// Which is also why hash history is KEPT elsewhere: the dev benches at
// `/models` and `/art-sheets` are navigated to by typing a URL, and memory
// history would make them unreachable in dev. The other
// portals are shipping and working on hash history, so they are left alone —
// this is a fix for a measured Playables failure, not a blanket change.
const router = createRouter({
  history: import.meta.env.VITE_APP_PLAYGAMA === 'true'
    ? createMemoryHistory()
    : createWebHashHistory(import.meta.env.BASE_URL),
  routes
})

export default router
