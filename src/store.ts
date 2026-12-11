import { useCallback, useEffect, useMemo, useState } from 'react';
import { FOODS } from './data/foods';
import { stageForMonths } from './data/stages';
import { ageAt, todayISO, type ISODate } from './engine/date';
import { Planner, emptyJournal, type Journal, type Profile } from './engine/planner';
import { normalizeProfile } from './backup';

const KEY = 'be-an-ngon.profile.v1';

const load = (): Profile | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalizeProfile(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

export const newSeed = () => Math.floor(Math.random() * 1_000_000_000);

/**
 * Thực phẩm coi như bé đã ăn quen khi bố mẹ chọn "bé đã ăn dặm một thời gian":
 * mọi thực phẩm hợp tuổi, trừ nhóm hay gây dị ứng (vẫn tập từng loại một).
 */
export const defaultTried = (birthDate: ISODate, date: ISODate = todayISO()) => {
  const age = ageAt(birthDate, date);
  const months = age?.months ?? 0;
  const stage = stageForMonths(months);
  return FOODS.filter(
    (f) =>
      !f.noTrial &&
      !f.allergens?.length &&
      f.minMonth <= months &&
      !(f.proteinRow === 'tofu' && !stage?.tofuG),
  ).map((f) => f.id);
};

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(load);

  useEffect(() => {
    if (profile) localStorage.setItem(KEY, JSON.stringify(profile));
    else localStorage.removeItem(KEY);
  }, [profile]);

  const update = useCallback((patch: Partial<Profile>) => {
    setProfile((p) => (p ? { ...p, ...patch } : p));
  }, []);

  /** Sửa nhật ký: nhận bản hiện tại, trả bản mới. */
  const updateJournal = useCallback((fn: (j: Journal) => Journal) => {
    setProfile((p) => (p ? { ...p, journal: fn(p.journal ?? emptyJournal()) } : p));
  }, []);

  const planner = useMemo(() => (profile ? new Planner(profile) : null), [profile]);

  return { profile, setProfile, update, updateJournal, planner };
}
