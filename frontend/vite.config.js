import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
  rollupOptions: {
    output: {
      manualChunks(id) {
        if (id.includes('node_modules')) {
          if (id.includes('react') || id.includes('@stream-io')) {
            return 'vendor-core';
          }
          return 'vendor-others';
        }
      },
    },
  },
},
  server: {
    host: true, 
  }
})