import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { PDFDocument, StandardFonts } from 'pdf-lib'

const port = 3203
const base = `http://127.0.0.1:${port}`
const publicOrigin = 'https://filekit.example'
const server = spawn(process.execPath, ['.output/server/index.mjs'], { env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), NUXT_PUBLIC_SITE_URL: publicOrigin }, stdio: 'pipe' })
server.stderr.on('data', data => process.stderr.write(data))
let ready = false
for (let index = 0; index < 100; index++) {
  try { if ((await fetch(base)).ok) { ready = true; break } } catch { /* waiting for built app */ }
  await new Promise(resolve => setTimeout(resolve, 100))
}
if (!ready) throw new Error('Built app did not start')
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const browser = await chromium.launch({ headless: true, args: ['--no-proxy-server'], ...(existsSync(chromePath) ? { executablePath: chromePath } : {}) })

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true })
  const pageErrors = []
  const external = []
  const uploads = []
  page.on('pageerror', error => pageErrors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(base) && !request.url().startsWith('blob:') && !request.url().startsWith('data:')) external.push(request.url())
    if (!['GET', 'HEAD'].includes(request.method()) || request.postData()) uploads.push(`${request.method()} ${request.url()}`)
  })

  await page.goto(base, { waitUntil: 'networkidle' })
  assert.deepEqual(await page.locator('.header-nav a').allInnerTexts(), ['Images', 'PDF'])
  const heroAudit = await page.evaluate(() => {
    const upload = getComputedStyle(document.querySelector('.hero-upload'))
    const eyebrow = getComputedStyle(document.querySelector('.hero .eyebrow'))
    return {
      headline: document.querySelector('.hero h1')?.innerText,
      headingBorder: getComputedStyle(document.querySelector('.hero-copy')).borderTopWidth,
      eyebrow: { background: eyebrow.backgroundColor, color: eyebrow.color, radius: eyebrow.borderRadius, padding: eyebrow.padding },
      uploadBorders: [upload.borderTopColor, upload.borderRightColor, upload.borderBottomColor, upload.borderLeftColor],
      imageHeader: getComputedStyle(document.querySelector('.category-card.images .category-card-head')).backgroundColor,
      pdfHeader: getComputedStyle(document.querySelector('.category-card.pdf .category-card-head')).backgroundColor,
      toolCard: getComputedStyle(document.querySelector('.tool-card')).backgroundColor
    }
  })
  assert.match(heroAudit.headline, /Find a tool\./)
  assert.equal(heroAudit.headingBorder, '0px')
  assert.deepEqual(heroAudit.eyebrow, { background: 'rgb(1, 1, 1)', color: 'rgb(240, 240, 240)', radius: '2px', padding: '2px 10px' })
  assert.equal(new Set(heroAudit.uploadBorders).size, 1)
  assert.equal(await page.locator('.hero-steps').count(), 0)
  assert.deepEqual([heroAudit.imageHeader, heroAudit.pdfHeader, heroAudit.toolCard], ['rgb(188, 230, 250)', 'rgb(250, 142, 102)', 'rgb(255, 255, 255)'])
  const footer = page.getByRole('navigation', { name: 'Footer' })
  assert.deepEqual(await footer.locator('a').allInnerTexts(), ['Tools', 'Images', 'PDF', 'Privacy', 'Terms', 'Contact'])
  assert.equal(await footer.getByRole('link', { name: 'Contact' }).getAttribute('href'), 'mailto:nithin.sivan.1990@gmail.com')
  assert.equal(await page.locator('a[href^="mailto:"]').count(), 1)
  const iconLinks = await page.locator('link[rel="icon"]').evaluateAll(links => links.map(link => link.getAttribute('href')))
  assert(iconLinks.includes('/favicon.ico') && iconLinks.includes('/logos/filekit-lime-mark.svg'))
  const ico = new DataView(await (await fetch(`${base}/favicon.ico`)).arrayBuffer())
  assert.equal(ico.getUint16(4, true), 3)
  assert.deepEqual([0, 1, 2].map(index => ico.getUint8(6 + index * 16)), [16, 32, 48])
  const headerBefore = await page.locator('.header-nav a').first().evaluate(link => ({ color: getComputedStyle(link).color, background: getComputedStyle(link).backgroundColor }))
  await page.locator('.header-nav a').first().hover()
  await page.waitForTimeout(200)
  const headerHover = await page.locator('.header-nav a').first().evaluate(link => ({ color: getComputedStyle(link).color, background: getComputedStyle(link).backgroundColor, underline: getComputedStyle(link, '::after').content }))
  assert.notEqual(headerHover.color, headerBefore.color)
  assert.equal(headerHover.background, headerBefore.background)
  assert.equal(headerHover.underline, 'none')
  await page.goto(`${base}/images`, { waitUntil: 'networkidle' })
  const headerActive = await page.locator('.header-nav a[aria-current="page"]').evaluate(link => ({ color: getComputedStyle(link).color, background: getComputedStyle(link).backgroundColor, line: getComputedStyle(link, '::after').backgroundColor, bottom: link.getBoundingClientRect().bottom - Number.parseFloat(getComputedStyle(link, '::after').bottom), headerBottom: document.querySelector('.app-header').getBoundingClientRect().bottom }))
  assert.equal(headerActive.color, headerBefore.color)
  assert.equal(headerActive.background, headerBefore.background)
  assert.equal(headerActive.line, 'rgb(1, 1, 1)')
  assert(Math.abs(headerActive.bottom - headerActive.headerBottom) <= 1, 'active underline should meet the header edge')
  await page.goto(base, { waitUntil: 'networkidle' })
  const paths = [...new Set(await page.locator('.tool-card .card-link').evaluateAll(links => links.map(link => new URL(link.href).pathname)))]
  assert(paths.length >= 100, `Expected every catalog tool, found ${paths.length}`)
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text()
  const robots = await (await fetch(`${base}/robots.txt`)).text()
  const homeHtml = await (await fetch(base)).text()
  assert.match(homeHtml, /<title>Private Online File Tools \| FileKit<\/title>/)
  assert.match(homeHtml, /<meta name="description" content="Convert, compress, resize, and organize images and PDFs in your browser\./)
  assert.match(homeHtml, /<link rel="canonical" href="https:\/\/filekit\.example\/"/)
  assert.match(sitemap, /<urlset/)
  assert.match(sitemap, /https:\/\/filekit\.example\/images\/compress/)
  assert.match(sitemap, /https:\/\/filekit\.example\/privacy/)
  assert.match(sitemap, /https:\/\/filekit\.example\/terms/)
  assert.match(robots, /Sitemap: https:\/\/filekit\.example\/sitemap\.xml/)
  const titles = new Map()
  const planned = []
  for (const viewport of [{ width: 1280, height: 900 }, { width: 768, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport)
    for (const path of ['/', '/images', '/pdf', '/privacy', '/terms', ...paths]) {
      const response = await page.goto(`${base}${path}`, { waitUntil: 'load' })
      assert.equal(response.status(), 200, `${path} returned ${response.status()}`)
      const state = await page.evaluate(() => ({
        h1: document.querySelectorAll('main h1').length,
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content,
        ogTitle: document.querySelector('meta[property="og:title"]')?.content,
        ogDescription: document.querySelector('meta[property="og:description"]')?.content,
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        robots: document.querySelector('meta[name="robots"]')?.content,
        planned: !!document.querySelector('.tool-heading .planned-badge'),
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        logo: document.querySelector('.brand-link img')?.getAttribute('src'),
        workspaceColumns: document.querySelector('.category-grid') ? getComputedStyle(document.querySelector('.category-grid')).gridTemplateColumns.trim().split(/\s+/).length : 0,
        toolColumns: [...document.querySelectorAll('.tool-grid')].map(grid => getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length),
        radius: document.querySelector('.tool-card,.workspace-panel,.category-card,.legal-content') ? getComputedStyle(document.querySelector('.tool-card,.workspace-panel,.category-card,.legal-content')).borderRadius : '',
        headingFont: getComputedStyle(document.querySelector('h1')).fontFamily,
        bodyFont: getComputedStyle(document.body).fontFamily
      }))
      assert.equal(state.h1, 1, `${path}: expected one H1 at ${viewport.width}px`)
      assert(state.title && state.description && state.ogTitle && state.ogDescription, `${path}: incomplete metadata`)
      assert.equal(state.canonical, `${publicOrigin}${path}`, `${path}: canonical URL`)
      assert.equal(state.logo, '/logos/filekit-lime-logo.svg', `${path}: logo`)
      assert.equal(state.radius, '2px', `${path}: radius`)
      assert.match(state.headingFont, /Space Grotesk/)
      assert.match(state.bodyFont, /Inter/)
      assert.equal(state.overflow, false, `${path}: horizontal overflow at ${viewport.width}px`)
      if (path === '/') assert.equal(state.workspaceColumns, viewport.width >= 1280 ? 4 : viewport.width >= 640 ? 2 : 1)
      assert(state.toolColumns.every(columns => columns === (viewport.width >= 1280 ? 4 : viewport.width >= 640 ? 2 : 1)), `${path}: tool grid columns at ${viewport.width}px`)
      if (viewport.width === 1280) {
        assert(!titles.has(state.title), `${path}: duplicate title with ${titles.get(state.title)}`)
        titles.set(state.title, path)
        if (state.planned) { planned.push(path); assert.match(state.robots || '', /noindex/) }
      }
    }
  }
  assert(planned.length > 0, 'Unimplemented catalog pages must be marked Planned')
  for (const path of planned) assert(!sitemap.includes(`${publicOrigin}${path}</loc>`), `${path}: planned tool in sitemap`)
  assert.equal((sitemap.match(/<loc>/g) || []).length, paths.length - planned.length + 5)

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(base, { waitUntil: 'networkidle' })
  const initialResources = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name))
  assert(!initialResources.some(url => /(?:image|pdf)\.worker|jszip/i.test(url)), 'Processing bundles loaded on home page')
  const tokens = await page.evaluate(() => { const css = getComputedStyle(document.documentElement); return ['--color-primary', '--color-text', '--color-secondary', '--color-background', '--radius'].map(key => css.getPropertyValue(key).trim()) })
  assert.deepEqual(tokens.map(value => value.toLowerCase()), ['#c4f041', '#010101', '#fa8e66', '#f0f0f0', '2px'])

  await page.getByRole('searchbox', { name: 'Search tools' }).first().fill('image resize')
  await page.getByRole('link', { name: /Image Resize/ }).first().waitFor()
  await page.getByRole('searchbox', { name: 'Search tools' }).first().press('Enter')
  await page.waitForURL('**/images/resize')
  await page.getByRole('button', { name: 'Add Image Resize to favorites' }).first().click()
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.locator('.recent-section').getByText('Image Resize').waitFor()
  await page.getByRole('button', { name: 'Favorites', exact: true }).click()
  assert(await page.locator('#browse .tool-card').count() >= 1)
  await page.goto(`${base}/images`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Convert', exact: true }).click()
  assert((await page.locator('.tool-card').allInnerTexts()).every(text => text.includes('Convert')))
  await page.getByRole('searchbox', { name: 'Search tools' }).fill('jpg')
  assert((await page.locator('.tool-card').allInnerTexts()).every(text => /jpg/i.test(text)))
  await page.goto(`${base}/pdf`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Organize', exact: true }).click()
  assert((await page.locator('.tool-card').allInnerTexts()).every(text => text.includes('Organize')))
  await page.getByRole('button', { name: 'Search tools' }).first().click()
  await page.locator('#global-search').fill('pdf merge')
  await page.locator('#global-search').press('ArrowDown')
  assert.match(await page.locator('#global-search').getAttribute('aria-activedescendant'), /global-hit-/)
  await page.locator('#global-search').press('Escape')
  assert.equal(await page.locator('.search-dialog').evaluate(dialog => dialog.open), false)

  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  pdf.addPage([220, 300]).drawText('PRIVATE_FILE_CONTENT_7319', { x: 20, y: 200, font, size: 12 })
  const pdfBytes = Buffer.from(await pdf.save())
  await page.goto(`${base}/pdf/viewer`, { waitUntil: 'networkidle' })
  await page.locator('.file-dropzone input[type=file]').setInputFiles({ name: 'private-7319.pdf', mimeType: 'application/pdf', buffer: pdfBytes })
  await page.locator('.pdf-page-tile').first().waitFor()
  const thumbnail = await page.locator('.pdf-page-thumb img').first().getAttribute('src')
  await page.getByRole('button', { name: 'Clear all' }).click()
  assert.equal(await page.evaluate(url => fetch(url).then(() => true, () => false), thumbnail), false, 'PDF preview object URL remained live')
  await page.goto(`${base}/images/convert`, { waitUntil: 'networkidle' })
  const image = await page.evaluate(() => { const canvas = document.createElement('canvas'); canvas.width = 8; canvas.height = 8; return canvas.toDataURL('image/png').split(',')[1] })
  await page.locator('.file-dropzone input[type=file]').setInputFiles({ name: 'private-7319.png', mimeType: 'image/png', buffer: Buffer.from(image, 'base64') })
  await page.locator('.file-row').first().waitFor()
  await page.locator('.process-button').click()
  const outputUrl = await page.locator('.output-card a[download]').first().getAttribute('href')
  await page.getByRole('button', { name: 'Process another file' }).click()
  assert.equal(await page.evaluate(url => fetch(url).then(() => true, () => false), outputUrl), false, 'Image output object URL remained live')
  const stored = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)))
  assert(!JSON.stringify(stored).includes('PRIVATE_FILE_CONTENT_7319') && !JSON.stringify(stored).includes('private-7319.pdf'))
  assert(Object.keys(stored).every(key => ['filekit:favorites', 'filekit:recent'].includes(key)))

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Open navigation' }).click()
  assert.equal(await page.locator('.drawer-dialog').evaluate(dialog => dialog.open), true)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.drawer-dialog').evaluate(dialog => dialog.open), false)
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Open navigation')

  await page.setViewportSize({ width: 320, height: 700 })
  for (const path of ['/', '/images/resize', '/pdf/organizer']) {
    await page.goto(`${base}${path}`, { waitUntil: 'load' })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${path}: overflow at 320px`)
  }

  const missing = await page.goto(`${base}/images/not-a-tool`, { waitUntil: 'load' })
  assert.equal(missing.status(), 404)
  assert.match(await page.locator('h1').innerText(), /Page not found/)
  assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/)
  assert.deepEqual(pageErrors, [])
  assert.deepEqual(external, [])
  assert.deepEqual(uploads, [])
  console.log(`Production browser audit passed: ${paths.length} tool routes at desktop, tablet, and mobile; SEO, navigation, privacy, and 404`)
} finally { await browser.close(); server.kill() }
