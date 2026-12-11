import { CircleCheck, Siren, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { S } from '../data/document';
import { food as getFood } from '../data/foods';
import { addDays, formatShortVN, todayISO, type ISODate } from '../engine/date';
import { SYMPTOM_LABEL, SYMPTOM_ORDER, isSevere } from '../engine/journal';
import { TRIAL_DAYS, type Journal, type Symptom } from '../engine/planner';
import { SourceTag } from './common';

interface Props {
  date: ISODate;
  foodId: string;
  /** Ngày thứ mấy của đợt tập (1..TRIAL_DAYS). */
  trialDay: number;
  journal: Journal;
  onChange: (fn: (j: Journal) => Journal) => void;
}

/** Ghi bé có bình thường không trong mỗi ngày tập thực phẩm mới (Mục 5.4.2: ghi lại để dễ tìm nguyên nhân). */
export function TrialCheck({ date, foodId, trialDay, journal, onChange }: Props) {
  const today = todayISO();
  const check = journal.checks[date]?.foodId === foodId ? journal.checks[date] : undefined;
  const [editing, setEditing] = useState(false);
  const [symptoms, setSymptoms] = useState<Symptom[]>(check?.symptoms ?? []);
  const [note, setNote] = useState(check?.note ?? '');
  const name = getFood(foodId).short;
  const start = addDays(date, -(trialDay - 1));
  const dates = Array.from({ length: TRIAL_DAYS }, (_, i) => addDays(start, i));

  const saveOk = () => {
    onChange((j) => {
      const reactions = { ...j.reactions };
      if (reactions[foodId]?.date === date) delete reactions[foodId];
      return { ...j, checks: { ...j.checks, [date]: { foodId, ok: true } }, reactions };
    });
    setEditing(false);
  };
  const saveReaction = () => {
    if (!symptoms.length) return;
    const n = note.trim() || undefined;
    onChange((j) => ({
      ...j,
      checks: { ...j.checks, [date]: { foodId, ok: false, symptoms, note: n } },
      reactions: { ...j.reactions, [foodId]: { date, recordedOn: today, symptoms, note: n } },
    }));
    setEditing(false);
  };
  const clear = () => {
    onChange((j) => {
      const checks = { ...j.checks };
      delete checks[date];
      const reactions = { ...j.reactions };
      if (reactions[foodId]?.date === date) delete reactions[foodId];
      return { ...j, checks, reactions };
    });
    setSymptoms([]);
    setNote('');
  };

  const progress = (
    <ol className="trial-dots" aria-label="Các ngày tập">
      {dates.map((d, i) => {
        const c = journal.checks[d]?.foodId === foodId ? journal.checks[d] : undefined;
        const state = c ? (c.ok ? 'ok' : 'bad') : d > today ? 'future' : 'none';
        const label = c ? (c.ok ? 'bình thường' : 'có biểu hiện lạ') : d > today ? 'chưa tới' : 'chưa ghi';
        return (
          <li key={d} className={`${state} ${d === date ? 'cur' : ''}`} title={`${formatShortVN(d)}: ${label}`}>
            <span className="dot">{c ? c.ok ? <CircleCheck size={14} /> : <TriangleAlert size={14} /> : i + 1}</span>
            <small>
              Ngày {i + 1}
              <br />
              {label}
            </small>
          </li>
        );
      })}
    </ol>
  );

  if (date > today)
    return (
      <div className="trial-check">
        {progress}
        <p className="muted small">Đến ngày này, cuối ngày bố mẹ quay lại ghi bé có bình thường không.</p>
      </div>
    );

  const reacted = check && !check.ok;
  const showForm = editing || (!check && symptoms.length > 0);

  return (
    <div className="trial-check">
      {progress}
      {!check && !showForm && (
        <>
          <p className="trial-q">Sau khi ăn {name}, hôm nay bé thế nào?</p>
          <div className="row-actions">
            <button className="chip-btn" onClick={saveOk}>
              <CircleCheck size={16} aria-hidden="true" /> Bé bình thường
            </button>
            <button className="chip-btn" onClick={() => setEditing(true)}>
              <TriangleAlert size={16} aria-hidden="true" /> Có biểu hiện lạ
            </button>
          </div>
        </>
      )}

      {check?.ok && !editing && (
        <p className="trial-q">
          <CircleCheck size={16} aria-hidden="true" /> Đã ghi: hôm nay bé bình thường.{' '}
          <button className="link-btn" onClick={clear}>
            Sửa
          </button>
        </p>
      )}

      {showForm && (
        <div className="symptom-form">
          <p className="trial-q">Bé có biểu hiện gì?</p>
          <div className="chips">
            {SYMPTOM_ORDER.map((s) => {
              const on = symptoms.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  className={`chip toggle symptom ${on ? 'on' : ''}`}
                  aria-pressed={on}
                  onClick={() => setSymptoms(on ? symptoms.filter((x) => x !== s) : [...symptoms, s])}
                >
                  {SYMPTOM_LABEL[s]}
                </button>
              );
            })}
          </div>
          <label className="note-field">
            <span>Ghi chú (không bắt buộc)</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ví dụ: mẩn đỏ quanh miệng sau bữa trưa" maxLength={120} />
          </label>
          <div className="row-actions">
            <button className="chip-btn on" disabled={!symptoms.length} onClick={saveReaction}>
              Lưu
            </button>
            <button
              className="chip-btn ghost"
              onClick={() => {
                setEditing(false);
                setSymptoms(check?.symptoms ?? []);
              }}
            >
              Huỷ
            </button>
          </div>
        </div>
      )}

      {(isSevere(symptoms) && showForm) || (reacted && isSevere(check.symptoms)) ? (
        <p className="urgent">
          <Siren size={18} aria-hidden="true" />
          <span>
            Sưng mặt, môi, họng hoặc khó thở có thể là sốc phản vệ: <b>đưa bé đến cơ sở y tế ngay lập tức.</b>{' '}
            <SourceTag source={S.allergy} />
          </span>
        </p>
      ) : null}

      {reacted && !editing && (
        <div className="reacted">
          <p>
            <b>Đã ghi: bé có biểu hiện lạ</b> ({check.symptoms?.map((s) => SYMPTOM_LABEL[s].toLowerCase()).join(', ')}
            {check.note ? `; ${check.note}` : ''}).{' '}
            <button className="link-btn" onClick={() => setEditing(true)}>
              Sửa
            </button>{' '}
            <button className="link-btn" onClick={clear}>
              Xoá
            </button>
          </p>
          <p>
            Ngừng cho bé ăn {name} và theo dõi bé. <SourceTag source={S.stopOnReaction} /> Từ ngày mai {name} không còn trong
            thực đơn và trang tạm chưa tập thực phẩm mới. Nếu nghi ngờ bé dị ứng, hãy hỏi ý kiến bác sĩ hoặc chuyên gia dinh
            dưỡng. <SourceTag source={S.allergy} />
          </p>
        </div>
      )}
    </div>
  );
}
