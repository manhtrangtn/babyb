import { S } from '../data/document';
import { food } from '../data/foods';
import { GENERAL_RULES } from '../data/stages';
import { formatShortVN, todayISO, weekdayVN, type ISODate } from '../engine/date';
import { foodShort, type DayPlan } from '../engine/planner';
import { SourceTag } from '../components/common';
import { FoodIcon } from '../components/FoodIcon';

interface Props {
  days: DayPlan[];
  onOpenDay: (d: ISODate) => void;
}

export function WeekView({ days, onOpenDay }: Props) {
  const ok = days.filter((d) => d.status === 'ok');
  const proteinCount = new Map<string, number>();
  ok.forEach((d) =>
    d.meals.forEach((m) =>
      m.items.filter((i) => i.role === 'protein').forEach((i) => proteinCount.set(i.foodId, (proteinCount.get(i.foodId) ?? 0) + 1)),
    ),
  );
  const mddDays = ok.filter((d) => d.mddCount >= GENERAL_RULES.minDiversity.groups).length;
  const today = todayISO();

  return (
    <div className="stack">
      {ok.length > 0 && (
        <div className="card week-stats">
          <div>
            <h3 className="small-title">Nguồn đạm trong tuần</h3>
            <div className="chips">
              {[...proteinCount.entries()].map(([id, n]) => {
                const f = food(id);
                return (
                  <span key={id} className="chip">
                    <FoodIcon name={f.icon} foodId={id} size={22} />
                    {foodShort(f, ok[0].stage!)} <b>×{n}</b>
                  </span>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="small-title">Đa dạng thực phẩm</h3>
            <p>
              {mddDays}/{ok.length} ngày đạt từ 5/8 nhóm thực phẩm trở lên. <SourceTag source={S.mdd} />
            </p>
          </div>
        </div>
      )}

      <div className="week-grid">
        {days.map((d) => (
          <button
            key={d.date}
            className={`card week-day ${d.date === today ? 'today' : ''} ${d.status !== 'ok' ? 'off' : ''}`}
            onClick={() => onOpenDay(d.date)}
          >
            <header>
              <span className="wd">{weekdayVN(d.date)}</span>
              <span className="dt">{formatShortVN(d.date)}</span>
              {d.newFood && (
                <span className="tag new">món mới</span>
              )}
            </header>
            {d.status === 'ok' ? (
              <ul>
                {d.meals.map((m) => (
                  <li key={m.index} className={m.slot.type}>
                    <span className="t">{m.slot.time}</span>
                    <span className="n">{m.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted small">Chưa có thực đơn</p>
            )}
            {d.status === 'ok' && (
              <footer>
                <span className="muted small">{d.mddCount}/8 nhóm</span>
              </footer>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
