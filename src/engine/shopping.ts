import { food, type FoodRole } from '../data/foods';
import type { DayPlan } from './planner';

export interface ShoppingLine {
  foodId: string;
  name: string;
  role: FoodRole;
  /** Số bữa dùng thực phẩm này. */
  uses: number;
  min: number;
  max: number;
  unit: string;
}

const ROLE_ORDER: FoodRole[] = ['grain', 'protein', 'veg', 'fruit', 'snack', 'fat'];

/** Cộng dồn định lượng Bảng 8 của các ngày. Lòng đỏ / quả trứng quy về số quả trứng. */
export const shoppingList = (days: DayPlan[]): ShoppingLine[] => {
  const map = new Map<string, ShoppingLine>();
  days.forEach((d) =>
    d.meals.forEach((m) =>
      m.items.forEach((it) => {
        const f = food(it.foodId);
        const unit = it.amount ? (it.amount.unit === 'lòng đỏ' || it.amount.unit === 'quả' ? 'quả' : it.amount.unit) : '';
        const key = `${it.foodId}|${unit}`;
        const line = map.get(key) ?? { foodId: f.id, name: f.name, role: f.role, uses: 0, min: 0, max: 0, unit };
        line.uses += 1;
        if (it.amount) {
          line.min += it.amount.min;
          line.max += it.amount.max;
        }
        map.set(key, line);
      }),
    ),
  );
  return [...map.values()].sort(
    (a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || a.name.localeCompare(b.name, 'vi'),
  );
};

export const formatLine = (l: ShoppingLine) => {
  if (!l.unit) return `${l.uses} lần, lượng tùy bé`;
  const r = l.min === l.max ? `${l.min}` : `${l.min}–${l.max}`;
  return `${r} ${l.unit}`;
};

export const ROLE_TITLE: Record<FoodRole, string> = {
  grain: 'Ngũ cốc',
  protein: 'Thịt, cá, trứng, đậu',
  veg: 'Rau, củ',
  fruit: 'Trái cây',
  snack: 'Cho bữa phụ',
  fat: 'Dầu, mỡ',
};
