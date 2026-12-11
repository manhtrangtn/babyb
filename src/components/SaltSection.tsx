import { Soup } from 'lucide-react';
import { useState } from 'react';
import { EXT, S } from '../data/document';
import { STAGES, type StageId } from '../data/stages';
import { addedSodiumCapMg, amountFromLabel, dailySaltLimit, noSeasoning, saltGrams } from '../engine/salt';
import { Section, SourceTag } from './common';

const mainsOf = (id: StageId, breastfed: boolean) => {
  const st = STAGES.find((s) => s.id === id)!;
  return (breastfed ? st.schedule.breastfed : st.schedule.noBreastmilk).filter((s) => s.type === 'main').length;
};

export function SaltSection({ currentStage }: { currentStage?: StageId }) {
  const [label, setLabel] = useState('');
  const perLabel = Number(label.replace(',', '.'));
  const cls = (id: StageId) => (id === currentStage ? 'current' : '');

  return (
    <Section title="Muối và gia vị" icon={<Soup size={22} />} id="muoi">
      <h3 className="sub-title">Tài liệu nói gì</h3>
      <ul className="bullets">
        <li>
          Bé 6–8 tháng: không cần thêm gia vị khi chế biến, tận dụng vị ngọt tự nhiên của thực phẩm.{' '}
          <SourceTag source={S.stage6to8} />
        </li>
        <li>
          Khi bé đã quen ăn: có thể dần dần dùng gia vị, nhưng chỉ nêm nhạt. <SourceTag source={S.seasonLight} /> Hạn chế nêm
          nước mắm, gia vị mặn cho trẻ dưới 1 tuổi. <SourceTag source={S.cooking} />
        </li>
        <li>
          Nêm nhạt hơn khẩu vị người lớn, tính tổng muối từ mọi nguồn (muối, hạt nêm, mắm, nước tương…). Nêm quá sớm hoặc quá
          nhiều gây gánh nặng cho thận, dễ tạo thói quen ăn mặn. Nhu cầu natri của bé có thể đáp ứng đủ từ sữa mẹ và thực phẩm.{' '}
          <SourceTag source={S.saltHabit} />
        </li>
        <li>
          Nhu cầu natri của trẻ 6–23 tháng: 600 mg/ngày, tính từ mọi nguồn. Đây là nhu cầu, không phải lượng muối cần nêm thêm.{' '}
          <SourceTag source={S.sodiumNeed} />
        </li>
        <li>
          12–23 tháng: ăn cùng bữa gia đình nhưng vẫn hạn chế gia vị. <SourceTag source={S.stage12to23} /> Không thêm đường vào
          thức ăn, nước uống. <SourceTag source={S.noSugar} />
        </li>
        <li>
          Thức ăn trẻ em đóng gói: natri dưới 200 mg/100 g; tránh sản phẩm có gia vị cay, nhiều chất điều vị như bột ngọt.{' '}
          <SourceTag source={S.packagedSalt} />
        </li>
      </ul>

      <h3 className="sub-title">Giới hạn trên trang dùng</h3>
      <p>
        Tài liệu không ghi lượng muối tối đa, nên trang lấy giới hạn tổng muối cả ngày của NHS (Anh), kể cả muối có sẵn trong sữa và
        thực phẩm. <SourceTag source={EXT.nhsSalt} /> Trang dành một nửa giới hạn đó cho natri có sẵn trong sữa và thực phẩm, nửa
        còn lại chia đều cho các bữa chính. Bữa phụ không nêm.
      </p>
      <div className="table-wrap">
        <table className="rules">
          <thead>
            <tr>
              <th scope="col">Giai đoạn</th>
              <th scope="col">Tổng muối cả ngày (NHS)</th>
              <th scope="col">Nêm thêm mỗi bữa chính, bé bú mẹ</th>
              <th scope="col">Nêm thêm mỗi bữa chính, bé không bú mẹ</th>
            </tr>
          </thead>
          <tbody>
            {STAGES.map((st) => {
              const lim = dailySaltLimit(st);
              const cell = (breastfed: boolean) => {
                const cap = addedSodiumCapMg(st, mainsOf(st.id, breastfed));
                return noSeasoning(st) ? (
                  'Không nêm'
                ) : (
                  <>
                    ≤ {cap} mg natri
                    <small>≈ {saltGrams(cap)} g muối</small>
                  </>
                );
              };
              return (
                <tr key={st.id} className={cls(st.id)}>
                  <th scope="row">{st.label}</th>
                  <td>
                    {lim.strict ? '<' : '≤'} {lim.saltG} g muối
                    <small>{lim.sodiumMg} mg natri</small>
                  </td>
                  <td>{cell(true)}</td>
                  <td>{cell(false)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Ở giai đoạn bé không bú mẹ có thêm bữa chính, mỗi bữa được nêm ít hơn để tổng cả ngày không đổi. 1 g muối ≈ 390 mg natri. 1 thìa cà phê muối nặng khoảng 5–6
        g, nên 0,3 g chỉ là một nhúm rất nhỏ. NHS còn khuyên không thêm muối cho trẻ dưới 1 tuổi; nếu không cần thì cứ không nêm.
      </p>

      <h3 className="sub-title">Đổi sang nước mắm, hạt nêm, nước tương</h3>
      <p className="small">
        Độ mặn mỗi loại một khác, nên trang không tự đặt số. Xem dòng "Natri" trên nhãn chai hoặc gói, nhập số mg natri trong 100 ml
        (hoặc 100 g):
      </p>
      <label className="note-field salt-input">
        <span>Natri trên nhãn (mg/100 ml hoặc mg/100 g)</span>
        <input inputMode="decimal" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ví dụ: 6500" />
      </label>
      {perLabel > 0 && (
        <ul className="bullets">
          {STAGES.filter((st) => !noSeasoning(st)).map((st) => {
            const a = addedSodiumCapMg(st, mainsOf(st.id, true));
            const b = addedSodiumCapMg(st, mainsOf(st.id, false));
            return (
              <li key={st.id} className={cls(st.id)}>
                <b>{st.label}:</b> tối đa {amountFromLabel(a, perLabel)} ml (hoặc g) mỗi bữa nếu bé bú mẹ;{' '}
                {amountFromLabel(b, perLabel)} ml (hoặc g) nếu bé không bú mẹ.
              </li>
            );
          })}
        </ul>
      )}
      <p className="muted small">
        Nếu nhãn ghi natri theo khẩu phần (ví dụ "mỗi 5 ml"), nhân lên cho đủ 100 ml rồi nhập. Dùng thìa đong có vạch ml (thường đi
        kèm chai thuốc của bé) để nêm cho đúng.
      </p>
    </Section>
  );
}
