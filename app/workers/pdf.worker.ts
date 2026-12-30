import { inspectPdf, previewPdfPage, processPdf } from '../lib/pdf-engine'
import { pdfError, type PageRef, type PdfSettings } from '../lib/pdf-plan'

type Request = { kind: 'inspect' | 'preview' | 'process'; files: File[]; index?: number; toolId?: string; settings?: PdfSettings; pages?: PageRef[]; signature?: { text: string; page: PageRef; x: number; y: number } }
const worker = self as unknown as { onmessage: ((event: MessageEvent<Request>) => void) | null; postMessage: (message: unknown) => void }
worker.onmessage = async ({ data }) => {
  try {
    if (data.kind === 'inspect') {
      for (const [index, file] of data.files.entries()) {
        try { await inspectPdf(file, index, page => worker.postMessage({ type: 'page', page })) }
        catch (error) { worker.postMessage({ type: 'inspect-error', index, message: pdfError(error) }) }
      }
    } else if (data.kind === 'preview') {
      worker.postMessage({ type: 'preview', blob: await previewPdfPage(data.files[0]!, data.index || 0) })
    } else {
      await processPdf(data.files, data.toolId || '', data.settings || {}, data.pages || [], result => worker.postMessage({ type: 'result', result }), (done, total, status) => worker.postMessage({ type: 'progress', done, total, status }), data.signature)
    }
  } catch (error) { worker.postMessage({ type: 'error', message: pdfError(error) }) }
  worker.postMessage({ type: 'complete' })
}
