import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react()],
    define: {
      // safely expose process.env.API_KEY to the browser
      'process.env.API_KEY': JSON.stringify(env.API_KEY)
    }
  };
});