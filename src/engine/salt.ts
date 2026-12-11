import type { StageRule } from '../data/stages';

/** Muối ăn (NaCl) chứa khoảng 39% natri: 1 g muối ≈ 390 mg natri. */
export const SODIUM_MG_PER_G_SALT = 390;

/**
 * Giới hạn tổng lượng muối cả ngày (kể cả muối có sẵn trong sữa và thực phẩm).
 * Tài liệu của Bộ Y tế không có giới hạn trên, nên trang dùng mức của NHS (Anh):
 * dưới 12 tháng dưới 1 g muối/ngày, 1–3 tuổi tối đa 2 g muối/ngày.
 */
export const dailySaltLimit = (stage: StageRule) =>
  stage.id === 's12_18' || stage.id === 's19_23'
    ? { saltG: 2, sodiumMg: 800, strict: false }
    : { saltG: 1, sodiumMg: 400, strict: true };

/** Phần giới hạn cả ngày trang dành cho natri có sẵn trong sữa và thực phẩm. */
export const NATURAL_SHARE = 0.5;

/** Giai đoạn chưa nêm gì: tài liệu ghi "không cần thêm gia vị khi chế biến" (Mục 4.3.1). */
export const noSeasoning = (stage: StageRule) => stage.id === 's6' || stage.id === 's7_8';

/**
 * Lượng natri tối đa được nêm thêm cho mỗi bữa chính (mg, làm tròn xuống 10):
 * nửa còn lại của giới hạn cả ngày chia đều cho các bữa chính. Bữa phụ không nêm.
 */
export function addedSodiumCapMg(stage: StageRule, mainMeals: number) {
  if (noSeasoning(stage) || mainMeals <= 0) return 0;
  const budget = dailySaltLimit(stage).sodiumMg * (1 - NATURAL_SHARE);
  return Math.floor(budget / mainMeals / 10) * 10;
}

const vn = (n: number, digits: number) => n.toFixed(digits).replace(/\.?0+$/, '').replace('.', ',');

/** Đổi mg natri sang gam muối i-ốt, ví dụ 130 → "0,33". */
export const saltGrams = (sodiumMg: number) => vn(sodiumMg / SODIUM_MG_PER_G_SALT, 2);

/**
 * Lượng nước mắm / hạt nêm / nước tương tối đa theo nhãn: natri ghi trên 100 ml (hoặc 100 g).
 * Trả về ml (hoặc g), 1 chữ số thập phân.
 */
export const amountFromLabel = (capMg: number, labelMgPer100: number) =>
  labelMgPer100 > 0 ? vn((capMg / labelMgPer100) * 100, 1) : '–';
