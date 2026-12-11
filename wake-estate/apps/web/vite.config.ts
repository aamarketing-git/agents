import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // three + drei 묶음이 1MB 남짓이라 경고 기준만 올린다 (gzip 약 350KB, 기준 5MB 이하)
  build: { chunkSizeWarningLimit: 1400 },
});
