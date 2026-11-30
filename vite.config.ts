import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const RENDER_BACKEND = 'https://taxi-backend-fyl1.onrender.com'
/** Render: `VITE_PROXY_TARGET=https://taxi-backend-fyl1.onrender.com npm run dev` */
const proxyTarget = process.env.VITE_PROXY_TARGET || 'http://127.0.0.1:3001'
const isHttpsTarget = proxyTarget.startsWith('https')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    host: true,
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
        secure: isHttpsTarget,
      },
      '/uploads': {
        target: proxyTarget,
        changeOrigin: true,
        secure: isHttpsTarget,
      },
    },
  },
  preview: {
    proxy: {
      '/api': { target: RENDER_BACKEND, changeOrigin: true, secure: true },
      '/uploads': { target: RENDER_BACKEND, changeOrigin: true, secure: true },
    },
  },
})