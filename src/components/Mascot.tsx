import type { StageId } from '../data/stages';

/**
 * Linh vật gấu con. Biểu cảm và phụ kiện đổi theo giai đoạn ăn dặm:
 * 6–8 tháng đeo yếm, 9–11 tháng má phồng "nhai tóp tép", từ 12 tháng cầm thìa tự xúc.
 */
export function Mascot({ stage, size = 72 }: { stage?: StageId; size?: number }) {
  const ink = '#5B4636';
  const early = stage === 's6' || stage === 's7_8' || !stage;
  const middle = stage === 's9_11';
  const late = stage === 's12_18' || stage === 's19_23';
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="mascot">
      {/* tai */}
      <circle cx="30" cy="30" r="15" fill="#E8A87C" stroke={ink} strokeWidth="3" />
      <circle cx="90" cy="30" r="15" fill="#E8A87C" stroke={ink} strokeWidth="3" />
      <circle cx="30" cy="30" r="7" fill="#FFC9B5" />
      <circle cx="90" cy="30" r="7" fill="#FFC9B5" />
      {/* mặt */}
      <circle cx="60" cy="62" r="42" fill="#F4C095" stroke={ink} strokeWidth="3" />
      <ellipse cx="60" cy="76" rx="20" ry="15" fill="#FFE8D6" />
      {/* mắt */}
      {middle ? (
        <>
          <path d="M40 58q5-6 10 0M70 58q5-6 10 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="45" cy="57" r="5" fill={ink} />
          <circle cx="75" cy="57" r="5" fill={ink} />
          <circle cx="46.5" cy="55.5" r="1.6" fill="#fff" />
          <circle cx="76.5" cy="55.5" r="1.6" fill="#fff" />
        </>
      )}
      {/* má hồng */}
      <ellipse cx="34" cy="72" rx={middle ? 8 : 6} ry={middle ? 6 : 4.5} fill="#FF9F9F" opacity=".65" />
      <ellipse cx="86" cy="72" rx={middle ? 8 : 6} ry={middle ? 6 : 4.5} fill="#FF9F9F" opacity=".65" />
      {/* mũi + miệng */}
      <ellipse cx="60" cy="69" rx="5.5" ry="4" fill={ink} />
      {early && <path d="M52 78q8 8 16 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />}
      {middle && <path d="M53 79q7 5 14 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />}
      {late && <path d="M50 77q10 12 20 0Z" fill="#FF8F8F" stroke={ink} strokeWidth="3" strokeLinejoin="round" />}
      {/* yếm */}
      {early && (
        <path d="M38 98q22 14 44 0l-4 14H42Z" fill="#C8F0DF" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      )}
      {/* thìa */}
      {late && (
        <g transform="rotate(-25 100 92)">
          <ellipse cx="100" cy="78" rx="7" ry="9" fill="#FFF1B8" stroke={ink} strokeWidth="3" />
          <path d="M100 87v20" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
