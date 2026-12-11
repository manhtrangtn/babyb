import { Sparkles } from 'lucide-react';
import { food } from '../data/foods';
import { addDays, monthLength, monthStart, todayISO, weekStart, type ISODate } from '../engine/date';
import type { Planner } from '../engine/planner';
import { FoodIcon } from '../components/FoodIcon';

const HEAD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

interface Props {
  month: ISODate;
  planner: Planner;
  onOpenDay: (d: ISODate) => void;
}

export function MonthView({ month, planner, onOpenDay }: Props) {
  const first = monthStart(month);
  const gridStart = weekStart(first);
  const len = monthLength(first);
  const cells = Math.ceil((len + ((new Date(first).getUTCDay() + 6) % 7)) / 7) * 7;
  const today = todayISO();

  return (
    <div className="stack">
      <div className="card month">
        <div className="month-grid head">
          {HEAD.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
        <div className="month-grid">
          {Array.from({ length: cells }, (_, i) => {
            const date = addDays(gridStart, i);
            const inMonth = date.slice(0, 7) === first.slice(0, 7);
            if (!inMonth) return <span key={date} className="cell out" aria-hidden="true" />;
            const d = planner.getDay(date);
            const proteins = d.meals.flatMap((m) => m.items.filter((it) => it.role === 'protein').map((it) => it.foodId));
            return (
              <button
                key={date}
                className={`cell ${d.status === 'ok' ? '' : 'off'} ${date === today ? 'today' : ''}`}
                onClick={() => onOpenDay(date)}
                aria-label={`Ngày ${Number(date.slice(8))}`}
              >
                <span className="num">{Number(date.slice(8))}</span>
                {d.newFood && (
                  <span className="new-dot" title={`Thực phẩm mới: ${food(d.newFood).name}`}>
                    <Sparkles size={12} aria-hidden="true" />
                  </span>
                )}
                {d.status === 'ok' && (
                  <span className="icons">
                    {proteins.slice(0, 3).map((id, k) => (
                      <FoodIcon key={k} name={food(id).icon} foodId={id} size={18} title={food(id).name} />
                    ))}
                  </span>
                )}
                {d.status === 'ok' && d.stage && <span className="stage-mini">{d.stage.label}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <p className="legend muted small">
        Mỗi ô hiển thị nguồn đạm của các bữa chính trong ngày. Ngôi sao là ngày bé tập thực phẩm mới. Bấm vào một ngày để xem
        chi tiết.
      </p>
    </div>
  );
}
