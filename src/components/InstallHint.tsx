import { Download, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Callout } from './common';

const DISMISS_KEY = 'be-an-ngon.install-dismissed';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

/** Gợi ý cài trang thành app trên điện thoại. Ẩn khi đã cài hoặc bố mẹ đã tắt gợi ý. */
export function InstallHint() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(() => isStandalone() || localStorage.getItem(DISMISS_KEY) === '1');

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (hidden || (!prompt && !isIOS())) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setHidden(true);
  };

  return (
    <div className="install-hint no-print">
      <Callout tone="info" icon={<Smartphone size={22} />}>
        <div className="install-row">
          {prompt ? (
            <>
              <p>Cài Bé Ăn Ngon lên điện thoại để mở nhanh như một app và dùng được cả khi không có mạng.</p>
              <button
                className="chip-btn on"
                onClick={async () => {
                  await prompt.prompt();
                  const { outcome } = await prompt.userChoice;
                  if (outcome === 'accepted') setHidden(true);
                  setPrompt(null);
                }}
              >
                <Download size={16} aria-hidden="true" /> Cài app
              </button>
            </>
          ) : (
            <p>
              Cài lên iPhone: mở trang bằng Safari, bấm nút <b>Chia sẻ</b> rồi chọn <b>Thêm vào MH chính</b>. App mở nhanh
              hơn, dùng được khi không có mạng và giữ dữ liệu của bé ổn định hơn.
            </p>
          )}
          <button className="round small" onClick={dismiss} aria-label="Ẩn gợi ý cài app">
            <X size={16} />
          </button>
        </div>
      </Callout>
    </div>
  );
}
