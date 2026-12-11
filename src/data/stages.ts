import { S, type SourceRef } from './document';

export type StageId = 's6' | 's7_8' | 's9_11' | 's12_18' | 's19_23';
export type Range = readonly [number, number];

export interface Slot {
  time: string;
  type: 'main' | 'snack';
  label: string;
  /** Bữa không bắt buộc (ví dụ bữa phụ của trẻ 9–11 tháng). */
  optional?: boolean;
  /** Bữa ăn thêm dành cho trẻ không bú mẹ. */
  extraForNoBreastmilk?: boolean;
}

export interface StageRule {
  id: StageId;
  label: string;
  /** Tháng tuổi tròn, tính cả hai đầu. */
  months: readonly [number, number];
  phase: 'Giai đoạn đầu' | 'Giai đoạn giữa' | 'Giai đoạn sau';
  /** Tên gọi theo khả năng nhai (Mục 4.3). */
  chewing: string;

  // ---- Bảng 8 (tr. 37–38) ----
  development: string;
  feeding: string;
  texture: string;
  foodForms: string;
  mealVolumeMl: Range;
  grainG: Range;
  vegG: Range;
  meatG: Range;
  egg: 'yolk' | 'whole';
  /** null = Bảng 8 không ghi lượng đậu phụ cho giai đoạn này. */
  tofuG: Range | null;
  fatMl: Range;
  milkMlPerDay: Range;

  // ---- Mục 3.2.2 (tr. 16) ----
  mainMeals: number;
  snacks: number;
  frequencyText: string;

  // ---- Mục 3.1.9 (tr. 14–15) ----
  waterMlPerDay: Range;

  /** Kích thước miếng thức ăn khi cắt/băm (Mục 4.2.2). */
  cutSize: string;
  /** Lịch giờ gợi ý (giả định của trang, xem ASSUMPTIONS). */
  schedule: { breastfed: Slot[]; noBreastmilk: Slot[] };
  sources: Record<string, SourceRef>;
}

const common = {
  table: S.table8,
  amounts: S.table8Amounts,
  frequency: S.frequency,
  water: S.water,
  cut: S.methods,
};

export const STAGES: StageRule[] = [
  {
    id: 's6',
    label: '6 tháng',
    months: [6, 6],
    phase: 'Giai đoạn đầu',
    chewing: 'Tập ăn, nhai trệu trạo',
    development: 'Có thể thực hiện động tác ngậm miệng, lấy thức ăn đưa vào miệng và nuốt chửng.',
    feeding:
      'Vừa quan sát trạng thái của trẻ vừa cho trẻ ăn, bắt đầu với từng thìa một, mỗi ngày 1 bữa. Cho trẻ bú mẹ theo nhu cầu của trẻ.',
    texture: 'Dạng sệt lỏng hoặc nghiền mịn',
    foodForms:
      'Thực phẩm phải dạng lỏng – mịn như bột loãng, cháo nghiền/xay nhuyễn, rau củ nghiền mịn, dễ tiêu hoá.',
    mealVolumeMl: [100, 100],
    grainG: [10, 10],
    vegG: [5, 5],
    meatG: [7, 10],
    egg: 'yolk',
    tofuG: null,
    fatMl: [2, 3],
    milkMlPerDay: [760, 800],
    mainMeals: 1,
    snacks: 0,
    frequencyText: 'Cho bú theo nhịp hiện tại cùng với 01 bữa ăn bổ sung mỗi ngày.',
    waterMlPerDay: [50, 100],
    cutSize: 'Nghiền mịn hoặc rây, không còn lợn cợn.',
    schedule: {
      breastfed: [{ time: '10:00', type: 'main', label: 'Bữa ăn dặm' }],
      noBreastmilk: [
        { time: '10:00', type: 'main', label: 'Bữa ăn dặm' },
        { time: '14:00', type: 'main', label: 'Bữa ăn thêm', extraForNoBreastmilk: true },
      ],
    },
    sources: common,
  },
  {
    id: 's7_8',
    label: '7–8 tháng',
    months: [7, 8],
    phase: 'Giai đoạn đầu',
    chewing: 'Tập ăn, nhai trệu trạo',
    development: 'Có thể nghiền nát thức ăn bằng lưỡi và khẩu cái.',
    feeding:
      'Tạo nhịp ăn đều đặn ngày 2 bữa. Đa dạng hoá các loại thực phẩm để trẻ thưởng thức được nhiều hương vị và kết cấu thức ăn.',
    texture: 'Thức ăn mềm, có thể dùng lưỡi để nghiền được',
    foodForms: 'Cháo nấu kỹ. Cháo rây, bột đặc, rau củ nghiền nhuyễn. Chuối, bí đỏ hấp nghiền.',
    mealVolumeMl: [100, 120],
    grainG: [10, 15],
    vegG: [10, 10],
    meatG: [10, 15],
    egg: 'yolk',
    tofuG: null,
    fatMl: [2, 3],
    milkMlPerDay: [650, 700],
    mainMeals: 2,
    snacks: 0,
    frequencyText: 'Cho bú theo nhịp hiện tại cùng với 02 bữa ăn mỗi ngày gồm thức ăn mềm hoặc đặc.',
    waterMlPerDay: [50, 100],
    cutSize: 'Cắt nhỏ 2–3 mm rồi băm, nấu nhừ để lưỡi nghiền được.',
    schedule: {
      breastfed: [
        { time: '10:00', type: 'main', label: 'Bữa sáng muộn' },
        { time: '14:00', type: 'main', label: 'Bữa chiều' },
      ],
      noBreastmilk: [
        { time: '09:00', type: 'main', label: 'Bữa sáng' },
        { time: '12:30', type: 'main', label: 'Bữa trưa' },
        { time: '16:00', type: 'main', label: 'Bữa ăn thêm', extraForNoBreastmilk: true },
      ],
    },
    sources: common,
  },
  {
    id: 's9_11',
    label: '9–11 tháng',
    months: [9, 11],
    phase: 'Giai đoạn giữa',
    chewing: 'Nhai tóp tép',
    development: 'Có thể nghiền nát thức ăn bằng nướu.',
    feeding:
      'Cho trẻ ăn 1 ngày 3 bữa. Học trải nghiệm niềm vui ăn uống thông qua việc ăn cơm cùng gia đình.',
    texture: 'Độ cứng thức ăn có thể nghiền nát bằng nướu',
    foodForms: 'Cháo nguyên hạt. Rau củ băm hoặc thái nhỏ, thịt băm/xay thô.',
    mealVolumeMl: [150, 170],
    grainG: [15, 20],
    vegG: [10, 15],
    meatG: [15, 20],
    egg: 'yolk',
    tofuG: [30, 30],
    fatMl: [2, 4],
    milkMlPerDay: [600, 650],
    mainMeals: 3,
    snacks: 1,
    frequencyText:
      'Cho bú theo nhịp hiện tại cùng với 03 bữa ăn mỗi ngày gồm thức ăn đặc hoặc rắn; có thể thêm 1 bữa phụ.',
    waterMlPerDay: [120, 180],
    cutSize: 'Thái miếng to dần, tối đa 5–6 mm; trái cây cắt vừa tay để bé tập bốc.',
    schedule: {
      breastfed: [
        { time: '07:30', type: 'main', label: 'Bữa sáng' },
        { time: '11:00', type: 'main', label: 'Bữa trưa' },
        { time: '14:30', type: 'snack', label: 'Bữa phụ', optional: true },
        { time: '17:30', type: 'main', label: 'Bữa tối' },
      ],
      noBreastmilk: [
        { time: '07:00', type: 'main', label: 'Bữa sáng' },
        { time: '10:30', type: 'main', label: 'Bữa trưa' },
        { time: '14:00', type: 'main', label: 'Bữa ăn thêm', extraForNoBreastmilk: true },
        { time: '17:30', type: 'main', label: 'Bữa tối' },
      ],
    },
    sources: common,
  },
  {
    id: 's12_18',
    label: '12–18 tháng',
    months: [12, 18],
    phase: 'Giai đoạn sau',
    chewing: 'Nhai thành thạo',
    development: 'Đã có thể dùng răng để ăn.',
    feeding:
      'Cho trẻ ăn 1 ngày 3 bữa, điều chỉnh nhịp sinh hoạt trong ngày cho phù hợp. Tăng sự thích thú khi ăn cho trẻ bằng việc cho trẻ cầm nắm thức ăn hoặc tự ăn.',
    texture: 'Độ cứng có thể nhai nghiền bằng nướu',
    foodForms: 'Ăn cháo hạt, cơm nát, mì, nui mềm.',
    mealVolumeMl: [170, 200],
    grainG: [20, 25],
    vegG: [20, 25],
    meatG: [20, 25],
    egg: 'whole',
    tofuG: [50, 55],
    fatMl: [3, 5],
    milkMlPerDay: [550, 600],
    mainMeals: 3,
    snacks: 2,
    frequencyText: 'Cho trẻ ăn 03 bữa ăn mỗi ngày gồm thức ăn đặc hoặc rắn, thêm 2 bữa phụ, tiếp tục cho bú mẹ.',
    waterMlPerDay: [250, 350],
    cutSize: 'Băm nhỏ, nấu mềm, cắt miếng vừa để bé tự cầm bốc.',
    schedule: {
      breastfed: [
        { time: '07:00', type: 'main', label: 'Bữa sáng' },
        { time: '09:30', type: 'snack', label: 'Bữa phụ sáng' },
        { time: '11:30', type: 'main', label: 'Bữa trưa' },
        { time: '15:00', type: 'snack', label: 'Bữa phụ chiều' },
        { time: '18:00', type: 'main', label: 'Bữa tối' },
      ],
      noBreastmilk: [
        { time: '07:00', type: 'main', label: 'Bữa sáng' },
        { time: '09:30', type: 'snack', label: 'Bữa phụ sáng' },
        { time: '11:30', type: 'main', label: 'Bữa trưa' },
        { time: '15:00', type: 'snack', label: 'Bữa phụ chiều' },
        { time: '18:00', type: 'main', label: 'Bữa tối' },
        { time: '20:00', type: 'snack', label: 'Bữa ăn thêm', extraForNoBreastmilk: true },
      ],
    },
    sources: common,
  },
  {
    id: 's19_23',
    label: '19–23 tháng',
    months: [19, 23],
    phase: 'Giai đoạn sau',
    chewing: 'Nhai thành thạo',
    development: 'Có đủ răng cửa, răng nanh, răng hàm nhỏ. Kỹ năng nhai, nghiền, nuốt thành thục hơn.',
    feeding:
      'Hướng dẫn luyện tập việc lấy và cắn thức ăn bằng răng cửa, ăn bốc bằng tay, ghi nhớ kích thước thức ăn vừa miệng; biết sử dụng cốc, muỗng, tự xúc ăn.',
    texture: 'Thức ăn có thể thái nhỏ, nấu mềm, đa dạng thực phẩm như thịt, cá, rau củ',
    foodForms:
      'Ăn cháo hạt, cơm nát, mì, nui mềm. Tập ăn như người lớn nhưng vẫn cần hạn chế gia vị, tránh món cứng.',
    mealVolumeMl: [180, 220],
    grainG: [25, 30],
    vegG: [20, 30],
    meatG: [20, 25],
    egg: 'whole',
    tofuG: [50, 55],
    fatMl: [3, 5],
    milkMlPerDay: [550, 600],
    mainMeals: 3,
    snacks: 2,
    frequencyText: 'Cho trẻ ăn 03 bữa ăn mỗi ngày gồm thức ăn đặc hoặc rắn, thêm 2 bữa phụ, tiếp tục cho bú mẹ.',
    waterMlPerDay: [250, 350],
    cutSize: 'Thái nhỏ, nấu mềm; mì cắt đoạn 2–3 cm; bánh mì bỏ vỏ cứng.',
    schedule: {
      breastfed: [
        { time: '07:00', type: 'main', label: 'Bữa sáng' },
        { time: '09:30', type: 'snack', label: 'Bữa phụ sáng' },
        { time: '11:30', type: 'main', label: 'Bữa trưa' },
        { time: '15:00', type: 'snack', label: 'Bữa phụ chiều' },
        { time: '18:00', type: 'main', label: 'Bữa tối' },
      ],
      noBreastmilk: [
        { time: '07:00', type: 'main', label: 'Bữa sáng' },
        { time: '09:30', type: 'snack', label: 'Bữa phụ sáng' },
        { time: '11:30', type: 'main', label: 'Bữa trưa' },
        { time: '15:00', type: 'snack', label: 'Bữa phụ chiều' },
        { time: '18:00', type: 'main', label: 'Bữa tối' },
        { time: '20:00', type: 'snack', label: 'Bữa ăn thêm', extraForNoBreastmilk: true },
      ],
    },
    sources: common,
  },
];

export const stageForMonths = (months: number): StageRule | null =>
  STAGES.find((s) => months >= s.months[0] && months <= s.months[1]) ?? null;

/** Quy tắc chung không phụ thuộc giai đoạn. */
export const GENERAL_RULES = {
  noBreastmilkExtra: {
    text: 'Trẻ không bú sữa mẹ từ 6–23 tháng tuổi: ngoài số bữa ăn trên, cho trẻ uống thêm 2–3 cốc sữa/ngày và ăn thêm 1–2 bữa/ngày.',
    source: S.frequency,
  },
  mealGapHours: {
    min: 2,
    max: 5,
    text: 'Khoảng cách giữa các bữa chính nên từ 3 đến 4 tiếng. Nếu các bữa quá sát nhau (<2 giờ), trẻ có thể bỏ ăn vì chưa tiêu hóa hết. Nếu cách quá xa (>5 giờ), trẻ dễ đói.',
    source: S.mealGap,
  },
  newFoodTrialDays: {
    days: 3,
    text: 'Tập cho trẻ ăn thực phẩm mới: có thể tập ăn riêng từng loại hoặc thêm một loại thực phẩm mới vào bột/cháo. Cho trẻ tập ăn trong khoảng vài ngày và chú ý đến các phản ứng dị ứng.',
    source: S.table8Notes,
  },
  minDiversity: {
    groups: 5,
    text: 'Chế độ ăn đa dạng tối thiểu: trẻ được ăn từ 5 nhóm thực phẩm trở lên trong 8 nhóm (bao gồm cả sữa mẹ).',
    source: S.mdd,
  },
} as const;
