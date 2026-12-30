import { BoxGeometry, BufferGeometry, Float32BufferAttribute, IcosahedronGeometry } from 'three'
import { expect, it } from 'vitest'
import { quickSphere } from '@/game/gfx/quickSphere'

it('is the sphere three works out', () => {
  const wild = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => Math.sin(i * 7.13) * (1 + i % 11)), 3))
  for (const g of [new BoxGeometry(1, 2, 3).translate(4, -5, 6), new IcosahedronGeometry(2, 1), wild]) {
    const q = quickSphere(g.clone())!, t = g.clone()
    t.computeBoundingSphere()
    expect(q.radius).toBeCloseTo(t.boundingSphere!.radius, 5)
    expect(q.center.distanceTo(t.boundingSphere!.center)).toBeLessThan(1e-5)
  }
  const empty = new BufferGeometry().setAttribute('position', new Float32BufferAttribute([], 3))
  expect(quickSphere(empty)).toEqual((empty.computeBoundingSphere(), empty.boundingSphere))
})
