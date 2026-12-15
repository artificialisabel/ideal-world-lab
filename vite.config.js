import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  // Island and story edits should not invalidate a returning pilot's
  // cached copy of Three.js. Both engine files stay behind openScene().
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
          if (id.endsWith('/three/build/three.webgpu.js')) return 'three-renderer'
        },
      },
    },
  },
  server: { port: 5102, strictPort: true },
})
