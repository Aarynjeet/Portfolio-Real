import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { buildSync } from 'esbuild'
import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const assets = [
  '404.html',
  'celestial-license.txt',
  'images/aarynjeet-beyblade.webp',
  'images/me.webp',
  'robots.txt',
  'sitemap.xml',
  'CNAME',
  '.nojekyll',
  'resume.pdf',
  'orbit.svg',
]
const entries = JSON.parse(
  readFileSync('content.md', 'utf8').split('~~~projects')[1].split('~~~')[0],
)
for (const item of entries) {
  if (
    item.id !== 'circumplex' &&
    item.media &&
    /^[a-z0-9-]+$/.test(item.media)
  ) {
    const file = 'projects/' + item.media + '.jpg'
    if (existsSync('public/' + file) && !assets.includes(file))
      assets.push(file)
  }
}
const profile = JSON.parse(
  readFileSync('content.md', 'utf8').split('~~~profile')[1].split('~~~')[0],
)
for (const cert of profile.certifications)
  if (/^cert-[a-z0-9-]+\.webp$/.test(cert.image))
    assets.push('images/' + cert.image)

const redirect: Connect.NextHandleFunction = (req, res, next) => {
  if (!/^\/classic(?:\/index\.html|\/)?(?:\?|$)/.test(req.url || ''))
    return next()
  res.writeHead(301, { Location: '/' })
  res.end()
}
function markup() {
  const { outputFiles } = buildSync({
    stdin: {
      contents: `import {renderToString} from 'react-dom/server'
    import App from './src/App'
    import { Sky } from './src/components/Sky'
    module.exports.html=renderToString(<App Scene={Sky} />)`,
      resolveDir: process.cwd(),
      loader: 'tsx',
    },
    jsx: 'automatic',
    bundle: true,
    packages: 'external',
    platform: 'node',
    write: false,
  })
  const mod = { exports: { html: '' } }
  new Function('module', 'require', outputFiles[0].text)(
    mod,
    createRequire(import.meta.url),
  )
  return mod.exports.html
}
export default defineConfig({
  publicDir: false,
  server: {
    fs: {
      deny: [
        '**/*.pdf',
        '**/*.md',
        '**/.env*',
        '**/.git/**',
        '**/References/**',
      ],
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'approved-public-assets',
      configurePreviewServer(server) {
        server.middlewares.use(redirect)
      },
      configureServer(server) {
        server.middlewares.use(redirect)
        server.middlewares.use((req, res, next) => {
          const path = req.url?.split('?')[0].slice(1) ?? ''
          if (!assets.includes(path)) return next()
          res.setHeader(
            'Content-Type',
            path.endsWith('.html')
              ? 'text/html'
              : path.endsWith('.pdf')
                ? 'application/pdf'
                : path.endsWith('jpg')
                  ? 'image/jpeg'
                  : path.endsWith('svg')
                    ? 'image/svg+xml'
                    : 'image/webp',
          )
          res.end(readFileSync('public/' + path))
        })
      },
      generateBundle() {
        // Static hosts resolve the old directory URL without server middleware.
        this.emitFile({
          type: 'asset',
          fileName: 'classic/index.html',
          source:
            '<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/"><link rel="canonical" href="/"><title>Portfolio</title><a href="/">Home</a></html>',
        })
        for (const fileName of assets)
          this.emitFile({
            type: 'asset',
            fileName,
            source: readFileSync('public/' + fileName),
          })
      },
      transformIndexHtml(html) {
        return html.replace('<!--portfolio-->', markup)
      },
    },
  ],
})
