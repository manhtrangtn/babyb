import { EXT, S, src, type SourceRef } from '../data/document';
import {
  ALLERGEN_LABEL,
  BASE_FORMS,
  FOODS,
  food as getFood,
  MAIN_GROUP_LABEL,
  MDD_ORDER,
  type BaseForm,
  type Food,
  type FoodRole,
  type MainGroup,
  type MddGroup,
} from '../data/foods';
import { GENERAL_RULES, stageForMonths, type Range, type Slot, type StageRule } from '../data/stages';
import { addDays, addMonths, ageAt, diffDays, formatAge, formatVN, max, type ISODate } from './date';
import { rngFor } from './rng';
import { addedSodiumCapMg, dailySaltLimit, saltGrams } from './salt';

// ------------------------------------------------------------------ types

export type HealthMode = 'normal' | 'sick' | 'recovering';

/** Bé uống sữa gì: chỉ bú mẹ, bú mẹ kèm sữa công thức, hoặc không bú mẹ (sữa công thức / sữa khác). */
export type MilkType = 'breast' | 'mixed' | 'formula';

export const milkType = (p: Pick<Profile, 'breastfed' | 'milk'>): MilkType =>
  p.breastfed ? (p.milk === 'mixed' ? 'mixed' : 'breast') : 'formula';

/** Bé ăn được bao nhiêu trong một bữa. */
export type Intake = 'all' | 'half' | 'little' | 'refused';

/** Dấu hiệu bất thường sau ăn (Mục 5.4.2). */
export type Symptom = 'skin' | 'nose' | 'breath' | 'tummy' | 'vomit' | 'diarrhea' | 'swelling' | 'other';

export interface MealLog {
  intake: Intake;
  /** Thực phẩm của bữa lúc ghi (bữa có thể bị đổi món sau đó). */
  foods: string[];
  /** Ngày bố mẹ ghi; ảnh hưởng tới thực đơn chỉ bắt đầu từ ngày sau ngày này. */
  recordedOn: ISODate;
}

export interface TrialCheck {
  foodId: string;
  ok: boolean;
  symptoms?: Symptom[];
  note?: string;
}

export interface Reaction {
  /** Ngày bé có biểu hiện. */
  date: ISODate;
  /** Ngày bố mẹ ghi; thực phẩm bị bỏ khỏi thực đơn từ ngày sau ngày này. */
  recordedOn: ISODate;
  symptoms: Symptom[];
  note?: string;
}

export interface Journal {
  /** Kết quả theo dõi từng ngày tập thực phẩm mới: khoá là ngày. */
  checks: Record<ISODate, TrialCheck>;
  /** Thực phẩm bé có phản ứng: khoá là mã thực phẩm. */
  reactions: Record<string, Reaction>;
  /** Bé ăn được bao nhiêu: khoá `${ngày}#${chỉ số bữa}`. */
  meals: Record<string, MealLog>;
}

export const emptyJournal = (): Journal => ({ checks: {}, reactions: {}, meals: {} });

export interface Profile {
  name: string;
  birthDate: ISODate;
  /** Bé còn bú mẹ (kể cả khi uống thêm sữa công thức). Quyết định số bữa theo Mục 3.2.2. */
  breastfed: boolean;
  /** Chi tiết loại sữa; không có thì suy ra từ `breastfed`. */
  milk?: MilkType;
  /** Thực phẩm không dùng (dị ứng hoặc gia đình không ăn). */
  excluded: string[];
  /** Thực phẩm bé đã ăn quen trước ngày bắt đầu. */
  tried: string[];
  /** Ngày bắt đầu dùng thực đơn của trang. */
  startDate: ISODate;
  seed: number;
  /** Số lần bấm "Đổi món" cho từng bữa: khoá `${ngày}#${chỉ số bữa}`. */
  swaps: Record<string, number>;
  health: HealthMode;
  journal?: Journal;
}

/** Một dòng giải thích. kind 'site' = lựa chọn/giả định của trang, không phải của tài liệu. */
export interface Reason {
  text: string;
  source?: SourceRef;
  kind?: 'doc' | 'site';
  /** 'trial' = ghi chú về thực phẩm mới đang tập; 'reaction' = bé vừa có phản ứng. */
  tag?: 'trial' | 'reaction';
}

export interface Amount {
  min: number;
  max: number;
  unit: 'g' | 'ml' | 'lòng đỏ' | 'quả';
}

export interface MealItem {
  foodId: string;
  label: string;
  role: FoodRole;
  amount?: Amount;
  /** Lần đầu bé ăn thực phẩm này. */
  isNew?: boolean;
  /** Đang trong mấy ngày tập thực phẩm mới. */
  inTrial?: boolean;
}

export interface Step {
  text: string;
  source?: SourceRef;
}

export interface Meal {
  index: number;
  slot: Slot;
  title: string;
  items: MealItem[];
  volumeMl?: Range;
  baseFormId?: string;
  groups: MainGroup[];
  missingGroups: MainGroup[];
  steps: Step[];
  reasons: Reason[];
}

export type DayStatus = 'ok' | 'tooYoung' | 'tooOld' | 'beforeStart';

export interface DayPlan {
  date: ISODate;
  status: DayStatus;
  age?: { months: number; days: number };
  stage?: StageRule;
  meals: Meal[];
  mdd: { group: MddGroup; foods: string[] }[];
  mddCount: number;
  /** Thực phẩm được giới thiệu lần đầu trong ngày. */
  newFood?: string;
  /** Thực phẩm đang tập và ngày thứ mấy (1..TRIAL_DAYS). */
  trial?: { foodId: string; day: number };
  notes: Reason[];
  /** Ngày bắt đầu thực đơn (dùng khi status = beforeStart). */
  anchor?: ISODate;
}

export const TRIAL_DAYS = GENERAL_RULES.newFoodTrialDays.days;
/** Sau khi bố mẹ ghi bé không ăn một bữa, tránh các thực phẩm của bữa đó trong ngần này ngày. */
export const REFUSAL_REST_DAYS = 3;
/** Sau khi ghi bé có phản ứng, tạm chưa tập thực phẩm mới trong ngần này ngày. */
export const REACTION_PAUSE_DAYS = TRIAL_DAYS;

export const mealKey = (date: ISODate, index: number) => `${date}#${index}`;

// ------------------------------------------------------------------ helpers

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtRange = (r: Range, unit: string) => (r[0] === r[1] ? `${r[0]} ${unit}` : `${r[0]}–${r[1]} ${unit}`);

export const eggLabel = (stage: StageRule) => (stage.egg === 'yolk' ? 'lòng đỏ trứng' : 'trứng');

export const foodShort = (f: Food, stage: StageRule) => (f.id === 'trung_ga' ? eggLabel(stage) : f.short);

export const foodLabel = (f: Food, stage: StageRule) =>
  f.id === 'trung_ga' ? (stage.egg === 'yolk' ? 'Lòng đỏ trứng gà' : 'Trứng gà (cả quả)') : f.name;

export const amountFor = (f: Food, stage: StageRule): Amount | undefined => {
  const r = (x: Range, unit: Amount['unit']): Amount => ({ min: x[0], max: x[1], unit });
  switch (f.role) {
    case 'grain':
      return r(stage.grainG, 'g');
    case 'veg':
      return r(stage.vegG, 'g');
    case 'fat':
      return r(stage.fatMl, 'ml');
    case 'protein':
      if (f.proteinRow === 'egg') return stage.egg === 'yolk' ? r([1, 1], 'lòng đỏ') : r([1, 1], 'quả');
      if (f.proteinRow === 'tofu') return stage.tofuG ? r(stage.tofuG, 'g') : undefined;
      return r(stage.meatG, 'g');
    default:
      return undefined; // Tài liệu không ghi định lượng cho trái cây / bữa phụ.
  }
};

export const formatAmount = (a?: Amount) => {
  if (!a) return 'tùy bé';
  const n = a.min === a.max ? `${a.min}` : `${a.min}–${a.max}`;
  return `${n} ${a.unit}`;
};

// ------------------------------------------------------------------ planner

interface DayUsage {
  foods: Set<string>;
  forms: Set<string>;
}

interface ChainState {
  tried: Set<string>;
  trial: { foodId: string; startIdx: number } | null;
}

/**
 * Sinh thực đơn theo chuỗi ngày, bắt đầu từ ngày neo (ngày bé tròn 6 tháng hoặc ngày bắt đầu dùng
 * trang, lấy ngày muộn hơn). Mỗi ngày phụ thuộc các ngày trước (xoay vòng món, tập món mới),
 * nên cùng một hồ sơ luôn cho ra cùng một thực đơn ở mọi chế độ xem.
 */
export class Planner {
  readonly anchor: ISODate;
  private days: DayPlan[] = [];
  private usage: DayUsage[] = [];
  private state: ChainState;
  private excluded: Set<string>;
  private journal: Journal;
  private refusals: { date: ISODate; recordedOn: ISODate; foods: string[] }[];

  constructor(readonly profile: Profile) {
    this.anchor = max(addMonths(profile.birthDate, 6), profile.startDate);
    this.excluded = new Set(profile.excluded);
    this.journal = profile.journal ?? emptyJournal();
    this.refusals = Object.entries(this.journal.meals)
      .filter(([, m]) => m.intake === 'refused')
      .map(([k, m]) => ({ date: k.split('#')[0], recordedOn: m.recordedOn, foods: m.foods }))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    this.state = {
      tried: new Set(profile.tried.filter((id) => !this.excluded.has(id))),
      trial: null,
    };
  }

  getDay(date: ISODate): DayPlan {
    const age = ageAt(this.profile.birthDate, date);
    const empty = { date, meals: [], mdd: [], mddCount: 0, notes: [] };
    if (!age || age.months < 6) return { ...empty, status: 'tooYoung', age: age ?? undefined };
    if (age.months >= 24) return { ...empty, status: 'tooOld', age };
    if (date < this.anchor) return { ...empty, status: 'beforeStart', age, anchor: this.anchor };
    const idx = diffDays(this.anchor, date);
    while (this.days.length <= idx) this.generateNext();
    return this.days[idx];
  }

  getRange(from: ISODate, count: number): DayPlan[] {
    return Array.from({ length: count }, (_, i) => this.getDay(addDays(from, i)));
  }

  /** Các lần tập thực phẩm mới từ ngày bắt đầu đến hết ngày `until`. */
  trials(until: ISODate): { foodId: string; start: ISODate; dates: ISODate[] }[] {
    const out: { foodId: string; start: ISODate; dates: ISODate[] }[] = [];
    for (let d = this.anchor; d <= until; d = addDays(d, 1)) {
      const day = this.getDay(d);
      if (day.status === 'tooOld') break;
      if (day.status !== 'ok' || !day.trial) continue;
      const last = out[out.length - 1];
      if (day.trial.day === 1 || !last || last.foodId !== day.trial.foodId)
        out.push({ foodId: day.trial.foodId, start: d, dates: [d] });
      else last.dates.push(d);
    }
    return out;
  }

  // ---------------------------------------------------------------- chain

  private generateNext() {
    const idx = this.days.length;
    const date = addDays(this.anchor, idx);
    const age = ageAt(this.profile.birthDate, date)!;
    const stage = stageForMonths(age.months);
    if (!stage) {
      this.days.push({ date, status: 'tooOld', age, meals: [], mdd: [], mddCount: 0, notes: [] });
      this.usage.push({ foods: new Set(), forms: new Set() });
      return;
    }
    const plan = this.buildDay(idx, date, age, stage);
    this.days.push(plan);
    const u: DayUsage = { foods: new Set(), forms: new Set() };
    plan.meals.forEach((m) => {
      m.items.forEach((it) => u.foods.add(it.foodId));
      if (m.baseFormId) u.forms.add(m.baseFormId);
    });
    this.usage.push(u);
  }

  /** Bé có phản ứng với thực phẩm và bố mẹ đã ghi lại trước ngày này. */
  private blocked(foodId: string, date: ISODate) {
    const r = this.journal.reactions[foodId];
    return !!r && date > r.recordedOn;
  }

  /** Thực phẩm của các bữa bé không ăn, ghi trong vài ngày trước ngày này: tạm tránh. */
  private resting(date: ISODate) {
    const set = new Set<string>();
    for (const r of this.refusals) {
      const d = diffDays(r.recordedOn, date);
      if (d >= 1 && d <= REFUSAL_REST_DAYS) r.foods.forEach((id) => set.add(id));
    }
    return set;
  }

  /** Lần gần nhất (trong 30 ngày) bé không ăn bữa có thực phẩm này, trước ngày đang xét. */
  private lastRefusal(foodId: string, date: ISODate): ISODate | null {
    let found: ISODate | null = null;
    for (const r of this.refusals) {
      if (r.recordedOn >= date || !r.foods.includes(foodId)) continue;
      if (diffDays(r.date, date) <= 30) found = r.date;
    }
    return found;
  }

  private allowed(f: Food, stage: StageRule, months: number, date: ISODate) {
    if (this.excluded.has(f.id) || f.minMonth > months || this.blocked(f.id, date)) return false;
    if (f.proteinRow === 'tofu' && !stage.tofuG) return false;
    return true;
  }

  private usedDaysAgo(idx: number, foodId: string): number | null {
    for (let k = 1; k <= 7; k++) {
      const u = this.usage[idx - k];
      if (!u) return null;
      if (u.foods.has(foodId)) return k;
    }
    return null;
  }

  private weekCount(idx: number, foodId: string) {
    let n = 0;
    for (let k = 1; k <= 7; k++) if (this.usage[idx - k]?.foods.has(foodId)) n++;
    return n;
  }

  /** Chọn thực phẩm mới để tập hôm nay (mỗi lần một loại, Bảng 8 – Lưu ý). */
  private pickNewFood(
    date: ISODate,
    stage: StageRule,
    months: number,
    hasSnack: boolean,
    hasDessert: boolean,
    rand: () => number,
  ): Food | null {
    const { tried } = this.state;
    const untried = FOODS.filter((f) => !f.noTrial && !tried.has(f.id) && this.allowed(f, stage, months, date)).filter(
      (f) => (f.role === 'snack' ? hasSnack : f.role === 'fruit' ? hasSnack || hasDessert : true),
    );
    if (!untried.length) return null;
    const triedIn = (role: FoodRole) =>
      FOODS.filter((f) => f.role === role && tried.has(f.id) && this.allowed(f, stage, months, date)).length;
    const pick = (list: Food[]) => (list.length ? list[Math.floor(rand() * list.length)] : null);

    // Trình tự theo Mục 4.3.1: bột/cháo trước, thêm rau khi bé đã quen, rồi đến chất đạm.
    if (!triedIn('grain')) {
      const g = untried.find((f) => f.id === 'gao') ?? pick(untried.filter((f) => f.role === 'grain'));
      if (g) return g;
    }
    if (!triedIn('veg')) {
      const v = pick(untried.filter((f) => f.role === 'veg' && f.colorful)) ?? pick(untried.filter((f) => f.role === 'veg'));
      if (v) return v;
    }
    if (!triedIn('protein')) {
      const first = untried.filter((f) => ['trung_ga', 'thit_ga', 'dau_phu'].includes(f.id));
      const p = pick(first) ?? pick(untried.filter((f) => f.role === 'protein'));
      if (p) return p;
    }
    // Sau đó: ưu tiên nhóm bé còn ít lựa chọn nhất để tăng đa dạng.
    const scored = untried
      .map((f) => ({ f, s: triedIn(f.role) + rand() * 1.5 + (f.role === 'grain' ? 1 : 0) }))
      .sort((a, b) => a.s - b.s);
    return scored[0].f;
  }

  private buildDay(
    idx: number,
    date: ISODate,
    age: { months: number; days: number },
    stage: StageRule,
  ): DayPlan {
    const { profile, state } = this;
    const dayRand = rngFor(profile.seed, date, 'day');
    const slots = profile.breastfed ? stage.schedule.breastfed : stage.schedule.noBreastmilk;
    const hasSnack = slots.some((s) => s.type === 'snack');
    const mainIdx = slots.map((s, i) => (s.type === 'main' ? i : -1)).filter((i) => i >= 0);
    const dessertSlot = !hasSnack && stage.id !== 's6' ? mainIdx[mainIdx.length - 1] : -1;

    // ---- tập thực phẩm mới
    let stopped: Food | null = null;
    if (state.trial && this.blocked(state.trial.foodId, date)) {
      // Bé có phản ứng trong lúc tập: ngừng, không coi là đã ăn quen (Mục 4.1.2).
      stopped = getFood(state.trial.foodId);
      state.trial = null;
    }
    if (state.trial && (idx - state.trial.startIdx >= TRIAL_DAYS || !this.allowed(getFood(state.trial.foodId), stage, age.months, date))) {
      state.tried.add(state.trial.foodId);
      state.trial = null;
    }
    // Vừa ghi phản ứng: tạm chưa tập thực phẩm mới để theo dõi bé.
    const pauseFrom = Object.entries(this.journal.reactions)
      .filter(([, r]) => {
        const d = diffDays(r.recordedOn, date);
        return d >= 1 && d <= REACTION_PAUSE_DAYS;
      })
      .sort((a, b) => (a[1].recordedOn < b[1].recordedOn ? 1 : -1))[0];
    let newFood: Food | null = null;
    if (!state.trial && !pauseFrom) {
      newFood = this.pickNewFood(date, stage, age.months, hasSnack, dessertSlot >= 0, dayRand);
      if (newFood) state.trial = { foodId: newFood.id, startIdx: idx };
    }
    const trialFood = state.trial ? getFood(state.trial.foodId) : null;
    const trialDay = state.trial ? idx - state.trial.startIdx + 1 : 0;

    const available = (f: Food) =>
      this.allowed(f, stage, age.months, date) && (f.noTrial || state.tried.has(f.id) || f.id === trialFood?.id);

    // Bữa "chủ nhà" của thực phẩm đang tập.
    let trialSlot = -1;
    if (trialFood) {
      if (trialFood.role === 'snack') trialSlot = slots.findIndex((s) => s.type === 'snack');
      else if (trialFood.role === 'fruit') trialSlot = hasSnack ? slots.findIndex((s) => s.type === 'snack') : dessertSlot;
      else trialSlot = mainIdx[0];
    }

    const todayFoods = new Map<string, number>();
    const todayForms = new Map<string, number>();
    const meals: Meal[] = [];

    // Nhóm MDD đã có trong ngày: ưu tiên thực phẩm thuộc nhóm mới để đạt ≥5/8 nhóm.
    const milk = milkType(profile);
    const todayMdd = new Set<MddGroup>(milk === 'breast' ? ['breastmilk'] : milk === 'mixed' ? ['breastmilk', 'dairy'] : ['dairy']);
    const resting = this.resting(date);
    const score = (f: Food, rand: () => number, opts: { strong?: boolean } = {}) => {
      const ago = this.usedDaysAgo(idx, f.id);
      const recency = ago === 1 ? (opts.strong ? 8 : 4) : ago === 2 ? 2 : ago === 3 ? 1 : 0;
      const diversity = f.mdd && !todayMdd.has(f.mdd) ? -2.5 : 0;
      const rest = resting.has(f.id) ? 12 : 0;
      return (todayFoods.get(f.id) ?? 0) * 10 + recency + this.weekCount(idx, f.id) * 0.6 + diversity + rest + rand() * 2;
    };
    const choose = (role: FoodRole, slotI: number, rand: () => number, extra?: (f: Food) => number) => {
      if (trialFood && trialFood.role === role && slotI === trialSlot) return trialFood;
      const cands = FOODS.filter(
        (f) => f.role === role && available(f) && !(trialFood && f.id === trialFood.id && slotI !== trialSlot),
      );
      if (!cands.length) return null;
      return cands
        .map((f) => ({ f, s: score(f, rand, { strong: role === 'protein' }) + (extra?.(f) ?? 0) }))
        .sort((a, b) => a.s - b.s)[0].f;
    };
    const mark = (f: Food | null) => {
      if (!f) return;
      todayFoods.set(f.id, (todayFoods.get(f.id) ?? 0) + 1);
      if (f.mdd) todayMdd.add(f.mdd);
    };
    const item = (f: Food): MealItem => ({
      foodId: f.id,
      label: foodLabel(f, stage),
      role: f.role,
      amount: amountFor(f, stage),
      isNew: newFood?.id === f.id,
      inTrial: trialFood?.id === f.id && newFood?.id !== f.id,
    });

    slots.forEach((slot, i) => {
      const swap = profile.swaps[`${date}#${i}`] ?? 0;
      const rand = rngFor(profile.seed, date, i, swap);
      if (slot.type === 'main') {
        const isLastMain = i === mainIdx[mainIdx.length - 1];
        // món nền
        const forms = BASE_FORMS.filter((b) => b.stages.includes(stage.id) && available(getFood(b.grainId)));
        let form: BaseForm | null = null;
        if (trialFood?.role === 'grain' && i === trialSlot) {
          form = forms.find((b) => b.grainId === trialFood.id) ?? null;
        } else if (forms.length) {
          const pool = forms.filter((b) => !(trialFood?.role === 'grain' && b.grainId === trialFood.id));
          const fs = pool.length ? pool : forms;
          form = fs
            .map((b) => ({
              b,
              s: (todayForms.get(b.id) ?? 0) * 3 + (this.usage[idx - 1]?.forms.has(b.id) ? 1.5 : 0) + rand() * 2,
            }))
            .sort((a, b) => a.s - b.s)[0].b;
        }
        const grain = form ? getFood(form.grainId) : null;
        const protein = choose('protein', i, rand);
        const colorfulToday = [...todayFoods.keys()].some((id) => getFood(id).role === 'veg' && getFood(id).colorful);
        const veg = choose('veg', i, rand, (f) => (f.colorful ? (colorfulToday || !isLastMain ? -0.8 : -6) : 0));
        const fat = grain ? choose('fat', i, rand) : null;
        const fruit = i === dessertSlot ? choose('fruit', i, rand) : null;
        [grain, protein, veg, fat, fruit].forEach(mark);
        if (form) todayForms.set(form.id, (todayForms.get(form.id) ?? 0) + 1);
        meals.push(this.buildMain(i, slot, stage, age, date, idx, mainIdx.length, form, grain, protein, veg, fat, fruit, item));
      } else {
        const fruit = choose('fruit', i, rand);
        const extra = choose('snack', i, rand);
        [fruit, extra].forEach(mark);
        meals.push(this.buildSnack(i, slot, stage, fruit, extra, item));
      }
    });

    // ---- đa dạng tối thiểu (MDD)
    const mddFoods = new Map<MddGroup, string[]>();
    const addMdd = (g: MddGroup, label: string) => {
      const list = mddFoods.get(g) ?? [];
      if (!list.includes(label)) list.push(label);
      mddFoods.set(g, list);
    };
    if (milk !== 'formula') addMdd('breastmilk', 'Sữa mẹ (bú theo nhu cầu)');
    if (milk === 'mixed') addMdd('dairy', 'Sữa công thức');
    if (milk === 'formula') addMdd('dairy', age.months < 12 ? 'Sữa công thức (2–3 cốc/ngày)' : 'Sữa (2–3 cốc/ngày)');
    meals.forEach((m) =>
      m.items.forEach((it) => {
        const f = getFood(it.foodId);
        if (f.mdd) addMdd(f.mdd, foodShort(f, stage));
      }),
    );
    const mdd = MDD_ORDER.map((g) => ({ group: g, foods: mddFoods.get(g) ?? [] }));
    const mddCount = mdd.filter((x) => x.foods.length).length;

    // ---- ghi chú trong ngày
    const notes: Reason[] = [];
    if (pauseFrom) {
      const [foodId, r] = pauseFrom;
      const f = getFood(foodId);
      const resume = addDays(r.recordedOn, REACTION_PAUSE_DAYS + 1);
      notes.push({
        tag: 'reaction',
        text:
          (stopped?.id === foodId ? `Đã ngừng tập ${foodLabel(f, stage).toLowerCase()}` : `Đã bỏ ${foodLabel(f, stage).toLowerCase()} khỏi thực đơn`) +
          ` vì bé có biểu hiện bất thường ngày ${formatVN(r.date)}. Khi thử thực phẩm mới mà bé nôn, tiêu chảy, nổi mẩn thì ngừng dùng và theo dõi.`,
        source: S.stopOnReaction,
      });
      notes.push({
        tag: 'reaction',
        text: `Trang tạm chưa tập thực phẩm mới đến ngày ${formatVN(resume)} để bố mẹ theo dõi bé. Nếu nghi ngờ bé dị ứng, hãy hỏi ý kiến bác sĩ hoặc chuyên gia dinh dưỡng. Khi bác sĩ cho ăn lại, bỏ đánh dấu trong mục Nhật ký.`,
        source: S.allergy,
      });
    }
    if (trialFood) {
      const allergens = trialFood.allergens?.map((a) => ALLERGEN_LABEL[a]).join(', ');
      notes.push({
        text:
          trialDay === 1
            ? `Thực phẩm mới hôm nay: ${foodLabel(trialFood, stage)}. Cho bé tập trong ${TRIAL_DAYS} ngày liền và chưa thêm thực phẩm mới nào khác.`
            : `Ngày ${trialDay}/${TRIAL_DAYS} tập ${foodLabel(trialFood, stage).toLowerCase()}: tiếp tục theo dõi bé.`,
        source: S.table8Notes,
        tag: 'trial',
      });
      notes.push({
        tag: 'trial',
        text:
          'Theo dõi dấu hiệu dị ứng trong vài phút đến vài giờ sau ăn: nổi mẩn, ngứa; khó thở, khò khè, nghẹt mũi; đau bụng, nôn, tiêu chảy. Sưng mặt, môi, họng hoặc khó thở: đưa bé đến cơ sở y tế ngay.' +
          (allergens ? ` ${cap(foodShort(trialFood, stage))} thuộc nhóm thực phẩm hay gây dị ứng (${allergens}).` : ''),
        source: S.allergy,
      });
    }
    if (stage.id === 's6') {
      notes.push({
        text: 'Giai đoạn tập ăn: bé làm quen với cảm giác và kết cấu thức ăn, tập nuốt. Không nên quá bận tâm đến lượng ăn, tiến hành từ từ, bắt đầu từ 1 thìa.',
        source: S.table8Notes,
      });
    }
    if (!profile.breastfed) notes.push({ text: GENERAL_RULES.noBreastmilkExtra.text, source: S.frequency });

    return {
      date,
      status: 'ok',
      age,
      stage,
      meals,
      mdd,
      mddCount,
      newFood: newFood?.id,
      trial: trialFood ? { foodId: trialFood.id, day: trialDay } : undefined,
      notes,
    };
  }

  // ---------------------------------------------------------------- meals

  private buildMain(
    i: number,
    slot: Slot,
    stage: StageRule,
    age: { months: number; days: number },
    date: ISODate,
    idx: number,
    mains: number,
    form: BaseForm | null,
    grain: Food | null,
    protein: Food | null,
    veg: Food | null,
    fat: Food | null,
    fruit: Food | null,
    item: (f: Food) => MealItem,
  ): Meal {
    const items = [grain, protein, veg, fat, fruit].filter((f): f is Food => !!f).map(item);
    const groups: MainGroup[] = [];
    if (grain) groups.push('carb');
    if (protein) groups.push('protein');
    if (fat) groups.push('fat');
    if (veg || fruit) groups.push('veg');
    const missingGroups = (['carb', 'protein', 'fat', 'veg'] as MainGroup[]).filter((g) => !groups.includes(g));

    // Tên món
    const p = protein ? foodShort(protein, stage) : '';
    const v = veg ? veg.short : '';
    let title: string;
    if (!form) title = [p, v].filter(Boolean).join(', ') || 'Bú mẹ theo nhu cầu';
    else if (form.separateDishes)
      title = ['Cơm nát', protein?.withRice, veg ? `canh ${v}` : ''].filter(Boolean).join(', ');
    else title = [form.name, p, v].filter(Boolean).join(' ');
    title = cap(title);

    // Cách nấu
    const steps: Step[] = [];
    [grain, protein, veg].forEach((f) => {
      if (f) steps.push({ text: `Sơ chế ${foodShort(f, stage)}: ${f.prep}`, source: f.prepSource });
    });
    if (form) form.steps.forEach((t) => steps.push({ text: t, source: form.source }));
    if (form?.separateDishes) {
      if (protein) steps.push({ text: `Làm món ${protein.withRice}, băm hoặc cắt nhỏ vừa miệng bé.`, source: S.stage12to23 });
      if (veg) steps.push({ text: `Nấu canh ${v}, rau chín mềm, cắt nhỏ.`, source: S.stage12to23 });
      if (fat) steps.push({ text: `Dùng ${fat.short} khi chế biến món mặn.`, source: S.cooking });
    } else if (form) {
      if (protein?.proteinRow === 'egg')
        steps.push({
          text: `Đánh tan ${eggLabel(stage)}, để bột/cháo hơi nguội rồi đổ trứng vào quấy đều tay để tránh vón, sau đó đặt lên bếp đun tiếp cho chín.`,
          source: S.cooking,
        });
      else if (protein)
        steps.push({
          text: `Cho ${p} đã băm nhuyễn vào ${form.name.toLowerCase()} đã nấu, quấy đều, đun sôi rồi vặn nhỏ lửa, đậy vung 5–7 phút cho chín.`,
          source: S.cooking,
        });
      if (veg)
        steps.push({
          text: `Cho ${v} đã nghiền/băm nhỏ vào, quấy đều, vặn nhỏ lửa, đậy vung nấu khoảng 2 phút.`,
          source: S.cooking,
        });
      if (fat) steps.push({ text: `Cho ${fat.short} vào, quấy đều.`, source: S.cooking });
    }
    const saltCap = addedSodiumCapMg(stage, mains);
    if (!saltCap) {
      steps.push({
        text: 'Không nêm muối, nước mắm, hạt nêm hay đường: tận dụng vị ngọt tự nhiên của thực phẩm.',
        source: S.stage6to8,
      });
    } else {
      steps.push({
        text: `Không bắt buộc nêm. Nếu nêm, chỉ nêm nhạt hơn khẩu vị người lớn, và tính cả muối trong hạt nêm, nước tương. Không thêm đường.`,
        source: S.saltHabit,
      });
      steps.push({
        text: `Giới hạn: mỗi bữa nêm thêm không quá ${saltCap} mg natri, tức khoảng ${saltGrams(saltCap)} g muối i-ốt. Với nước mắm, hạt nêm: xem cách đổi theo nhãn ở mục "Cơ sở & cách tính".`,
        source: EXT.nhsSalt,
      });
    }
    steps.push({ text: `Độ thô: ${stage.cutSize}`, source: S.methods });
    if (form && !form.separateDishes)
      steps.push({
        text: 'Kiểm tra độ đặc: nghiêng thìa, bột/cháo không chảy thành dòng mà vẫn nằm trên thìa.',
        source: S.cooking,
      });
    if (fruit) steps.push({ text: `Tráng miệng ${fruit.short}: ${fruit.prep}`, source: fruit.prepSource });

    // Vì sao?
    const reasons: Reason[] = [];
    reasons.push({
      text: `Ngày ${formatVN(date)} bé ${formatAge(age)}, thuộc giai đoạn ${stage.label} (${stage.phase.toLowerCase()}, "${stage.chewing.toLowerCase()}").`,
      source: S.table8,
    });
    reasons.push({ text: `Số bữa: ${stage.frequencyText}`, source: S.frequency });
    if (slot.extraForNoBreastmilk) reasons.push({ text: GENERAL_RULES.noBreastmilkExtra.text, source: S.frequency });
    reasons.push({
      text: `Lượng mỗi bữa khoảng ${fmtRange(stage.mealVolumeMl, 'ml')}. Định lượng (sống, sạch): ngũ cốc ${fmtRange(stage.grainG, 'g')}, rau/củ ${fmtRange(stage.vegG, 'g')}, thịt hoặc cá ${fmtRange(stage.meatG, 'g')} hoặc 1 ${stage.egg === 'yolk' ? 'lòng đỏ trứng' : 'quả trứng'}${stage.tofuG ? ` hoặc ${fmtRange(stage.tofuG, 'g')} đậu phụ` : ''}, dầu/mỡ ${fmtRange(stage.fatMl, 'ml')}. Đây là lượng bé cần ăn được, chưa tính hao hụt khi sơ chế, nấu.`,
      source: S.table8Amounts,
    });
    if (missingGroups.length === 0) {
      reasons.push({
        text: `Bữa có đủ 4 nhóm: ${groups.map((g) => MAIN_GROUP_LABEL[g].toLowerCase()).join(', ')}.`,
        source: S.diverse,
      });
    } else {
      reasons.push({
        text: `Bữa chưa đủ 4 nhóm (còn thiếu: ${missingGroups.map((g) => MAIN_GROUP_LABEL[g].toLowerCase()).join(', ')}) vì bé chưa tập xong thực phẩm nhóm đó. Theo tài liệu, bắt đầu từ bột/cháo, thêm rau khi bé đã quen rồi bắt đầu chất đạm; mỗi lần tập một thực phẩm mới.`,
        source: S.stage6to8,
      });
    }
    if (protein) {
      const yesterday = this.usage[idx - 1];
      const ydProteins = yesterday ? [...yesterday.foods].map(getFood).filter((f) => f.role === 'protein') : [];
      if (isTrial(protein)) {
        reasons.push({
          text: `${cap(foodShort(protein, stage))} là thực phẩm đang tập nên được giữ trong vài ngày liền để theo dõi phản ứng của bé.`,
          source: S.table8Notes,
        });
      } else if (ydProteins.length && !ydProteins.some((f) => f.id === protein.id)) {
        reasons.push({
          text: `Nguồn đạm khác hôm qua (hôm qua: ${ydProteins.map((f) => foodShort(f, stage)).join(', ')}): thay đổi món thường xuyên, tránh lặp lại một loại thực phẩm nhiều ngày.`,
          source: S.diverse,
        });
      }
      if (protein.proteinRow === 'egg' && stage.egg === 'yolk')
        reasons.push({ text: 'Bé dưới 12 tháng nên chỉ dùng lòng đỏ trứng, tách bỏ lòng trắng.', source: S.cooking });
    }
    if (veg?.colorful)
      reasons.push({ text: `Ưu tiên rau lá xanh thẫm, củ quả màu vàng, đỏ (${v}).`, source: S.diverse });
    [protein, veg, fruit].forEach((f) => {
      if (!f) return;
      const last = this.lastRefusal(f.id, date);
      if (last)
        reasons.push({
          text: `Ngày ${formatVN(last)} bé chưa chịu ăn bữa có ${foodShort(f, stage)}. Trẻ cần thử một món mới 8–15 lần mới quen, nên trang để vài ngày rồi gợi ý lại. Cho bé thử nhẹ nhàng, không ép.`,
          source: S.persist,
        });
    });
    reasons.push({ text: `Độ đặc: ${stage.texture}. Loại thức ăn: ${stage.foodForms}`, source: S.table8 });
    if (saltCap) {
      const lim = dailySaltLimit(stage);
      reasons.push({
        text: `Giới hạn nêm ${saltCap} mg natri/bữa: tài liệu không ghi lượng muối tối đa, nên trang lấy mức của NHS (Anh) cho tổng muối cả ngày (${lim.strict ? 'dưới' : 'tối đa'} ${lim.saltG} g muối, khoảng ${lim.sodiumMg} mg natri), dành một nửa cho natri có sẵn trong sữa và thực phẩm, nửa còn lại chia đều cho ${mains} bữa chính.`,
        source: EXT.nhsSalt,
        kind: 'site',
      });
    }
    if (fruit)
      reasons.push({
        text: 'Thêm trái cây tráng miệng để bé có rau quả mỗi ngày. Tài liệu không ghi định lượng trái cây nên để tùy bé.',
        source: S.animalVeg,
        kind: 'site',
      });
    reasons.push({
      text: `Ăn lúc ${slot.time}, cách lần ăn trước và sau ${GENERAL_RULES.mealGapHours.min}–${GENERAL_RULES.mealGapHours.max} giờ. Bố mẹ có thể dời giờ cho hợp nếp sinh hoạt của nhà mình.`,
      source: S.mealGap,
      kind: 'site',
    });

    return {
      index: i,
      slot,
      title,
      items,
      volumeMl: stage.mealVolumeMl,
      baseFormId: form?.id,
      groups,
      missingGroups,
      steps,
      reasons,
    };

    function isTrial(f: Food) {
      return items.some((it) => it.foodId === f.id && (it.isNew || it.inTrial));
    }
  }

  private buildSnack(
    i: number,
    slot: Slot,
    stage: StageRule,
    fruit: Food | null,
    extra: Food | null,
    item: (f: Food) => MealItem,
  ): Meal {
    const foods = [extra, fruit].filter((f): f is Food => !!f);
    const items = foods.map(item);
    const groups: MainGroup[] = [];
    if (extra?.mdd === 'grains') groups.push('carb');
    if (extra?.mdd === 'dairy') groups.push('protein');
    if (fruit) groups.push('veg');
    const title = foods.length ? cap(foods.map((f) => f.short).join(' và ')) : 'Bú mẹ hoặc uống sữa';
    const steps: Step[] = foods.map((f) => ({ text: `${f.name}: ${f.prep}`, source: f.prepSource }));
    steps.push({ text: `Độ thô: ${stage.cutSize}`, source: S.methods });
    const reasons: Reason[] = [
      {
        text: 'Bữa phụ xen giữa các bữa chính: chọn thực phẩm giàu dinh dưỡng, tiện lợi, dễ chuẩn bị, trẻ có thể tự ăn (trái cây, khoai củ, sản phẩm từ sữa). Không nhầm bữa phụ với đồ ăn vặt nhiều đường, muối như kẹo, bánh snack.',
        source: S.snacks,
      },
      {
        text: 'Tài liệu không ghi định lượng cho bữa phụ; cho bé ăn theo nhu cầu và tín hiệu đói, no.',
        source: S.responsive,
        kind: 'site',
      },
    ];
    if (slot.optional)
      reasons.unshift({ text: `Bữa này không bắt buộc. ${stage.frequencyText}`, source: S.frequency });
    if (slot.extraForNoBreastmilk)
      reasons.unshift({ text: GENERAL_RULES.noBreastmilkExtra.text, source: S.frequency });
    return { index: i, slot, title, items, groups, missingGroups: [], steps, reasons };
  }
}

/** Ghi chú theo tình trạng sức khỏe (Mục 3.2.6). */
export const healthNotes = (mode: HealthMode): Reason[] => {
  if (mode === 'sick')
    return [
      {
        text: 'Bé đang ốm: tiếp tục cho bú mẹ và cho bú nhiều hơn bình thường; cho uống nhiều nước, dung dịch bù điện giải theo hướng dẫn. Nấu thức ăn lỏng và mềm hơn, dễ tiêu, chia thành nhiều bữa nhỏ. Khuyến khích, kiên trì, không ép bé ăn.',
        source: S.sick,
      },
    ];
  if (mode === 'recovering')
    return [
      {
        text: 'Bé vừa khỏi bệnh: cho ăn nhiều bữa hơn bình thường và khuyến khích bé ăn nhiều hơn trong ít nhất 2 tuần, đến khi bé lấy lại cân nặng đã mất. Ưu tiên thức ăn giàu năng lượng, thực phẩm nguồn động vật, rau quả giàu vitamin.',
        source: S.sick,
      },
    ];
  return [];
};

export const SITE_ASSUMPTIONS: Reason[] = [
  {
    text: 'Giờ ăn trong ngày là gợi ý của trang. Trang chỉ đảm bảo hai lần ăn liền nhau cách nhau 2–5 giờ, dựa trên lý do tài liệu nêu (bữa quá sát trẻ bỏ ăn, quá xa trẻ dễ đói).',
    source: S.mealGap,
    kind: 'site',
  },
  {
    text: `Mỗi thực phẩm mới được tập ${TRIAL_DAYS} ngày liền trước khi thêm thực phẩm mới khác. Tài liệu ghi "vài ngày"; trang chọn ${TRIAL_DAYS} ngày.`,
    source: S.table8Notes,
    kind: 'site',
  },
  {
    text: 'Tài liệu có nhắc đậu phụ là thực phẩm đạm có thể tập cho trẻ 6–8 tháng, nhưng Bảng 8 chỉ ghi lượng đậu phụ từ 9 tháng. Vì vậy trang chỉ đưa đậu phụ vào thực đơn từ 9 tháng.',
    source: S.stage6to8,
    kind: 'site',
  },
  {
    text: 'Trái cây và món bữa phụ không có định lượng trong Bảng 8, nên trang ghi "tùy bé" thay vì tự đặt con số.',
    source: S.table8Amounts,
    kind: 'site',
  },
  {
    text: 'Trang không tính calo: tài liệu nêu cha mẹ thường không đo được năng lượng mỗi bữa, nên lượng ăn dựa trên định lượng theo tuổi kết hợp cho ăn theo đáp ứng của trẻ.',
    source: S.amount,
    kind: 'site',
  },
  {
    text: 'Danh sách đi chợ cộng định lượng của Bảng 8 (lượng sống, sạch bé ăn được). Tài liệu không tính phần bỏ đi khi sơ chế và hao hụt khi nấu, nên bố mẹ cần mua dư một chút.',
    source: S.table8Notes,
    kind: 'site',
  },
  {
    text: 'Thực đơn được sinh nối tiếp từ ngày bắt đầu: thực phẩm đã xuất hiện trong thực đơn được coi là bé đã tập. Nếu bé chưa ăn theo, hãy cập nhật danh sách "đã ăn quen" trong Hồ sơ.',
    kind: 'site',
  },
  {
    text: `Khi bố mẹ ghi bé có biểu hiện lạ với một thực phẩm, trang bỏ thực phẩm đó khỏi thực đơn từ hôm sau và tạm chưa tập thực phẩm mới trong ${REACTION_PAUSE_DAYS} ngày để dễ theo dõi bé. Tài liệu chỉ nêu ngừng sử dụng và theo dõi; số ngày tạm dừng là lựa chọn của trang.`,
    source: S.stopOnReaction,
    kind: 'site',
  },
  {
    text: `Khi bố mẹ ghi bé không ăn một bữa, trang tránh các thực phẩm chính của bữa đó trong ${REFUSAL_REST_DAYS} ngày rồi gợi ý lại, vì tài liệu khuyên kiên trì cho trẻ thử món mới 8–15 lần chứ không bỏ hẳn. Số ngày nghỉ là lựa chọn của trang.`,
    source: S.persist,
    kind: 'site',
  },
  {
    text: 'Nhật ký chỉ ảnh hưởng tới thực đơn từ ngày sau ngày ghi, nên thực đơn những ngày đã qua và hôm nay không bị đổi.',
    kind: 'site',
  },
  {
    text: 'Tài liệu không ghi lượng muối, nước mắm tối đa. Trang lấy giới hạn tổng muối cả ngày của NHS (Anh): dưới 12 tháng dưới 1 g, 12–23 tháng tối đa 2 g. Trang dành một nửa cho natri có sẵn trong sữa và thực phẩm, nửa còn lại chia đều cho các bữa chính; bé 6–8 tháng không nêm. NHS còn khuyên không thêm muối cho trẻ dưới 1 tuổi; trang theo tài liệu Bộ Y tế (cho nêm nhạt khi bé đã quen ăn) nhưng đặt giới hạn trên.',
    source: EXT.nhsSalt,
    kind: 'site',
  },
  {
    text: 'Bé vừa bú mẹ vừa uống sữa công thức vẫn là trẻ được bú mẹ, nên số bữa tính như bé bú mẹ. Tài liệu chỉ chia hai nhóm "bú mẹ" và "không bú mẹ", không nêu riêng trường hợp này.',
    source: S.frequency,
    kind: 'site',
  },
  {
    text: 'Nhóm 4 trong 8 nhóm thực phẩm ghi "sữa, sữa chua, pho mát". Trang tính cả sữa công thức vào nhóm này (với bé không bú mẹ và bé bú mẹ kèm sữa công thức).',
    source: S.mdd,
    kind: 'site',
  },
  {
    text: 'Tháng tuổi tính theo tháng tròn kể từ ngày sinh (ví dụ sinh 15/3 thì tròn 9 tháng vào 15/12).',
    source: src('Bảng 8 – các mốc 6, 7–8, 9–11, 12–18, 19–23 tháng', 37),
    kind: 'site',
  },
];
