import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const { NEON_REALTIME_URL } = loadEnv(mode, '../backend', 'NEON_REALTIME_URL');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.VITE_NEON_REALTIME_URL': JSON.stringify(NEON_REALTIME_URL),
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/node_modules/@neon/')) return 'neon-realtime';
          },
        },
      },
    },
    server: {
      port: 5173,
      host: '127.0.0.1',
      proxy: {
        '/cases': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/auth': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/dashboard': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/evidence': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/timeline': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/indicators': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/notes': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/findings': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/audit': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/workspace': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/analysis': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/sessions': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      },
    },
  };
});
