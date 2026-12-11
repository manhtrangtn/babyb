/**
 * Tài liệu gốc mà toàn bộ quy tắc của trang dựa vào.
 * Số trang là số in ở đầu mỗi trang của phần Hướng dẫn (không phải số trang của file PDF).
 */
export const SOURCE_DOC = {
  title: 'Hướng dẫn ăn bổ sung cho trẻ em từ 6 tháng tuổi đến 23 tháng tuổi',
  decision: 'Quyết định số 318/QĐ-BYT ngày 30/01/2026 của Bộ Y tế',
  shortName: 'QĐ 318/QĐ-BYT',
  issuer: 'Bộ Y tế (Viện Dinh dưỡng biên soạn)',
} as const;

/** Một trích dẫn: vị trí trong tài liệu + số trang, hoặc một nguồn ngoài tài liệu. */
export interface SourceRef {
  /** Ví dụ: "Bảng 8", "Mục 3.2.2" */
  where: string;
  /** Ví dụ: "tr. 38"; để trống với nguồn ngoài. */
  page: string;
  /** Nguồn ngoài tài liệu của Bộ Y tế (dùng khi tài liệu không có con số cần thiết). */
  external?: { org: string; url: string };
}

export const src = (where: string, page: number | string): SourceRef => ({
  where,
  page: `tr. ${page}`,
});

/** Các trích dẫn dùng lặp lại nhiều nơi. */
export const S = {
  principles: src('Mục II.1 – Nguyên tắc cho trẻ ăn bổ sung', 3),
  diverse: src('Mục 3.1.1 – Chế độ ăn đa dạng', 12),
  energyDensity: src('Mục 3.1.2 – Đậm độ năng lượng', 12),
  animalVeg: src('Mục 3.1.3 – Thức ăn nguồn động vật, rau và trái cây hằng ngày', 13),
  avoidJunk: src('Mục 3.1.6 – Tránh thực phẩm nhiều đường, muối, chất béo chuyển hóa', 13),
  noSugar: src('Mục 3.1.7 – Tránh thêm đường vào thức ăn/nước uống', 14),
  breastfeeding: src('Mục 3.1.8 – Tiếp tục cho trẻ bú mẹ', 14),
  water: src('Mục 3.1.9 – Cung cấp nước', '14–15'),
  timing: src('Mục 3.2.1 – Thời điểm ăn bổ sung', 15),
  frequency: src('Mục 3.2.2 – Tần suất ăn bổ sung', 16),
  mealGap: src('Mục 3.2.2 – Khoảng cách giữa các bữa', 16),
  snacks: src('Mục 3.2.2 – Bữa phụ', 16),
  amount: src('Mục 3.2.3 – Số lượng thức ăn bổ sung', 16),
  texture: src('Mục 3.2.4 – Độ đặc và độ thô', 17),
  responsive: src('Mục 3.2.5 – Ăn bổ sung dựa vào đáp ứng của trẻ', 17),
  sick: src('Mục 3.2.6 – Ăn bổ sung khi trẻ bị bệnh', 18),
  safety: src('Mục 4.1 – An toàn thực phẩm', '19–25'),
  storage: src('Mục 4.1 – Giữ thực phẩm ở nhiệt độ an toàn', 20),
  fridge: src('Mục 4.1 – Bảo quản thực phẩm trong tủ lạnh', 25),
  cooking: src('Mục 4.2.1 – Hướng dẫn cách nấu bột, cháo', '25–26'),
  methods: src('Mục 4.2.2 – Các phương pháp chế biến', '27–28'),
  commonFoods: src('Mục 4.2.2 – Cách chế biến một số thực phẩm thông dụng', 28),
  stage6to8: src('Mục 4.3.1 – Giai đoạn 6–8 tháng', 28),
  stage9to11: src('Mục 4.3.2 – Giai đoạn 9–11 tháng', 28),
  stage12to23: src('Mục 4.3.3 – Giai đoạn 12–23 tháng', 29),
  allergy: src('Mục 5.4.2 – Dị ứng thức ăn', 34),
  nonBreastfed: src('Mục 3.1.8 – Đối với trẻ không được bú mẹ', 14),
  milkChoice: src('Mục 4.1.2 – Nhóm sữa và các chế phẩm từ sữa', 22),
  sodiumNeed: src('Bảng 4 – Nhu cầu vi chất, natri 600 mg/ngày', 6),
  packagedSalt: src('Mục 4.1.2 – Hàm lượng natri của thức ăn đóng gói', 23),
  seasonLight: src('Mục 5.2 – Chỉ nêm nhạt khi bắt đầu dùng gia vị', 30),
  saltHabit: src('Mục 5.3 – Nêm gia vị quá sớm hoặc quá nhiều', 31),
  stopOnReaction: src('Mục 4.1.2 – Theo dõi phản ứng khi thử sản phẩm mới', 23),
  observe: src('Mục 5.1 – Theo dõi phản ứng của trẻ', 30),
  persist: src('Mục 5.3 – Kiên nhẫn khi giới thiệu món mới (8–15 lần)', 32),
  table8: src('Bảng 8 – Các giai đoạn ăn bổ sung', 37),
  table8Amounts: src('Bảng 8 – Lượng thực phẩm mỗi bữa', 38),
  table8Notes: src('Bảng 8 – Lưu ý', 38),
  mdd: src('Mục 6.2.2 – Chỉ số đa dạng tối thiểu (MDD), 8 nhóm thực phẩm', 39),
  mmf: src('Mục 6.2.2 – Số lần ăn tối thiểu (MMF)', 40),
} as const;

export const formatSource = (s: SourceRef) => `${s.where}, ${s.page}`;

/** Nguồn ngoài tài liệu: chỉ dùng khi tài liệu không có con số, và luôn ghi rõ là nguồn ngoài. */
export const EXT = {
  nhsSalt: {
    where: 'NHS (Anh) – giới hạn muối cho trẻ: dưới 1 tuổi dưới 1 g/ngày, 1–3 tuổi tối đa 2 g/ngày',
    page: '',
    external: { org: 'NHS (Anh)', url: 'https://www.nhs.uk/live-well/eat-well/food-types/salt-nutrition/' },
  },
} satisfies Record<string, SourceRef>;
