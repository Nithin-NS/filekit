import { processImage } from '../lib/image-engine'
import type { ImageSettings } from '../lib/image-plan'

type Request = { files: File[]; toolId: string; settings: ImageSettings }
const worker = self as unknown as { onmessage: ((event: MessageEvent<Request>) => void) | null; postMessage: (message: unknown) => void }
worker.onmessage = async ({ data }) => {
  for (const [index, file] of data.files.entries()) {
    try {
      const result = await processImage(file, data.toolId, data.settings, stage => worker.postMessage({ type: 'stage', index, stage }))
      worker.postMessage({ type: 'result', index, result })
    } catch (error) {
      worker.postMessage({ type: 'error', index, message: error instanceof Error ? error.message : 'Could not process this image.' })
    }
  }
  worker.postMessage({ type: 'complete' })
}
