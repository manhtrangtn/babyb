import { ClipboardPaste, Copy, Download, FolderOpen, QrCode, Send } from 'lucide-react';
import { useRef, useState } from 'react';
import { encode } from 'uqr';
import { backupFileName, decodeShare, encodeShare, parseBackup, shareLink, toBackup } from '../backup';
import { todayISO } from '../engine/date';
import type { Profile } from '../engine/planner';

function Qr({ text }: { text: string }) {
  const qr = encode(text, { ecc: 'L', border: 2 });
  let d = '';
  qr.data.forEach((row, y) => row.forEach((on, x) => on && (d += `M${x} ${y}h1v1h-1z`)));
  return (
    <svg className="qr" viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" role="img" aria-label="Mã QR chia sẻ hồ sơ">
      <rect width={qr.size} height={qr.size} fill="#fff" />
      <path d={d} fill="#3b2c22" />
    </svg>
  );
}

/** Nhận hồ sơ từ file sao lưu hoặc từ link / mã chia sẻ. */
export function RestoreBox({ onImport }: { onImport: (p: Profile) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const readFile = async (f: File) => {
    const p = parseBackup(await f.text());
    if (p) {
      setError('');
      onImport(p);
    } else setError('File này không phải file sao lưu của Bé Ăn Ngon.');
  };
  const readCode = async () => {
    const p = await decodeShare(text);
    if (p) {
      setError('');
      setText('');
      onImport(p);
    } else setError('Không đọc được link hoặc mã này. Hãy kiểm tra đã dán đủ chưa.');
  };

  return (
    <div className="restore">
      <div className="row-actions">
        <button type="button" className="chip-btn" onClick={() => fileRef.current?.click()}>
          <FolderOpen size={16} aria-hidden="true" /> Chọn file sao lưu
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) readFile(f);
            e.target.value = '';
          }}
        />
      </div>
      <label className="note-field">
        <span>Hoặc dán link / mã chia sẻ</span>
        <div className="paste-row">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="https://…#nhan=…" />
          <button type="button" className="chip-btn" disabled={!text.trim()} onClick={readCode}>
            <ClipboardPaste size={16} aria-hidden="true" /> Nhận
          </button>
        </div>
      </label>
      {error && <p className="error small">{error}</p>}
    </div>
  );
}

export function BackupPanel({ profile, onImport }: { profile: Profile; onImport: (p: Profile) => void }) {
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const saveFile = async () => {
    const name = backupFileName(profile, todayISO());
    const file = new File([toBackup(profile)], name, { type: 'application/json' });
    // Trên điện thoại: mở bảng chia sẻ để cất vào Zalo, Drive, email…; nơi khác: tải file về.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: name });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const makeLink = async () => {
    setBusy(true);
    try {
      setLink(shareLink(await encodeShare(profile)));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      prompt('Sao chép link này:', link);
    }
  };

  return (
    <section className="card form backup">
      <h2 className="section-title">Sao lưu và chia sẻ</h2>

      <h3 className="sub-title">Sao lưu</h3>
      <p className="muted small">
        File gồm toàn bộ hồ sơ và nhật ký của bé. Cất file vào Zalo, Google Drive hoặc email để khôi phục khi đổi máy, xoá dữ liệu
        trình duyệt hoặc chuyển sang app đã cài.
      </p>
      <div className="row-actions">
        <button type="button" className="chip-btn" onClick={saveFile}>
          <Download size={16} aria-hidden="true" /> Lưu file sao lưu
        </button>
      </div>

      <h3 className="sub-title">Chia sẻ cho người thân</h3>
      <p className="muted small">
        Người nhận mở link hoặc quét mã QR là có cùng hồ sơ và cùng thực đơn của bé, kể cả các phản ứng đã ghi. Hai máy không tự
        đồng bộ với nhau: khi có thay đổi, chia sẻ lại.
      </p>
      {!link ? (
        <div className="row-actions">
          <button type="button" className="chip-btn" onClick={makeLink} disabled={busy}>
            <QrCode size={16} aria-hidden="true" /> Tạo link và mã QR
          </button>
        </div>
      ) : (
        <div className="share-box">
          <Qr text={link} />
          <div className="share-actions">
            <button type="button" className="chip-btn" onClick={copy}>
              <Copy size={16} aria-hidden="true" /> {copied ? 'Đã sao chép' : 'Sao chép link'}
            </button>
            {typeof navigator.share === 'function' && (
              <button
                type="button"
                className="chip-btn"
                onClick={() =>
                  navigator.share({ title: `Thực đơn ăn dặm của ${profile.name || 'bé'}`, url: link }).catch(() => undefined)
                }
              >
                <Send size={16} aria-hidden="true" /> Gửi link
              </button>
            )}
            <p className="muted small">
              iPhone: quét bằng Camera sẽ mở Safari. Nếu người nhận dùng app đã cài trên màn hình chính, hãy gửi link rồi dán vào
              ô "dán link / mã" bên dưới trong app.
            </p>
          </div>
        </div>
      )}

      <h3 className="sub-title">Khôi phục hoặc nhận hồ sơ</h3>
      <RestoreBox onImport={onImport} />
    </section>
  );
}
