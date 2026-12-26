import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { buildSync } from 'esbuild'
import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const portrait = existsSync('public/images/portrait.jpg')
const publicResume = false
const assets = [
  'images/horizon.webp',
  'images/trail.webp',
  ...[
    'earth',
    'flow',
    'math',
    'circumplex',
    'portfolio',
    'agriculture',
    'coursework',
  ].map((key) => 'images/world-' + key + '.webp'),
  '404.html',
  'manrope-license.txt',
  'bodoni-license.txt',
  'robots.txt',
  'sitemap.xml',
  'CNAME',
  '.nojekyll',
  'images/spiral.webp',
  'images/stars.webp',
  'images/moon.webp',
  'images/ring.webp',

  'orbit.svg',
]
if (existsSync('public/images/social.jpg')) assets.push('images/social.jpg')
if (publicResume) assets.push('resume.pdf')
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

if (portrait) assets.push('images/portrait.jpg')

// Some hosts resolve directory indexes only with a trailing slash.
const classicRoute: Connect.NextHandleFunction = (req, _res, next) => {
  req.url = req.url?.replace(/^\/classic\/?(?=\?|$)/, '/classic/index.html')
  next()
}

function markup(classic: boolean) {
  const { outputFiles } = buildSync({
    stdin: {
      contents: `import {renderToString} from 'react-dom/server'
    import App from './src/App'
    import { Sky } from './src/components/Sky'
    module.exports.html=renderToString(${classic ? '<App classic />' : '<App Scene={Sky} />'})`,
      resolveDir: process.cwd(),
      loader: 'tsx',
    },
    jsx: 'automatic',
    define: {
      __HAS_PORTRAIT__: String(portrait),
      __PUBLIC_RESUME__: String(publicResume),
    },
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
  build: { rollupOptions: { input: ['index.html', 'classic/index.html'] } },
  publicDir: false,
  define: { __HAS_PORTRAIT__: portrait, __PUBLIC_RESUME__: publicResume },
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
        server.middlewares.use(classicRoute)
      },
      configureServer(server) {
        server.middlewares.use(classicRoute)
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
        for (const fileName of assets)
          this.emitFile({
            type: 'asset',
            fileName,
            source: readFileSync('public/' + fileName),
          })
      },
      transformIndexHtml(html, ctx) {
        return html.replace('<!--portfolio-->', () =>
          markup(ctx.path.includes('/classic')),
        )
      },
    },
  ],
})
