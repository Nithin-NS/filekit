import { describe, expect, it } from 'vitest'
import { imageSubcategories, pdfSubcategories, searchTools, tools, toolBySlug, toolUrl } from './tool-registry'
import { imageToolIds } from '../lib/image-plan'
import { pdfToolIds } from '../lib/pdf-plan'

describe('tool registry', () => {
  it('provides unique, reachable paths and valid filters', () => {
    expect(new Set(tools.map(toolUrl)).size).toBe(tools.length)
    expect(tools.every(tool => toolBySlug(tool.category, tool.slug)?.id === tool.id)).toBe(true)
    expect(tools.every(tool => (tool.category === 'images' ? imageSubcategories : pdfSubcategories).includes(tool.subcategory))).toBe(true)
    expect(searchTools('pdf merge').some(tool => tool.id === 'pdf:merge')).toBe(true)
    expect(searchTools('resize', tools.filter(tool => tool.category === 'images')).every(tool => tool.category === 'images')).toBe(true)
    expect(tools.every(tool => tool.status === (imageToolIds.has(tool.id) || pdfToolIds.has(tool.id) ? 'ready' : 'planned'))).toBe(true)
  })
})
