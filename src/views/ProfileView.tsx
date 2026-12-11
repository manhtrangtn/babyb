import { HeartPulse, RotateCcw, Save, Shuffle, Smile, Thermometer, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { S } from '../data/document';
import { ALLERGEN_LABEL, FOODS, type FoodRole } from '../data/foods';
import { addMonths, ageAt, formatAge, formatVN, isValidISO, todayISO, weekStart } from '../engine/date';
import { emptyJournal, milkType, type HealthMode, type MilkType, type Profile } from '../engine/planner';
import { ROLE_TITLE } from '../engine/shopping';
import { defaultTried, newSeed } from '../store';
import { Callout, SourceTag } from '../components/common';
import { FoodIcon } from '../components/FoodIcon';
import { Mascot } from '../components/Mascot';
import { BackupPanel, RestoreBox } from '../components/BackupPanel';

const ROLES: FoodRole[] = ['grain', 'protein', 'veg', 'fruit', 'snack'];

function FoodPicker({
  selected,
  onToggle,
  disabled = [],
  tone,
}: {
  selected: string[];
  onToggle: (id: string) => void;
  disabled?: string[];
  tone: 'tried' | 'excluded';
}) {
  return (
    <div className="picker">
      {ROLES.map((role) => (
        <div key={role} className="picker-group">
          <p className="eyebrow">{ROLE_TITLE[role]}</p>
          <div className="chips">
            {FOODS.filter((f) => f.role === role).map((f) => {
              const on = selected.includes(f.id);
              const off = disabled.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`chip toggle ${tone} ${on ? 'on' : ''}`}
                  aria-pressed={on}
                  disabled={off}
                  onClick={() => onToggle(f.id)}
                  title={f.allergens ? `Hay gây dị ứng: ${f.allergens.map((a) => ALLERGEN_LABEL[a]).join(', ')}` : undefined}
                >
                  <FoodIcon name={f.icon} foodId={f.id} size={22} />
                  {f.name}
                  {f.allergens && <span className="allergen-dot" aria-label="Hay gây dị ứng" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <p className="muted small">
        <span className="allergen-dot" aria-hidden="true" /> Thực phẩm hay gây dị ứng: sữa, trứng, lạc, lúa mì, đậu nành, cá, động
        vật có vỏ. <SourceTag source={S.allergy} />
      </p>
    </div>
  );
}

interface Props {
  profile: Profile | null;
  onSave: (p: Profile) => void;
  onDelete?: () => void;
  onImport: (p: Profile) => void;
}

export function ProfileView({ profile, onSave, onDelete, onImport }: Props) {
  const creating = !profile;
  const [name, setName] = useState(profile?.name ?? '');
  const [birthDate, setBirthDate] = useState(profile?.birthDate ?? '');
  const [milk, setMilk] = useState<MilkType>(profile ? milkType(profile) : 'breast');
  const [startDate, setStartDate] = useState(profile?.startDate ?? weekStart(todayISO()));
  const [excluded, setExcluded] = useState<string[]>(profile?.excluded ?? []);
  const [tried, setTried] = useState<string[] | null>(profile?.tried ?? null);
  const [started, setStarted] = useState<'no' | 'yes' | null>(profile ? 'yes' : null);
  const [health, setHealth] = useState<HealthMode>(profile?.health ?? 'normal');

  const validBirth = isValidISO(birthDate) && birthDate <= todayISO();
  const age = validBirth ? ageAt(birthDate, todayISO()) : null;
  const sixMonth = validBirth ? addMonths(birthDate, 6) : null;
  const effectiveTried = tried ?? (started === 'yes' && validBirth ? defaultTried(birthDate) : []);

  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const canSave = validBirth && isValidISO(startDate) && (!creating || started !== null);

  const save = () => {
    if (!canSave) return;
    onSave({
      name: name.trim(),
      birthDate,
      breastfed: milk !== 'formula',
      ...(milk === 'mixed' ? { milk } : {}),
      startDate,
      excluded,
      tried: started === 'no' && creating ? [] : effectiveTried.filter((id) => !excluded.includes(id)),
      seed: profile?.seed ?? newSeed(),
      swaps: profile?.swaps ?? {},
      health,
      journal: profile?.journal ?? emptyJournal(),
    });
  };

  return (
    <div className="stack profile">
      {creating && (
        <div className="card welcome">
          <Mascot size={96} />
          <div>
            <h2>Chào bố mẹ!</h2>
            <p>
              Cho trang biết một chút về bé để lập thực đơn ăn dặm theo ngày, tuần, tháng, dựa trên Hướng dẫn ăn bổ sung của Bộ
              Y tế. Thông tin chỉ lưu trên máy này.
            </p>
          </div>
        </div>
      )}

      {creating && (
        <details className="card form restore-card">
          <summary className="section-title">Đã có hồ sơ trên máy khác?</summary>
          <p className="muted small">
            Khôi phục từ file sao lưu, hoặc dán link người thân gửi để dùng cùng hồ sơ và thực đơn của bé.
          </p>
          <RestoreBox onImport={onImport} />
        </details>
      )}

      <section className="card form">
        <h2 className="section-title">Thông tin của bé</h2>
        <div className="fields">
          <label>
            <span>Tên ở nhà của bé</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Bông" maxLength={30} />
          </label>
          <label>
            <span>Ngày sinh</span>
            <input type="date" value={birthDate} max={todayISO()} onChange={(e) => setBirthDate(e.target.value)} required />
            {age && (
              <small>
                Hôm nay bé {formatAge(age)}. Bé tròn 6 tháng ngày {formatVN(sixMonth!)}.
              </small>
            )}
          </label>
          <fieldset className="span-2">
            <legend>Bé đang uống sữa gì?</legend>
            <div className="seg milk">
              {(
                [
                  ['breast', 'Chỉ bú mẹ'],
                  ['mixed', 'Bú mẹ + sữa công thức'],
                  ['formula', 'Chỉ sữa công thức, sữa khác'],
                ] as [MilkType, string][]
              ).map(([v, label]) => (
                <button key={v} type="button" className={milk === v ? 'on' : ''} onClick={() => setMilk(v)} aria-pressed={milk === v}>
                  {label}
                </button>
              ))}
            </div>
            {milk === 'mixed' && (
              <small>
                Bé vẫn được bú mẹ nên số bữa ăn dặm tính như bé bú mẹ. <SourceTag source={S.frequency} /> Lượng sữa mỗi ngày trong
                Bảng 8 là tổng sữa mẹ và sữa công thức. <SourceTag source={S.table8Amounts} />
              </small>
            )}
            {milk === 'formula' && (
              <small>
                Tài liệu xếp bé vào nhóm "không bú mẹ": thêm bữa ăn mỗi ngày và uống 2–3 cốc sữa/ngày.{' '}
                <SourceTag source={S.frequency} /> Dưới 12 tháng dùng sữa công thức theo lứa tuổi, pha đúng hướng dẫn; từ 12
                tháng có thể dùng thêm sữa động vật tươi tiệt trùng hoặc sữa bột nguyên kem. <SourceTag source={S.milkChoice} />
              </small>
            )}
          </fieldset>
          <label>
            <span>Bắt đầu dùng thực đơn từ ngày</span>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <small>Thực đơn được sinh nối tiếp từ ngày này (hoặc từ ngày bé tròn 6 tháng nếu muộn hơn).</small>
          </label>
        </div>
      </section>

      {!creating && (
        <section className="card form">
          <h2 className="section-title">Sức khỏe của bé</h2>
          <div className="seg wide">
            <button type="button" className={health === 'normal' ? 'on' : ''} onClick={() => setHealth('normal')}>
              <Smile size={16} aria-hidden="true" /> Bình thường
            </button>
            <button type="button" className={health === 'sick' ? 'on' : ''} onClick={() => setHealth('sick')}>
              <Thermometer size={16} aria-hidden="true" /> Đang ốm
            </button>
            <button type="button" className={health === 'recovering' ? 'on' : ''} onClick={() => setHealth('recovering')}>
              <HeartPulse size={16} aria-hidden="true" /> Vừa khỏi bệnh
            </button>
          </div>
          <p className="muted small">
            Khi chọn "Đang ốm" hoặc "Vừa khỏi bệnh", thực đơn hiển thị thêm hướng dẫn nuôi dưỡng tương ứng.{' '}
            <SourceTag source={S.sick} />
          </p>
        </section>
      )}

      {creating && (
        <section className="card form">
          <h2 className="section-title">Bé đã bắt đầu ăn dặm chưa?</h2>
          <div className="seg wide">
            <button type="button" className={started === 'no' ? 'on' : ''} onClick={() => setStarted('no')}>
              Chưa, bé sắp bắt đầu
            </button>
            <button type="button" className={started === 'yes' ? 'on' : ''} onClick={() => setStarted('yes')}>
              Rồi, bé đã ăn được một thời gian
            </button>
          </div>
          {started === 'no' && (
            <p className="muted small">
              Trang sẽ cho bé làm quen từ bột gạo, rồi thêm rau, rồi chất đạm; mỗi thực phẩm mới tập 3 ngày.{' '}
              <SourceTag source={S.stage6to8} />
            </p>
          )}
        </section>
      )}

      {started === 'yes' && (
        <section className="card form">
          <h2 className="section-title">Bé đã ăn quen những gì?</h2>
          <p className="muted small">
            Trang chọn sẵn các thực phẩm hợp tuổi, trừ nhóm hay gây dị ứng. Thực phẩm chưa chọn sẽ được tập dần từng loại một.
          </p>
          <div className="row-actions">
            <button type="button" className="chip-btn ghost" onClick={() => setTried(FOODS.filter((f) => !f.noTrial).map((f) => f.id))}>
              Chọn tất cả
            </button>
            <button type="button" className="chip-btn ghost" onClick={() => setTried([])}>
              Bỏ chọn hết
            </button>
          </div>
          <FoodPicker
            tone="tried"
            selected={effectiveTried}
            disabled={excluded}
            onToggle={(id) => setTried(toggle(effectiveTried, id))}
          />
        </section>
      )}

      <section className="card form">
        <h2 className="section-title">Thực phẩm không dùng</h2>
        <p className="muted small">Bé bị dị ứng hoặc gia đình không ăn. Các thực phẩm này sẽ không bao giờ xuất hiện trong thực đơn.</p>
        <FoodPicker tone="excluded" selected={excluded} onToggle={(id) => setExcluded(toggle(excluded, id))} />
      </section>

      {creating && validBirth && age && age.months >= 24 && (
        <Callout tone="warn">Bé đã từ 24 tháng tuổi; hướng dẫn này dành cho trẻ 6–23 tháng.</Callout>
      )}

      <div className="save-bar">
        <button className="btn primary" disabled={!canSave} onClick={save}>
          <Save size={18} aria-hidden="true" /> {creating ? 'Lập thực đơn cho bé' : 'Lưu thay đổi'}
        </button>
        {!creating && profile && (
          <>
            <button
              className="btn"
              onClick={() => onSave({ ...profile, seed: newSeed(), swaps: {} })}
              title="Giữ nguyên quy tắc, chọn lại món khác cho toàn bộ thực đơn"
            >
              <Shuffle size={18} aria-hidden="true" /> Tạo bộ thực đơn khác
            </button>
            {Object.keys(profile.swaps).length > 0 && (
              <button className="btn" onClick={() => onSave({ ...profile, swaps: {} })}>
                <RotateCcw size={18} aria-hidden="true" /> Bỏ các lần đổi món
              </button>
            )}
            <button
              className="btn danger"
              onClick={() => {
                if (confirm('Xoá toàn bộ hồ sơ của bé trên máy này?')) onDelete?.();
              }}
            >
              <Trash2 size={18} aria-hidden="true" /> Xoá hồ sơ
            </button>
          </>
        )}
      </div>
      {!canSave && creating && <p className="muted small center">Nhập ngày sinh và chọn bé đã ăn dặm hay chưa để tiếp tục.</p>}

      {!creating && profile && <BackupPanel profile={profile} onImport={onImport} />}
    </div>
  );
}
