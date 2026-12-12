import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev server proxies /api to the Express backend, so the frontend
// and API share an origin in development (no CORS configuration needed).
// `--mode live` builds static files into frontend/live for VS Code's Live Server.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'live' ? './' : '/',
  // Live Server copy: #/ URLs (no server for page routes) and a direct API address.
  define: {
    __EDUFLOW_LIVE__: JSON.stringify(mode === 'live'),
    __EDUFLOW_LIVE_API__: JSON.stringify(process.env.VITE_API_URL || 'http://localhost:5050/api'),
  },
  server: {
    port: 5173,
    // The Live Server copy is build output; changes there shouldn't reload this dev server.
    watch: { ignored: ['**/live/**'] },
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY || 'http://localhost:5050',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: mode === 'live' ? 'live' : 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
}));
