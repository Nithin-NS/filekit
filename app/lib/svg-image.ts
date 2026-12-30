import { checkDimensions } from './image-plan'

export async function prepareSvg(file: File) {
  const parsed = new DOMParser().parseFromString(await file.text(), 'image/svg+xml')
  const root = parsed.documentElement
  if (root.localName !== 'svg' || parsed.querySelector('parsererror')) throw new Error('SVG markup is invalid.')
  if (parsed.querySelector('script, foreignObject')) throw new Error('SVG scripts and embedded HTML are not supported.')
  for (const element of [root, ...root.querySelectorAll('*')]) {
    for (const attribute of element.attributes) {
      const name = attribute.localName.toLowerCase()
      const value = attribute.value.trim()
      if (name.startsWith('on') || ((name === 'href' || name === 'src') && !value.startsWith('#') && !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(value)) || /url\(\s*(?!['"]?#)[^)]+\)/i.test(value) || /@import/i.test(value)) {
        throw new Error('SVG contains scripts or external resources, which cannot be processed locally.')
      }
    }
    if (element.localName === 'style' && (/@import/i.test(element.textContent || '') || /url\(\s*(?!['"]?#)[^)]+\)/i.test(element.textContent || ''))) {
      throw new Error('SVG contains external resources, which cannot be processed locally.')
    }
  }
  const viewBox = root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number)
  const dimension = (value: string | null) => value && /^\d+(?:\.\d+)?(?:px)?$/i.test(value) ? Number.parseFloat(value) : undefined
  const width = Math.round(dimension(root.getAttribute('width')) || viewBox?.[2] || 0)
  const height = Math.round(dimension(root.getAttribute('height')) || viewBox?.[3] || 0)
  checkDimensions(width, height)
  // shortcut: structural whitespace and comments only; use a full SVG optimizer for deeper reductions.
  for (const parent of [root, ...root.querySelectorAll('svg, g, defs, symbol, clipPath, mask, pattern, linearGradient, radialGradient, filter')]) {
    for (const child of [...parent.childNodes]) if (child.nodeType === 8 || (child.nodeType === 3 && !child.textContent?.trim())) child.parentNode?.removeChild(child)
  }
  const candidate = new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' })
  const vectorFile = new File([candidate.size < file.size ? candidate : file], file.name, { type: 'image/svg+xml', lastModified: file.lastModified })
  root.setAttribute('width', String(width))
  root.setAttribute('height', String(height))
  const sourceUrl = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' }))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  try {
    const image = new Image()
    image.src = sourceUrl
    await image.decode()
    const context = canvas.getContext('2d')
    if (!context) throw new Error('This browser could not prepare the SVG.')
    context.drawImage(image, 0, 0, width, height)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('This browser could not prepare the SVG.')
    return { file: new File([blob], file.name.replace(/\.[^.]+$/, '') + '.png', { type: 'image/png', lastModified: file.lastModified }), vectorFile, width, height }
  } finally {
    URL.revokeObjectURL(sourceUrl)
    canvas.width = canvas.height = 0
  }
}
