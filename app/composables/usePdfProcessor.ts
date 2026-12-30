import type { LocalFile } from './useLocalFiles'
import type { ImageOutput } from './useImageProcessor'
import type { PdfPageInfo, PdfResult } from '../lib/pdf-engine'
import { uniqueFilename } from '../lib/image-plan'
import type { PageRef, PdfSettings } from '../lib/pdf-plan'

export type PdfPage = PdfPageInfo & { key: string; previewUrl?: string; selected: boolean }
type WorkerMessage = { type: 'page' | 'inspect-error' | 'preview' | 'result' | 'progress' | 'error' | 'complete'; page?: PdfPageInfo; blob?: Blob; index?: number; result?: PdfResult; done?: number; total?: number; status?: string; message?: string }

export function usePdfProcessor() {
  const pages = ref<PdfPage[]>([])
  const outputs = shallowRef<ImageOutput[]>([])
  const errors = ref<string[]>([])
  const running = ref(false)
  const inspecting = ref(false)
  const zipping = ref(false)
  const completed = ref(0)
  const total = ref(0)
  const status = ref('')
  const largePreviewUrl = ref<string>()
  let inspector: Worker | null = null
  let viewer: Worker | null = null
  let worker: Worker | null = null
  let zipUrl: string | null = null
  let generation = 0

  function clearPages() {
    inspector?.terminate(); inspector = null
    viewer?.terminate(); viewer = null
    if (largePreviewUrl.value) URL.revokeObjectURL(largePreviewUrl.value)
    largePreviewUrl.value = undefined
    for (const page of pages.value) if (page.previewUrl) URL.revokeObjectURL(page.previewUrl)
    pages.value = []
    inspecting.value = false
  }
  function view(file: File, index: number) {
    viewer?.terminate()
    if (largePreviewUrl.value) URL.revokeObjectURL(largePreviewUrl.value)
    largePreviewUrl.value = undefined
    const current = new Worker(new URL('../workers/pdf.worker.ts', import.meta.url), { type: 'module' })
    viewer = current
    current.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (viewer !== current) return
      if (data.type === 'preview' && data.blob) largePreviewUrl.value = URL.createObjectURL(data.blob)
      if (data.type === 'complete') { current.terminate(); viewer = null }
    }
    current.onerror = () => { if (viewer === current) { current.terminate(); viewer = null; errors.value.push('The selected page preview could not be rendered.') } }
    current.postMessage({ kind: 'preview', files: [file], index })
  }
  function inspect(selected: LocalFile[], toolId: string) {
    clearPages()
    errors.value = []
    if (!selected.length || toolId === 'pdf:images-to-pdf') return
    inspecting.value = true
    const current = new Worker(new URL('../workers/pdf.worker.ts', import.meta.url), { type: 'module' })
    inspector = current
    current.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (inspector !== current) return
      if (data.type === 'page' && data.page) {
        const page = data.page
        pages.value = [...pages.value, { ...page, key: `${selected[page.fileIndex]?.id}-${page.index}`, previewUrl: page.preview ? URL.createObjectURL(page.preview) : undefined, selected: !['pdf:delete-pages', 'pdf:duplicate', 'pdf:sign'].includes(toolId) }]
      }
      if (data.type === 'inspect-error') errors.value.push(`${selected[data.index || 0]?.file.name || 'PDF'}: ${data.message}`)
      if (data.type === 'complete') { current.terminate(); inspector = null; inspecting.value = false }
    }
    current.onerror = () => { if (inspector !== current) return; errors.value.push('PDF preview stopped unexpectedly. Try a smaller PDF or another browser.'); clearPages() }
    current.postMessage({ kind: 'inspect', files: selected.map(item => item.file) })
  }
  function cancel() {
    if (!running.value) return
    worker?.terminate(); worker = null
    running.value = false
    status.value = `Canceled after ${completed.value} of ${total.value} items.`
  }
  function reset() {
    generation++
    cancel()
    clearPages()
    for (const output of outputs.value) { URL.revokeObjectURL(output.url); if (output.previewUrl) URL.revokeObjectURL(output.previewUrl) }
    if (zipUrl) URL.revokeObjectURL(zipUrl)
    zipUrl = null
    outputs.value = []; errors.value = []; completed.value = 0; total.value = 0; status.value = ''
  }
  function run(toolId: string, selected: LocalFile[], settings: PdfSettings, signature?: { text: string; page: PageRef; x: number; y: number }) {
    if (running.value || inspecting.value || outputs.value.length || !selected.length) return
    errors.value = []
    running.value = true
    completed.value = 0; total.value = Math.max(1, pages.value.length); status.value = 'Preparing PDF'
    const current = new Worker(new URL('../workers/pdf.worker.ts', import.meta.url), { type: 'module' })
    worker = current
    current.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (worker !== current) return
      if (data.type === 'progress') { completed.value = data.done || 0; total.value = data.total || 1; status.value = data.status || 'Processing PDF' }
      if (data.type === 'result' && data.result) {
        const item = data.result
        const filename = uniqueFilename(item.filename, outputs.value.map(output => output.filename))
        outputs.value = [...outputs.value, { filename, blob: item.blob, url: URL.createObjectURL(item.blob), originalName: toolId === 'pdf:images-to-pdf' ? selected.map(source => source.file.name).join(', ') : item.originalName, originalBytes: toolId === 'pdf:images-to-pdf' ? selected.reduce((sum, source) => sum + source.file.size, 0) : item.originalBytes, outputBytes: item.blob.size, mime: item.blob.type, width: item.width, height: item.height, text: item.text, previewUrl: item.preview ? URL.createObjectURL(item.preview) : undefined, savingsComparable: toolId === 'pdf:compress' }]
      }
      if (data.type === 'error') errors.value.push(data.message || 'Could not process this PDF.')
      if (data.type === 'complete') { current.terminate(); worker = null; running.value = false; status.value = errors.value.length ? 'PDF processing stopped.' : 'PDF processing complete.' }
    }
    current.onerror = () => { if (worker !== current) return; errors.value.push('PDF processing stopped unexpectedly. Try a smaller file or another browser.'); current.terminate(); worker = null; running.value = false }
    current.postMessage({ kind: 'process', files: selected.map(item => toolId === 'pdf:images-to-pdf' ? item.processingFile || item.file : item.file), toolId, settings, pages: pages.value.filter(page => page.selected).map(page => ({ fileIndex: page.fileIndex, index: page.index, rotation: page.rotation })), signature: signature ? { text: signature.text, page: { fileIndex: signature.page.fileIndex, index: signature.page.index }, x: signature.x, y: signature.y } : undefined })
  }
  async function downloadZip() {
    if (outputs.value.length < 2 || zipping.value) return
    const current = generation
    zipping.value = true
    try {
      const JSZip = (await import('jszip')).default
      const zip = new JSZip()
      for (const output of outputs.value) zip.file(output.filename, output.blob)
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
      if (current !== generation) return
      if (zipUrl) URL.revokeObjectURL(zipUrl)
      zipUrl = URL.createObjectURL(blob)
      const link = document.createElement('a'); link.href = zipUrl; link.download = 'filekit-pdf-results.zip'; link.click()
    } catch { errors.value.push('Could not create the ZIP. Download the files individually.') }
    finally { zipping.value = false }
  }
  onUnmounted(reset)
  return { pages, outputs, errors, running, inspecting, zipping, completed, total, status, largePreviewUrl, inspect, view, run, cancel, reset, downloadZip }
}
