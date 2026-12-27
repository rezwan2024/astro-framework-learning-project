// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // The blog uses 4321, so this practice site has its own port.
  server: { port: 4322 },
  // Hide Astro's floating dev toolbar so it does not cover the page while reviewing.
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
