import pica from 'pica'
import { buildIco } from './image-ico'
import { buildImagePlan, checkDimensions, fitWithin, outputFilename, svgCompressionToolIds, type ImagePlan, type ImageSettings } from './image-plan'

export type ProcessedImage = { filename: string; blob: Blob; width?: number; height?: number; text?: string }
const resizer = pica({ features: ['js'] })

async function sourceMime(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png'
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp'
  return file.type.toLowerCase()
}

function canvas(width: number, height: number) {
  checkDimensions(width, height)
  if (typeof OffscreenCanvas === 'undefined') throw new Error('This browser does not support the canvas worker needed for local image processing.')
  return new OffscreenCanvas(width, height)
}
function context(target: OffscreenCanvas) {
  const ctx = target.getContext('2d')
  if (!ctx) throw new Error('Could not create a canvas for this image.')
  return ctx
}
async function encode(target: OffscreenCanvas, mime: string, quality: number) {
  const blob = await target.convertToBlob({ type: mime, quality })
  if (blob.type !== mime || !blob.size) throw new Error(`This browser cannot encode ${mime.replace('image/', '').toUpperCase()} files. Choose PNG, JPG, or WebP instead.`)
  return blob
}

function transformed(bitmap: ImageBitmap, plan: ImagePlan) {
  if (!plan.crop && !plan.rotation && !plan.flip) return bitmap
  const target = canvas(plan.crop?.width || plan.width, plan.crop?.height || plan.height)
  const ctx = context(target)
  if (plan.crop) {
    const { x, y, width, height } = plan.crop
    ctx.drawImage(bitmap, x, y, width, height, 0, 0, width, height)
  } else if (plan.rotation) {
    ctx.translate(target.width / 2, target.height / 2)
    ctx.rotate(plan.rotation * Math.PI / 180)
    ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2)
  } else {
    ctx.translate(plan.flip === 'Horizontal' ? target.width : 0, plan.flip === 'Vertical' ? target.height : 0)
    ctx.scale(plan.flip === 'Horizontal' ? -1 : 1, plan.flip === 'Vertical' ? -1 : 1)
    ctx.drawImage(bitmap, 0, 0)
  }
  return target
}

async function render(source: ImageBitmap | OffscreenCanvas, width: number, height: number, mime: string) {
  const target = canvas(width, height)
  if (source.width === width && source.height === height) context(target).drawImage(source, 0, 0)
  else {
    // shortcut: resizeBuffer holds full RGBA images in memory, use tiled Pica when its worker canvas probe supports OffscreenCanvas.
    const input = canvas(source.width, source.height)
    const inputContext = context(input)
    inputContext.drawImage(source, 0, 0)
    try {
      const pixels = inputContext.getImageData(0, 0, source.width, source.height).data
      const resized = await resizer.resizeBuffer({ src: pixels, width: source.width, height: source.height, toWidth: width, toHeight: height })
      const outputContext = context(target)
      const imageData = outputContext.createImageData(width, height)
      imageData.data.set(resized)
      outputContext.putImageData(imageData, 0, 0)
    } finally { input.width = input.height = 0 }
  }
  if (mime !== 'image/jpeg') return target
  // JPEG has no alpha channel, so flatten transparent pixels onto white.
  const flat = canvas(width, height)
  const ctx = context(flat)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(target, 0, 0)
  target.width = target.height = 0
  return flat
}

export async function processImage(file: File, toolId: string, settings: ImageSettings, report: (stage: string) => void): Promise<ProcessedImage> {
  if (file.size > 100 * 1024 * 1024 || !file.size) throw new Error('Choose a non-empty image no larger than 100 MB.')
  const mime = await sourceMime(file)
  if (!mime.startsWith('image/')) throw new Error('Choose a supported image file.')
  if (toolId === 'images:to-base64') {
    if (file.size > 20 * 1024 * 1024) throw new Error('Base64 encoding is limited to 20 MB per file. Choose a smaller image.')
    report('Encoding Base64')
    const bytes = new Uint8Array(await file.arrayBuffer())
    const parts: string[] = []
    for (let index = 0; index < bytes.length; index += 8192) parts.push(String.fromCharCode(...bytes.subarray(index, index + 8192)))
    const text = `data:${mime};base64,${btoa(parts.join(''))}`
    return { filename: outputFilename(file.name, toolId, 'text/plain'), blob: new Blob([text], { type: 'text/plain' }), text: text.length < 200_000 ? text : undefined }
  }
  if (mime === 'image/svg+xml') {
    if (!svgCompressionToolIds.has(toolId) || (settings.format && settings.format !== 'Original')) throw new Error('Original SVG output is available for compression only. Choose PNG, JPG, or WebP for this tool.')
    report('Preparing SVG output')
    return { filename: outputFilename(file.name, toolId, mime), blob: file }
  }
  report('Decoding image')
  let bitmap: ImageBitmap
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }) }
  catch { throw new Error('This image could not be opened. Choose an uncorrupted image in a browser-supported format.') }
  try {
    const plan = buildImagePlan(toolId, settings, { width: bitmap.width, height: bitmap.height, mime })
    if (plan.kind === 'favicon') {
      report('Creating favicon sizes')
      const images: { size: number; blob: Blob }[] = []
      for (const size of [16, 32, 48]) {
        const fitted = fitWithin(bitmap.width, bitmap.height, size, size)
        const scaled = await render(bitmap, fitted.width, fitted.height, 'image/png')
        const square = canvas(size, size)
        context(square).drawImage(scaled, Math.floor((size - fitted.width) / 2), Math.floor((size - fitted.height) / 2))
        try { images.push({ size, blob: await encode(square, 'image/png', 1) }) }
        finally { scaled.width = scaled.height = 0; square.width = square.height = 0 }
      }
      return { filename: outputFilename(file.name, toolId, plan.mime), blob: await buildIco(images), width: 48, height: 48 }
    }
    report('Applying image changes')
    const source = transformed(bitmap, plan)
    try {
      const target = await render(source, plan.width, plan.height, plan.mime)
      try {
        report('Encoding output')
        const quality = Number(settings.quality ?? 90) / 100
        if (!Number.isFinite(quality) || quality < 0.01 || quality > 1) throw new Error('Quality must be between 1% and 100%.')
        const blob = await encode(target, plan.mime, quality)
        return { filename: outputFilename(file.name, toolId, plan.mime), blob, width: plan.width, height: plan.height }
      } finally { target.width = target.height = 0 }
    } finally { if (source instanceof OffscreenCanvas) source.width = source.height = 0 }
  } finally { bitmap.close() }
}
