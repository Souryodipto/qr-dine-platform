import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true
      },
      '/socket.io': {
        target: 'http://localhost:5001',
        ws: true
      }
    }
  },
  build: {
    // Code splitting — separate vendor chunks for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-charts': ['recharts'],
          'vendor-utils': ['axios', 'react-hot-toast', 'qrcode.react']
        }
      }
    },
    // Chunk size warning threshold
    chunkSizeWarningLimit: 600,
    // Use esbuild minifier (bundled with Vite — no extra install)
    minify: 'esbuild',
    // Remove console.logs and debugger in production
    esbuild: {
      drop: ['console', 'debugger']
    },
    // No source maps in production
    sourcemap: false,
    // Target modern browsers
    target: 'es2020'
  }
});
