import { checkDimensions } from '~/lib/image-plan'
import { prepareSvg } from '~/lib/svg-image'
export type LocalFile = { id: number; file: File; processingFile?: File; vectorFile?: File; url?: string; width?: number; height?: number; previewError?: boolean }

export function useLocalFiles(accept: string, multiple = false, maxMb = 100) {
  const files = ref<LocalFile[]>([])
  const errors = ref<string[]>([])
  const validating = ref(false)
  let nextId = 0
  let generation = 0
  const allowed = (file: File) => accept.split(',').some(part => {
    const token = part.trim().toLowerCase()
    return token.endsWith('/*') ? file.type.startsWith(token.slice(0, -1)) : token.startsWith('.') ? file.name.toLowerCase().endsWith(token) : file.type === token
  })
  function remove(id: number) {
    const item = files.value.find(file => file.id === id)
    if (item?.url) URL.revokeObjectURL(item.url)
    files.value = files.value.filter(file => file.id !== id)
  }
  function clear() { generation++; validating.value = false; files.value.forEach(item => { if (item.url) URL.revokeObjectURL(item.url) }); files.value = []; errors.value = [] }
  async function add(selected: File[]) {
    const current = ++generation
    validating.value = true
    errors.value = []
    try {
      for (const file of selected) {
        if (current !== generation) return
        if (!allowed(file)) { errors.value.push(`${file.name}: unsupported file type. Choose ${accept.replaceAll(',', ', ')}.`); continue }
        if (!file.size) { errors.value.push(`${file.name}: the file is empty. Choose another file.`); continue }
        if (file.size > maxMb * 1024 * 1024) { errors.value.push(`${file.name}: files must be ${maxMb} MB or smaller.`); continue }
        if (files.value.some(item => item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified)) { errors.value.push(`${file.name}: this file is already selected.`); continue }
        let width: number | undefined
        let height: number | undefined
        let processingFile: File | undefined
        let vectorFile: File | undefined
        if (file.type.startsWith('image/') || /\.(jpe?g|png|webp|avif|bmp|gif|svg)$/i.test(file.name)) {
          try {
            if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
              const prepared = await prepareSvg(file)
              processingFile = prepared.file
              vectorFile = prepared.vectorFile
              width = prepared.width; height = prepared.height
            } else {
              const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
              width = bitmap.width; height = bitmap.height; bitmap.close()
            }
            checkDimensions(width, height)
          } catch (error) { errors.value.push(`${file.name}: ${error instanceof Error && (error.message.startsWith('Image dimensions') || error.message.startsWith('SVG') || error.message.startsWith('This browser could not prepare')) ? error.message : 'image could not be opened. Choose an uncorrupted, browser-supported image.'}`); continue }
        }
        if (current !== generation) return
        if (!multiple) {
          files.value.forEach(item => { if (item.url) URL.revokeObjectURL(item.url) })
          files.value = []
        }
        files.value.push({ id: nextId++, file, processingFile, vectorFile, width, height, url: width ? URL.createObjectURL(file) : undefined })
        if (!multiple) break
      }
    } finally { if (current === generation) validating.value = false }
  }
  function move(id: number, direction: number) {
    const index = files.value.findIndex(file => file.id === id)
    const next = index + direction
    if (index < 0 || next < 0 || next >= files.value.length) return
    const copy = [...files.value]; [copy[index], copy[next]] = [copy[next]!, copy[index]!]; files.value = copy
  }
  onUnmounted(clear)
  return { files, errors, validating, add, remove, clear, move }
}
