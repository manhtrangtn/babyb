import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/baloo-bhai-2/vietnamese-600.css';
import '@fontsource/baloo-bhai-2/vietnamese-700.css';
import '@fontsource/baloo-bhai-2/latin-600.css';
import '@fontsource/baloo-bhai-2/latin-700.css';
import '@fontsource/nunito/vietnamese-400.css';
import '@fontsource/nunito/vietnamese-600.css';
import '@fontsource/nunito/vietnamese-700.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import './styles.css';
import App from './App';

// Xin trình duyệt giữ dữ liệu lâu dài (không tự xoá khi máy thiếu dung lượng).
navigator.storage?.persist?.().catch(() => undefined);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
