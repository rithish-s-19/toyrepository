import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { env } from 'node:process'

const backendTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:5000'

function suppressProxyError(proxy) {
  proxy.on('error', (err) => {
    if (err.code === 'ECONNREFUSED' || err.code === 'ECONNRESET') {
      return
    }
    console.warn('[Vite Proxy]', err.message)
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
