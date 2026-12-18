import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor'

          const packName = id.match(/[/\\]src[/\\]data[/\\]packs[/\\]([^/\\]+)\.tsx?$/)?.[1]
          if (packName && packName !== 'index') return `question-pack-${packName}`
        },
      },
    },
  },
})
