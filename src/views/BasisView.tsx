import { Ban, BookOpen, Calculator, HandHeart, Lightbulb, ListChecks, Refrigerator, Scale, ShieldCheck, Thermometer } from 'lucide-react';
import { S, SOURCE_DOC, type SourceRef } from '../data/document';
import { CHOKING_HAZARDS, MAIN_GROUP_LABEL, MDD_LABEL, MDD_ORDER, type MainGroup } from '../data/foods';
import { GENERAL_RULES, STAGES, type Range, type StageId } from '../data/stages';
import { SITE_ASSUMPTIONS, TRIAL_DAYS } from '../engine/planner';
import { ReasonList, Section, SourceTag } from '../components/common';
import { SaltSection } from '../components/SaltSection';

const r = (x: Range | null, unit = '') => (!x ? '–' : x[0] === x[1] ? `${x[0]}${unit}` : `${x[0]}–${x[1]}${unit}`);

function Bullets({ items, source }: { items: string[]; source?: SourceRef | SourceRef[] }) {
  const srcs = source ? (Array.isArray(source) ? source : [source]) : [];
  return (
    <>
      <ul className="bullets">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {srcs.length > 0 && (
        <p className="sources">
          {srcs.map((s, i) => (
            <SourceTag key={i} source={s} />
          ))}
        </p>
      )}
    </>
  );
}

export function BasisView({ currentStage }: { currentStage?: StageId }) {
  const cls = (id: StageId) => (id === currentStage ? 'current' : '');
  return (
    <div className="stack basis">
      <Section title="Tài liệu gốc" icon={<BookOpen size={22} />}>
        <p>
          Mọi quy tắc trên trang lấy từ tài liệu chuyên môn <b>"{SOURCE_DOC.title}"</b>, ban hành kèm theo{' '}
          {SOURCE_DOC.decision}. Tài liệu do {SOURCE_DOC.issuer}, dành cho cán bộ y tế hướng dẫn cha mẹ. Trang này chuyển các
          quy tắc đó thành thực đơn cụ thể.
        </p>
        <p className="muted small">
          Số trang trích dẫn là số in ở đầu mỗi trang của phần Hướng dẫn (không phải số trang của file PDF). Mỗi bữa ăn đều có
          nút <b>"Vì sao?"</b> để xem bữa đó được tính thế nào.
        </p>
        <p className="disclaimer">
          Thực đơn chỉ mang tính tham khảo. Lượng ăn cần điều chỉnh theo nhu cầu, sự phát triển và tăng trưởng của từng bé.
          Trẻ có bệnh lý, dị tật, dị ứng hoặc chậm tăng trưởng cần được cán bộ y tế tư vấn riêng.
        </p>
      </Section>

      <Section title="Định lượng theo giai đoạn (Bảng 8)" icon={<Scale size={22} />} id="bang-8">
        <div className="table-wrap">
          <table className="rules">
            <thead>
              <tr>
                <th scope="col">Mỗi bữa / mỗi ngày</th>
                {STAGES.map((s) => (
                  <th key={s.id} scope="col" className={cls(s.id)}>
                    {s.label}
                    {s.id === currentStage && <span className="you">Bé đang ở đây</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Lượng thức ăn bổ sung/bữa" cells={STAGES.map((s) => [s.id, r(s.mealVolumeMl, ' ml')])} cls={cls} />
              <Row label="Ngũ cốc" cells={STAGES.map((s) => [s.id, r(s.grainG, ' g')])} cls={cls} />
              <Row label="Rau/củ" cells={STAGES.map((s) => [s.id, r(s.vegG, ' g')])} cls={cls} />
              <Row label="Thịt hoặc cá" cells={STAGES.map((s) => [s.id, r(s.meatG, ' g')])} cls={cls} />
              <Row label="hoặc trứng" cells={STAGES.map((s) => [s.id, s.egg === 'yolk' ? '1 lòng đỏ' : '1 quả'])} cls={cls} />
              <Row label="hoặc đậu phụ" cells={STAGES.map((s) => [s.id, r(s.tofuG, ' g')])} cls={cls} />
              <Row label="Dầu/mỡ" cells={STAGES.map((s) => [s.id, r(s.fatMl, ' ml')])} cls={cls} />
              <Row label="Sữa mẹ hoặc sữa khác/ngày" cells={STAGES.map((s) => [s.id, r(s.milkMlPerDay, ' ml')])} cls={cls} />
              <Row
                label="Số bữa/ngày (Mục 3.2.2)"
                cells={STAGES.map((s) => [s.id, `${s.mainMeals} chính${s.snacks ? ` + ${s.snacks} phụ${s.id === 's9_11' ? ' (nếu cần)' : ''}` : ''}`])}
                cls={cls}
              />
              <Row label="Nước uống/ngày (Mục 3.1.9)" cells={STAGES.map((s) => [s.id, r(s.waterMlPerDay, ' ml')])} cls={cls} />
              <Row label="Độ đặc" cells={STAGES.map((s) => [s.id, s.texture])} cls={cls} small />
              <Row label="Loại thức ăn" cells={STAGES.map((s) => [s.id, s.foodForms])} cls={cls} small />
            </tbody>
          </table>
        </div>
        <p className="sources">
          <SourceTag source={S.table8} />
          <SourceTag source={S.table8Amounts} />
          <SourceTag source={S.frequency} />
          <SourceTag source={S.water} />
        </p>
        <p className="muted small">
          Lượng thực phẩm là lượng sống, sạch bé cần ăn được, chưa tính hao hụt khi chuẩn bị và nấu. Ở giai đoạn 6 tháng, bé
          tập làm quen với cảm giác và kết cấu thức ăn nên cha mẹ không cần quá bận tâm đến lượng ăn.{' '}
          <SourceTag source={S.table8Notes} />
        </p>
        <p className="muted small">{GENERAL_RULES.noBreastmilkExtra.text}</p>
      </Section>

      <Section title="Cách trang ghép thực đơn" icon={<Calculator size={22} />}>
        <ol className="algo">
          <li>
            <b>Tính tuổi và giai đoạn.</b> Từ ngày sinh, trang tính số tháng tròn của bé vào từng ngày để biết bé thuộc giai
            đoạn nào trong Bảng 8. <SourceTag source={S.table8} />
          </li>
          <li>
            <b>Lấy số bữa.</b> Số bữa chính, bữa phụ theo tuổi; bé không bú mẹ (chỉ uống sữa công thức hoặc sữa khác) được thêm 1 bữa và 2–3 cốc sữa; bé vừa bú mẹ vừa uống sữa công thức tính như bé bú mẹ.{' '}
            <SourceTag source={S.frequency} />
          </li>
          <li>
            <b>Lọc thực phẩm.</b> Chỉ dùng thực phẩm hợp tuổi, bỏ thực phẩm bé dị ứng hoặc gia đình không dùng, không dùng thực
            phẩm dễ gây hóc. Bé dưới 12 tháng chỉ ăn lòng đỏ trứng. <SourceTag source={S.texture} />
            <SourceTag source={S.cooking} />
          </li>
          <li>
            <b>Tập thực phẩm mới từng loại một.</b> Mỗi thực phẩm mới được cho ăn {TRIAL_DAYS} ngày liền và chưa thêm thực
            phẩm mới khác, để theo dõi dị ứng. Bé mới bắt đầu sẽ đi theo thứ tự: bột/cháo, rồi rau, rồi chất đạm.{' '}
            <SourceTag source={S.table8Notes} />
            <SourceTag source={S.stage6to8} />
          </li>
          <li>
            <b>Mỗi bữa chính đủ 4 nhóm.</b> Một món nền (bột, cháo, cơm nát, mì, nui theo giai đoạn) + một thực phẩm giàu đạm +
            một loại rau/củ + dầu/mỡ, đúng định lượng Bảng 8. <SourceTag source={S.diverse} />
          </li>
          <li>
            <b>Xoay vòng để đa dạng.</b> Nguồn đạm không trùng với hôm trước và không trùng giữa các bữa trong ngày; rau, món
            nền cũng được đổi thường xuyên. Mỗi ngày có ít nhất một loại rau lá xanh thẫm hoặc củ quả màu vàng, đỏ.{' '}
            <SourceTag source={S.diverse} />
          </li>
          <li>
            <b>Kiểm tra 8 nhóm thực phẩm.</b> Trang đếm số nhóm bé ăn được trong ngày và ưu tiên thực phẩm thuộc nhóm còn
            thiếu, để đạt ít nhất {GENERAL_RULES.minDiversity.groups}/8 nhóm. <SourceTag source={S.mdd} />
          </li>
          <li>
            <b>Cố định theo ngày.</b> Cùng một hồ sơ luôn cho ra cùng thực đơn, nên xem theo ngày, tuần hay tháng đều khớp
            nhau. Nút "Đổi món" chỉ đổi đúng bữa đó, các quy tắc trên vẫn được giữ.
          </li>
        </ol>
      </Section>

      <SaltSection currentStage={currentStage} />

      <Section title="Nhóm thực phẩm" icon={<ListChecks size={22} />}>
        <div className="two-col">
          <div>
            <h3>4 nhóm trong mỗi bữa</h3>
            <ul className="bullets">
              {(Object.keys(MAIN_GROUP_LABEL) as MainGroup[]).map((g) => (
                <li key={g}>
                  <span className={`group-dot g-${g}`}>{MAIN_GROUP_LABEL[g]}</span>
                </li>
              ))}
            </ul>
            <p className="muted small">
              Gạo, ngô, khoai; thịt, cá, trứng, sữa, đậu; dầu ăn, mỡ, vừng, lạc (nghiền nhỏ, không cho ăn nguyên hạt); rau lá, rau củ, trái
              cây. <SourceTag source={S.diverse} />
            </p>
          </div>
          <div>
            <h3>8 nhóm để tính đa dạng tối thiểu</h3>
            <ol className="bullets">
              {MDD_ORDER.map((g) => (
                <li key={g}>{MDD_LABEL[g]}</li>
              ))}
            </ol>
            <p className="muted small">
              {GENERAL_RULES.minDiversity.text} <SourceTag source={S.mdd} />
            </p>
          </div>
        </div>
      </Section>

      <Section title="An toàn cho bé" icon={<ShieldCheck size={22} />}>
        <div className="two-col">
          <div>
            <h3>
              <Ban size={18} aria-hidden="true" /> Trang không đưa vào thực đơn
            </h3>
            <Bullets items={CHOKING_HAZARDS.items} source={CHOKING_HAZARDS.sources} />
            <Bullets
              items={[
                'Không thêm đường vào thức ăn, nước uống; tránh đồ uống có đường, kẹo, bánh snack.',
                'Hạn chế nêm nước mắm, muối, gia vị cho bé dưới 1 tuổi.',
                'Bé dưới 12 tháng: chỉ ăn lòng đỏ trứng.',
              ]}
              source={[S.noSugar, S.avoidJunk, S.cooking]}
            />
          </div>
          <div>
            <h3>
              <Refrigerator size={18} aria-hidden="true" /> Bảo quản thức ăn
            </h3>
            <Bullets
              items={[
                'Cho bé ăn ngay sau khi nấu xong.',
                'Thức ăn chưa dùng ngay: để tủ lạnh dưới 5°C, hâm lại thật kỹ (trên 70°C) trước khi ăn.',
                'Không giữ thức ăn thừa quá 2 giờ ở nhiệt độ phòng.',
                'Để nguội rồi mới cho vào tủ lạnh, đậy kín, để riêng đồ sống và chín. Không dùng thực phẩm đã chế biến để tủ lạnh quá 4 ngày.',
                'Rửa tay sạch trước khi chế biến và cho bé ăn.',
              ]}
              source={[S.storage, S.fridge, S.principles]}
            />
          </div>
        </div>
      </Section>

      <Section title="Cho bé ăn thế nào" icon={<HandHeart size={22} />}>
        <div className="two-col">
          <div>
            <h3>Dấu hiệu bé sẵn sàng ăn dặm</h3>
            <Bullets
              items={[
                'Giữ đầu vững.',
                'Ngồi được khi có hỗ trợ.',
                'Đưa tay cầm nắm thức ăn, đưa tay hay đồ chơi vào miệng.',
                'Tỏ ra quan tâm khi người lớn ăn.',
                'Mở miệng và ít dùng lưỡi đẩy ra khi được đút thìa.',
              ]}
              source={S.timing}
            />
          </div>
          <div>
            <h3>Cho ăn theo đáp ứng</h3>
            <Bullets
              items={[
                'Quan sát dấu hiệu đói, no của bé. Bé no thường quay đầu đi, mím chặt miệng hoặc giãy giụa.',
                'Động viên bằng lời nói, không ép ăn bằng lời nói hay hành động.',
                'Kết hợp đút cho bé và khuyến khích bé tự ăn theo mức phát triển.',
                'Cho ăn trong môi trường an toàn, thoải mái; trẻ luôn cần được giám sát khi ăn.',
              ]}
              source={[S.responsive, S.stage12to23]}
            />
          </div>
        </div>
      </Section>

      <Section title="Khi bé ốm và khi nghi dị ứng" icon={<Thermometer size={22} />}>
        <div className="two-col">
          <div>
            <h3>Khi bé ốm</h3>
            <Bullets
              items={[
                'Tiếp tục cho bú mẹ và cho bú nhiều hơn bình thường; cho uống nhiều nước, dung dịch bù điện giải theo hướng dẫn.',
                'Nấu lỏng và mềm hơn, dễ tiêu, chia thành nhiều bữa nhỏ; kiên trì, không ép ăn.',
                'Sau khi khỏi: cho ăn nhiều bữa hơn và nhiều hơn trong ít nhất 2 tuần, đến khi bé lấy lại cân nặng.',
              ]}
              source={S.sick}
            />
          </div>
          <div>
            <h3>Dấu hiệu dị ứng thức ăn</h3>
            <Bullets
              items={[
                'Da: phát ban, mẩn đỏ, nổi mề đay, mụn nước, ngứa.',
                'Hô hấp: khó thở, thở khò khè, chảy nước mũi, nghẹt mũi.',
                'Tiêu hóa: đau bụng, buồn nôn, nôn, tiêu chảy.',
                'Nguy hiểm: sưng mặt, môi, họng; khó thở; tim nhanh; choáng, ngất. Cần đưa bé đến cơ sở y tế ngay.',
                'Thực phẩm hay gây dị ứng: sữa, trứng, lạc, lúa mì, đậu nành, cá, động vật có vỏ.',
              ]}
              source={S.allergy}
            />
          </div>
        </div>
      </Section>

      <Section title="Những điều trang tự giả định" icon={<Lightbulb size={22} />}>
        <p className="muted">
          Một số chỗ tài liệu không nêu con số cụ thể. Trang ghi rõ lựa chọn của mình dưới đây, và trong phần "Vì sao?" các
          dòng này có nhãn "Gợi ý của trang".
        </p>
        <ReasonList reasons={SITE_ASSUMPTIONS} />
      </Section>
    </div>
  );
}

function Row({
  label,
  cells,
  cls,
  small,
}: {
  label: string;
  cells: [StageId, string][];
  cls: (id: StageId) => string;
  small?: boolean;
}) {
  return (
    <tr className={small ? 'small' : ''}>
      <th scope="row">{label}</th>
      {cells.map(([id, v]) => (
        <td key={id} className={cls(id)}>
          {v}
        </td>
      ))}
    </tr>
  );
}
