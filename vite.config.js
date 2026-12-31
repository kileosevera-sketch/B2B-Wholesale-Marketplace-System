import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
     base: '/B2B-Wholesale-Marketplace-System/',
  plugins: [react(), tailwindcss()],
})
