import type { ReactNode } from 'react';
import type { IconName } from '../data/foods';

/**
 * Bộ icon thực phẩm vẽ tay, phong cách "duotone": nền màu pastel + nét nâu bo tròn.
 * Tất cả nằm trong khung 48×48.
 */
const INK = '#5B4636';

const stroke = {
  stroke: INK,
  strokeWidth: 2.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Màu nền riêng cho từng thực phẩm (nếu khác màu mặc định của icon). */
export const FOOD_TINT: Record<string, string> = {
  du_du: '#FFB27A',
  xoai: '#FFD166',
  thanh_long: '#FF9EC4',
  tao_hap: '#FF9B8F',
  dua_hau: '#FF8A8A',
  thit_bo: '#E58C7A',
  ca_hoi: '#FFAE8C',
  dau_gac: '#FF9F80',
  mo_lon: '#FFF4D6',
  su_su: '#C8EFA8',
};

const DEFAULT_TINT: Record<IconName, string> = {
  rice: '#FFF1B8',
  noodle: '#FFE6A3',
  bread: '#F6CF94',
  potato: '#EFD3A0',
  sweetPotato: '#D7A6E8',
  chicken: '#FFC9A8',
  meat: '#F7A99A',
  liver: '#C9767A',
  fish: '#BFE3FF',
  shrimp: '#FFB59E',
  egg: '#FFFFFF',
  tofu: '#FFF8E6',
  leaf: '#9FDDB2',
  carrot: '#FFAA66',
  pumpkin: '#FFBE5C',
  broccoli: '#8FD19E',
  gourd: '#B9E6A0',
  tomato: '#FF8E80',
  banana: '#FFE37A',
  fruit: '#FFB27A',
  avocado: '#B5DC8A',
  oil: '#FFE08A',
  yogurt: '#F4F1FF',
  cheese: '#FFE08A',
  milk: '#FFFFFF',
  water: '#CDE8FF',
};

const shapes = (tint: string): Record<IconName, ReactNode> => ({
  rice: (
    <>
      <path d="M13 25c0-6.5 5-10.5 11-10.5S35 18.5 35 25" fill="#FFFFFF" {...stroke} />
      <path d="M8 25h32c0 8.5-7 14-16 14S8 33.5 8 25Z" fill={tint} {...stroke} />
      <path d="M20 19.5l1.5 1M26 18l1.5 1M23 22.5l1.5 1M29.5 21.5l1 1" {...stroke} strokeWidth={2} />
    </>
  ),
  noodle: (
    <>
      <path d="M30 6l-6 18M37 8l-9 16" {...stroke} />
      <path d="M8 25h32c0 8.5-7 14-16 14S8 33.5 8 25Z" fill={tint} {...stroke} />
      <path d="M13 25c2-3 4 3 6 0s4 3 6 0 4 3 6 0 3 3 4 0" fill="none" {...stroke} strokeWidth={2} />
    </>
  ),
  bread: (
    <path
      d="M13 38V24c-3-1-5-3.5-5-6.5C8 12.5 13 10 18 10h12c5 0 10 2.5 10 7.5 0 3-2 5.5-5 6.5v14a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2Z"
      fill={tint}
      {...stroke}
    />
  ),
  potato: (
    <>
      <path d="M10 27c-1-9 6-16 15-16s14 6 13 13-7 14-15 14S11 34 10 27Z" fill={tint} {...stroke} />
      <path d="M19 21h.01M28 19h.01M30 28h.01M20 30h.01" {...stroke} strokeWidth={3.2} />
    </>
  ),
  sweetPotato: (
    <>
      <path d="M8 31c2-9 12-18 23-20 6-1 9 2 8 7-2 9-13 18-24 19-5 .5-8-2-7-6Z" fill={tint} {...stroke} />
      <path d="M39 12l3-3M8 37l-3 3" {...stroke} />
    </>
  ),
  chicken: (
    <>
      <path d="M27 21l9 9" {...stroke} strokeWidth={5} stroke={INK} />
      <path d="M27 21l9 9" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx="37.5" cy="31.5" r="2.6" fill="#FFFFFF" {...stroke} />
      <circle cx="33.5" cy="35.5" r="2.6" fill="#FFFFFF" {...stroke} />
      <path d="M11 13c4-5 13-5 17 0s3 12-2 14-9 3-13 0-6-9-2-14Z" fill={tint} {...stroke} />
    </>
  ),
  meat: (
    <>
      <path d="M9 24C9 15 16 9 26 9s14 6 13 14-8 15-17 15S9 33 9 24Z" fill={tint} {...stroke} />
      <path d="M17 23c2-4 6-6 10-5" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
      <circle cx="29" cy="27" r="3" fill="#FFFFFF" {...stroke} strokeWidth={2} />
    </>
  ),
  liver: (
    <>
      <path d="M8 22c0-7 6-11 14-10 3 .5 5 2 8 2 5 0 10 2 10 8 0 9-9 15-19 15-8 0-13-6-13-15Z" fill={tint} {...stroke} />
      <path d="M22 13c1 5 0 10-3 14" fill="none" {...stroke} strokeWidth={2} />
    </>
  ),
  fish: (
    <>
      <path d="M6 24c5-8 13-11 21-11 6 0 10 4 12 11-2 7-6 11-12 11-8 0-16-3-21-11Z" fill={tint} {...stroke} />
      <path d="M39 24l5-7v14l-5-7Z" fill={tint} {...stroke} />
      <circle cx="15" cy="22" r="1.8" fill={INK} />
      <path d="M24 17c2 4 2 10 0 14" fill="none" {...stroke} strokeWidth={2} />
    </>
  ),
  shrimp: (
    <>
      <path d="M36 14C33 8 24 7 17 10S6 21 9 29s12 11 19 9c-6-2-8-6-6-10s8-4 11-1c3-4 5-9 3-13Z" fill={tint} {...stroke} />
      <path d="M17 12c3 3 4 7 3 11M11 19c4 1 7 4 8 8" fill="none" {...stroke} strokeWidth={2} />
      <path d="M36 14c3-2 6-2 8 0M35 12c1-3 4-5 7-5" fill="none" {...stroke} strokeWidth={2} />
      <circle cx="31" cy="15" r="1.5" fill={INK} />
    </>
  ),
  egg: (
    <>
      <path d="M24 6c-8 0-14 12-14 20 0 8 6 15 14 15s14-7 14-15C38 18 32 6 24 6Z" fill={tint} {...stroke} />
      <circle cx="24" cy="27" r="7" fill="#FFC93C" {...stroke} />
      <path d="M21 25a3 3 0 0 1 3-2" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  tofu: (
    <>
      <path d="M8 17l16-8 16 8-16 8-16-8Z" fill="#FFFFFF" {...stroke} />
      <path d="M8 17v14l16 8V25L8 17Z" fill={tint} {...stroke} />
      <path d="M40 17v14l-16 8V25l16-8Z" fill="#F3E7C7" {...stroke} />
    </>
  ),
  leaf: (
    <>
      <path d="M9 39C8 22 18 9 39 8c1 21-12 31-30 31Z" fill={tint} {...stroke} />
      <path d="M9 39C17 30 24 23 32 15M19 29l-1-7M25 23l6 1" fill="none" {...stroke} strokeWidth={2} />
    </>
  ),
  carrot: (
    <>
      <path d="M30 18c-5-4-11-1-14 5L8 40l17-8c6-3 9-9 5-14Z" fill={tint} {...stroke} />
      <path d="M30 18c1-5 4-8 9-9M30 18c3-1 7-1 10 2M30 18c0-4-1-8-4-11" fill="none" stroke="#4CAF6A" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M18 25l3 2M14 32l3 2" {...stroke} strokeWidth={2} />
    </>
  ),
  pumpkin: (
    <>
      <path d="M24 14c-3-3-12-3-15 4s-2 16 4 19 8 1 11 1 5 2 11-1 7-12 4-19-12-7-15-4Z" fill={tint} {...stroke} />
      <path d="M24 14c-4 6-4 18 0 24M24 14c4 6 4 18 0 24" fill="none" {...stroke} strokeWidth={2} />
      <path d="M24 14c0-4 1-6 4-8" fill="none" stroke="#4CAF6A" strokeWidth={2.8} strokeLinecap="round" />
    </>
  ),
  broccoli: (
    <>
      <path d="M20 26l-2 14h12l-2-14" fill="#C8EFA8" {...stroke} />
      <path d="M14 27a6 6 0 0 1-1-11 7 7 0 0 1 11-7 7 7 0 0 1 11 6 6 6 0 0 1-1 12H14Z" fill={tint} {...stroke} />
    </>
  ),
  gourd: (
    <>
      <path d="M14 10c5-2 9 1 11 6l9 14c3 5 1 10-4 11s-10-1-12-6l-7-15c-2-4-1-8 3-10Z" fill={tint} {...stroke} />
      <path d="M14 10c-2-2-4-3-6-2" fill="none" stroke="#4CAF6A" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M22 22l5 9" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  tomato: (
    <>
      <circle cx="24" cy="27" r="13" fill={tint} {...stroke} />
      <path d="M24 14l-5-3 2 5-6 1 6 2M24 14l5-3-2 5 6 1-6 2M24 14v-4" fill="#7BC67E" stroke="#3E8E58" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  banana: (
    <>
      <path d="M9 21c2 11 11 18 22 17 5-.5 9-3 10-6-6 2-13 1-19-3S12 19 12 14c-2 1-3 4-3 7Z" fill={tint} {...stroke} />
      <path d="M12 14l-1-4" {...stroke} />
    </>
  ),
  fruit: (
    <>
      <path d="M24 14c-3-3-13-3-14 7s5 18 10 18c2 0 3-1 4-1s2 1 4 1c5 0 11-8 10-18s-11-10-14-7Z" fill={tint} {...stroke} />
      <path d="M24 14c0-3 1-6 3-8" fill="none" {...stroke} />
      <path d="M27 10c3-3 7-3 9-1-2 3-6 4-9 1Z" fill="#7BC67E" stroke="#3E8E58" strokeWidth={2} strokeLinejoin="round" />
      <path d="M15 22a4 4 0 0 1 3-4" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
    </>
  ),
  avocado: (
    <>
      <path d="M24 6c-6 0-8 7-10 12s-6 8-6 13c0 6 7 11 16 11s16-5 16-11c0-5-4-8-6-13S30 6 24 6Z" fill={tint} {...stroke} />
      <circle cx="24" cy="30" r="6" fill="#B07A4F" {...stroke} />
    </>
  ),
  oil: (
    <>
      <path d="M24 6c5 8 12 14 12 22a12 12 0 0 1-24 0c0-8 7-14 12-22Z" fill={tint} {...stroke} />
      <path d="M18 29a6 6 0 0 0 5 6" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  yogurt: (
    <>
      <path d="M11 17h26l-3 21a3 3 0 0 1-3 2H17a3 3 0 0 1-3-2l-3-21Z" fill={tint} {...stroke} />
      <path d="M9 13h30v4H9z" fill="#BFE3FF" {...stroke} />
      <path d="M17 26c2 2 5 2 7 0s5-2 7 0" fill="none" {...stroke} strokeWidth={2} />
    </>
  ),
  cheese: (
    <>
      <path d="M7 31l25-18 9 6v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-2Z" fill={tint} {...stroke} />
      <path d="M7 31h34" {...stroke} />
      <circle cx="17" cy="27" r="1.8" fill="#FFFFFF" {...stroke} strokeWidth={1.8} />
      <circle cx="31" cy="25" r="2.2" fill="#FFFFFF" {...stroke} strokeWidth={1.8} />
      <circle cx="25" cy="31" r="1.4" fill={INK} />
    </>
  ),
  milk: (
    <>
      <path d="M19 6h10v5l4 6v20a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V17l4-6V6Z" fill={tint} {...stroke} />
      <path d="M15 24h18" {...stroke} />
      <path d="M15 24h18v13a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V24Z" fill="#CDE8FF" {...stroke} />
    </>
  ),
  water: (
    <>
      <path d="M24 6c5 8 12 14 12 22a12 12 0 0 1-24 0c0-8 7-14 12-22Z" fill={tint} {...stroke} />
      <path d="M18 29a6 6 0 0 0 5 6" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
});

interface Props {
  name: IconName;
  foodId?: string;
  size?: number;
  title?: string;
  className?: string;
}

export function FoodIcon({ name, foodId, size = 28, title, className }: Props) {
  const tint = (foodId && FOOD_TINT[foodId]) || DEFAULT_TINT[name];
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {shapes(tint)[name]}
    </svg>
  );
}
