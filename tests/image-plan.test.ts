import { describe, expect, it } from 'vitest'
import { buildImagePlan, checkDimensions, imageToolIds, outputFilename, uniqueFilename } from '../app/lib/image-plan'
import { tools } from '../app/data/tool-registry'

const source = { width: 1200, height: 800, mime: 'image/png' }
const settings = (id: string) => Object.fromEntries(tools.find(tool => tool.id === id)!.settings.map(item => [item.key, item.value]))

describe('image plans', () => {
  it('configures all requested image tools', () => {
    expect(imageToolIds.size).toBe(19)
    for (const id of imageToolIds) {
      const mime = id.startsWith('images:jpg-') ? 'image/jpeg' : id.startsWith('images:webp-') ? 'image/webp' : source.mime
      expect(() => buildImagePlan(id, settings(id), { ...source, mime })).not.toThrow()
    }
  })
  it('resizes within bounds and preserves aspect ratio', () => {
    expect(buildImagePlan('images:resize', { width: 500, height: 500, ratio: true }, source)).toMatchObject({ width: 500, height: 333 })
    expect(buildImagePlan('images:resize', { width: 500, height: 500, ratio: false }, source)).toMatchObject({ width: 500, height: 500 })
    expect(buildImagePlan('images:compress', { width: 600 }, source)).toMatchObject({ width: 600, height: 400 })
  })
  it('validates crop bounds, dimensions, and fixed source formats', () => {
    expect(buildImagePlan('images:crop', { x: 100, y: 200, width: 300, height: 400 }, source)).toMatchObject({ width: 300, height: 400 })
    expect(() => buildImagePlan('images:crop', { x: 1000, y: 0, width: 300, height: 400 }, source)).toThrow(/Crop area/)
    expect(() => buildImagePlan('images:jpg-to-png', {}, source)).toThrow(/needs a JPG/)
    expect(() => checkDimensions(16000, 16000)).toThrow(/24 megapixels/)
    expect(buildImagePlan('images:rotate', { angle: '90° clockwise' }, source)).toMatchObject({ width: 800, height: 1200 })
    expect(buildImagePlan('images:compress', { width: 800, format: 'Original' }, { ...source, mime: 'image/svg+xml' })).toMatchObject({ mime: 'image/svg+xml', width: 1200, height: 800 })
    expect(() => buildImagePlan('images:resize', { width: 800, height: 800, format: 'Original' }, { ...source, mime: 'image/svg+xml' })).toThrow(/cannot write the original format/)
    expect(buildImagePlan('images:favicon-generator', {}, { ...source, mime: 'image/svg+xml' }).mime).toBe('image/x-icon')
  })
  it('makes clear, collision-free output names', () => {
    expect(outputFilename('photo.jpg', 'images:compress', 'image/webp')).toBe('photo-compressed.webp')
    expect(outputFilename('mark.svg', 'images:compress', 'image/svg+xml')).toBe('mark-compressed.svg')
    expect(outputFilename('photo.png', 'images:convert', 'image/png')).toBe('photo-converted.png')
    expect(outputFilename('photo.jpg', 'images:favicon-generator', 'image/x-icon')).toBe('photo-favicon.ico')
    expect(uniqueFilename('photo.png', ['photo.png', 'photo-2.png'])).toBe('photo-3.png')
  })
})
