export type PdfSettings = Record<string, string | number | boolean>
export type PageRef = { fileIndex: number; index: number; rotation?: number }

export const pdfToolIds = new Set([
  'pdf:merge', 'pdf:split', 'pdf:extract', 'pdf:delete-pages', 'pdf:reorder',
  'pdf:rotate', 'pdf:duplicate', 'pdf:reverse', 'pdf:organizer',
  'pdf:images-to-pdf', 'pdf:to-jpg', 'pdf:to-png', 'pdf:to-images',
  'pdf:viewer', 'pdf:to-text', 'pdf:watermark', 'pdf:page-numbers',
  'pdf:remove-metadata', 'pdf:sign', 'pdf:compress'
])

export function parsePageRange(value: string, count: number): number[] {
  if (!Number.isInteger(count) || count < 1) throw new Error('The PDF has no pages.')
  const result: number[] = []
  for (const part of value.split(',')) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part)
    if (!match) throw new Error('Use page numbers such as 1-3,5.')
    const first = Number(match[1]); const last = match[2] ? Number(match[2]) : first
    if (first < 1 || last > count || first > last) throw new Error(`Page range must be between 1 and ${count}.`)
    for (let page = first; page <= last; page++) if (!result.includes(page - 1)) result.push(page - 1)
  }
  return result
}

export function splitRanges(value: string, count: number): number[][] {
  return value.split(';').map(part => parsePageRange(part, count))
}

export function pdfName(name: string, suffix: string, extension = 'pdf') {
  return `${name.replace(/\.pdf$/i, '').replace(/\.[^.]+$/, '')}-${suffix}.${extension}`
}

export function pdfError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  if (/password|encrypted|encryption/i.test(message)) return 'Password-protected PDFs are not supported. Open an unprotected copy and try again.'
  if (/invalid pdf|no pdf header|trailer|xref|malformed|missing document/i.test(message)) return 'This PDF is malformed or cannot be opened by this browser.'
  return message || 'Could not process this PDF.'
}
