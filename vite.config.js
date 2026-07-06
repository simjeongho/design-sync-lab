import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

// Standard Vue component-library build: Vite "library mode".
// Produces dist/mini-vue-ds.js (ESM) + dist/mini-vue-ds.umd.cjs (UMD).
export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'MiniVueDS',
      fileName: 'mini-vue-ds'
    },
    rollupOptions: {
      // Don't bundle Vue itself into the library artifact.
      external: ['vue'],
      output: {
        globals: { vue: 'Vue' }
      }
    }
  }
})
