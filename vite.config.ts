import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative asset paths + hash routing: the build works on any static host, in any subfolder.
  base: './',
  plugins: [react(), tailwindcss()],
})
