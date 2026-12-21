import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 使用相对路径 base: './'，确保部署至 GitHub Pages 或 Netlify 子路径时资源加载正常
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
  },
});
