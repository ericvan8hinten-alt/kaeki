import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serviert die App unter /kaeki/
export default defineConfig({
  base: '/kaeki/',
  plugins: [react()],
})
