import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const AGENT_PREFIX = /^\/agent\/([^/]+)/

// Rewrites "/agent/<sandboxId>/x" -> "/x" and sets Host to "<sandboxId>.agent.localhost",
// because the sandbox router picks the sandbox from the Host header (browsers can't set it).
function agentRewrite(proxyReq) {
  const m = AGENT_PREFIX.exec(proxyReq.path)
  if (!m) return
  proxyReq.path = proxyReq.path.replace(AGENT_PREFIX, '') || '/'
  proxyReq.setHeader('Host', `${m[1]}.agent.localhost`)
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react(), tailwindcss()],
    server: {
      cors: {
        origin: /^https?:\/\/(?:.+\.)?localhost(?::\d+)?$/,
      },
      proxy: {
        '/api/sandbox': {
          target: env.VITE_SANDBOX_PROXY_TARGET || 'http://localhost:8080',
          changeOrigin: true,
        },
        '/api/auth': {
          target: env.VITE_AUTH_PROXY_TARGET || 'http://localhost:3001',
        },
        '/api/ai': {
          target: env.VITE_AI_PROXY_TARGET || 'http://localhost:4000',
          changeOrigin: true,
          timeout: 0,
          proxyTimeout: 0,
        },
        '^/agent/[^/]+': {
          target: env.VITE_AGENT_PROXY_TARGET || 'http://localhost',
          ws: true,
          timeout: 0,
          proxyTimeout: 0,
          configure: (proxy) => {
            proxy.on('proxyReq', agentRewrite)
            proxy.on('proxyReqWs', agentRewrite)
          },
        },
      },
    },
  }
})
