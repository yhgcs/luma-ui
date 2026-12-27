import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { fileURLToPath } from 'node:url'

const ui = (file: string) => fileURLToPath(new URL('../../packages/ui/src/' + file, import.meta.url))
// Keep the exact archive bytes. Some clients keep the outer gzip stream if a .tgz
// receives an additional Content-Encoding from the preview server.
function archiveHeaders(server: PreviewServer | ViteDevServer) {
  server.middlewares.use((req, res, next) => {
    if (/^\/downloads\/luma-[\w.-]+\.(tgz|zip)(?:\?|$)/.test(req.url || '')) {
      req.headers['accept-encoding'] = 'identity'
      res.setHeader('Content-Type', req.url?.includes('.tgz') ? 'application/gzip' : 'application/zip')
      res.setHeader('Cache-Control', 'no-cache, no-transform')
      res.setHeader('Content-Disposition', 'attachment')
    }
    next()
  })
}
export default defineConfig({
  base: './',
  plugins: [
    react(),
    { name: 'luma-archives', configureServer: archiveHeaders, configurePreviewServer: archiveHeaders },
  ],
  resolve: {
    alias: [
      { find: /^luma-kit-react$/, replacement: ui('index.ts') },
      { find: 'luma-kit-react/style.css', replacement: ui('style.css') },
    ],
  },
  server: { host: '127.0.0.1', port: 5173 },
  preview: { host: '127.0.0.1', port: 4173 },
})
