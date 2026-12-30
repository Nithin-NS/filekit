# FileKit

FileKit is a Nuxt 4 application for browser-local image and PDF work. The current release has 19 working image tools and 20 working PDF tools. Other catalog entries are marked **Planned** and do not create files.

## Install and develop

Use Node.js 24 and npm. From the repository root:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. To check a production build locally:

```bash
npm run build
npm run preview
```

Quality checks:

```bash
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run build
npm run test:browser
```

The browser tests start the built Nuxt server on local ports 3201–3203. They exercise real image and PDF files and check that processing requests stay on the local origin.

## Architecture

- `app/data/tool-registry.ts` defines tool names, routes, categories, accepted formats, settings, and related links. A tool is **ready** only when its ID appears in `app/lib/image-plan.ts` or `app/lib/pdf-plan.ts`.
- `app/pages` contains the home, directory, and tool routes. `app/components/ToolWorkspace.vue` reuses selection, settings, results, and downloads across tools.
- `app/lib/image-engine.ts` and `app/lib/pdf-engine.ts` process files in workers under `app/workers`. Pica resizes images; pdf-lib edits PDFs; pdfjs-dist renders and extracts text. JSZip is loaded only when a ZIP download is requested.
- `app/composables` owns selected files, worker state, progress, cancellation, preferences, and object URL cleanup. `server/routes` serves SEO metadata files only; it never receives user files.
- `app/assets/css/main.css` contains the approved tokens. `phase-one.css` and `phase-three.css` implement the interface. Follow `design.md` when changing the UI.

## Add a tool

Add its entry and settings in `app/data/tool-registry.ts`, then add its ID to the matching ready-tool set in `app/lib/image-plan.ts` or `app/lib/pdf-plan.ts`. Implement the operation in the matching engine and worker path, connect any specific controls in the shared workspace, and add unit and browser coverage. Leave the ID out of the ready set until it produces a real downloadable result; the catalog will label it Planned.

## Privacy and limits

Selected files are read through browser `File` APIs and passed to local workers. There are no upload, analytics, or file-content logging calls. File objects and output blobs remain in memory; object URLs are revoked when files are removed, results are reset, or pages are closed. Only favorite and recent **tool IDs** are stored in `localStorage`; filenames and file contents are not stored. Fonts, workers, and processing libraries are served from the deployment itself.

Input files are limited to 100 MB each, with tighter pixel limits in the image engine. PDF thumbnails are generated for the first 120 pages; the viewer renders a selected page on demand. Browser support determines available image encoders. PDF compression is a lossless rewrite and may not reduce a file that is already optimized. PDF signing adds a visible mark, not a cryptographic digital signature. Password-protected PDFs are rejected with a clear error.

SVG files compressed with **Original** output stay as SVG. FileKit removes safe structural whitespace and comments when this makes the file smaller; already compact SVGs may not shrink. Quality and maximum width apply to raster formats. Other SVG edits require choosing a raster output format.

## Deploy

Set `NUXT_PUBLIC_SITE_URL` to the production origin, without a trailing slash, before building or starting the server. It supplies canonical links, Open Graph URLs, sitemap locations, and robots metadata. For example, in PowerShell:

```powershell
$env:NUXT_PUBLIC_SITE_URL = 'https://example.com'
npm ci
npm run build
node .output/server/index.mjs
```

Deploy `.output` to a Node.js 24 host and serve HTTPS. All file processing remains in visitors' browsers. Check `/robots.txt`, `/sitemap.xml`, and a tool page on the public host after deployment.

### Vercel

Import this Nuxt repository into Vercel and use its detected `nuxt build` command. Set `NUXT_PUBLIC_SITE_URL` for the **Production** environment to the final HTTPS domain, such as `https://filekit.example`. If it is unset and Vercel exposes `VERCEL_PROJECT_PRODUCTION_URL`, FileKit uses that production domain automatically. Set the explicit URL when you use a custom domain or want full control over the canonical origin. Redeploy after changing it.

After publishing, confirm the production homepage and a ready tool page return HTML containing a unique title, description, and canonical URL. Check that `/robots.txt` names the production `/sitemap.xml`, and that the sitemap contains ready tools but excludes Planned tools. Vercel adds `X-Robots-Tag: noindex` to preview deployment URLs by default; a custom domain assigned to a non-production branch needs its own noindex handling. The production domain should not have that header. Verify the production property in Google Search Console and submit `/sitemap.xml` there. These signals help discovery but do not guarantee indexing.

Static hosting is also supported:

```powershell
$env:NUXT_PUBLIC_SITE_URL = 'https://example.com'
npm run generate
```

Deploy `.output/public` as the site root. The configured prerender list includes every catalog route, the Privacy and Terms pages, and the SEO files. Configure the static host to serve its generated `404.html` for unknown paths and retain the 404 response status.
