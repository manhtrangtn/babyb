import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' để trang chạy được ở bất kỳ đường dẫn nào (GitHub Pages, thư mục con...)
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node' },
});
