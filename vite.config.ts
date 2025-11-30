import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/', // Ensure absolute paths for Vercel
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1000,
  },
  // Ensure process.env is defined for compatibility, though empty for offline use
  define: {
    'process.env': {} 
  }
});