import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

// Tauri attend un port fixe en dev et des fichiers relatifs en prod.
export default defineConfig({
  plugins: [preact()],
  base: './',
  clearScreen: false,
  server: { port: 5173, strictPort: true },
  build: { target: 'es2022', outDir: 'dist' },
});
