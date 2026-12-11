import { describe, expect, it } from 'vitest';
import { FOODS, food } from '../data/foods';
import { S } from '../data/document';
import { addDays } from './date';
import { Planner, REACTION_PAUSE_DAYS, REFUSAL_REST_DAYS, emptyJournal, mealKey, type DayPlan, type Journal, type Profile } from './planner';
import { decodeShare, encodeShare, mergeProfiles, normalizeProfile, parseBackup, toBackup } from '../backup';
import { intakeStats } from './journal';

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

const foodsOf = (d: DayPlan) => d.meals.flatMap((m) => m.items.map((i) => i.foodId));
const same = (a: DayPlan, b: DayPlan) => expect(JSON.stringify(b.meals)).toBe(JSON.stringify(a.meals));

describe('nhật ký: bé có phản ứng khi tập thực phẩm mới', () => {
  const base = new Planner(profile());
  const trials = base.trials('2026-03-01');
  const t = trials.find((x) => food(x.foodId).role === 'protein')!;
  const seen = addDays(t.start, 1); // ngày tập thứ 2
  const journal: Journal = {
    ...emptyJournal(),
    checks: { [seen]: { foodId: t.foodId, ok: false, symptoms: ['skin'] } },
    reactions: { [t.foodId]: { date: seen, recordedOn: seen, symptoms: ['skin'] } },
  };
  const pl = new Planner(profile({ journal }));

  it('các ngày đến hôm ghi không đổi', () => {
    for (let d = '2025-12-15'; d <= seen; d = addDays(d, 1)) same(base.getDay(d), pl.getDay(d));
  });

  it('từ hôm sau, thực phẩm không còn trong thực đơn', () => {
    for (let i = 1; i <= 120; i++) expect(foodsOf(pl.getDay(addDays(seen, i)))).not.toContain(t.foodId);
  });

  it(`tạm chưa tập thực phẩm mới trong ${REACTION_PAUSE_DAYS} ngày, có ghi chú`, () => {
    for (let i = 1; i <= REACTION_PAUSE_DAYS; i++) {
      const d = pl.getDay(addDays(seen, i));
      expect(d.newFood).toBeUndefined();
      expect(d.trial).toBeUndefined();
      expect(d.notes.some((n) => n.tag === 'reaction' && n.source === S.stopOnReaction)).toBe(true);
    }
    const after = pl.getDay(addDays(seen, REACTION_PAUSE_DAYS + 1));
    expect(after.notes.some((n) => n.tag === 'reaction')).toBe(false);
    expect(after.newFood).toBeDefined();
  });

  it('xoá phản ứng (bác sĩ cho ăn lại) thì thực phẩm được tập lại sau đó', () => {
    const again = new Planner(profile({ journal: { ...journal, reactions: {} } }));
    const later = again.trials('2026-06-01').filter((x) => x.foodId === t.foodId);
    expect(later.length).toBeGreaterThanOrEqual(1);
  });
});

describe('nhật ký: phản ứng với thực phẩm đã ăn quen', () => {
  it('cá hồi bị bỏ khỏi thực đơn từ hôm sau ngày ghi', () => {
    const p = profile({ tried: ALL_IDS });
    const base = new Planner(p);
    const day = '2026-08-01';
    const pl = new Planner({
      ...p,
      journal: { ...emptyJournal(), reactions: { ca_hoi: { date: day, recordedOn: day, symptoms: ['vomit'] } } },
    });
    same(base.getDay(day), pl.getDay(day));
    for (let i = 1; i <= 60; i++) expect(foodsOf(pl.getDay(addDays(day, i)))).not.toContain('ca_hoi');
  });
});

describe('nhật ký: bé không ăn một bữa', () => {
  const p = profile({ tried: ALL_IDS });
  const base = new Planner(p);
  const day = '2026-08-10';
  const meal = base.getDay(day).meals[0];
  const foods = meal.items.map((i) => i.foodId).filter((id) => ['protein', 'veg', 'fruit', 'snack'].includes(food(id).role));
  const pl = new Planner({
    ...p,
    journal: { ...emptyJournal(), meals: { [mealKey(day, 0)]: { intake: 'refused', foods, recordedOn: day } } },
  });

  it('các ngày đến hôm ghi không đổi', () => {
    for (let d = '2026-08-01'; d <= day; d = addDays(d, 1)) same(base.getDay(d), pl.getDay(d));
  });

  it(`tạm tránh thực phẩm của bữa đó trong ${REFUSAL_REST_DAYS} ngày`, () => {
    for (let i = 1; i <= REFUSAL_REST_DAYS; i++) {
      const got = foodsOf(pl.getDay(addDays(day, i)));
      foods.forEach((id) => expect(got).not.toContain(id));
    }
  });

  it('khi gợi ý lại, giải thích cần thử 8–15 lần (Mục 5.3)', () => {
    const back = Array.from({ length: 20 }, (_, i) => pl.getDay(addDays(day, REFUSAL_REST_DAYS + 1 + i))).find((d) =>
      d.meals.some((m) => m.items.some((it) => foods.includes(it.foodId) && food(it.foodId).role !== 'snack')),
    );
    expect(back).toBeDefined();
    const reasons = back!.meals.flatMap((m) => m.reasons);
    expect(reasons.some((r) => r.source === S.persist)).toBe(true);
  });
});

describe('thống kê bé ăn', () => {
  it('đếm theo mức ăn và theo thực phẩm', () => {
    const journal: Journal = {
      ...emptyJournal(),
      meals: {
        '2026-08-01#0': { intake: 'all', foods: ['thit_ga', 'bi_do'], recordedOn: '2026-08-01' },
        '2026-08-01#1': { intake: 'refused', foods: ['ca_hoi', 'rau_ngot'], recordedOn: '2026-08-01' },
        '2026-08-02#0': { intake: 'all', foods: ['thit_ga', 'ca_rot'], recordedOn: '2026-08-02' },
        '2026-08-02#1': { intake: 'little', foods: ['ca_hoi'], recordedOn: '2026-08-02' },
        '2026-07-01#0': { intake: 'all', foods: ['tom'], recordedOn: '2026-07-01' },
      },
    };
    const s = intakeStats(journal, '2026-07-27', '2026-08-02');
    expect(s.logged).toBe(4);
    expect(s.counts).toEqual({ all: 2, half: 0, little: 1, refused: 1 });
    expect(s.liked.map((x) => x.foodId)).toEqual(['thit_ga']);
    expect(s.hard.map((x) => x.foodId)).toEqual(['ca_hoi']);
  });
});

describe('sao lưu và chia sẻ', () => {
  const journal: Journal = {
    checks: { '2026-01-02': { foodId: 'gao', ok: true } },
    reactions: { tom: { date: '2026-03-01', recordedOn: '2026-03-01', symptoms: ['skin', 'other'], note: 'mẩn đỏ ở má' } },
    meals: {
      '2026-03-02#0': { intake: 'refused', foods: ['thit_bo'], recordedOn: '2026-03-02' },
      '2026-03-02#1': { intake: 'all', foods: ['thit_ga'], recordedOn: '2026-03-02' },
    },
  };
  const p = profile({ name: 'Bông', swaps: { '2026-03-02#0': 2 }, excluded: ['dau_phu'], journal });

  it('file sao lưu giữ nguyên toàn bộ hồ sơ', () => {
    expect(parseBackup(toBackup(p))).toEqual(p);
    expect(parseBackup('{"x":1}')).toBeNull();
    expect(parseBackup('không phải json')).toBeNull();
  });

  it('mã chia sẻ giữ những gì ảnh hưởng tới thực đơn, thực đơn giống hệt', async () => {
    const code = await encodeShare(p);
    expect(code.length).toBeLessThan(1500);
    const got = (await decodeShare(`https://vi.du/babyb/#nhan=${code}`))!;
    expect(got.name).toBe('Bông');
    expect(got.journal!.reactions).toEqual(journal.reactions);
    expect(Object.keys(got.journal!.meals)).toEqual(['2026-03-02#0']);
    const a = new Planner(p);
    const b = new Planner(got);
    for (let d = '2026-02-20'; d <= '2026-04-01'; d = addDays(d, 1)) same(a.getDay(d), b.getDay(d));
    expect(await decodeShare('rác')).toBeNull();
  });

  it('nhận hồ sơ của cùng bé thì gộp nhật ký, khác bé thì thay', () => {
    const local = profile({
      name: 'Bông',
      journal: { ...emptyJournal(), meals: { '2026-03-03#0': { intake: 'half', foods: ['ca_qua'], recordedOn: '2026-03-03' } } },
    });
    const merged = mergeProfiles(local, p);
    expect(Object.keys(merged.journal!.meals).sort()).toEqual(['2026-03-02#0', '2026-03-02#1', '2026-03-03#0']);
    const other = mergeProfiles(profile({ seed: 7 }), p);
    expect(other).toEqual(p);
  });
});

describe('loại sữa của bé', () => {
  it('bú mẹ kèm sữa công thức: số bữa như bé bú mẹ, có cả nhóm sữa mẹ và nhóm sữa', () => {
    const breast = new Planner(profile({ tried: ALL_IDS }));
    const mixed = new Planner(profile({ tried: ALL_IDS, milk: 'mixed' }));
    for (let i = 0; i < 60; i++) {
      const d = addDays('2026-01-01', i * 5);
      const m = mixed.getDay(d);
      expect(m.meals.length).toBe(breast.getDay(d).meals.length);
      const groups = m.mdd.filter((g) => g.foods.length).map((g) => g.group);
      expect(groups).toContain('breastmilk');
      expect(groups).toContain('dairy');
    }
  });

  it('không bú mẹ: thêm bữa, chỉ có nhóm sữa', () => {
    const breast = new Planner(profile({ tried: ALL_IDS }));
    const formula = new Planner(profile({ tried: ALL_IDS, breastfed: false }));
    const d = formula.getDay('2026-03-10');
    expect(d.meals.length).toBe(breast.getDay('2026-03-10').meals.length + 1);
    expect(d.mdd.find((g) => g.group === 'breastmilk')!.foods).toEqual([]);
    expect(d.mdd.find((g) => g.group === 'dairy')!.foods).toContain('Sữa công thức (2–3 cốc/ngày)');
  });

  it('hồ sơ cũ không có trường milk vẫn đọc được; "mixed" chỉ giữ khi bé còn bú mẹ', () => {
    expect(normalizeProfile(profile())!.milk).toBeUndefined();
    expect(normalizeProfile(profile({ milk: 'mixed' }))!.milk).toBe('mixed');
    expect(normalizeProfile(profile({ milk: 'mixed', breastfed: false }))!.milk).toBeUndefined();
  });
});
