import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Pure static SPA — no backend. The AI concierge calls api.anthropic.com
// directly from the browser with the user's own key.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
