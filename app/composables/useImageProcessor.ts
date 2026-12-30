import type { LocalFile } from './useLocalFiles'
import { uniqueFilename, type ImageSettings } from '../lib/image-plan'
import type { ProcessedImage } from '../lib/image-engine'

export type ImageOutput = {
  filename: string; blob: Blob; url: string; originalUrl?: string; originalName: string
  originalBytes: number; outputBytes: number; mime: string; width?: number; height?: number; text?: string; previewUrl?: string; savingsComparable?: boolean
}
type WorkerMessage = { type: 'stage' | 'result' | 'error' | 'complete'; index?: number; stage?: string; message?: string; result?: ProcessedImage }

export function useImageProcessor() {
  const outputs = shallowRef<ImageOutput[]>([])
  const errors = ref<string[]>([])
  const running = ref(false)
  const zipping = ref(false)
  const completed = ref(0)
  const total = ref(0)
  const status = ref('')
  let worker: Worker | null = null
  let zipUrl: string | null = null
  let generation = 0

  function cancel() {
    if (!running.value) return
    worker?.terminate()
    worker = null
    running.value = false
    status.value = `Canceled after ${completed.value} of ${total.value} files.`
  }
  function reset() {
    generation++
    cancel()
    for (const output of outputs.value) URL.revokeObjectURL(output.url)
    if (zipUrl) URL.revokeObjectURL(zipUrl)
    zipUrl = null
    outputs.value = []
    errors.value = []
    completed.value = 0
    total.value = 0
    status.value = ''
  }
  function run(toolId: string, selected: LocalFile[], settings: ImageSettings) {
    if (running.value || outputs.value.length || !selected.length) return
    errors.value = []
    completed.value = 0
    total.value = selected.length
    status.value = `Preparing ${selected.length} ${selected.length === 1 ? 'image' : 'images'}`
    running.value = true
    const current = new Worker(new URL('../workers/image.worker.ts', import.meta.url), { type: 'module' })
    worker = current
    current.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (worker !== current) return
      if (data.type === 'stage' && data.index !== undefined) status.value = `${selected[data.index]?.file.name}: ${data.stage}`
      if (data.type === 'result' && data.index !== undefined && data.result) {
        const source = selected[data.index]
        if (!source) return
        const { blob, width, height, text } = data.result
        const filename = uniqueFilename(data.result.filename, outputs.value.map(item => item.filename))
        outputs.value = [...outputs.value, { filename, blob, url: URL.createObjectURL(blob), originalUrl: source.url, originalName: source.file.name, originalBytes: source.file.size, outputBytes: blob.size, mime: blob.type, width: blob.type === 'image/svg+xml' ? source.width : width, height: blob.type === 'image/svg+xml' ? source.height : height, text }]
        completed.value++
        status.value = `${completed.value} of ${total.value} files finished`
      }
      if (data.type === 'error' && data.index !== undefined) {
        errors.value.push(`${selected[data.index]?.file.name || 'Image'}: ${data.message || 'Could not process this image.'}`)
        completed.value++
        status.value = `${completed.value} of ${total.value} files finished`
      }
      if (data.type === 'complete') {
        current.terminate()
        worker = null
        running.value = false
        status.value = errors.value.length ? `Finished with ${errors.value.length} ${errors.value.length === 1 ? 'error' : 'errors'}.` : `Completed ${completed.value} ${completed.value === 1 ? 'image' : 'images'}.`
      }
    }
    current.onerror = () => {
      if (worker !== current) return
      errors.value.push('The image worker stopped unexpectedly. Try a smaller image or another browser.')
      current.terminate()
      worker = null
      running.value = false
      status.value = 'Processing stopped.'
    }
    current.postMessage({ files: selected.map(item => toolId === 'images:to-base64' ? item.file : settings.format === 'Original' && item.vectorFile ? item.vectorFile : item.processingFile || item.file), toolId, settings })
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
      const link = document.createElement('a')
      link.href = zipUrl
      link.download = 'filekit-images.zip'
      link.click()
    } catch { errors.value.push('Could not create the ZIP. Download the files one by one instead.') }
    finally { zipping.value = false }
  }
  onUnmounted(reset)
  return { outputs, errors, running, zipping, completed, total, status, run, cancel, reset, downloadZip }
}
