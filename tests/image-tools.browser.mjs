import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import JSZip from 'jszip'

const port = 3201
const base = `http://127.0.0.1:${port}`
const server = spawn(process.execPath, ['.output/server/index.mjs'], { env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) }, stdio: 'pipe' })
server.stderr.on('data', data => process.stderr.write(data))
let ready = false
for (let i = 0; i < 100; i++) {
  try { if ((await fetch(base)).ok) { ready = true; break } } catch { /* server starting */ }
  await new Promise(resolve => setTimeout(resolve, 100))
}
if (!ready) throw new Error('Built app did not start')
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const browser = await chromium.launch({ headless: true, args: ['--no-proxy-server'], ...(existsSync(chromePath) ? { executablePath: chromePath } : {}) })

async function fixture(page, mime, width = 8, height = 6) {
  const dataUrl = await page.evaluate(({ mime, width, height }) => {
    const canvas = document.createElement('canvas')
    canvas.width = width; canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ff0000'; ctx.fillRect(0, 0, width / 2, height)
    ctx.fillStyle = '#0000ff'; ctx.fillRect(width / 2, 0, width / 2, height)
    ctx.clearRect(0, 0, Math.max(1, width / 4), Math.max(1, height / 4))
    return canvas.toDataURL(mime, 0.95)
  }, { mime, width, height })
  return Buffer.from(dataUrl.split(',')[1], 'base64')
}
async function runTool(page, slug, files, settings = {}) {
  await page.goto(`${base}/images/${slug}`)
  await page.waitForTimeout(300)
  await page.locator('.file-dropzone input[type=file]').setInputFiles(files)
  try { await page.locator('.file-row').first().waitFor({ timeout: 10000 }) }
  catch (error) { console.error('Selection failed:', slug, await page.locator('.file-errors').allInnerTexts(), await page.locator('.file-dropzone input').evaluate(el => ({ handlers: Object.keys(el._vei || {}), files: el.files.length }))); throw error }
  for (const [label, value] of Object.entries(settings)) {
    const field = page.getByLabel(label, { exact: true })
    if (typeof value === 'boolean') { if (value) await field.check(); else await field.uncheck() }
    else if (typeof value === 'number') await field.fill(String(value))
    else await field.selectOption(value)
  }
  await page.locator('.process-button').click()
  try { await page.locator('.output-card').first().waitFor({ timeout: 10000 }) }
  catch (error) { console.error(slug, await page.locator('.results-panel').innerText(), await page.locator('.file-errors').allInnerTexts()); throw error }
  assert.equal(await page.locator('.file-errors').count(), 0, `processing error on ${slug}`)
  return page.locator('.output-card').first().getByRole('link', { name: 'Download' }).getAttribute('href')
}
async function output(page, url) {
  return page.evaluate(async url => {
    const blob = await (await fetch(url)).blob()
    const bytes = new Uint8Array(await blob.arrayBuffer())
    const bitmap = blob.type.startsWith('image/') && !['image/x-icon', 'image/svg+xml'].includes(blob.type) ? await createImageBitmap(blob) : null
    let corner
    const width = bitmap?.width
    const height = bitmap?.height
    if (bitmap) {
      const canvas = document.createElement('canvas')
      canvas.width = bitmap.width; canvas.height = bitmap.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(bitmap, 0, 0)
      corner = [...ctx.getImageData(0, 0, 1, 1).data]
      bitmap.close()
    }
    return { type: blob.type, size: blob.size, width, height, corner, head: [...bytes.slice(0, 64)], text: ['text/plain', 'image/svg+xml'].includes(blob.type) ? await blob.text() : '' }
  }, url)
}
function withOrientation(jpg, orientation) {
  const exif = Buffer.from([255, 225, 0, 34, 69, 120, 105, 102, 0, 0, 77, 77, 0, 42, 0, 0, 0, 8, 0, 1, 1, 18, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0])
  return Buffer.concat([jpg.subarray(0, 2), exif, jpg.subarray(2)])
}

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true })
  page.on('pageerror', error => console.error('Page error:', error.message))
  const outbound = []
  page.on('request', request => { if ((!request.url().startsWith(base) && !request.url().startsWith(`blob:${base}`)) || !['GET', 'HEAD'].includes(request.method())) outbound.push(`${request.method()} ${request.url()}`) })
  await page.goto(base)
  const png = await fixture(page, 'image/png')
  const transparentPng = await fixture(page, 'image/png', 32, 32)
  const jpg = await fixture(page, 'image/jpeg')
  const webp = await fixture(page, 'image/webp')
  const file = (name, mimeType, buffer) => ({ name, mimeType, buffer })
  await page.locator('.hero-upload input[type=file]').setInputFiles(file('from-home.png', 'image/png', png))
  await page.locator('.suggested-tools').getByRole('link', { name: 'Image Convert' }).click()
  await page.waitForURL('**/images/convert')
  await page.locator('.file-row').getByText('from-home.png').waitFor()
  await page.locator('.process-button').click()
  await page.getByAltText('After: from-home-converted.png').waitFor()
  await page.reload()
  assert.equal(await page.locator('.file-row').count(), 0, 'selected file should not persist after reload')
  const cases = [
    ['compress', file('sample.jpg', 'image/jpeg', jpg), 'image/jpeg'],
    ['resize', file('sample.png', 'image/png', png), 'image/png'],
    ['convert', file('sample.png', 'image/png', png), 'image/png'],
    ['jpg-to-png', file('sample.jpg', 'image/jpeg', jpg), 'image/png'],
    ['png-to-jpg', file('sample.png', 'image/png', transparentPng), 'image/jpeg'],
    ['jpg-to-webp', file('sample.jpg', 'image/jpeg', jpg), 'image/webp'],
    ['png-to-webp', file('sample.png', 'image/png', png), 'image/webp'],
    ['webp-to-jpg', file('sample.webp', 'image/webp', webp), 'image/jpeg'],
    ['webp-to-png', file('sample.webp', 'image/webp', webp), 'image/png'],
    ['crop', file('sample.png', 'image/png', png), 'image/png'],
    ['rotate', file('sample.png', 'image/png', png), 'image/png'],
    ['flip', file('sample.png', 'image/png', png), 'image/png'],
    ['remove-metadata', file('sample.png', 'image/png', png), 'image/png'],
    ['to-base64', file('sample.png', 'image/png', png), 'text/plain'],
    ['favicon-generator', file('sample.png', 'image/png', png), 'image/x-icon'],
  ]
  for (const [slug, input, mime] of cases) {
    const url = await runTool(page, slug, input, slug === 'resize' ? { Width: 4 } : slug === 'crop' ? { 'Start X': 1, 'Start Y': 1, 'Crop width': 3, 'Crop height': 2 } : {})
    const result = await output(page, url)
    assert.equal(result.type, mime, `${slug} MIME`)
    assert(result.size > 0, `${slug} empty`)
    if (slug === 'compress') {
      const download = page.waitForEvent('download')
      await page.locator('.output-card').first().getByRole('link', { name: 'Download' }).click()
      assert.equal((await download).suggestedFilename(), 'sample-compressed.jpg')
    }
    if (slug === 'resize') assert.equal(result.width, 4)
    if (slug === 'crop') assert.deepEqual([result.width, result.height], [3, 2])
    if (slug === 'crop') assert(result.corner[0] > 240 && result.corner[2] < 20, 'crop should keep the red region')
    if (slug === 'rotate') assert.deepEqual([result.width, result.height], [6, 8])
    if (slug === 'flip') assert(result.corner[2] > 240 && result.corner[0] < 20, 'horizontal flip should move blue to the left')
    if (slug === 'png-to-jpg') assert(result.corner.slice(0, 3).every(channel => channel > 235), 'JPEG transparency should flatten to white')
    if (slug === 'to-base64') assert.deepEqual(Buffer.from(result.text.split(',')[1], 'base64'), png)
    if (slug === 'favicon-generator') assert.deepEqual(result.head.slice(0, 6), [0, 0, 1, 0, 3, 0])
    if (slug === 'convert') {
      await page.getByAltText('Before: sample.png').waitFor()
      await page.getByAltText('After: sample-converted.png').waitFor()
      const oldUrl = url
      await page.getByRole('button', { name: 'Process another file' }).click()
      assert.equal(await page.evaluate(async oldUrl => { try { await fetch(oldUrl); return true } catch { return false } }, oldUrl), false, 'output URL should be revoked')
    }
  }
  const logoSvg = readFileSync('public/logos/filekit-lime-mark.svg')
  const logoFile = file('filekit-lime-mark.svg', 'image/svg+xml', logoSvg)
  const compressedSvgUrl = await runTool(page, 'compress', logoFile)
  const compressedSvg = await output(page, compressedSvgUrl)
  assert.equal(compressedSvg.type, 'image/svg+xml')
  assert(compressedSvg.size < logoSvg.length, 'formatted SVG should become smaller without rasterization')
  assert.match(compressedSvg.text, /<path\b/)
  assert.match(compressedSvg.text, /viewBox="0 0 64 64"/)
  await page.waitForFunction(() => (document.querySelector('img[alt="After: filekit-lime-mark-compressed.svg"]')?.naturalWidth || 0) > 0)
  assert.equal(await page.getByLabel('Quality: 80%').isDisabled(), true)
  assert.equal(await page.getByLabel('Maximum width').isDisabled(), true)
  const svgDownload = page.waitForEvent('download')
  await page.locator('.output-card').first().getByRole('link', { name: 'Download' }).click()
  assert.equal((await svgDownload).suggestedFilename(), 'filekit-lime-mark-compressed.svg')
  assert.equal((await output(page, await runTool(page, 'compress', logoFile, { 'Output format': 'PNG' }))).type, 'image/png')
  await page.goto(`${base}/images/resize`)
  await page.locator('.file-dropzone input[type=file]').setInputFiles(logoFile)
  await page.locator('.file-row').first().waitFor()
  await page.locator('.process-button').click()
  await page.getByText(/Original SVG output is available for compression only/).waitFor()
  assert.equal(await page.locator('.output-card').count(), 0)
  const convertedSvg = await output(page, await runTool(page, 'convert', logoFile))
  assert.deepEqual([convertedSvg.type, convertedSvg.width, convertedSvg.height], ['image/png', 64, 64], 'SVG should convert to a real PNG')
  await page.getByAltText('Before: filekit-lime-mark.svg').waitFor()
  await page.getByAltText('After: filekit-lime-mark-converted.png').waitFor()
  const svgFavicon = await output(page, await runTool(page, 'favicon-generator', logoFile))
  assert.deepEqual(svgFavicon.head.slice(0, 6), [0, 0, 1, 0, 3, 0], 'SVG should produce a real ICO')
  const encodedSvg = await output(page, await runTool(page, 'to-base64', logoFile))
  assert.equal(encodedSvg.text.slice(0, 26), 'data:image/svg+xml;base64,')
  assert.deepEqual(Buffer.from(encodedSvg.text.split(',')[1], 'base64'), logoSvg, 'Base64 should encode the original SVG')
  await page.goto(`${base}/images/convert`)
  await page.locator('.file-dropzone input[type=file]').setInputFiles(file('remote.svg', 'image/svg+xml', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><image href="https://example.com/image.png"/></svg>')))
  await page.getByText(/SVG contains scripts or external resources/).waitFor()
  assert.equal(await page.locator('.file-row').count(), 0)
  await runTool(page, 'batch-compress', [logoFile, file('sample.png', 'image/png', png)])
  await page.locator('.output-card').nth(1).waitFor()
  assert.deepEqual(await page.locator('.output-card .output-row strong').allInnerTexts(), ['filekit-lime-mark-compressed.svg', 'sample-compressed.png'])
  const mixedDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download all as ZIP' }).click()
  const mixedZip = await JSZip.loadAsync(readFileSync(await (await mixedDownload).path()))
  assert.deepEqual(Object.keys(mixedZip.files).sort(), ['filekit-lime-mark-compressed.svg', 'sample-compressed.png'])
  for (const slug of ['batch-images', 'batch-resize', 'batch-convert', 'batch-compress']) {
    await runTool(page, slug, [file('one.png', 'image/png', png), file('two.png', 'image/png', png)])
    await page.locator('.output-card').nth(1).waitFor()
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download all as ZIP' }).click()
    const zipFile = await download
    const zip = await JSZip.loadAsync(readFileSync(await zipFile.path()))
    assert.equal(Object.keys(zip.files).length, 2, `${slug} ZIP entries`)
  }
  const orientedUrl = await runTool(page, 'remove-metadata', file('turned.jpg', 'image/jpeg', withOrientation(jpg, 6)))
  const oriented = await output(page, orientedUrl)
  assert.deepEqual([oriented.width, oriented.height], [6, 8], 'EXIF orientation should be applied once')
  assert(!Buffer.from(oriented.head).toString('latin1').includes('Exif'), 'output should remove EXIF metadata')
  await page.goto(`${base}/images/convert`)
  await page.waitForTimeout(300)
  await page.locator('.file-dropzone input[type=file]').setInputFiles(file('sample.png', 'image/png', png))
  await page.locator('.file-row').first().waitFor()
  await page.getByLabel('Output format').selectOption('AVIF')
  await page.locator('.process-button').click()
  await page.waitForFunction(() => Boolean(document.querySelector('.output-card, .file-errors')))
  if (await page.locator('.output-card').count()) assert.equal((await output(page, await page.getByRole('link', { name: 'Download' }).getAttribute('href'))).type, 'image/avif')
  else assert.match(await page.locator('.file-errors').innerText(), /cannot encode AVIF/)
  const large = await fixture(page, 'image/png', 1800, 1200)
  await page.goto(`${base}/images/batch-resize`)
  await page.waitForTimeout(300)
  await page.locator('.file-dropzone input[type=file]').setInputFiles(['one', 'two', 'three'].map(name => file(`${name}.png`, 'image/png', large)))
  await page.locator('.file-row').nth(2).waitFor()
  await page.getByLabel('Maximum width').fill('600')
  await page.locator('.process-button').click()
  await page.getByRole('button', { name: 'Cancel processing' }).click()
  await page.getByText(/Canceled after/).waitFor()
  assert.equal(await page.locator('.file-row').count(), 3, 'cancellation should keep inputs')
  await page.goto(`${base}/images/jpg-to-png`)
  await page.waitForTimeout(300)
  await page.locator('.file-dropzone input[type=file]').setInputFiles(file('wrong.jpg', 'image/jpeg', png))
  await page.locator('.file-row').first().waitFor()
  await page.locator('.process-button').click()
  await page.getByText(/needs a JPG image/).waitFor()
  await page.locator('.file-dropzone input[type=file]').setInputFiles(file('bad.jpg', 'image/jpeg', Buffer.from('not an image')))
  await page.getByText(/image could not be opened/).waitFor()
  assert.match(await page.locator('.file-row').first().innerText(), /wrong\.jpg/, 'invalid replacement must keep the selected file')
  await page.getByRole('button', { name: 'Clear all' }).click()
  await page.locator('.file-dropzone input[type=file]').setInputFiles(file('bad.jpg', 'image/jpeg', Buffer.from('not an image')))
  await page.getByText(/image could not be opened/).waitFor()
  assert.equal(await page.locator('.file-row').count(), 0)
  await page.goto(`${base}/pdf/merge`)
  await page.getByText('PDFs are processed locally in your browser.').first().waitFor()
  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto(`${base}/images/resize`)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.deepEqual(outbound, [], 'unexpected non-local requests')
  console.log('Browser image tests passed')
} finally { await browser.close(); server.kill() }
