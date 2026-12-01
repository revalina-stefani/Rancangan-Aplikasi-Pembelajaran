import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // `vite build --mode standalone`: satu halaman tanpa server,
  // semua kode dalam satu file JS (lihat src/lib/standaloneApi.ts).
  const standalone = mode === 'standalone';
  return {
    plugins: [react()],
    base: standalone ? './' : '/',
    build: standalone
      ? {
          outDir: 'dist-standalone',
          rollupOptions: { output: { inlineDynamicImports: true } },
        }
      : undefined,
    server: {
      proxy: {
        '/api': 'http://localhost:3001',
      },
    },
  };
});
