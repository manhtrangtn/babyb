import { Inbox } from 'lucide-react';
import { sameBaby } from '../backup';
import { formatVN } from '../engine/date';
import { milkType, type MilkType, type Profile } from '../engine/planner';

const MILK_TEXT: Record<MilkType, string> = {
  breast: 'bú mẹ',
  mixed: 'bú mẹ và sữa công thức',
  formula: 'không bú mẹ',
};

interface Props {
  incoming: Profile;
  local: Profile | null;
  onAccept: () => void;
  onCancel: () => void;
}

export function ImportPrompt({ incoming, local, onAccept, onCancel }: Props) {
  const name = incoming.name || 'bé';
  const logs = Object.keys(incoming.journal?.meals ?? {}).length;
  const reactions = Object.keys(incoming.journal?.reactions ?? {}).length;
  return (
    <div className="card import-prompt" role="dialog" aria-labelledby="import-title">
      <span className="callout-icon">
        <Inbox size={24} aria-hidden="true" />
      </span>
      <div>
        <h2 id="import-title" className="section-title">
          Nhận hồ sơ của {name}
        </h2>
        <p>
          Sinh ngày {formatVN(incoming.birthDate)}, {MILK_TEXT[milkType(incoming)]}
          {reactions ? `, ${reactions} thực phẩm có phản ứng` : ''}
          {logs ? `, ${logs} bữa đã ghi` : ''}.
        </p>
        {!local ? null : sameBaby(local, incoming) ? (
          <p className="muted small">Đây là cùng bé với hồ sơ trên máy này: thông tin được cập nhật và nhật ký hai bên được gộp lại.</p>
        ) : (
          <p className="warn-text small">
            Hồ sơ hiện tại của {local.name || 'bé'} trên máy này sẽ bị thay bằng hồ sơ nhận được. Nên lưu file sao lưu trước nếu
            cần.
          </p>
        )}
        <div className="row-actions">
          <button className="btn primary" onClick={onAccept}>
            Nhận hồ sơ
          </button>
          <button className="btn" onClick={onCancel}>
            Bỏ qua
          </button>
        </div>
      </div>
    </div>
  );
}
