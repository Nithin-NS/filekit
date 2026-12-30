export type ImageSettings = Record<string, string | number | boolean>
export type ImagePlan = {
  kind: 'image' | 'base64' | 'favicon'
  width: number
  height: number
  mime: string
  crop?: { x: number; y: number; width: number; height: number }
  rotation?: number
  flip?: 'Horizontal' | 'Vertical'
}

export const imageToolIds = new Set([
  'images:compress', 'images:resize', 'images:convert', 'images:jpg-to-png', 'images:png-to-jpg',
  'images:jpg-to-webp', 'images:png-to-webp', 'images:webp-to-jpg', 'images:webp-to-png',
  'images:crop', 'images:rotate', 'images:flip', 'images:batch-images', 'images:batch-resize',
  'images:batch-convert', 'images:batch-compress', 'images:remove-metadata', 'images:to-base64',
  'images:favicon-generator'
])
export const svgCompressionToolIds = new Set(['images:compress', 'images:batch-compress', 'images:batch-images'])

// shortcut: the worker resize path holds full RGBA buffers, raise this limit after adding tiled resizing.
export const maxImagePixels = 24_000_000
export const maxImageEdge = 16_384
export function checkDimensions(width: number, height: number) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > maxImageEdge || height > maxImageEdge || width * height > maxImagePixels) {
    throw new Error('Image dimensions must be between 1 and 16,384 pixels per side and no more than 24 megapixels.')
  }
}

const formatMime: Record<string, string> = { JPG: 'image/jpeg', PNG: 'image/png', WebP: 'image/webp', AVIF: 'image/avif' }
export const extensionForMime = (mime: string) => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'image/x-icon': 'ico', 'text/plain': 'txt' })[mime] || 'png'
const targetMime = (format: unknown, sourceMime: string) => {
  if (format === 'Original' || !format) {
    if (Object.values(formatMime).includes(sourceMime)) return sourceMime
    throw new Error('This browser cannot write the original format. Choose PNG, JPG, or WebP.')
  }
  const mime = formatMime[String(format)]
  if (!mime) throw new Error('Choose a supported output format.')
  return mime
}
const integer = (value: unknown, label: string, min = 1) => {
  const number = Number(value)
  if (!Number.isInteger(number) || number < min) throw new Error(`${label} must be a whole number of at least ${min}.`)
  return number
}
export function fitWithin(sourceWidth: number, sourceHeight: number, width: number, height: number) {
  const scale = Math.min(width / sourceWidth, height / sourceHeight)
  return { width: Math.max(1, Math.round(sourceWidth * scale)), height: Math.max(1, Math.round(sourceHeight * scale)) }
}

export function buildImagePlan(toolId: string, settings: ImageSettings, source: { width: number; height: number; mime: string }): ImagePlan {
  if (!imageToolIds.has(toolId)) throw new Error('This image tool is not available yet.')
  checkDimensions(source.width, source.height)
  if (toolId === 'images:to-base64') return { kind: 'base64', width: source.width, height: source.height, mime: 'text/plain' }
  if (toolId === 'images:favicon-generator') return { kind: 'favicon', width: 48, height: 48, mime: 'image/x-icon' }
  if (source.mime === 'image/svg+xml' && (settings.format === 'Original' || !settings.format) && svgCompressionToolIds.has(toolId)) return { kind: 'image', width: source.width, height: source.height, mime: source.mime }
  const plan: ImagePlan = { kind: 'image', width: source.width, height: source.height, mime: targetMime(settings.format, source.mime) }

  const forced = /^images:(jpg|png|webp)-to-(jpg|png|webp)$/.exec(toolId)
  if (forced) {
    const expected = formatMime[forced[1] === 'jpg' ? 'JPG' : forced[1] === 'png' ? 'PNG' : 'WebP']
    if (source.mime !== expected) throw new Error(`This tool needs a ${forced[1]!.toUpperCase()} image.`)
    plan.mime = formatMime[forced[2] === 'jpg' ? 'JPG' : forced[2] === 'png' ? 'PNG' : 'WebP']!
  }
  if (toolId === 'images:compress' || toolId === 'images:batch-compress' || toolId === 'images:batch-images') {
    const maximumWidth = integer(settings.width, 'Maximum width')
    if (source.width > maximumWidth) {
      plan.width = maximumWidth
      plan.height = Math.max(1, Math.round(source.height * maximumWidth / source.width))
    }
  }
  if (toolId === 'images:resize' || toolId === 'images:batch-resize') {
    const width = integer(settings.width, 'Width')
    const height = integer(settings.height, 'Height')
    const size = settings.ratio === false ? { width, height } : fitWithin(source.width, source.height, width, height)
    plan.width = size.width
    plan.height = size.height
  }
  if (toolId === 'images:crop') {
    const x = integer(settings.x, 'Crop X', 0)
    const y = integer(settings.y, 'Crop Y', 0)
    const width = integer(settings.width, 'Crop width')
    const height = integer(settings.height, 'Crop height')
    if (x + width > source.width || y + height > source.height) throw new Error('Crop area must fit within the image. Adjust its position or size.')
    plan.crop = { x, y, width, height }
    plan.width = width
    plan.height = height
  }
  if (toolId === 'images:rotate') {
    plan.rotation = ({ '90° clockwise': 90, '180°': 180, '90° counterclockwise': 270 })[String(settings.angle)]
    if (!plan.rotation) throw new Error('Choose a valid rotation angle.')
    if (plan.rotation !== 180) [plan.width, plan.height] = [plan.height, plan.width]
  }
  if (toolId === 'images:flip') {
    if (settings.direction !== 'Horizontal' && settings.direction !== 'Vertical') throw new Error('Choose a flip direction.')
    plan.flip = settings.direction
  }
  checkDimensions(plan.width, plan.height)
  return plan
}

export function outputFilename(name: string, toolId: string, mime: string) {
  const stem = name.replace(/\.[^.]+$/, '')
  const suffix = ({ 'images:compress': '-compressed', 'images:resize': '-resized', 'images:convert': '-converted', 'images:crop': '-cropped', 'images:rotate': '-rotated', 'images:flip': '-flipped', 'images:remove-metadata': '-clean', 'images:to-base64': '-base64', 'images:favicon-generator': '-favicon', 'images:batch-images': '-processed', 'images:batch-compress': '-compressed', 'images:batch-resize': '-resized', 'images:batch-convert': '-converted' })[toolId] || ''
  return `${stem}${suffix}.${extensionForMime(mime)}`
}

export function uniqueFilename(name: string, existing: string[]) {
  if (!existing.includes(name)) return name
  const dot = name.lastIndexOf('.')
  const stem = dot < 0 ? name : name.slice(0, dot)
  const ext = dot < 0 ? '' : name.slice(dot)
  let index = 2
  while (existing.includes(`${stem}-${index}${ext}`)) index++
  return `${stem}-${index}${ext}`
}
