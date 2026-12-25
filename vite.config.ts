import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom', 'three'],
  },
  build: {
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: 'three-vendor',
              test: /node_modules[\\/]three[\\/]/,
              priority: 30,
            },
            {
              name: 'r3f-drei-vendor',
              test: /node_modules[\\/](@react-three[\\/]|postprocessing[\\/]|three-stdlib[\\/]|troika-)/,
              priority: 25,
            },
            {
              name: 'motion-vendor',
              test: /node_modules[\\/](gsap|lenis|motion)[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
});
