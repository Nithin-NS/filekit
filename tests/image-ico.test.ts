import { describe, expect, it } from 'vitest'
import { buildIco } from '../app/lib/image-ico'

describe('ICO output', () => {
  it('writes a valid multi-size directory with PNG payload offsets', async () => {
    const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3])
    const ico = await buildIco([16, 32, 48].map(size => ({ size, blob: new Blob([png], { type: 'image/png' }) })))
    const bytes = new Uint8Array(await ico.arrayBuffer())
    const view = new DataView(bytes.buffer)
    expect(ico.type).toBe('image/x-icon')
    expect(view.getUint16(2, true)).toBe(1)
    expect(view.getUint16(4, true)).toBe(3)
    for (let index = 0; index < 3; index++) {
      const entry = 6 + index * 16
      const offset = view.getUint32(entry + 12, true)
      expect(view.getUint8(entry)).toBe([16, 32, 48][index])
      expect(view.getUint32(entry + 8, true)).toBe(png.length)
      expect([...bytes.slice(offset, offset + 8)]).toEqual([...png.slice(0, 8)])
    }
  })
})
