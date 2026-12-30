import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { PDFDocument, StandardFonts } from 'pdf-lib'
import JSZip from 'jszip'

if (!Uint8Array.prototype.toHex) Uint8Array.prototype.toHex = function () { return Buffer.from(this).toString('hex') }
const { getDocument, OPS } = await import('pdfjs-dist/legacy/build/pdf.mjs')

const port = 3202
const base = `http://127.0.0.1:${port}`
const server = spawn(process.execPath, ['.output/server/index.mjs'], { env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) }, stdio: 'pipe' })
server.stderr.on('data', data => process.stderr.write(data))
for (let index = 0; index < 100; index++) {
  try { if ((await fetch(base)).ok) break } catch { /* waiting for built app */ }
  if (index === 99) throw new Error('Built app did not start')
  await new Promise(resolve => setTimeout(resolve, 100))
}
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const browser = await chromium.launch({ headless: true, args: ['--no-proxy-server'], ...(existsSync(chromePath) ? { executablePath: chromePath } : {}) })

async function pdf(name, pages = 2, objectStreams = true) {
  const document = await PDFDocument.create()
  const font = await document.embedFont(StandardFonts.Helvetica)
  document.setTitle(`Original ${name}`)
  for (let index = 0; index < pages; index++) {
    const page = document.addPage([320, 440])
    page.drawText(`${name} page ${index + 1}`, { x: 40, y: 380, size: 20, font })
    page.drawRectangle({ x: 40, y: 40, width: 200, height: 60 })
  }
  return Buffer.from(await document.save({ useObjectStreams: objectStreams }))
}
function input(name, buffer, mimeType = 'application/pdf') { return { name, mimeType, buffer } }
async function contents(bytes) {
  const task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true })
  const document = await task.promise
  try {
    const pages = []
    for (let index = 1; index <= document.numPages; index++) {
      const page = await document.getPage(index)
      pages.push({ text: (await page.getTextContent()).items.map(item => 'str' in item ? item.str : '').join(' '), vector: (await page.getOperatorList()).fnArray.includes(OPS.constructPath) })
    }
    return pages
  } finally { await task.destroy() }
}
async function resultBytes(page) {
  const urls = await page.locator('.output-card .output-row a[download]').evaluateAll(links => links.map(link => ({ href: link.href, name: link.download })))
  return Promise.all(urls.map(async item => ({ name: item.name, bytes: Buffer.from(await page.evaluate(async url => [...new Uint8Array(await (await fetch(url)).arrayBuffer())], item.href)) })))
}
async function run(page, slug, files, setup = async () => {}) {
  await page.goto(`${base}/pdf/${slug}`)
  await page.waitForLoadState('networkidle')
  await page.locator('.file-dropzone input[type=file]').setInputFiles(files)
  if (slug !== 'images-to-pdf') {
    try { await page.locator('.pdf-page-tile').first().waitFor({ timeout: 20000 }) }
    catch (error) { console.error('Preview failed:', slug, await page.locator('.file-errors').allInnerTexts(), await page.locator('.workspace-panel').innerText()); throw error }
  }
  await page.locator('.process-button').waitFor({ state: 'visible' })
  await setup()
  await page.locator('.process-button').click()
  try { await page.locator('.output-card').first().waitFor({ timeout: 30000 }) }
  catch (error) { console.error(slug, await page.locator('.file-errors').allInnerTexts(), await page.locator('.results-panel').innerText()); throw error }
  assert.equal(await page.locator('.file-errors').count(), 0, `${slug} showed an error`)
  const outputs = await resultBytes(page)
  assert(outputs.length > 0, `${slug} produced no output`)
  return outputs
}

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true })
  const pageErrors = []
  const external = []
  const uploads = []
  page.on('pageerror', error => pageErrors.push(error.message))
  page.on('request', request => { if (!request.url().startsWith(base) && !request.url().startsWith('blob:') && !request.url().startsWith('data:')) external.push(request.url()); if (!['GET', 'HEAD'].includes(request.method()) || request.postData()) uploads.push(`${request.method()} ${request.url()}`) })
  const one = input('one.pdf', await pdf('One'))
  const two = input('two.pdf', await pdf('Two', 1))
  const count = async bytes => (await PDFDocument.load(bytes)).getPageCount()

  await page.goto(base)
  await page.locator('.hero-upload input[type=file]').setInputFiles(one)
  await page.locator('.suggested-tools').getByRole('link', { name: 'PDF Merge' }).click()
  await page.waitForURL('**/pdf/merge')
  await page.locator('.file-row').getByText('one.pdf').waitFor()
  await page.locator('.pdf-page-tile').first().waitFor()
  await page.reload()
  assert.equal(await page.locator('.file-row').count(), 0, 'selected PDF should not persist after reload')

  let outputs = await run(page, 'merge', [one, two])
  assert.equal(await count(outputs[0].bytes), 3)
  assert.match((await contents(outputs[0].bytes))[2].text, /Two page 1/)
  outputs = await run(page, 'split', [one], async () => { await page.getByLabel('Split mode').selectOption('Every page') })
  assert.equal(outputs.length, 2)
  assert.equal(await count(outputs[0].bytes), 1)
  outputs = await run(page, 'extract', [one], async () => { await page.getByLabel('Select page 1').uncheck() })
  assert.equal(await count(outputs[0].bytes), 1)
  outputs = await run(page, 'delete-pages', [one], async () => { await page.getByLabel('Select page 1').check() })
  assert.equal(await count(outputs[0].bytes), 1)
  outputs = await run(page, 'reorder', [one], async () => { await page.locator('.pdf-page-tile').nth(1).dragTo(page.locator('.pdf-page-tile').first()) })
  assert.equal(await count(outputs[0].bytes), 2)
  assert.match((await contents(outputs[0].bytes))[0].text, /One page 2/)
  outputs = await run(page, 'rotate', [one])
  assert.equal((await PDFDocument.load(outputs[0].bytes)).getPage(0).getRotation().angle, 90)
  outputs = await run(page, 'duplicate', [one], async () => { await page.getByLabel('Select page 1').check() })
  assert.equal(await count(outputs[0].bytes), 3)
  outputs = await run(page, 'reverse', [one])
  assert.match((await contents(outputs[0].bytes))[0].text, /One page 2/)
  outputs = await run(page, 'organizer', [one], async () => { await page.getByRole('button', { name: 'Rotate page 1' }).click(); await page.getByRole('button', { name: 'Duplicate page 1' }).click(); await page.getByLabel('Select page 2').uncheck() })
  assert.equal(await count(outputs[0].bytes), 2)
  assert.equal((await PDFDocument.load(outputs[0].bytes)).getPage(0).getRotation().angle, 90)
  assert((await contents(outputs[0].bytes))[0].vector)

  const imageDataUrl = await page.evaluate(() => { const canvas = document.createElement('canvas'); canvas.width = 12; canvas.height = 8; canvas.getContext('2d').fillRect(0, 0, 12, 8); return canvas.toDataURL('image/png') })
  const image = input('image.png', Buffer.from(imageDataUrl.split(',')[1], 'base64'), 'image/png')
  outputs = await run(page, 'images-to-pdf', [image], async () => { await page.getByLabel('Page size').selectOption('Letter') })
  assert.equal((await PDFDocument.load(outputs[0].bytes)).getPage(0).getWidth(), 612)
  outputs = await run(page, 'images-to-pdf', [image], async () => { await page.getByLabel('Page size').selectOption('Original dimensions') })
  assert.equal((await PDFDocument.load(outputs[0].bytes)).getPage(0).getWidth(), 12)
  outputs = await run(page, 'images-to-pdf', [image])
  assert.equal(Math.round((await PDFDocument.load(outputs[0].bytes)).getPage(0).getWidth()), 595)
  outputs = await run(page, 'images-to-pdf', [input('filekit-lime-mark.svg', readFileSync('public/logos/filekit-lime-mark.svg'), 'image/svg+xml')], async () => { await page.getByLabel('Page size').selectOption('Original dimensions') })
  assert.equal((await PDFDocument.load(outputs[0].bytes)).getPage(0).getWidth(), 64)
  for (const slug of ['to-jpg', 'to-png', 'to-images']) {
    outputs = await run(page, slug, [one], async () => { await page.getByLabel('Rendering resolution (DPI)').selectOption('72') })
    assert.equal(outputs.length, 2)
    assert.equal(outputs[0].bytes[0], slug === 'to-jpg' ? 0xff : 0x89)
  }
  outputs = await run(page, 'viewer', [one])
  assert.deepEqual(outputs[0].bytes, one.buffer)
  await page.waitForFunction(() => (document.querySelector('.pdf-large-sheet img')?.naturalWidth || 0) >= 300)
  outputs = await run(page, 'to-text', [one])
  assert.match(outputs[0].bytes.toString(), /One page 1/)
  outputs = await run(page, 'watermark', [one])
  assert.equal(await count(outputs[0].bytes), 2)
  assert.match((await contents(outputs[0].bytes))[0].text, /DRAFT/)
  outputs = await run(page, 'page-numbers', [one])
  assert.equal(await count(outputs[0].bytes), 2)
  assert.match((await contents(outputs[0].bytes))[1].text, /2/)
  outputs = await run(page, 'remove-metadata', [one])
  assert.notEqual((await PDFDocument.load(outputs[0].bytes)).getTitle(), 'Original One')
  outputs = await run(page, 'sign', [one], async () => { await page.getByRole('button', { name: 'Preview page 2' }).click(); await page.getByLabel('Visual signature text').fill('Ada Example'); await page.locator('.pdf-large-sheet').click({ position: { x: 50, y: 100 } }) })
  assert.equal(await count(outputs[0].bytes), 2)
  assert.doesNotMatch((await contents(outputs[0].bytes))[0].text, /Ada Example/)
  assert.match((await contents(outputs[0].bytes))[1].text, /Ada Example/)
  const large = input('large.pdf', await pdf('Large', 8, false))
  outputs = await run(page, 'compress', [large])
  assert(outputs[0].bytes.length < large.buffer.length)
  assert.match(await page.locator('.output-card').innerText(), new RegExp(`${(large.buffer.length - outputs[0].bytes.length).toLocaleString()} bytes saved`))
  assert.equal(await count(outputs[0].bytes), 8)
  assert((await contents(outputs[0].bytes))[0].vector)
  await page.goto(`${base}/pdf/compress`)
  await page.waitForLoadState('networkidle')
  await page.locator('.file-dropzone input[type=file]').setInputFiles(one)
  await page.locator('.pdf-page-tile').first().waitFor()
  await page.locator('.process-button').click()
  await page.waitForFunction(() => document.querySelector('.output-card') || document.querySelector('.file-errors'))
  if (await page.locator('.output-card').count()) assert((await resultBytes(page))[0].bytes.length < one.buffer.length)
  else assert.match(await page.locator('.file-errors').innerText(), /cannot be reduced/)

  await page.goto(`${base}/pdf/to-png`)
  await page.waitForLoadState('networkidle')
  await page.locator('.file-dropzone input[type=file]').setInputFiles(one)
  await page.locator('.pdf-page-tile').nth(1).waitFor()
  await page.locator('.process-button').click()
  await page.locator('.output-card').nth(1).waitFor()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download all as ZIP' }).click()
  const zip = await JSZip.loadAsync(await (await download).path().then(path => import('node:fs/promises').then(fs => fs.readFile(path))))
  assert.equal(Object.keys(zip.files).length, 2)

  await page.goto(`${base}/pdf/to-png`)
  await page.waitForLoadState('networkidle')
  await page.locator('.file-dropzone input[type=file]').setInputFiles(input('many.pdf', await pdf('Many', 25)))
  await page.locator('.pdf-page-tile').nth(24).waitFor({ timeout: 30000 })
  await page.locator('.process-button').click()
  await page.getByRole('button', { name: 'Cancel processing' }).click()
  await page.getByText(/Canceled after/).waitFor()
  assert.equal(await page.locator('.file-row').count(), 1)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${base}/pdf/viewer`)
  await page.waitForLoadState('networkidle')
  await page.locator('.file-dropzone input[type=file]').setInputFiles(one)
  await page.locator('.pdf-page-tile').first().waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)

  await page.goto(`${base}/pdf/merge`)
  await page.waitForLoadState('networkidle')
  await page.locator('.file-dropzone input[type=file]').setInputFiles(input('bad.pdf', Buffer.from('broken')))
  await page.getByText(/malformed|cannot be opened/i).waitFor({ timeout: 15000 })
  assert.equal(await page.locator('.output-card').count(), 0)
  assert.deepEqual(pageErrors, [])
  assert.deepEqual(external, [])
  assert.deepEqual(uploads, [])
  console.log('PDF browser tests passed: 20 tools, ZIP, malformed input, local-only requests')
} finally { await browser.close(); server.kill() }
