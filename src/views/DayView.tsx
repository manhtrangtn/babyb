import { Check, X } from 'lucide-react';
import { S } from '../data/document';
import { MDD_LABEL, food } from '../data/foods';
import { GENERAL_RULES } from '../data/stages';
import { formatAge, formatVN, type ISODate } from '../engine/date';
import { foodLabel, healthNotes, TRIAL_DAYS, type DayPlan, type Profile } from '../engine/planner';
import { Callout, ReasonList, SourceTag } from '../components/common';
import { MealCard } from '../components/MealCard';

const rangeText = (r: readonly [number, number], unit: string) => (r[0] === r[1] ? `${r[0]} ${unit}` : `${r[0]}–${r[1]} ${unit}`);

export function DayStatusMessage({ day, profile }: { day: DayPlan; profile: Profile }) {
  if (day.status === 'tooYoung')
    return (
      <Callout tone="info">
        <p>
          <b>Bé chưa tròn 6 tháng.</b> Trẻ cần được bú mẹ hoàn toàn đến khi tròn 6 tháng (180 ngày) – thời điểm tối ưu để bắt
          đầu ăn bổ sung. Không tự ý cho trẻ ăn bổ sung trước 6 tháng nếu không có chỉ định của cán bộ y tế.{' '}
          <SourceTag source={S.timing} />
        </p>
      </Callout>
    );
  if (day.status === 'tooOld')
    return (
      <Callout tone="info">
        <p>
          <b>Bé đã từ 24 tháng tuổi.</b> Hướng dẫn này dành cho trẻ 6–23 tháng nên trang không lập thực đơn cho giai đoạn
          sau. <SourceTag source={S.table8} />
        </p>
      </Callout>
    );
  if (day.status === 'beforeStart')
    return (
      <Callout tone="info">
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
  const target = GENERAL_RULES.minDiversity.groups;
  const ok = day.mddCount >= target;
  const mains = day.meals.filter((m) => m.slot.type === 'main').length;
  const snacks = day.meals.filter((m) => m.slot.type === 'snack').length;
  return (
    <aside className="card summary">
      <h3 className="summary-title">Tổng kết ngày</h3>

      <p>
        Bé ăn được <b>{day.mddCount}/8 nhóm thực phẩm</b>
        {ok ? `, đạt mức tối thiểu ${target}/8.` : `, chưa đạt mức tối thiểu ${target}/8.`}{' '}
        <SourceTag source={S.mdd} />
      </p>
      <ul className="mdd-list">
        {day.mdd.map((g) => (
          <li key={g.group} className={g.foods.length ? 'yes' : 'no'}>
            {g.foods.length ? <Check size={16} aria-label="Có" /> : <X size={16} aria-label="Chưa có" />}
            <span>
              {MDD_LABEL[g.group]}
              {g.foods.length > 0 && <span className="muted">: {g.foods.join(', ')}</span>}
            </span>
          </li>
        ))}
      </ul>
      {!ok && st.id === 's6' && (
        <p className="muted small">
          Bé đang tập ăn với 1 bữa/ngày nên chưa cần đủ 5 nhóm. Số nhóm sẽ tăng dần khi bé ăn thêm bữa.
        </p>
      )}

      <dl className="facts">
        <dt>Số bữa</dt>
        <dd>
          {mains} bữa chính{snacks ? `, ${snacks} bữa phụ` : ''}. {st.frequencyText} <SourceTag source={S.frequency} />
        </dd>
        <dt>{profile.breastfed ? 'Sữa mẹ' : 'Sữa'}</dt>
        <dd>
          {rangeText(st.milkMlPerDay, 'ml/ngày')}.{' '}
          {profile.breastfed
            ? 'Tiếp tục cho bú theo nhu cầu đến 24 tháng hoặc lâu hơn.'
            : 'Bé không bú mẹ nên uống thêm 2–3 cốc sữa/ngày.'}{' '}
          <SourceTag source={S.table8Amounts} />
        </dd>
        <dt>Nước đun sôi để nguội</dt>
        <dd>
          {rangeText(st.waterMlPerDay, 'ml/ngày')}, chưa tính nước trong sữa và thức ăn. Cho uống từng ngụm nhỏ, không ép.{' '}
          <SourceTag source={S.water} />
        </dd>
      </dl>
    </aside>
  );
}

interface Props {
  day: DayPlan;
  profile: Profile;
  onSwap: (date: ISODate, index: number) => void;
}

export function DayView({ day, profile, onSwap }: Props) {
  if (day.status !== 'ok') return <DayStatusMessage day={day} profile={profile} />;
  const st = day.stage!;
  const trialFood = day.trial ? food(day.trial.foodId) : null;
  const health = healthNotes(profile.health);

  return (
    <div className="day-layout">
      <div className="day-main">
        <div className="card stage-card">
          <p className="muted small">
            Bé {formatAge(day.age!)}, {st.phase.toLowerCase()}
          </p>
          <h2 className="stage-name">
            Giai đoạn {st.label}: {st.chewing.toLowerCase()}
          </h2>
          <p>
            {st.texture}. {st.foodForms} <SourceTag source={S.table8} />
          </p>
        </div>

        {health.length > 0 && (
          <Callout tone="health">
            <ReasonList reasons={health} />
          </Callout>
        )}

        {trialFood && (
          <Callout tone="new">
            <p className="callout-title">
              {day.trial!.day === 1
                ? `Hôm nay bé tập ăn ${foodLabel(trialFood, st).toLowerCase()}`
                : `Ngày ${day.trial!.day}/${TRIAL_DAYS} tập ăn ${foodLabel(trialFood, st).toLowerCase()}`}
            </p>
            <ReasonList reasons={day.notes.filter((n) => n.tag === 'trial')} />
          </Callout>
        )}

        {day.notes
          .filter((n) => n.tag !== 'trial')
          .map((n, i) => (
            <Callout key={i} tone="info">
              <ReasonList reasons={[n]} />
            </Callout>
          ))}

        <div className="timeline">
          {day.meals.map((m) => (
            <MealCard key={m.index} meal={m} sick={profile.health === 'sick'} onSwap={() => onSwap(day.date, m.index)} />
          ))}
        </div>
      </div>
      <DaySummary day={day} profile={profile} />
    </div>
  );
}
