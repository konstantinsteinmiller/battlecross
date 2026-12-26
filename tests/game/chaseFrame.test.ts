import { describe, expect, it } from 'vitest'
import { FollowCam } from '@/game/engine/camera'

/**
 * #305: the wagon chase's frame keeps the last bandit above the badge at the bottom of the screen. The camera works out where to look
 * for that (`lookFor`) and how high a point then stands (`ndcAt`); both must say what the real camera shows.
 */
const SCREENS = [[1280, 720], [390, 844], [844, 390], [2560, 1080]] as const

describe('the view from the side', () => {
  it('ndcAt says where the camera really shows a point', () => {
    for (const [w, h] of SCREENS) for (const zoom of [1, 1.4, 1.9]) for (const [z, y] of [[8, 0], [-6, 1.6], [0, 0]] as const) {
      const cam = new FollowCam()
      cam.setViewport(w, h)
      cam.zoom = zoom
      cam.follow(3, 2, 0, 0, 0)
      cam.update(0)
      const p = { x: 0, y: 0 }
      cam.project(3, y, z, p)
      expect(cam.ndcAt(z, y, 2, zoom)).toBeCloseTo(1 - (2 * p.y) / h, 4)
    }
  })

  it('lookFor puts a point exactly at the height asked for', () => {
    for (const [w, h] of SCREENS) for (const zoom of [1, 1.6]) for (const ndc of [-0.75, -0.5, 0.9]) {
      const cam = new FollowCam()
      cam.setViewport(w, h)
      expect(cam.ndcAt(11, 0, cam.lookFor(11, 0, ndc, zoom), zoom)).toBeCloseTo(ndc, 6)
    }
  })
})

describe('a zoom punch', () => {
  it('leans the picture in, unless a shot with a frame of its own drops it', () => {
    const cam = new FollowCam()
    cam.zoom = 1.5
    cam.punchZoom(0.9, 0.1, 0.3)
    cam.update(0.2)
    expect(cam.zoom).toBeCloseTo(0.9)
    cam.zoom = 1.5
    cam.dropPunch()
    cam.update(0.1)
    expect(cam.zoom).toBe(1.5)
  })
})
