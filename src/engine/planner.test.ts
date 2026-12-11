import { describe, expect, it } from 'vitest';
import { CHOKING_HAZARDS, FOODS, food } from '../data/foods';
import { STAGES } from '../data/stages';
import { addDays, addMonths, ageAt, diffDays } from './date';
import { Planner, TRIAL_DAYS, type DayPlan, type Profile } from './planner';
import { shoppingList } from './shopping';

const ALL_IDS = FOODS.map((f) => f.id);

const profile = (p: Partial<Profile> = {}): Profile => ({
  name: 'Bé',
  birthDate: '2025-06-15',
  breastfed: true,
  excluded: [],
  tried: [],
  startDate: '2025-12-15',
  seed: 42,
  swaps: {},
  health: 'normal',
  ...p,
});

const range = (pl: Planner, from: string, n: number) => pl.getRange(from, n).filter((d) => d.status === 'ok');
const foodsOf = (d: DayPlan) => d.meals.flatMap((m) => m.items.map((i) => i.foodId));

describe('date', () => {
  it('tính tháng tuổi tròn', () => {
    expect(ageAt('2025-06-15', '2025-12-14')).toEqual({ months: 5, days: 29 });
    expect(ageAt('2025-06-15', '2025-12-15')).toEqual({ months: 6, days: 0 });
    expect(ageAt('2025-01-31', '2025-02-28')).toEqual({ months: 1, days: 0 });
    expect(addMonths('2025-08-31', 6)).toBe('2026-02-28');
  });
});

describe('trạng thái ngày', () => {
  it('trước 6 tháng và từ 24 tháng không có thực đơn', () => {
    const pl = new Planner(profile());
    expect(pl.getDay('2025-12-14').status).toBe('tooYoung');
    expect(pl.getDay('2027-06-15').status).toBe('tooOld');
    expect(pl.getDay('2025-12-15').status).toBe('ok');
  });
  it('trước ngày bắt đầu dùng trang là beforeStart', () => {
    const pl = new Planner(profile({ startDate: '2026-03-01' }));
    expect(pl.getDay('2026-02-20').status).toBe('beforeStart');
    expect(pl.getDay('2026-03-01').status).toBe('ok');
  });
});

describe('số bữa và định lượng theo Bảng 8 / Mục 3.2.2', () => {
  const cases: [string, number, number][] = [
    ['2025-12-20', 1, 0], // 6 tháng
    ['2026-02-10', 2, 0], // 7 tháng
    ['2026-04-10', 3, 1], // 9 tháng
    ['2026-07-10', 3, 2], // 12 tháng
    ['2027-02-10', 3, 2], // 19 tháng
  ];
  it.each(cases)('ngày %s: %i bữa chính, %i bữa phụ (bú mẹ)', (date, main, snack) => {
    const pl = new Planner(profile({ tried: ALL_IDS }));
    const d = pl.getDay(date);
    expect(d.meals.filter((m) => m.slot.type === 'main')).toHaveLength(main);
    expect(d.meals.filter((m) => m.slot.type === 'snack')).toHaveLength(snack);
  });

  it('trẻ không bú mẹ được thêm 1 bữa', () => {
    for (const s of STAGES) {
      expect(s.schedule.noBreastmilk.length).toBe(s.schedule.breastfed.filter((x) => !x.optional).length + 1);
    }
  });

  it('định lượng mỗi thực phẩm đúng với giai đoạn', () => {
    const pl = new Planner(profile({ tried: ALL_IDS }));
    for (const d of range(pl, '2025-12-15', 540)) {
      const st = d.stage!;
      for (const m of d.meals)
        for (const it of m.items) {
          const f = food(it.foodId);
          if (f.role === 'grain') expect([it.amount?.min, it.amount?.max]).toEqual([...st.grainG]);
          if (f.role === 'veg') expect([it.amount?.min, it.amount?.max]).toEqual([...st.vegG]);
          if (f.role === 'fat') expect([it.amount?.min, it.amount?.max]).toEqual([...st.fatMl]);
          if (f.proteinRow === 'meat') expect([it.amount?.min, it.amount?.max]).toEqual([...st.meatG]);
          if (f.proteinRow === 'egg') expect(it.amount?.unit).toBe(st.egg === 'yolk' ? 'lòng đỏ' : 'quả');
        }
    }
  });

  it('khoảng cách giữa hai lần ăn liền nhau từ 2 đến 5 giờ', () => {
    const h = (t: string) => Number(t.slice(0, 2)) + Number(t.slice(3)) / 60;
    for (const s of STAGES)
      for (const sched of [s.schedule.breastfed, s.schedule.noBreastmilk])
        for (let i = 1; i < sched.length; i++) {
          const gap = h(sched[i].time) - h(sched[i - 1].time);
          expect(gap).toBeGreaterThanOrEqual(2);
          expect(gap).toBeLessThanOrEqual(5);
        }
  });
});

describe('an toàn', () => {
  const pl = new Planner(profile({ tried: ALL_IDS }));
  const days = range(pl, '2025-12-15', 540);

  it('dưới 12 tháng chỉ dùng lòng đỏ trứng', () => {
    for (const d of days)
      for (const m of d.meals)
        for (const it of m.items)
          if (it.foodId === 'trung_ga') expect(it.amount?.unit).toBe(d.age!.months < 12 ? 'lòng đỏ' : 'quả');
  });

  it('không dùng thực phẩm trước tuổi tối thiểu', () => {
    for (const d of days) for (const id of foodsOf(d)) expect(food(id).minMonth).toBeLessThanOrEqual(d.age!.months);
  });

  it('không có đậu phụ trước 9 tháng; không có mì, nui, bánh mì trước 12 tháng', () => {
    for (const d of days) {
      const ids = foodsOf(d);
      if (d.age!.months < 9) expect(ids).not.toContain('dau_phu');
      if (d.age!.months < 12) ['mi_soi', 'nui', 'banh_mi'].forEach((x) => expect(ids).not.toContain(x));
    }
  });

  it('không có thực phẩm dễ hóc trong kho thực phẩm', () => {
    for (const f of FOODS) expect(f.name.toLowerCase()).not.toMatch(/^hạt|\bnho\b|cà chua bi|nếp|lạc|đậu phộng/);
    expect(CHOKING_HAZARDS.items.length).toBeGreaterThan(0);
  });

  it('thực phẩm bị loại trừ không bao giờ xuất hiện', () => {
    const ex = ['trung_ga', 'tom', 'ca_hoi', 'sua_chua'];
    const p = new Planner(profile({ tried: ALL_IDS, excluded: ex }));
    for (const d of range(p, '2025-12-15', 540)) for (const id of foodsOf(d)) expect(ex).not.toContain(id);
  });
});

describe('tập thực phẩm mới', () => {
  it('bé mới bắt đầu: gạo trước, rồi rau, rồi chất đạm (Mục 4.3.1)', () => {
    const pl = new Planner(profile());
    const d1 = pl.getDay('2025-12-15');
    expect(d1.newFood).toBe('gao');
    const d4 = pl.getDay(addDays('2025-12-15', TRIAL_DAYS));
    expect(food(d4.newFood!).role).toBe('veg');
    const d7 = pl.getDay(addDays('2025-12-15', TRIAL_DAYS * 2));
    expect(food(d7.newFood!).role).toBe('protein');
  });

  it(`mỗi lần chỉ một thực phẩm mới, cách nhau ít nhất ${TRIAL_DAYS} ngày, và có mặt trong cả ${TRIAL_DAYS} ngày tập`, () => {
    const pl = new Planner(profile());
    const days = range(pl, '2025-12-15', 540);
    let last: string | null = null;
    const seen = new Set<string>();
    for (const d of days) {
      const ids = foodsOf(d);
      const fresh = ids.filter((id) => !seen.has(id) && !food(id).noTrial);
      expect(fresh.length).toBeLessThanOrEqual(1);
      if (d.newFood) {
        expect(fresh).toEqual([d.newFood]);
        if (last) expect(diffDays(last, d.date)).toBeGreaterThanOrEqual(TRIAL_DAYS);
        last = d.date;
      }
      if (d.trial) expect(ids).toContain(d.trial.foodId);
      ids.forEach((id) => seen.add(id));
    }
  });
});

const VARIANTS: [string, Partial<Profile>][] = [1, 2, 3, 7, 99].flatMap((seed) => [
  [`hạt giống ${seed}, bú mẹ`, { seed, breastfed: true }],
  [`hạt giống ${seed}, không bú mẹ`, { seed, breastfed: false }],
] as [string, Partial<Profile>][]);

describe.each(VARIANTS)('đa dạng (%s)', (_name, variant) => {
  const pl = new Planner(profile({ tried: ALL_IDS, ...variant }));
  const days = range(pl, '2026-01-15', 480);

  it('mỗi bữa chính đủ 4 nhóm khi bé đã quen các thực phẩm', () => {
    for (const d of days) for (const m of d.meals.filter((x) => x.slot.type === 'main')) expect(m.missingGroups).toEqual([]);
  });

  it('từ 7 tháng: đạt tối thiểu 5/8 nhóm thực phẩm mỗi ngày (MDD)', () => {
    for (const d of days) if (d.age!.months >= 7) expect(d.mddCount).toBeGreaterThanOrEqual(5);
  });

  it('mỗi ngày có rau lá xanh thẫm hoặc củ quả màu vàng, đỏ', () => {
    for (const d of days) expect(foodsOf(d).some((id) => food(id).colorful)).toBe(true);
  });

  it('nguồn đạm không trùng với hôm trước', () => {
    let prev: string[] = [];
    for (const d of days) {
      const prot = foodsOf(d).filter((id) => food(id).role === 'protein');
      prot.forEach((id) => expect(prev).not.toContain(id));
      prev = prot;
    }
  });

  it('trong cùng ngày các bữa chính dùng nguồn đạm khác nhau', () => {
    for (const d of days) {
      const prot = d.meals.flatMap((m) => m.items.filter((i) => i.role === 'protein').map((i) => i.foodId));
      expect(new Set(prot).size).toBe(prot.length);
    }
  });
});

describe('ổn định', () => {
  it('cùng hồ sơ cho cùng thực đơn, đổi món chỉ đổi bữa đó', () => {
    const a = new Planner(profile({ tried: ALL_IDS })).getDay('2026-08-01');
    const b = new Planner(profile({ tried: ALL_IDS })).getDay('2026-08-01');
    expect(a.meals.map((m) => m.title)).toEqual(b.meals.map((m) => m.title));
    const titles = new Set<string>();
    for (let k = 0; k < 6; k++) {
      const c = new Planner(profile({ tried: ALL_IDS, swaps: { '2026-08-01#0': k } })).getDay('2026-08-01');
      titles.add(c.meals[0].title);
      if (k === 0) expect(c.meals.map((m) => m.title)).toEqual(a.meals.map((m) => m.title));
    }
    expect(titles.size).toBeGreaterThan(1);
  });

  it('danh sách đi chợ cộng đúng số trứng', () => {
    const pl = new Planner(profile({ tried: ALL_IDS }));
    const days = pl.getRange('2026-08-03', 7);
    const eggs = days.flatMap((d) => d.meals.flatMap((m) => m.items)).filter((i) => i.foodId === 'trung_ga').length;
    const line = shoppingList(days).find((l) => l.foodId === 'trung_ga');
    expect(line?.min ?? 0).toBe(eggs);
  });
});
