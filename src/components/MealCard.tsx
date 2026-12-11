import { CircleHelp, CookingPot, Shuffle, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { food } from '../data/foods';
import { S } from '../data/document';
import { INTAKE_LABEL, INTAKE_ORDER } from '../engine/journal';
import { formatAmount, type Intake, type Meal } from '../engine/planner';
import { GroupDots, ReasonList, SourceTag } from './common';
import { FoodIcon } from './FoodIcon';

interface Props {
  meal: Meal;
  sick?: boolean;
  onSwap?: () => void;
  /** Mức bé đã ăn (đã ghi). */
  intake?: Intake;
  /** Có thì hiện hàng "Bé ăn được" (chỉ với ngày đã qua hoặc hôm nay). */
  onIntake?: (v: Intake | null) => void;
}

export function MealCard({ meal, sick, onSwap, intake, onIntake }: Props) {
  const [open, setOpen] = useState<'none' | 'cook' | 'why'>('none');
  const toggle = (k: 'cook' | 'why') => setOpen((o) => (o === k ? 'none' : k));
  const isMain = meal.slot.type === 'main';

  return (
    <article className={`meal-card ${isMain ? 'main' : 'snack'}`}>
      <div className="meal-time" aria-label={`Lúc ${meal.slot.time}`}>
        <span>{meal.slot.time}</span>
      </div>
      <div className="meal-body">
        <header className="meal-head">
          <div>
            <p className="meal-label">
              {meal.slot.label}
              {meal.slot.optional && <span className="pill soft">Không bắt buộc</span>}
              {meal.slot.extraForNoBreastmilk && <span className="pill soft">Bữa thêm cho bé không bú mẹ</span>}
            </p>
            <h3 className="meal-title">{meal.title}</h3>
          </div>
          {meal.volumeMl && (
            <span className="volume" title="Lượng mỗi bữa theo Bảng 8">
              {meal.volumeMl[0] === meal.volumeMl[1] ? meal.volumeMl[0] : `${meal.volumeMl[0]}–${meal.volumeMl[1]}`} ml
            </span>
          )}
        </header>

        {sick && isMain && (
          <p className="sick-note">Bé đang ốm: nấu lỏng và mềm hơn bình thường, chia thành nhiều lần ăn nhỏ (Mục 3.2.6).</p>
        )}

        <ul className="items">
          {meal.items.map((it) => {
            const f = food(it.foodId);
            return (
              <li key={it.foodId} className="item">
                <span className="item-icon">
                  <FoodIcon name={f.icon} foodId={f.id} size={30} />
                </span>
                <span className="item-name">
                  {it.label}
                  {it.isNew && (
                    <span className="pill new">
                      <Sparkles size={12} aria-hidden="true" /> Món mới
                    </span>
                  )}
                  {it.inTrial && <span className="pill trial">Đang tập</span>}
                </span>
                <span className={`item-amount ${it.amount ? '' : 'free'}`}>{formatAmount(it.amount)}</span>
              </li>
            );
          })}
        </ul>

        {isMain && <GroupDots groups={meal.groups} missing={meal.missingGroups} />}

        {onIntake && (
          <div className="intake no-print">
            <span className="intake-label">Bé ăn được</span>
            <div className="seg intake-seg" role="group" aria-label="Bé ăn được bao nhiêu">
              {INTAKE_ORDER.map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`${v} ${intake === v ? 'on' : ''}`}
                  aria-pressed={intake === v}
                  onClick={() => onIntake(intake === v ? null : v)}
                >
                  {INTAKE_LABEL[v]}
                </button>
              ))}
            </div>
            {(intake === 'refused' || intake === 'little') && (
              <p className="intake-hint">
                {intake === 'refused'
                  ? 'Không sao, đừng ép bé. Trẻ cần thử một món mới 8–15 lần mới quen; trang sẽ để vài ngày rồi gợi ý lại các món của bữa này.'
                  : 'Lắng nghe tín hiệu no của bé, không ép ăn hết khẩu phần.'}{' '}
                <SourceTag source={intake === 'refused' ? S.persist : S.responsive} />
              </p>
            )}
          </div>
        )}

        <div className="meal-actions no-print">
          <button className={`chip-btn ${open === 'cook' ? 'on' : ''}`} onClick={() => toggle('cook')} aria-expanded={open === 'cook'}>
            <CookingPot size={16} aria-hidden="true" /> Cách nấu
          </button>
          <button className={`chip-btn ${open === 'why' ? 'on' : ''}`} onClick={() => toggle('why')} aria-expanded={open === 'why'}>
            <CircleHelp size={16} aria-hidden="true" /> Vì sao?
          </button>
          {onSwap && (
            <button className="chip-btn ghost" onClick={onSwap} title="Chọn món khác cho bữa này">
              <Shuffle size={16} aria-hidden="true" /> Đổi món
            </button>
          )}
        </div>

        {open === 'cook' && (
          <ol className="steps">
            {meal.steps.map((s, i) => (
              <li key={i}>
                {s.text} {s.source && <SourceTag source={s.source} />}
              </li>
            ))}
          </ol>
        )}
        {open === 'why' && (
          <div className="why">
            <p className="why-title">Cách trang tính bữa này</p>
            <ReasonList reasons={meal.reasons} />
          </div>
        )}
      </div>
    </article>
  );
}
