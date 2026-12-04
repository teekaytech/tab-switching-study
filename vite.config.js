import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the build works from GitHub Pages or any sub-folder.
export default defineConfig({
  plugins: [react()],
  base: './',
  test: { environment: 'node' },
});
