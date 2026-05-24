import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { dispatchApi } from './lib/api-router.mjs'

/** Local API routes without vercel dev — uses OPENAI_API_KEY from .env.local */
function apiPlugin() {
  return {
    name: 'prep-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0]
        if (!url?.startsWith('/api/')) {
          next()
          return
        }

        if (req.method === 'GET' && url === '/api/cases') {
          try {
            const { handleCasesGet } = await import('./lib/cases-api-handler.mjs')
            const mockRes = {
              statusCode: 200,
              status(code) {
                this.statusCode = code
                res.statusCode = code
                return this
              },
              json(obj) {
                res.statusCode = this.statusCode
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify(obj))
              },
            }
            handleCasesGet(mockRes)
          } catch (e) {
            console.error(e)
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'API handler failed' }))
          }
          return
        }

        if (req.method !== 'POST') {
          next()
          return
        }

        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', async () => {
          try {
            const parsed = body ? JSON.parse(body) : {}
            const handled = await dispatchApi(url, req.method, parsed, res)
            if (!handled) next()
          } catch (e) {
            console.error(e)
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'API handler failed' }))
          }
        })
      })
    },
  }
}

export default defineConfig({
  envDir: '..',
  plugins: [react(), apiPlugin()],
  resolve: {
    alias: {
      '@content': path.resolve(__dirname, '../content'),
    },
  },
})
