import tailwindcss from '@tailwindcss/vite'
import { tools, toolUrl } from './app/data/tool-registry'
declare const process: { argv: string[]; env: Record<string, string | undefined> }
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
if (process.argv.includes('generate') && !siteUrl) throw new Error('Set NUXT_PUBLIC_SITE_URL before generating a static site.')

export default defineNuxtConfig({
  compatibilityDate: '2026-12-30',

  devtools: {
    enabled: true
  },

  modules: [
    '@nuxt/eslint'
  ],

  css: [
    '~/assets/css/main.css',
    '~/assets/css/phase-one.css',
    '~/assets/css/phase-three.css'
  ],

  runtimeConfig: {
    public: { siteUrl }
  },

  nitro: {
    prerender: {
      routes: siteUrl ? ['/', '/images', '/pdf', '/privacy', '/terms', ...tools.map(toolUrl), '/sitemap.xml', '/robots.txt'] : []
    }
  },

  vite: {
    plugins: [
      tailwindcss()
    ]
  },

  typescript: {
    strict: true,
    typeCheck: true
  },

  app: {
    head: {
      title: 'FileKit',
      htmlAttrs: {
        lang: 'en'
      },
      link: [
        { rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32 48x48', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/logos/filekit-lime-mark.svg' }
      ],
      meta: [
        {
          name: 'description',
          content: 'Private file tools for images and PDFs. Process supported files locally in your browser without uploading them.'
        },
        { property: 'og:site_name', content: 'FileKit' },
        { name: 'twitter:card', content: 'summary' }
      ]
    }
  }
})
