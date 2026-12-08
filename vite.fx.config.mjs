// Builds the interactive/3D layer of the redesign into assets/build/.
// The output is committed, so the Vercel project settings (framework "Other", no build step) stay unchanged.
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  logLevel: 'info',
  build: {
    outDir: 'assets/build',
    emptyOutDir: true,
    target: 'es2019',
    sourcemap: false,
    modulePreload: false,
    reportCompressedSize: true,
    chunkSizeWarningLimit: 600, // the lazy-loaded three.js stage chunk (~133 kB gzip) is expected
    rollupOptions: {
      input: { home: 'src/fx/home.js', about: 'src/fx/about.js', services: 'src/fx/services.js', work: 'src/fx/work.js', contact: 'src/fx/contact.js', case: 'src/fx/case.js' },
      output: {
        format: 'es',
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'chunks/[name]-[hash][extname]'
      }
    }
  }
});
