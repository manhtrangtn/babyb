import { describe, expect, it } from 'vitest';
import { FOODS } from '../data/foods';
import { STAGES } from '../data/stages';
import { EXT } from '../data/document';
import { Planner, type Profile } from './planner';
import { addedSodiumCapMg, amountFromLabel, saltGrams } from './salt';

const st = (id: string) => STAGES.find((s) => s.id === id)!;
const ALL = FOODS.map((f) => f.id);
const profile = (p: Partial<Profile> = {}): Profile => ({
  name: 'Bé', birthDate: '2025-06-15', breastfed: true, excluded: [], tried: ALL,
  startDate: '2025-12-15', seed: 3, swaps: {}, health: 'normal', ...p,
});

describe('giới hạn muối', () => {
  it('6–8 tháng không nêm; 9–11 tháng và 12–23 tháng có giới hạn mỗi bữa', () => {
    expect(addedSodiumCapMg(st('s6'), 1)).toBe(0);
    expect(addedSodiumCapMg(st('s7_8'), 2)).toBe(0);
    expect(addedSodiumCapMg(st('s9_11'), 3)).toBe(60);
    expect(addedSodiumCapMg(st('s9_11'), 4)).toBe(50);
    expect(addedSodiumCapMg(st('s12_18'), 3)).toBe(130);
    expect(addedSodiumCapMg(st('s19_23'), 4)).toBe(100);
  });

  it('tổng nêm thêm cả ngày không vượt nửa giới hạn NHS', () => {
    for (const s of STAGES)
      for (const bf of [true, false]) {
        const mains = (bf ? s.schedule.breastfed : s.schedule.noBreastmilk).filter((x) => x.type === 'main').length;
        const limit = s.id === 's12_18' || s.id === 's19_23' ? 800 : 400;
        expect(addedSodiumCapMg(s, mains) * mains).toBeLessThanOrEqual(limit / 2);
      }
  });

  it('đổi đơn vị', () => {
    expect(saltGrams(130)).toBe('0,33');
    expect(amountFromLabel(130, 6500)).toBe('2');
    expect(amountFromLabel(60, 6500)).toBe('0,9');
  });

  it('cách nấu ghi giới hạn theo giai đoạn và loại sữa', () => {
    const capStep = (p: Planner, d: string) => p.getDay(d).meals[0].steps.find((s) => s.source === EXT.nhsSalt)?.text;
    expect(capStep(new Planner(profile()), '2026-02-01')).toBeUndefined(); // 7 tháng
    expect(capStep(new Planner(profile()), '2026-04-01')).toContain('60 mg natri'); // 9 tháng
    expect(capStep(new Planner(profile({ breastfed: false })), '2026-04-01')).toContain('50 mg natri');
    expect(capStep(new Planner(profile()), '2026-08-01')).toContain('130 mg natri'); // 13 tháng
  });
});
