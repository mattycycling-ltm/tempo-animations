import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      react: path.resolve(import.meta.dirname, './node_modules/react'),
      'react-dom': path.resolve(import.meta.dirname, './node_modules/react-dom'),
      remotion: path.resolve(import.meta.dirname, './node_modules/remotion'),
    },
  },
  // Two pages: the guide (index.html) and the character lab test page (lab.html).
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'index.html'),
        lab: path.resolve(import.meta.dirname, 'lab.html'),
      },
    },
  },
  server: {
    fs: {
      allow: ['..'],
    },
  },
})
