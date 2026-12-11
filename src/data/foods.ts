import { S, type SourceRef } from './document';
import type { StageId } from './stages';

/** 4 nhóm thực phẩm chính mỗi bữa cần có (Mục 3.1.1). */
export type MainGroup = 'carb' | 'protein' | 'fat' | 'veg';

/** 8 nhóm thực phẩm của chỉ số đa dạng tối thiểu MDD (Mục 6.2.2). */
export type MddGroup =
  | 'breastmilk'
  | 'grains'
  | 'legumes'
  | 'dairy'
  | 'flesh'
  | 'eggs'
  | 'vitA'
  | 'otherFV';

export type Allergen = 'milk' | 'egg' | 'peanut' | 'wheat' | 'soy' | 'fish' | 'shellfish';

export type FoodRole = 'grain' | 'protein' | 'veg' | 'fat' | 'fruit' | 'snack';

export type IconName =
  | 'rice'
  | 'noodle'
  | 'bread'
  | 'potato'
  | 'sweetPotato'
  | 'chicken'
  | 'meat'
  | 'liver'
  | 'fish'
  | 'shrimp'
  | 'egg'
  | 'tofu'
  | 'leaf'
  | 'carrot'
  | 'pumpkin'
  | 'broccoli'
  | 'gourd'
  | 'tomato'
  | 'banana'
  | 'fruit'
  | 'avocado'
  | 'oil'
  | 'yogurt'
  | 'cheese'
  | 'milk'
  | 'water';

export interface Food {
  id: string;
  name: string;
  /** Tên ngắn dùng để ghép tên món. */
  short: string;
  role: FoodRole;
  icon: IconName;
  mdd?: MddGroup;
  minMonth: number;
  allergens?: Allergen[];
  /** Hàng tương ứng trong Bảng 8 cho thực phẩm giàu đạm. */
  proteinRow?: 'meat' | 'egg' | 'tofu';
  /** Rau lá xanh thẫm / củ quả màu vàng, đỏ (ưu tiên theo Mục 3.1.1). */
  colorful?: boolean;
  /** Cách sơ chế, lấy từ tài liệu. */
  prep: string;
  prepSource: SourceRef;
  /** Món ăn kèm cơm nát cho trẻ từ 12 tháng. */
  withRice?: string;
  /** Chất béo không cần "tập thử" như thực phẩm mới. */
  noTrial?: boolean;
}

export const ALLERGEN_LABEL: Record<Allergen, string> = {
  milk: 'sữa',
  egg: 'trứng',
  peanut: 'lạc (đậu phộng)',
  wheat: 'lúa mì',
  soy: 'đậu nành',
  fish: 'cá',
  shellfish: 'động vật có vỏ',
};

export const MDD_LABEL: Record<MddGroup, string> = {
  breastmilk: 'Sữa mẹ',
  grains: 'Ngũ cốc, các loại củ',
  legumes: 'Các loại đậu và hạt',
  dairy: 'Sản phẩm từ sữa',
  flesh: 'Thịt, cá, gia cầm, nội tạng',
  eggs: 'Trứng',
  vitA: 'Rau quả giàu vitamin A',
  otherFV: 'Rau quả khác',
};

export const MDD_ORDER: MddGroup[] = [
  'breastmilk',
  'grains',
  'legumes',
  'dairy',
  'flesh',
  'eggs',
  'vitA',
  'otherFV',
];

export const MAIN_GROUP_LABEL: Record<MainGroup, string> = {
  carb: 'Chất bột đường',
  protein: 'Chất đạm',
  fat: 'Chất béo',
  veg: 'Rau và trái cây',
};

const meatPrep = 'Rửa sạch, lọc bỏ gân, xơ, băm hoặc xay nhỏ; nấu chín kỹ đến khi thịt không còn đỏ.';
const leafPrep =
  'Chỉ dùng phần lá, rửa dưới vòi nước chảy, luộc chín mềm (hoặc hấp), vắt ráo rồi nghiền/băm sao cho không còn thớ rau.';
const rootPrep = 'Gọt vỏ, bỏ hạt, rửa sạch, hấp hoặc luộc chín mềm với ít nước rồi nghiền hoặc cắt nhỏ.';

export const FOODS: Food[] = [
  // ---------- Ngũ cốc (chất bột đường) ----------
  {
    id: 'gao',
    name: 'Gạo / bột gạo',
    short: 'gạo',
    role: 'grain',
    icon: 'rice',
    mdd: 'grains',
    minMonth: 6,
    prep: 'Đong đủ lượng gạo/bột; có thể ngâm bột 15–30 phút trước khi nấu cho bột nở.',
    prepSource: S.cooking,
  },
  {
    id: 'mi_soi',
    name: 'Mì sợi',
    short: 'mì sợi',
    role: 'grain',
    icon: 'noodle',
    mdd: 'grains',
    minMonth: 12,
    allergens: ['wheat'],
    prep: 'Luộc mềm, cắt thành đoạn 2–3 cm. Không dùng mì ăn liền của người lớn.',
    prepSource: S.stage12to23,
  },
  {
    id: 'nui',
    name: 'Nui',
    short: 'nui',
    role: 'grain',
    icon: 'noodle',
    mdd: 'grains',
    minMonth: 12,
    allergens: ['wheat'],
    prep: 'Luộc thật mềm trước khi nấu cùng thức ăn khác.',
    prepSource: S.stage12to23,
  },

  // ---------- Thực phẩm giàu đạm ----------
  {
    id: 'thit_ga',
    name: 'Thịt gà (ức gà)',
    short: 'thịt gà',
    role: 'protein',
    icon: 'chicken',
    mdd: 'flesh',
    minMonth: 6,
    proteinRow: 'meat',
    prep: meatPrep,
    prepSource: S.cooking,
    withRice: 'gà hấp xé nhỏ',
  },
  {
    id: 'thit_lon',
    name: 'Thịt lợn nạc',
    short: 'thịt lợn',
    role: 'protein',
    icon: 'meat',
    mdd: 'flesh',
    minMonth: 6,
    proteinRow: 'meat',
    prep: meatPrep,
    prepSource: S.cooking,
    withRice: 'thịt lợn băm rim nhạt',
  },
  {
    id: 'thit_bo',
    name: 'Thịt bò',
    short: 'thịt bò',
    role: 'protein',
    icon: 'meat',
    mdd: 'flesh',
    minMonth: 6,
    proteinRow: 'meat',
    prep: meatPrep,
    prepSource: S.cooking,
    withRice: 'bò băm xào mềm',
  },
  {
    id: 'gan_ga',
    name: 'Gan gà',
    short: 'gan gà',
    role: 'protein',
    icon: 'liver',
    mdd: 'flesh',
    minMonth: 6,
    proteinRow: 'meat',
    prep: 'Rửa sạch, băm nhỏ, nấu chín kỹ bên trong.',
    prepSource: S.cooking,
    withRice: 'gan gà băm xào chín kỹ',
  },
  {
    id: 'ca_qua',
    name: 'Cá quả (cá lóc)',
    short: 'cá quả',
    role: 'protein',
    icon: 'fish',
    mdd: 'flesh',
    minMonth: 6,
    allergens: ['fish'],
    proteinRow: 'meat',
    prep: 'Dùng cá tươi, không ướp muối. Rửa sạch, luộc, bỏ da và xương, gỡ/xé nhỏ; có thể lấy nước luộc cá nấu bột.',
    prepSource: S.commonFoods,
    withRice: 'cá quả hấp gỡ xương',
  },
  {
    id: 'ca_hoi',
    name: 'Cá hồi',
    short: 'cá hồi',
    role: 'protein',
    icon: 'fish',
    mdd: 'flesh',
    minMonth: 6,
    allergens: ['fish'],
    proteinRow: 'meat',
    prep: 'Dùng cá tươi, không ướp muối. Rửa sạch, luộc hoặc hấp, bỏ da và xương, xé nhỏ.',
    prepSource: S.commonFoods,
    withRice: 'cá hồi hấp gỡ xương',
  },
  {
    id: 'tom',
    name: 'Tôm',
    short: 'tôm',
    role: 'protein',
    icon: 'shrimp',
    mdd: 'flesh',
    minMonth: 6,
    allergens: ['shellfish'],
    proteinRow: 'meat',
    prep: 'Bóc vỏ, lột chỉ đen, băm nhỏ, nấu chín kỹ.',
    prepSource: S.cooking,
    withRice: 'tôm hấp băm nhỏ',
  },
  {
    id: 'trung_ga',
    name: 'Trứng gà',
    short: 'trứng',
    role: 'protein',
    icon: 'egg',
    mdd: 'eggs',
    minMonth: 6,
    allergens: ['egg'],
    proteinRow: 'egg',
    prep: 'Rửa sạch vỏ. Trẻ dưới 12 tháng: tách bỏ lòng trắng, chỉ lấy lòng đỏ, quấy tan. Nấu chín hoàn toàn.',
    prepSource: S.cooking,
    withRice: 'trứng hấp',
  },
  {
    id: 'dau_phu',
    name: 'Đậu phụ',
    short: 'đậu phụ',
    role: 'protein',
    icon: 'tofu',
    mdd: 'legumes',
    minMonth: 9,
    allergens: ['soy'],
    proteinRow: 'tofu',
    prep: 'Hấp hoặc luộc chín, tán nhuyễn hoặc cắt hạt lựu nhỏ.',
    prepSource: S.stage6to8,
    withRice: 'đậu phụ hấp tán nhỏ',
  },

  // ---------- Rau, củ ----------
  {
    id: 'bi_do',
    name: 'Bí đỏ',
    short: 'bí đỏ',
    role: 'veg',
    icon: 'pumpkin',
    mdd: 'vitA',
    colorful: true,
    minMonth: 6,
    prep: rootPrep,
    prepSource: S.commonFoods,
  },
  {
    id: 'ca_rot',
    name: 'Cà rốt (nấu chín mềm)',
    short: 'cà rốt',
    role: 'veg',
    icon: 'carrot',
    mdd: 'vitA',
    colorful: true,
    minMonth: 6,
    prep: rootPrep + ' Không cho trẻ ăn cà rốt sống (nguy cơ hóc).',
    prepSource: S.commonFoods,
  },
  {
    id: 'rau_ngot',
    name: 'Rau ngót',
    short: 'rau ngót',
    role: 'veg',
    icon: 'leaf',
    mdd: 'vitA',
    colorful: true,
    minMonth: 6,
    prep: leafPrep,
    prepSource: S.commonFoods,
  },
  {
    id: 'mong_toi',
    name: 'Mồng tơi',
    short: 'mồng tơi',
    role: 'veg',
    icon: 'leaf',
    mdd: 'vitA',
    colorful: true,
    minMonth: 6,
    prep: leafPrep,
    prepSource: S.commonFoods,
  },
  {
    id: 'rau_den',
    name: 'Rau dền',
    short: 'rau dền',
    role: 'veg',
    icon: 'leaf',
    mdd: 'vitA',
    colorful: true,
    minMonth: 6,
    prep: leafPrep,
    prepSource: S.commonFoods,
  },
  {
    id: 'cai_bo_xoi',
    name: 'Cải bó xôi',
    short: 'cải bó xôi',
    role: 'veg',
    icon: 'leaf',
    mdd: 'vitA',
    colorful: true,
    minMonth: 6,
    prep: leafPrep,
    prepSource: S.commonFoods,
  },
  {
    id: 'rau_muong',
    name: 'Rau muống (phần lá)',
    short: 'rau muống',
    role: 'veg',
    icon: 'leaf',
    mdd: 'vitA',
    colorful: true,
    minMonth: 6,
    prep: leafPrep,
    prepSource: S.commonFoods,
  },
  {
    id: 'sup_lo_xanh',
    name: 'Súp lơ xanh',
    short: 'súp lơ xanh',
    role: 'veg',
    icon: 'broccoli',
    mdd: 'otherFV',
    minMonth: 6,
    prep: 'Rửa sạch, hấp chín mềm, nghiền hoặc băm nhỏ.',
    prepSource: S.methods,
  },
  {
    id: 'bi_xanh',
    name: 'Bí xanh',
    short: 'bí xanh',
    role: 'veg',
    icon: 'gourd',
    mdd: 'otherFV',
    minMonth: 6,
    prep: rootPrep,
    prepSource: S.commonFoods,
  },
  {
    id: 'su_su',
    name: 'Su su',
    short: 'su su',
    role: 'veg',
    icon: 'gourd',
    mdd: 'otherFV',
    minMonth: 6,
    prep: rootPrep,
    prepSource: S.commonFoods,
  },
  {
    id: 'ca_chua',
    name: 'Cà chua (bỏ vỏ, bỏ hạt)',
    short: 'cà chua',
    role: 'veg',
    icon: 'tomato',
    mdd: 'otherFV',
    minMonth: 9,
    prep: 'Chần qua nước sôi, bóc vỏ, bỏ hạt, băm nhỏ. Không dùng cà chua bi nguyên quả (nguy cơ hóc).',
    prepSource: S.stage12to23,
  },

  // ---------- Chất béo ----------
  {
    id: 'dau_an',
    name: 'Dầu ăn thực vật',
    short: 'dầu ăn',
    role: 'fat',
    icon: 'oil',
    minMonth: 6,
    noTrial: true,
    prep: 'Cho vào bột/cháo khi thức ăn đã chín, quấy đều.',
    prepSource: S.cooking,
  },
  {
    id: 'dau_gac',
    name: 'Dầu gấc',
    short: 'dầu gấc',
    role: 'fat',
    icon: 'oil',
    minMonth: 6,
    noTrial: true,
    prep: 'Cho vào bột/cháo khi thức ăn đã chín, quấy đều.',
    prepSource: S.cooking,
  },
  {
    id: 'mo_lon',
    name: 'Mỡ lợn',
    short: 'mỡ',
    role: 'fat',
    icon: 'oil',
    minMonth: 6,
    noTrial: true,
    prep: 'Cho vào bột/cháo khi thức ăn đã chín, quấy đều.',
    prepSource: S.cooking,
  },
  {
    id: 'dau_oliu',
    name: 'Dầu ô liu',
    short: 'dầu ô liu',
    role: 'fat',
    icon: 'oil',
    minMonth: 6,
    noTrial: true,
    prep: 'Cho vào bột/cháo khi thức ăn đã chín, quấy đều.',
    prepSource: S.cooking,
  },

  // ---------- Trái cây ----------
  {
    id: 'chuoi',
    name: 'Chuối chín',
    short: 'chuối',
    role: 'fruit',
    icon: 'banana',
    mdd: 'otherFV',
    minMonth: 7,
    prep: 'Giai đoạn đầu nghiền/băm nhỏ; từ khoảng 9 tháng cắt miếng vừa tay để bé tự cầm.',
    prepSource: S.commonFoods,
  },
  {
    id: 'du_du',
    name: 'Đu đủ chín',
    short: 'đu đủ',
    role: 'fruit',
    icon: 'fruit',
    mdd: 'vitA',
    colorful: true,
    minMonth: 7,
    prep: 'Bỏ vỏ, bỏ hạt. Giai đoạn đầu nghiền nhỏ; từ khoảng 9 tháng cắt miếng vừa tay.',
    prepSource: S.commonFoods,
  },
  {
    id: 'xoai',
    name: 'Xoài chín',
    short: 'xoài',
    role: 'fruit',
    icon: 'fruit',
    mdd: 'vitA',
    colorful: true,
    minMonth: 7,
    prep: 'Bỏ vỏ, bỏ hạt. Giai đoạn đầu nghiền nhỏ; từ khoảng 9 tháng cắt miếng vừa tay.',
    prepSource: S.commonFoods,
  },
  {
    id: 'bo',
    name: 'Quả bơ',
    short: 'bơ',
    role: 'fruit',
    icon: 'avocado',
    mdd: 'otherFV',
    minMonth: 7,
    prep: 'Chọn quả chín mềm, nghiền nhuyễn hoặc cắt miếng vừa tay.',
    prepSource: S.commonFoods,
  },
  {
    id: 'thanh_long',
    name: 'Thanh long',
    short: 'thanh long',
    role: 'fruit',
    icon: 'fruit',
    mdd: 'otherFV',
    minMonth: 7,
    prep: 'Bỏ vỏ, nghiền hoặc cắt miếng nhỏ vừa tay.',
    prepSource: S.commonFoods,
  },
  {
    id: 'tao_hap',
    name: 'Táo hấp mềm',
    short: 'táo hấp',
    role: 'fruit',
    icon: 'fruit',
    mdd: 'otherFV',
    minMonth: 7,
    prep: 'Gọt vỏ, bỏ lõi, hấp mềm rồi nghiền hoặc cắt miếng. Không cho trẻ nhỏ ăn táo sống cứng.',
    prepSource: S.stage12to23,
  },
  {
    id: 'dua_hau',
    name: 'Dưa hấu (bỏ hạt)',
    short: 'dưa hấu',
    role: 'fruit',
    icon: 'fruit',
    mdd: 'otherFV',
    minMonth: 9,
    prep: 'Bỏ hết hạt, cắt miếng vừa tay.',
    prepSource: S.commonFoods,
  },

  // ---------- Món cho bữa phụ ----------
  {
    id: 'sua_chua',
    name: 'Sữa chua không đường',
    short: 'sữa chua',
    role: 'snack',
    icon: 'yogurt',
    mdd: 'dairy',
    minMonth: 9,
    allergens: ['milk'],
    prep: 'Chọn loại không đường; hạn chế sữa có đường hoặc có hương vị nhân tạo.',
    prepSource: S.breastfeeding,
  },
  {
    id: 'pho_mai',
    name: 'Phô mai',
    short: 'phô mai',
    role: 'snack',
    icon: 'cheese',
    mdd: 'dairy',
    minMonth: 9,
    allergens: ['milk'],
    prep: 'Cắt miếng nhỏ hoặc trộn vào cháo.',
    prepSource: S.snacks,
  },
  {
    id: 'khoai_lang',
    name: 'Khoai lang hấp',
    short: 'khoai lang',
    role: 'snack',
    icon: 'sweetPotato',
    mdd: 'grains',
    minMonth: 9,
    prep: 'Gọt vỏ, cắt thành hình dễ cầm nắm, hấp/luộc chín mềm.',
    prepSource: S.commonFoods,
  },
  {
    id: 'khoai_tay',
    name: 'Khoai tây hấp',
    short: 'khoai tây',
    role: 'snack',
    icon: 'potato',
    mdd: 'grains',
    minMonth: 9,
    prep: 'Gọt vỏ, cắt thành hình dễ cầm nắm, hấp/luộc chín mềm.',
    prepSource: S.commonFoods,
  },
  {
    id: 'banh_mi',
    name: 'Bánh mì (bỏ vỏ cứng)',
    short: 'bánh mì',
    role: 'snack',
    icon: 'bread',
    mdd: 'grains',
    minMonth: 12,
    allergens: ['wheat'],
    prep: 'Cắt lát, bỏ phần vỏ cứng để trẻ dễ cầm nắm.',
    prepSource: S.stage12to23,
  },
];

export const FOOD_BY_ID: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]));
export const food = (id: string): Food => {
  const f = FOOD_BY_ID[id];
  if (!f) throw new Error(`Unknown food ${id}`);
  return f;
};

/** Kiểu chế biến món nền (chất bột đường) theo giai đoạn – Bảng 8 và Mục 4.2.1, 4.3. */
export interface BaseForm {
  id: string;
  name: string;
  grainId: string;
  stages: StageId[];
  /** Món ăn kiểu "cơm + thức ăn" thay vì nấu chung một nồi. */
  separateDishes?: boolean;
  steps: string[];
  source: SourceRef;
}

export const BASE_FORMS: BaseForm[] = [
  {
    id: 'bot_gao',
    name: 'Bột gạo',
    grainId: 'gao',
    stages: ['s6', 's7_8'],
    steps: [
      'Cho bột và nước vào nồi, quấy đều cho bột tan, đặt lên bếp quấy nhẹ đến khi sôi; đậy vung, đun nhỏ lửa 5 phút.',
    ],
    source: S.cooking,
  },
  {
    id: 'chao_ray',
    name: 'Cháo rây',
    grainId: 'gao',
    stages: ['s7_8'],
    steps: ['Nấu cháo thật nhừ rồi rây/nghiền nhuyễn.'],
    source: S.table8,
  },
  {
    id: 'chao_hat',
    name: 'Cháo hạt',
    grainId: 'gao',
    stages: ['s9_11', 's12_18', 's19_23'],
    steps: ['Nấu chín cháo trắng (cháo nguyên hạt), nấu nhừ.'],
    source: S.cooking,
  },
  {
    id: 'com_nat',
    name: 'Cơm nát',
    grainId: 'gao',
    stages: ['s12_18', 's19_23'],
    separateDishes: true,
    steps: [
      'Nấu cơm nhiều nước hơn bình thường cho nát. Nếu lấy cơm của người lớn còn cứng, thêm chút nước nóng rồi hâm lại.',
    ],
    source: S.stage12to23,
  },
  {
    id: 'mi_mem',
    name: 'Mì sợi mềm',
    grainId: 'mi_soi',
    stages: ['s12_18', 's19_23'],
    steps: ['Luộc mì thật mềm, cắt đoạn 2–3 cm (không dùng mì ăn liền của người lớn).'],
    source: S.stage12to23,
  },
  {
    id: 'nui_mem',
    name: 'Nui mềm',
    grainId: 'nui',
    stages: ['s12_18', 's19_23'],
    steps: ['Luộc nui thật mềm.'],
    source: S.stage12to23,
  },
];

/** Thực phẩm trang KHÔNG đưa vào thực đơn vì nguy cơ hóc, nghẹn (Mục 3.2.4 và 4.3.3). */
export const CHOKING_HAZARDS = {
  items: [
    'Các loại hạt, lạc (đậu phộng) nguyên hạt',
    'Quả tròn trơn như nho, cà chua bi',
    'Củ quả cứng như cà rốt sống',
    'Thức ăn đặc, mịn và dính như món nấu từ bột gạo nếp',
  ],
  sources: [S.texture, S.stage12to23],
};
