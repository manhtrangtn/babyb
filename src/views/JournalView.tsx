import { CircleCheck, ClipboardList, NotebookPen, Siren, Stethoscope, TriangleAlert, Utensils } from 'lucide-react';
import { useState } from 'react';
import { S } from '../data/document';
import { food as getFood } from '../data/foods';
import { addDays, formatShortVN, formatVN, todayISO, type ISODate } from '../engine/date';
import { INTAKE_LABEL, INTAKE_ORDER, SYMPTOM_LABEL, SYMPTOM_ORDER, intakeStats, isSevere, loggableFoods } from '../engine/journal';
import { TRIAL_DAYS, emptyJournal, type Journal, type Planner, type Profile, type Symptom } from '../engine/planner';
import { Section, SourceTag } from '../components/common';
import { FoodIcon } from '../components/FoodIcon';

interface Props {
  profile: Profile;
  planner: Planner;
  onJournal: (fn: (j: Journal) => Journal) => void;
  onOpenDay: (d: ISODate) => void;
}

function FoodName({ id }: { id: string }) {
  const f = getFood(id);
  return (
    <span className="food-name">
      <FoodIcon name={f.icon} foodId={f.id} size={26} />
      {f.name}
    </span>
  );
}

export function JournalView({ profile, planner, onJournal, onOpenDay }: Props) {
  const today = todayISO();
  const journal = profile.journal ?? emptyJournal();

  return (
    <div className="stack journal">
      <div className="card intro">
        <p>
          Nhật ký giúp bố mẹ biết bé ăn được bao nhiêu, thích món nào và phản ứng thế nào với từng thực phẩm. Tài liệu khuyên gia
          đình quan sát, ghi nhận phản ứng của trẻ với các loại thực phẩm để điều chỉnh chế độ ăn. <SourceTag source={S.observe} />{' '}
          Ghi lại thực phẩm cho trẻ ăn cũng giúp dễ xác định nguyên nhân khi có triệu chứng dị ứng. <SourceTag source={S.allergy} />
        </p>
        <p className="muted small">
          Ghi ở trang Ngày: hàng "Bé ăn được" dưới mỗi bữa, và ô theo dõi trong những ngày tập thực phẩm mới. Nhật ký chỉ lưu
          trên máy này.
        </p>
      </div>

      <IntakeSection planner={planner} journal={journal} today={today} />
      <ReactionSection planner={planner} journal={journal} today={today} onJournal={onJournal} />
      <TrialSection planner={planner} journal={journal} today={today} onOpenDay={onOpenDay} />
    </div>
  );
}

// ------------------------------------------------------------------ bé ăn thế nào

function IntakeSection({ planner, journal, today }: { planner: Planner; journal: Journal; today: ISODate }) {
  const [days, setDays] = useState<7 | 30>(7);
  const from = addDays(today, -(days - 1));
  const total = planner
    .getRange(from, days)
    .filter((d) => d.status === 'ok')
    .reduce((n, d) => n + d.meals.length, 0);
  const st = intakeStats(journal, from, today);

  return (
    <Section title="Bé ăn thế nào" icon={<Utensils size={22} />}>
      <div className="seg">
        <button className={days === 7 ? 'on' : ''} onClick={() => setDays(7)}>
          7 ngày qua
        </button>
        <button className={days === 30 ? 'on' : ''} onClick={() => setDays(30)}>
          30 ngày qua
        </button>
      </div>
      {st.logged === 0 ? (
        <p className="muted">
          Chưa ghi bữa nào trong {days} ngày qua. Sau mỗi bữa, bấm Hết, Một nửa, Ít hoặc Không ăn ngay dưới bữa đó ở trang Ngày.
        </p>
      ) : (
        <>
          <p>
            Đã ghi <b>{st.logged}</b>
            {total ? `/${total}` : ''} bữa:
          </p>
          <div className="chips">
            {INTAKE_ORDER.map((v) => (
              <span key={v} className={`count-chip ${v}`}>
                {INTAKE_LABEL[v]} <b>{st.counts[v]}</b>
              </span>
            ))}
          </div>

          <h3 className="sub-title">Bé hay ăn hết</h3>
          {st.liked.length ? (
            <ul className="food-rows">
              {st.liked.map((x) => (
                <li key={x.foodId}>
                  <FoodName id={x.foodId} />
                  <small>
                    ăn hết {x.counts.all}/{x.n} bữa
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted small">Chưa đủ dữ liệu: cần ít nhất 2 bữa có cùng thực phẩm.</p>
          )}

          <h3 className="sub-title">Bé chưa chịu ăn</h3>
          {st.hard.length ? (
            <>
              <ul className="food-rows">
                {st.hard.map((x) => (
                  <li key={x.foodId}>
                    <FoodName id={x.foodId} />
                    <small>
                      {[x.counts.refused && `không ăn ${x.counts.refused}`, x.counts.little && `ăn ít ${x.counts.little}`]
                        .filter(Boolean)
                        .join(', ')}
                      /{x.n} bữa
                    </small>
                  </li>
                ))}
              </ul>
              <p className="small">
                Đừng bỏ hẳn các món này: trẻ cần thử một món mới 8–15 lần mới quen, người lớn cần kiên trì, nhẹ nhàng giới thiệu
                lại mà không ép buộc. <SourceTag source={S.persist} /> Có thể đổi cách chế biến hoặc kết hợp với món bé thích.
              </p>
            </>
          ) : (
            <p className="muted small">Chưa có thực phẩm nào bé từ chối hoặc ăn ít từ 2 bữa trở lên.</p>
          )}
          <p className="muted small">
            Thống kê tính theo thực phẩm chính của bữa (đạm, rau, trái cây, món bữa phụ), không tính bột, cháo, cơm và dầu mỡ.
          </p>
        </>
      )}
    </Section>
  );
}

// ------------------------------------------------------------------ phản ứng

function ReactionSection({
  planner,
  journal,
  today,
  onJournal,
}: {
  planner: Planner;
  journal: Journal;
  today: ISODate;
  onJournal: Props['onJournal'];
}) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(today);
  const [picked, setPicked] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [note, setNote] = useState('');

  const list = Object.entries(journal.reactions).sort((a, b) => (a[1].date < b[1].date ? 1 : -1));
  // Thực phẩm bé ăn trong ngày được chọn và 2 ngày trước đó: gợi ý nguyên nhân.
  const recent = new Map<string, ISODate[]>();
  planner.getRange(addDays(date, -2), 3).forEach((d) =>
    loggableFoods(d.meals.flatMap((m) => m.items.map((i) => i.foodId))).forEach((id) => {
      const ds = recent.get(id) ?? [];
      if (!ds.includes(d.date)) ds.push(d.date);
      recent.set(id, ds);
    }),
  );
  const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);

  const save = () => {
    if (!picked.length || !symptoms.length) return;
    const n = note.trim() || undefined;
    onJournal((j) => {
      const reactions = { ...j.reactions };
      picked.forEach((id) => (reactions[id] = { date, recordedOn: today, symptoms, note: n }));
      return { ...j, reactions };
    });
    setOpen(false);
    setPicked([]);
    setSymptoms([]);
    setNote('');
  };

  return (
    <Section title="Thực phẩm bé có phản ứng" icon={<TriangleAlert size={22} />}>
      {list.length === 0 ? (
        <p className="muted">Chưa ghi phản ứng nào.</p>
      ) : (
        <ul className="reaction-rows">
          {list.map(([id, r]) => (
            <li key={id}>
              <FoodName id={id} />
              <span>
                Ngày {formatVN(r.date)}: {r.symptoms.map((s) => SYMPTOM_LABEL[s].toLowerCase()).join(', ')}
                {r.note ? ` (${r.note})` : ''}
                <small className="muted">
                  {' '}
                  · Không đưa vào thực đơn từ {formatShortVN(addDays(r.recordedOn, 1))}
                </small>
              </span>
              <button
                className="chip-btn ghost"
                onClick={() => {
                  if (!confirm(`Bỏ đánh dấu phản ứng với ${getFood(id).name}? Thực phẩm sẽ được đưa lại vào thực đơn.`)) return;
                  onJournal((j) => {
                    const reactions = { ...j.reactions };
                    delete reactions[id];
                    return { ...j, reactions };
                  });
                }}
              >
                <Stethoscope size={16} aria-hidden="true" /> Bác sĩ cho ăn lại
              </button>
            </li>
          ))}
        </ul>
      )}

      {!open ? (
        <button className="chip-btn" onClick={() => setOpen(true)}>
          <NotebookPen size={16} aria-hidden="true" /> Ghi phản ứng với thực phẩm khác
        </button>
      ) : (
        <div className="symptom-form card-inner">
          <label className="note-field">
            <span>Ngày bé có biểu hiện</span>
            <input
              type="date"
              value={date}
              max={today}
              onChange={(e) => {
                if (!e.target.value) return;
                setDate(e.target.value);
                setPicked([]);
              }}
            />
          </label>
          <p className="trial-q">Nghi do thực phẩm nào? Đây là những gì bé ăn trong ngày đó và 2 ngày trước:</p>
          {recent.size === 0 ? (
            <p className="muted small">Không có thực đơn cho những ngày này.</p>
          ) : (
            <div className="chips">
              {[...recent.entries()].map(([id, ds]) => {
                const on = picked.includes(id);
                const f = getFood(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className={`chip toggle symptom ${on ? 'on' : ''}`}
                    aria-pressed={on}
                    onClick={() => setPicked(toggle(picked, id))}
                  >
                    <FoodIcon name={f.icon} foodId={f.id} size={22} />
                    {f.short}
                    <small className="muted">{ds.map(formatShortVN).join(', ')}</small>
                  </button>
                );
              })}
            </div>
          )}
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
                  onClick={() => setSymptoms(toggle(symptoms, s))}
                >
                  {SYMPTOM_LABEL[s]}
                </button>
              );
            })}
          </div>
          {isSevere(symptoms) && (
            <p className="urgent">
              <Siren size={18} aria-hidden="true" />
              <span>
                Sưng mặt, môi, họng hoặc khó thở có thể là sốc phản vệ: <b>đưa bé đến cơ sở y tế ngay lập tức.</b>{' '}
                <SourceTag source={S.allergy} />
              </span>
            </p>
          )}
          <label className="note-field">
            <span>Ghi chú (không bắt buộc)</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />
          </label>
          <div className="row-actions">
            <button className="chip-btn on" disabled={!picked.length || !symptoms.length} onClick={save}>
              Lưu
            </button>
            <button className="chip-btn ghost" onClick={() => setOpen(false)}>
              Huỷ
            </button>
          </div>
          <p className="muted small">
            Thực phẩm được ghi sẽ không có trong thực đơn từ ngày mai, và trang tạm chưa tập thực phẩm mới trong {TRIAL_DAYS}{' '}
            ngày. Nếu nghi ngờ bé dị ứng, hãy hỏi ý kiến bác sĩ hoặc chuyên gia dinh dưỡng. <SourceTag source={S.allergy} />
          </p>
        </div>
      )}
    </Section>
  );
}

// ------------------------------------------------------------------ đã tập

function TrialSection({
  planner,
  journal,
  today,
  onOpenDay,
}: {
  planner: Planner;
  journal: Journal;
  today: ISODate;
  onOpenDay: Props['onOpenDay'];
}) {
  const trials = planner.trials(today).reverse();
  return (
    <Section title="Thực phẩm đã tập" icon={<ClipboardList size={22} />}>
      {trials.length === 0 ? (
        <p className="muted">Chưa có đợt tập thực phẩm mới nào tính đến hôm nay.</p>
      ) : (
        <ul className="trial-rows">
          {trials.map((t) => {
            const checks = t.dates.map((d) => (journal.checks[d]?.foodId === t.foodId ? journal.checks[d] : undefined));
            const r = journal.reactions[t.foodId];
            const bad = checks.some((c) => c && !c.ok) || (!!r && t.dates.includes(r.date));
            const logged = checks.filter(Boolean).length;
            const ongoing = t.dates[t.dates.length - 1] === today;
            const [cls, label] = bad
              ? ['bad', 'Có biểu hiện lạ']
              : ongoing
                ? ['cur', `Đang tập: ngày ${t.dates.length}/${TRIAL_DAYS}`]
                : logged === t.dates.length
                  ? ['ok', 'Bình thường']
                  : logged
                    ? ['ok', `Bình thường (ghi ${logged}/${t.dates.length} ngày)`]
                    : ['none', 'Chưa ghi theo dõi'];
            return (
              <li key={t.start}>
                <FoodName id={t.foodId} />
                <button className="link-btn" onClick={() => onOpenDay(t.start)}>
                  từ {formatShortVN(t.start)}
                </button>
                <span className={`status ${cls}`}>
                  {cls === 'ok' && <CircleCheck size={14} aria-hidden="true" />}
                  {cls === 'bad' && <TriangleAlert size={14} aria-hidden="true" />}
                  {label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="muted small">
        Mỗi thực phẩm mới tập {TRIAL_DAYS} ngày liền, theo dõi dấu hiệu dị ứng trong những ngày đầu. <SourceTag source={S.table8Notes} />
      </p>
    </Section>
  );
}
