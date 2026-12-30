export async function buildIco(images: { size: number; blob: Blob }[]) {
  if (!images.length || images.length > 255) throw new Error('ICO needs between 1 and 255 images.')
  const data = await Promise.all(images.map(async image => ({ size: image.size, bytes: new Uint8Array(await image.blob.arrayBuffer()) })))
  const directory = new ArrayBuffer(6 + data.length * 16)
  const view = new DataView(directory)
  view.setUint16(2, 1, true)
  view.setUint16(4, data.length, true)
  let offset = directory.byteLength
  for (const [index, image] of data.entries()) {
    if (!Number.isInteger(image.size) || image.size < 1 || image.size > 256) throw new Error('ICO sizes must be 1–256 pixels.')
    const entry = 6 + index * 16
    view.setUint8(entry, image.size === 256 ? 0 : image.size)
    view.setUint8(entry + 1, image.size === 256 ? 0 : image.size)
    view.setUint16(entry + 4, 1, true)
    view.setUint16(entry + 6, 32, true)
    view.setUint32(entry + 8, image.bytes.byteLength, true)
    view.setUint32(entry + 12, offset, true)
    offset += image.bytes.byteLength
  }
  return new Blob([directory, ...data.map(image => image.bytes)], { type: 'image/x-icon' })
}
