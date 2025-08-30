import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    proxy: {
      '/metrics': 'http://10.187.228.234:8000',
      '/readings': 'http://10.187.228.234:8000',
      '/nodes': 'http://10.187.228.234:8000',
      '/reports': 'http://10.187.228.234:8000'
    }
  }
});
