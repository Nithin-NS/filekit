import { degrees, PDFDocument, PDFName, rgb, StandardFonts } from 'pdf-lib'
import * as pdfjs from 'pdfjs-dist'
import { parsePageRange, pdfError, pdfName, splitRanges, type PageRef, type PdfSettings } from './pdf-plan'

pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href

export type PdfResult = { filename: string; blob: Blob; originalBytes: number; originalName: string; width?: number; height?: number; text?: string; preview?: Blob }
export type PdfPageInfo = PageRef & { width: number; height: number; preview?: Blob }
const pdfBlob = (bytes: Uint8Array<ArrayBufferLike>) => new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })
const fail = (error: unknown): never => { throw new Error(pdfError(error)) }

async function openPdf(file: File) {
  try {
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true })
    return { document: await task.promise, task }
  } catch (error) { return fail(error) }
}
async function loadPdf(file: File) {
  try { return await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false }) }
  catch (error) { return fail(error) }
}
async function renderPage(page: pdfjs.PDFPageProxy, scale: number, mime: string, quality = 0.9) {
  const viewport = page.getViewport({ scale })
  const width = Math.ceil(viewport.width); const height = Math.ceil(viewport.height)
  if (width < 1 || height < 1 || width > 8192 || height > 8192 || width * height > 24_000_000) throw new Error('The selected resolution makes a page too large. Choose a lower resolution.')
  const canvas = new OffscreenCanvas(width, height)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser cannot render PDF pages.')
  if (mime === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, width, height) }
  await page.render({ canvasContext: context as unknown as CanvasRenderingContext2D, canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise
  const blob = await canvas.convertToBlob({ type: mime, quality })
  if (blob.type !== mime) throw new Error(`This browser cannot encode ${mime}.`)
  return { blob, width, height }
}

export async function inspectPdf(file: File, fileIndex: number, emit: (page: PdfPageInfo) => void) {
  const { document, task } = await openPdf(file)
  try {
    for (let index = 0; index < document.numPages; index++) {
      const page = await document.getPage(index + 1)
      const viewport = page.getViewport({ scale: 1 })
      // shortcut: render thumbnails for the first 120 pages; page controls still cover every page.
      const preview = index < 120 ? (await renderPage(page, 0.28, 'image/png')).blob : undefined
      emit({ fileIndex, index, width: viewport.width, height: viewport.height, preview })
      page.cleanup()
    }
  } finally { await task.destroy() }
}

export async function previewPdfPage(file: File, index: number) {
  const { document, task } = await openPdf(file)
  try {
    if (index < 0 || index >= document.numPages) throw new Error('The selected page is not available.')
    return (await renderPage(await document.getPage(index + 1), 1.2, 'image/png')).blob
  } finally { await task.destroy() }
}

export async function processPdf(files: File[], toolId: string, settings: PdfSettings, pages: PageRef[], emit: (result: PdfResult) => void, progress: (done: number, total: number, status: string) => void, signature?: { text: string; page: PageRef; x: number; y: number }) {
  const first = files[0]
  if (!first) throw new Error('Choose a file first.')
  const sourceBytes = files.reduce((sum, file) => sum + file.size, 0)
  const sourceName = files.map(file => file.name).join(', ')
  const result = (filename: string, blob: Blob, extra: Partial<PdfResult> = {}) => emit({ filename, blob, originalBytes: sourceBytes, originalName: sourceName, ...extra })
  if (toolId === 'pdf:viewer') { result(first.name, first); progress(1, 1, 'Ready to view'); return }
  if (toolId === 'pdf:images-to-pdf') {
    const document = await PDFDocument.create()
    for (const [index, file] of files.entries()) {
      let bitmap: ImageBitmap | undefined
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
        if (bitmap.width * bitmap.height > 24_000_000) throw new Error(`${file.name}: image exceeds 24 megapixels.`)
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
        const context = canvas.getContext('2d')
        if (!context) throw new Error('This browser cannot prepare images for PDF.')
        context.drawImage(bitmap, 0, 0)
        const image = await document.embedPng(new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer()))
        const size = String(settings.pageSize || 'A4')
        const [width, height] = size === 'Letter' ? [612, 792] : size === 'Original dimensions' ? [bitmap.width, bitmap.height] : [595.28, 841.89]
        const page = document.addPage([width, height])
        const ratio = Math.min(width / bitmap.width, height / bitmap.height)
        page.drawImage(image, { x: (width - bitmap.width * ratio) / 2, y: (height - bitmap.height * ratio) / 2, width: bitmap.width * ratio, height: bitmap.height * ratio })
      } finally { bitmap?.close() }
      progress(index + 1, files.length, `Added ${file.name}`)
    }
    result('filekit-images.pdf', pdfBlob(await document.save({ useObjectStreams: true })))
    return
  }
  if (['pdf:to-jpg', 'pdf:to-png', 'pdf:to-images', 'pdf:to-text'].includes(toolId)) {
    const { document, task } = await openPdf(first)
    try {
      const chosen = pages.length ? pages : Array.from({ length: document.numPages }, (_, index) => ({ fileIndex: 0, index }))
      const wanted = settings.range ? parsePageRange(String(settings.range), document.numPages) : chosen.map(page => page.index)
      const text: string[] = []
      for (const [position, index] of wanted.entries()) {
        const page = await document.getPage(index + 1)
        if (toolId === 'pdf:to-text') {
          const content = await page.getTextContent()
          text.push(content.items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim())
        } else {
          const format = toolId === 'pdf:to-jpg' ? 'JPG' : toolId === 'pdf:to-png' ? 'PNG' : String(settings.format || 'PNG')
          const mime = format === 'JPG' ? 'image/jpeg' : 'image/png'
          const resolution = Number(settings.resolution || 144)
          if (![72, 144, 216].includes(resolution)) throw new Error('Choose a valid rendering resolution.')
          const rendered = await renderPage(page, resolution / 72, mime, Number(settings.quality || 90) / 100)
          result(pdfName(first.name, `page-${index + 1}`, format.toLowerCase() === 'jpg' ? 'jpg' : 'png'), rendered.blob, { width: rendered.width, height: rendered.height, originalBytes: first.size, originalName: first.name, preview: rendered.blob })
        }
        page.cleanup()
        progress(position + 1, wanted.length, `Processed page ${index + 1}`)
      }
      if (toolId === 'pdf:to-text') {
        const extracted = text.join('\n\n').trim()
        if (!extracted) throw new Error('No selectable text was found. This PDF may contain scanned images.')
        result(pdfName(first.name, 'text', 'txt'), new Blob([extracted], { type: 'text/plain' }), { text: extracted })
      }
    } finally { await task.destroy() }
    return
  }

  const documents = await Promise.all(files.map(loadPdf))
  const count = documents[0]!.getPageCount()
  const chosen: PageRef[] = settings.range ? parsePageRange(String(settings.range), count).map(index => ({ fileIndex: 0, index })) : pages
  if (!chosen.length && !['pdf:split', 'pdf:sign'].includes(toolId)) throw new Error('Select at least one page.')
  if (toolId === 'pdf:split') {
    const groups = settings.mode === 'Every page' ? Array.from({ length: count }, (_, index) => [index]) : splitRanges(String(settings.range || '1'), count)
    for (const [index, group] of groups.entries()) {
      const target = await PDFDocument.create()
      for (const page of await target.copyPages(documents[0]!, group)) target.addPage(page)
      result(pdfName(first.name, `part-${index + 1}`), pdfBlob(await target.save({ useObjectStreams: true })), { originalBytes: first.size, originalName: first.name })
      progress(index + 1, groups.length, `Created part ${index + 1}`)
    }
    return
  }
  if (['pdf:merge', 'pdf:extract', 'pdf:delete-pages', 'pdf:reorder', 'pdf:duplicate', 'pdf:reverse', 'pdf:organizer'].includes(toolId)) {
    const target = await PDFDocument.create()
    let order: PageRef[] = chosen
    if (toolId === 'pdf:delete-pages') {
      const removed = new Set(chosen.map(page => page.index))
      order = Array.from({ length: count }, (_, index) => ({ fileIndex: 0, index })).filter(page => !removed.has(page.index))
      if (!order.length) throw new Error('Deleting every page would create an empty PDF. Keep at least one page.')
    }
    if (toolId === 'pdf:reverse') order = Array.from({ length: count }, (_, index) => ({ fileIndex: 0, index })).reverse()
    if (toolId === 'pdf:duplicate') {
      const selected = new Set(chosen.map(page => page.index))
      order = Array.from({ length: count }, (_, index) => ({ fileIndex: 0, index })).flatMap(page => selected.has(page.index) ? [page, page] : [page])
    }
    for (const [position, ref] of order.entries()) {
      const source = documents[ref.fileIndex]
      if (!source || ref.index < 0 || ref.index >= source.getPageCount()) throw new Error('A selected page is no longer available.')
      const [page] = await target.copyPages(source, [ref.index])
      if (toolId === 'pdf:organizer' && ref.rotation) page!.setRotation(degrees((page!.getRotation().angle + ref.rotation) % 360))
      target.addPage(page!)
      progress(position + 1, order.length, `Copied page ${position + 1}`)
    }
    result(pdfName(first.name, toolId.slice(4)), pdfBlob(await target.save({ useObjectStreams: true })))
    return
  }
  const document = documents[0]!
  if (toolId === 'pdf:compress') {
    progress(0, 1, 'Rewriting PDF structure')
    const blob = pdfBlob(await document.save({ useObjectStreams: true, addDefaultPage: false }))
    if (blob.size >= first.size) throw new Error('This PDF cannot be reduced with a lossless rewrite. Its images and streams may already be compressed; the original remains unchanged.')
    result(pdfName(first.name, 'compressed'), blob, { originalBytes: first.size, originalName: first.name })
  } else if (toolId === 'pdf:remove-metadata') {
    document.context.trailerInfo.Info = undefined
    document.catalog.delete(PDFName.of('Metadata'))
    for (const page of document.getPages()) page.node.delete(PDFName.of('Metadata'))
    result(pdfName(first.name, 'no-metadata'), pdfBlob(await document.save({ useObjectStreams: true })), { originalBytes: first.size, originalName: first.name })
  } else if (toolId === 'pdf:rotate') {
    const angle = settings.angle === '180°' ? 180 : settings.angle === '90° counterclockwise' ? -90 : 90
    for (const ref of chosen) { const page = document.getPage(ref.index); page.setRotation(degrees((page.getRotation().angle + angle + 360) % 360)) }
    result(pdfName(first.name, 'rotated'), pdfBlob(await document.save({ useObjectStreams: true })))
  } else if (toolId === 'pdf:watermark' || toolId === 'pdf:page-numbers' || toolId === 'pdf:sign') {
    const font = await document.embedFont(toolId === 'pdf:sign' ? StandardFonts.TimesRomanItalic : StandardFonts.Helvetica)
    for (const [index, page] of document.getPages().entries()) {
      if (toolId === 'pdf:sign') {
        if (!signature?.text.trim()) throw new Error('Enter signature text and choose its position on a page.')
        if (signature.page.fileIndex !== 0 || signature.page.index < 0 || signature.page.index >= count) throw new Error('Choose a valid page for the visual signature.')
        if (index !== signature.page.index) continue
        const size = Math.min(24, (page.getWidth() - 16) / font.widthOfTextAtSize(signature.text.trim(), 1))
        if (size < 8) throw new Error('Signature text is too long for this page. Use a shorter name.')
        page.drawText(signature.text.trim(), { x: Math.max(4, Math.min(page.getWidth() - font.widthOfTextAtSize(signature.text.trim(), size) - 4, page.getWidth() * signature.x / 100)), y: Math.max(4, page.getHeight() * (1 - signature.y / 100) - size), size, font, color: rgb(0.05, 0.12, 0.34) })
      } else if (toolId === 'pdf:watermark') {
        if (!chosen.some(ref => ref.index === index)) continue
        const text = String(settings.text || '').trim()
        if (!text) throw new Error('Enter watermark text.')
        page.drawText(text, { x: 36, y: page.getHeight() / 2, size: 36, font, color: rgb(0.5, 0.5, 0.5), opacity: 0.4, rotate: degrees(35) })
      } else {
        if (!chosen.some(ref => ref.index === index)) continue
        const label = `${index + 1}`
        page.drawText(label, { x: (page.getWidth() - font.widthOfTextAtSize(label, 12)) / 2, y: 24, size: 12, font, color: rgb(0, 0, 0) })
      }
      progress(index + 1, count, `Updated page ${index + 1}`)
    }
    result(pdfName(first.name, toolId.slice(4)), pdfBlob(await document.save({ useObjectStreams: true })))
  } else throw new Error('This PDF tool is not available yet.')
  progress(count, count, 'Complete')
}
