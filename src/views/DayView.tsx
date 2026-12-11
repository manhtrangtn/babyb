import { Baby, CalendarClock, Check, Droplet, HeartPulse, Info, Milk, Sparkles, Thermometer, TriangleAlert, Utensils, X } from 'lucide-react';
import { S } from '../data/document';
import { MDD_LABEL, food } from '../data/foods';
import { GENERAL_RULES } from '../data/stages';
import { formatAge, formatVN, todayISO, type ISODate } from '../engine/date';
import { loggableFoods } from '../engine/journal';
import { emptyJournal, healthNotes, mealKey, milkType, type DayPlan, type Intake, type Journal, type Meal, type Profile } from '../engine/planner';
import { Callout, ReasonList, SourceTag } from '../components/common';
import { FoodIcon } from '../components/FoodIcon';
import { MealCard } from '../components/MealCard';
import { TrialCheck } from '../components/TrialCheck';

const rangeText = (r: readonly [number, number], unit: string) => (r[0] === r[1] ? `${r[0]} ${unit}` : `${r[0]}–${r[1]} ${unit}`);

export function DayStatusMessage({ day, profile }: { day: DayPlan; profile: Profile }) {
  if (day.status === 'tooYoung')
    return (
      <Callout tone="info" icon={<Baby size={22} />}>
        <p>
          <b>Bé chưa tròn 6 tháng.</b> Trẻ cần được bú mẹ hoàn toàn đến khi tròn 6 tháng (180 ngày) – thời điểm tối ưu để bắt
          đầu ăn bổ sung. Không tự ý cho trẻ ăn bổ sung trước 6 tháng nếu không có chỉ định của cán bộ y tế.{' '}
          <SourceTag source={S.timing} />
        </p>
      </Callout>
    );
  if (day.status === 'tooOld')
    return (
      <Callout tone="info" icon={<Baby size={22} />}>
        <p>
          <b>Bé đã từ 24 tháng tuổi.</b> Hướng dẫn này dành cho trẻ 6–23 tháng nên trang không lập thực đơn cho giai đoạn
          sau. <SourceTag source={S.table8} />
        </p>
      </Callout>
    );
  if (day.status === 'beforeStart')
    return (
      <Callout tone="info" icon={<CalendarClock size={22} />}>
        <p>
          Thực đơn của {profile.name || 'bé'} bắt đầu từ ngày <b>{formatVN(day.anchor!)}</b>. Có thể đổi ngày bắt đầu trong
          mục Hồ sơ.
        </p>
      </Callout>
    );
  return null;
}

export function DaySummary({ day, profile }: { day: DayPlan; profile: Profile }) {
  const st = day.stage!;
  const milk = milkType(profile);
  const target = GENERAL_RULES.minDiversity.groups;
  const ok = day.mddCount >= target;
  const mains = day.meals.filter((m) => m.slot.type === 'main').length;
  const snacks = day.meals.filter((m) => m.slot.type === 'snack').length;
  return (
    <aside className="card summary">
      <h3 className="summary-title">Tổng kết ngày</h3>

      <div className={`mdd-score ${ok ? 'ok' : 'low'}`}>
        <span className="mdd-num">
          {day.mddCount}
          <small>/8</small>
        </span>
        <span>
          nhóm thực phẩm
          <br />
          <small>{ok ? `Đạt mức tối thiểu ${target}/8` : `Chưa đạt mức ${target}/8`}</small>
        </span>
      </div>
      <ul className="mdd-list">
        {day.mdd.map((g) => (
          <li key={g.group} className={g.foods.length ? 'yes' : 'no'}>
            {g.foods.length ? <Check size={16} aria-label="Có" /> : <X size={16} aria-label="Chưa có" />}
            <span>
              <b>{MDD_LABEL[g.group]}</b>
              {g.foods.length > 0 && <small>{g.foods.join(', ')}</small>}
            </span>
          </li>
        ))}
      </ul>
      {!ok && st.id === 's6' && (
        <p className="muted small">
          Bé đang ở giai đoạn tập ăn với 1 bữa/ngày nên chưa cần đạt đủ 5 nhóm; số nhóm sẽ tăng dần khi bé ăn thêm bữa.
        </p>
      )}
      <p className="small">
        <SourceTag source={S.mdd} />
      </p>

      <ul className="facts">
        <li>
          <Utensils size={18} aria-hidden="true" />
          <span>
            <b>
              {mains} bữa chính{snacks ? ` + ${snacks} bữa phụ` : ''}
            </b>
            <small>{st.frequencyText}</small>
            <SourceTag source={S.frequency} />
          </span>
        </li>
        <li>
          <Milk size={18} aria-hidden="true" />
          <span>
            <b>
              {milk === 'breast' ? 'Sữa mẹ' : milk === 'mixed' ? 'Sữa mẹ và sữa công thức' : day.age!.months < 12 ? 'Sữa công thức' : 'Sữa'}
              : {rangeText(st.milkMlPerDay, 'ml/ngày')}
            </b>
            <small>
              {milk === 'breast' && 'Tiếp tục cho bú theo nhu cầu đến 24 tháng hoặc lâu hơn.'}
              {milk === 'mixed' &&
                'Tổng của cả hai loại sữa. Tiếp tục cho bú mẹ theo nhu cầu; sữa công thức chọn theo lứa tuổi, pha đúng hướng dẫn.'}
              {milk === 'formula' &&
                (day.age!.months < 12
                  ? 'Bé không bú mẹ: uống 2–3 cốc sữa/ngày, dùng sữa công thức theo lứa tuổi, pha đúng hướng dẫn.'
                  : 'Bé không bú mẹ: uống 2–3 cốc sữa/ngày; có thể dùng sữa công thức, sữa động vật tươi tiệt trùng hoặc sữa bột nguyên kem. Hạn chế sữa có đường, sữa có hương vị.')}
            </small>
            <SourceTag source={S.table8Amounts} />
            {milk !== 'breast' && <SourceTag source={S.milkChoice} />}
            {milk === 'formula' && <SourceTag source={S.nonBreastfed} />}
          </span>
        </li>
        <li>
          <Droplet size={18} aria-hidden="true" />
          <span>
            <b>Nước đun sôi để nguội: {rangeText(st.waterMlPerDay, 'ml/ngày')}</b>
            <small>Chưa tính nước trong sữa và thức ăn. Chia nhiều ngụm nhỏ, không ép uống.</small>
            <SourceTag source={S.water} />
          </span>
        </li>
      </ul>
    </aside>
  );
}

interface Props {
  day: DayPlan;
  profile: Profile;
  onSwap: (date: ISODate, index: number) => void;
  onJournal: (fn: (j: Journal) => Journal) => void;
}

const sameFoods = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();

export function DayView({ day, profile, onSwap, onJournal }: Props) {
  if (day.status !== 'ok') return <DayStatusMessage day={day} profile={profile} />;
  const st = day.stage!;
  const journal = profile.journal ?? emptyJournal();
  const canLog = day.date <= todayISO();
  const intakeOf = (m: Meal) => {
    const log = journal.meals[mealKey(day.date, m.index)];
    return log && sameFoods(log.foods, loggableFoods(m.items.map((i) => i.foodId))) ? log.intake : undefined;
  };
  const setIntake = (m: Meal, v: Intake | null) =>
    onJournal((j) => {
      const meals = { ...j.meals };
      const key = mealKey(day.date, m.index);
      if (v) meals[key] = { intake: v, foods: loggableFoods(m.items.map((i) => i.foodId)), recordedOn: todayISO() };
      else delete meals[key];
      return { ...j, meals };
    });
  const trialFood = day.trial ? food(day.trial.foodId) : null;
  const health = healthNotes(profile.health);

  return (
    <div className="day-layout">
      <div className="day-main">
        <div className="card stage-card">
          <div>
            <p className="eyebrow">
              {formatAge(day.age!)} · {st.phase}
            </p>
            <h2 className="stage-name">
              Giai đoạn {st.label}: <span>{st.chewing.toLowerCase()}</span>
            </h2>
            <p className="muted">
              {st.texture}. {st.foodForms}
            </p>
          </div>
          <SourceTag source={S.table8} />
        </div>

        {health.length > 0 && (
          <Callout tone="health" icon={profile.health === 'sick' ? <Thermometer size={22} /> : <HeartPulse size={22} />}>
            <ReasonList reasons={health} />
          </Callout>
        )}

        {trialFood && (
          <Callout tone="new" icon={<FoodIcon name={trialFood.icon} foodId={trialFood.id} size={34} />}>
            <p className="callout-title">
              <Sparkles size={16} aria-hidden="true" />{' '}
              {day.trial!.day === 1 ? 'Hôm nay tập thực phẩm mới' : `Ngày ${day.trial!.day} tập thực phẩm mới`}
            </p>
            <ReasonList reasons={day.notes.filter((n) => n.tag === 'trial')} />
            <TrialCheck
              key={`${day.date}-${day.trial!.foodId}`}
              date={day.date}
              foodId={day.trial!.foodId}
              trialDay={day.trial!.day}
              journal={journal}
              onChange={onJournal}
            />
          </Callout>
        )}

        {day.notes.some((n) => n.tag === 'reaction') && (
          <Callout tone="warn" icon={<TriangleAlert size={22} />}>
            <p className="callout-title">Tạm dừng tập món mới</p>
            <ReasonList reasons={day.notes.filter((n) => n.tag === 'reaction')} />
          </Callout>
        )}

        {day.notes
          .filter((n) => !n.tag)
          .map((n, i) => (
            <Callout key={i} tone="info" icon={<Info size={20} />}>
              <ReasonList reasons={[n]} />
            </Callout>
          ))}

        <div className="timeline">
          {day.meals.map((m) => (
            <MealCard
              key={m.index}
              meal={m}
              sick={profile.health === 'sick'}
              onSwap={() => onSwap(day.date, m.index)}
              intake={intakeOf(m)}
              onIntake={canLog ? (v) => setIntake(m, v) : undefined}
            />
          ))}
        </div>
      </div>
      <DaySummary day={day} profile={profile} />
    </div>
  );
}
