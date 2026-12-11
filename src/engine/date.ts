/** Ngày dạng 'YYYY-MM-DD'. Mọi phép tính dùng UTC để tránh lệch múi giờ. */
export type ISODate = string;

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

export const parseISO = (s: ISODate): number => {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export const toISO = (ms: number): ISODate => new Date(ms).toISOString().slice(0, 10);

export const isValidISO = (s: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && toISO(parseISO(s)) === s;

export const todayISO = (): ISODate => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const addDays = (s: ISODate, n: number): ISODate => toISO(parseISO(s) + n * DAY);

/** Số ngày từ a đến b (b − a). */
export const diffDays = (a: ISODate, b: ISODate): number => Math.round((parseISO(b) - parseISO(a)) / DAY);

const daysInMonth = (y: number, m0: number) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate();

export const addMonths = (s: ISODate, n: number): ISODate => {
  const [y, m, d] = s.split('-').map(Number);
  const total = m - 1 + n;
  const ny = y + Math.floor(total / 12);
  const nm = ((total % 12) + 12) % 12;
  return `${ny}-${pad(nm + 1)}-${pad(Math.min(d, daysInMonth(ny, nm)))}`;
};

/** Tuổi tròn tháng và số ngày lẻ của bé vào ngày `date`. */
export const ageAt = (birth: ISODate, date: ISODate): { months: number; days: number } | null => {
  if (date < birth) return null;
  const [y1, m1] = birth.split('-').map(Number);
  const [y2, m2] = date.split('-').map(Number);
  let months = (y2 - y1) * 12 + (m2 - m1);
  while (months > 0 && addMonths(birth, months) > date) months--;
  return { months, days: diffDays(addMonths(birth, months), date) };
};

export const max = (a: ISODate, b: ISODate) => (a > b ? a : b);

/** Thứ Hai đầu tuần chứa ngày `s`. */
export const weekStart = (s: ISODate): ISODate => {
  const dow = new Date(parseISO(s)).getUTCDay(); // 0 = Chủ nhật
  return addDays(s, -((dow + 6) % 7));
};

export const monthStart = (s: ISODate): ISODate => `${s.slice(0, 7)}-01`;

export const monthLength = (s: ISODate): number => {
  const [y, m] = s.split('-').map(Number);
  return daysInMonth(y, m - 1);
};

const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const WEEKDAYS_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const weekdayVN = (s: ISODate, short = false) =>
  (short ? WEEKDAYS_SHORT : WEEKDAYS)[new Date(parseISO(s)).getUTCDay()];

export const formatVN = (s: ISODate) => {
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
};

export const formatShortVN = (s: ISODate) => {
  const [, m, d] = s.split('-');
  return `${d}/${m}`;
};

export const formatLongVN = (s: ISODate) => `${weekdayVN(s)}, ${formatVN(s)}`;

export const monthTitleVN = (s: ISODate) => `Tháng ${Number(s.slice(5, 7))}/${s.slice(0, 4)}`;

export const formatAge = (a: { months: number; days: number }) =>
  a.days ? `${a.months} tháng ${a.days} ngày` : `${a.months} tháng`;
