import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const config = defineConfig({
  resolve: {
    tsconfigPaths: true
  },

  // Used for local development targets the https web endpoint
  server: {
    proxy: {
      '/api': {
        target: process.env.API_URL ?? 'https://localhost:7266',
        secure: false // Local certs are a headache to get them trusted
      }
    }
  },
  plugins: [devtools(), tailwindcss(), viteReact()]
});

export default config;
