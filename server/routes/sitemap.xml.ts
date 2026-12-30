import { tools, toolUrl } from '../../app/data/tool-registry'

export default defineEventHandler((event) => {
  const origin = (useRuntimeConfig(event).public.siteUrl || getRequestURL(event).origin).replace(/\/+$/, '')
  const paths = ['/', '/images', '/pdf', '/privacy', '/terms', ...tools.filter(tool => tool.status === 'ready').map(toolUrl)]
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`
})
