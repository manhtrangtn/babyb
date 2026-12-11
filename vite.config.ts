import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base './' để trang chạy được ở bất kỳ đường dẫn nào (GitHub Pages, thư mục con...)
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Bé Ăn Ngon · Thực đơn ăn dặm',
        short_name: 'Bé Ăn Ngon',
        description:
          'Thực đơn ăn dặm theo ngày, tuần, tháng cho bé 6–23 tháng tuổi, dựa trên Hướng dẫn ăn bổ sung của Bộ Y tế (QĐ 318/QĐ-BYT).',
        lang: 'vi',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FFF9F2',
        theme_color: '#FFD6C9',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Lưu sẵn toàn bộ trang để dùng khi không có mạng. Bỏ .woff vì trình duyệt dùng .woff2.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: { environment: 'node' },
});
