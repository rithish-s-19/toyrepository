import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { env } from 'node:process'

const backendTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:5000'
const IGNORED_PROXY_CODES = new Set(['ECONNREFUSED', 'ECONNRESET', 'ECONNABORTED', 'EPIPE'])

function isIgnoredProxyError(err) {
  if (!err) return false
  if (IGNORED_PROXY_CODES.has(err.code)) return true
  if (Array.isArray(err.errors)) {
    return err.errors.some((inner) => IGNORED_PROXY_CODES.has(inner?.code))
  }
  return false
}

function suppressProxyError(proxy) {
  proxy.on('error', (err) => {
    if (isIgnoredProxyError(err)) {
      return
    }
    console.warn('[Vite Proxy]', err.message)
  })
  proxy.on('proxyReqWs', (_proxyReq, _req, socket) => {
    socket.on('error', (err) => {
      if (!isIgnoredProxyError(err)) {
        console.warn('[Vite WS Socket]', err.message)
      }
    })
  })
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
        secure: false,
        configure: suppressProxyError,
      },
      '/socket.io': {
        target: backendTarget,
        changeOrigin: true,
        ws: true,
        configure: suppressProxyError,
      },
    },
  },
})
