import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const RENDER_BACKEND = 'https://taxi-backend-fyl1.onrender.com'
const proxyTarget = process.env.VITE_PROXY_TARGET || RENDER_BACKEND
const isHttpsTarget = proxyTarget.startsWith('https')

const proxy = {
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
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    host: true,
    proxy,
  },
  preview: {
    port: 5174,
    host: true,
    proxy,
  },
})
