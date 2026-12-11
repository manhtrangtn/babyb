import { Check, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { S } from '../data/document';
import { food, type FoodRole } from '../data/foods';
import type { DayPlan } from '../engine/planner';
import { formatLine, ROLE_TITLE, shoppingList } from '../engine/shopping';
import { Callout, SourceTag } from '../components/common';
import { FoodIcon } from '../components/FoodIcon';

export function ShoppingView({ days }: { days: DayPlan[] }) {
  const lines = shoppingList(days.filter((d) => d.status === 'ok'));
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const toggle = (k: string) =>
    setChecked((c) => {
      const n = new Set(c);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });
  const roles = [...new Set(lines.map((l) => l.role))] as FoodRole[];

  if (!lines.length) return <p className="card muted">Tuần này chưa có thực đơn.</p>;

  return (
    <div className="stack">
      <Callout tone="warn" icon={<TriangleAlert size={20} />}>
        <p>
          Số lượng là tổng định lượng (sống, sạch) bé cần ăn được theo Bảng 8, <b>chưa tính phần bỏ đi khi sơ chế</b> (vỏ,
          xương, gân) và hao hụt khi nấu. Nên mua dư một chút và ưu tiên thực phẩm tươi. <SourceTag source={S.table8Notes} />
        </p>
      </Callout>
      <div className="shop-grid">
        {roles.map((r) => (
          <section key={r} className="card shop-group">
            <h3>{ROLE_TITLE[r]}</h3>
            <ul>
              {lines
                .filter((l) => l.role === r)
                .map((l) => {
                  const key = `${l.foodId}|${l.unit}`;
                  const f = food(l.foodId);
                  return (
                    <li key={key} className={checked.has(key) ? 'done' : ''}>
                      <button className="check" onClick={() => toggle(key)} aria-pressed={checked.has(key)} aria-label={`Đã mua ${l.name}`}>
                        {checked.has(key) && <Check size={14} />}
                      </button>
                      <FoodIcon name={f.icon} foodId={f.id} size={26} />
                      <span className="nm">
                        {l.foodId === 'trung_ga' ? 'Trứng gà' : l.name}
                        <small>{l.uses} bữa</small>
                      </span>
                      <span className="qt">{formatLine(l)}</span>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
