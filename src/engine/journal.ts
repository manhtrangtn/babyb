import { food } from '../data/foods';
import type { ISODate } from './date';
import type { Intake, Journal, Symptom } from './planner';

export const INTAKE_LABEL: Record<Intake, string> = {
  all: 'Hết',
  half: 'Một nửa',
  little: 'Ít',
  refused: 'Không ăn',
};
export const INTAKE_ORDER: Intake[] = ['all', 'half', 'little', 'refused'];

/** Dấu hiệu theo Mục 5.4.2. */
export const SYMPTOM_LABEL: Record<Symptom, string> = {
  skin: 'Nổi mẩn, ngứa',
  nose: 'Chảy nước mũi, nghẹt mũi',
  breath: 'Khó thở, thở khò khè',
  tummy: 'Đau bụng',
  vomit: 'Buồn nôn, nôn',
  diarrhea: 'Tiêu chảy, phân lỏng',
  swelling: 'Sưng mặt, môi, họng',
  other: 'Khác',
};
export const SYMPTOM_ORDER: Symptom[] = ['skin', 'vomit', 'diarrhea', 'tummy', 'nose', 'breath', 'swelling', 'other'];

/** Dấu hiệu cần đưa bé đến cơ sở y tế ngay (Mục 5.4.2). */
export const isSevere = (s: Symptom[] = []) => s.includes('breath') || s.includes('swelling');

/** Thực phẩm của bữa được ghi vào nhật ký: bỏ món nền và dầu mỡ, vì khó nói bé chê vì chúng. */
export const loggableFoods = (ids: string[]) =>
  ids.filter((id) => ['protein', 'veg', 'fruit', 'snack'].includes(food(id).role));

export interface FoodStat {
  foodId: string;
  n: number;
  counts: Record<Intake, number>;
}

const zero = (): Record<Intake, number> => ({ all: 0, half: 0, little: 0, refused: 0 });

/** Thống kê các bữa đã ghi trong khoảng ngày [from, to]. */
export function intakeStats(journal: Journal, from: ISODate, to: ISODate) {
  const counts = zero();
  const perFood = new Map<string, FoodStat>();
  let logged = 0;
  for (const [key, m] of Object.entries(journal.meals)) {
    const date = key.split('#')[0];
    if (date < from || date > to) continue;
    logged++;
    counts[m.intake]++;
    for (const id of m.foods) {
      const st = perFood.get(id) ?? { foodId: id, n: 0, counts: zero() };
      st.n++;
      st.counts[m.intake]++;
      perFood.set(id, st);
    }
  }
  const all = [...perFood.values()];
  const hard = all
    .filter((s) => s.counts.refused + s.counts.little >= 2)
    .sort((a, b) => b.counts.refused + b.counts.little - (a.counts.refused + a.counts.little) || b.n - a.n);
  const hardIds = new Set(hard.map((s) => s.foodId));
  const liked = all
    .filter((s) => !hardIds.has(s.foodId) && s.n >= 2 && s.counts.all / s.n >= 0.75)
    .sort((a, b) => b.counts.all - a.counts.all || b.n - a.n);
  return { logged, counts, liked, hard, perFood: all };
}
