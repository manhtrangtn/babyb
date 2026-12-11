import {
  BookOpen,
  Calendar,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  NotebookPen,
  Printer,
  ShoppingBasket,
  UserRound,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { ImportPrompt } from './components/ImportPrompt';
import { InstallHint } from './components/InstallHint';
import { decodeShare, mergeProfiles } from './backup';
import type { Profile } from './engine/planner';
import { Mascot } from './components/Mascot';
import { SOURCE_DOC } from './data/document';
import {
  addDays,
  addMonths,
  ageAt,
  formatAge,
  formatLongVN,
  formatShortVN,
  monthStart,
  monthTitleVN,
  todayISO,
  weekStart,
  type ISODate,
} from './engine/date';
import { stageForMonths } from './data/stages';
import { useProfile } from './store';
import { BasisView } from './views/BasisView';
import { DayView } from './views/DayView';
import { JournalView } from './views/JournalView';
import { MonthView } from './views/MonthView';
import { ProfileView } from './views/ProfileView';
import { ShoppingView } from './views/ShoppingView';
import { WeekView } from './views/WeekView';

type Tab = 'day' | 'week' | 'month' | 'shop' | 'log' | 'basis' | 'profile';

const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: 'day', label: 'Ngày', icon: <CalendarDays size={18} /> },
  { id: 'week', label: 'Tuần', icon: <CalendarRange size={18} /> },
  { id: 'month', label: 'Tháng', icon: <Calendar size={18} /> },
  { id: 'shop', label: 'Đi chợ', icon: <ShoppingBasket size={18} /> },
  { id: 'log', label: 'Nhật ký', icon: <NotebookPen size={18} /> },
  { id: 'basis', label: 'Cơ sở & cách tính', icon: <BookOpen size={18} /> },
  { id: 'profile', label: 'Hồ sơ', icon: <UserRound size={18} /> },
];

const readHash = (): Tab => {
  const h = location.hash.slice(1) as Tab;
  return TABS.some((t) => t.id === h) ? h : 'day';
};

export default function App() {
  const { profile, setProfile, update, updateJournal, planner } = useProfile();
  const [tab, setTab] = useState<Tab>(readHash);
  const [date, setDate] = useState<ISODate>(todayISO());
  const [incoming, setIncoming] = useState<Profile | null>(null);

  useEffect(() => {
    // Link chia sẻ: #nhan=<mã>
    const readShare = () => {
      if (!location.hash.startsWith('#nhan=')) return;
      const h = location.hash;
      history.replaceState(null, '', location.pathname + location.search);
      decodeShare(h).then((p) => {
        if (p) {
          setIncoming(p);
          window.scrollTo({ top: 0 });
        } else alert('Link chia sẻ không đúng hoặc bị thiếu. Hãy nhờ người gửi tạo lại link.');
      });
    };
    readShare();
    const on = () => {
      readShare();
      setTab(readHash());
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (t: Tab) => {
    location.hash = t;
    setTab(t);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const askImport = (p: Profile) => {
    setIncoming(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const importPrompt = incoming && (
    <ImportPrompt
      incoming={incoming}
      local={profile}
      onAccept={() => {
        setProfile(mergeProfiles(profile, incoming));
        setIncoming(null);
        setDate(todayISO());
        go('day');
      }}
      onCancel={() => setIncoming(null)}
    />
  );

  if (!profile || !planner) {
    return (
      <Shell>
        {importPrompt}
        <ProfileView
          onImport={askImport}
          profile={null}
          onSave={(p) => {
            setProfile(p);
            const start = p.startDate > todayISO() ? p.startDate : todayISO();
            const six = addMonths(p.birthDate, 6);
            setDate(six > start ? six : start);
            go('day');
          }}
        />
      </Shell>
    );
  }

  const age = ageAt(profile.birthDate, date);
  const stage = age ? stageForMonths(age.months) : null;
  const todayAge = ageAt(profile.birthDate, todayISO());

  const openDay = (d: ISODate) => {
    setDate(d);
    go('day');
  };
  const onSwap = (d: ISODate, i: number) => {
    const key = `${d}#${i}`;
    update({ swaps: { ...profile.swaps, [key]: (profile.swaps[key] ?? 0) + 1 } });
  };

  const ws = weekStart(date);
  let nav: { label: string; prev: () => void; next: () => void } | null = null;
  if (tab === 'day') nav = { label: formatLongVN(date), prev: () => setDate(addDays(date, -1)), next: () => setDate(addDays(date, 1)) };
  if (tab === 'week' || tab === 'shop')
    nav = {
      label: `Tuần ${formatShortVN(ws)} – ${formatShortVN(addDays(ws, 6))}`,
      prev: () => setDate(addDays(date, -7)),
      next: () => setDate(addDays(date, 7)),
    };
  if (tab === 'month')
    nav = {
      label: monthTitleVN(date),
      prev: () => setDate(addMonths(monthStart(date), -1)),
      next: () => setDate(addMonths(monthStart(date), 1)),
    };

  return (
    <Shell
      header={
        <div className="baby-chip">
          <Mascot stage={stage?.id} size={56} />
          <div>
            <b>{profile.name || 'Bé yêu'}</b>
            <small>
              {todayAge ? `Hôm nay ${formatAge(todayAge)}` : 'Chưa chào đời'}
              {stage ? ` · Giai đoạn ${stage.label}` : ''}
            </small>
          </div>
        </div>
      }
    >
      {importPrompt}
      <nav className="tabs no-print" aria-label="Chế độ xem">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => go(t.id)} aria-current={tab === t.id ? 'page' : undefined}>
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      {nav && (
        <div className="date-nav">
          <button className="round no-print" onClick={nav.prev} aria-label="Trước">
            <ChevronLeft size={22} />
          </button>
          <h1 className="date-label">{nav.label}</h1>
          <button className="round no-print" onClick={nav.next} aria-label="Sau">
            <ChevronRight size={22} />
          </button>
          <div className="date-tools no-print">
            <button className="chip-btn ghost" onClick={() => setDate(todayISO())}>
              Hôm nay
            </button>
            <input
              type="date"
              value={date}
              onChange={(e) => e.target.value && setDate(e.target.value)}
              aria-label="Chọn ngày"
            />
            {tab !== 'day' && (
              <button className="chip-btn ghost" onClick={() => window.print()}>
                <Printer size={16} aria-hidden="true" /> In
              </button>
            )}
          </div>
        </div>
      )}

      <main>
        {tab === 'day' && <DayView day={planner.getDay(date)} profile={profile} onSwap={onSwap} onJournal={updateJournal} />}
        {tab === 'week' && <WeekView days={planner.getRange(ws, 7)} onOpenDay={openDay} />}
        {tab === 'month' && <MonthView month={date} planner={planner} onOpenDay={openDay} />}
        {tab === 'shop' && <ShoppingView days={planner.getRange(ws, 7)} />}
        {tab === 'log' && <JournalView profile={profile} planner={planner} onJournal={updateJournal} onOpenDay={openDay} />}
        {tab === 'basis' && <BasisView currentStage={stage?.id} />}
        {tab === 'profile' && (
          <ProfileView
            key={JSON.stringify(profile)}
            onImport={askImport}
            profile={profile}
            onSave={(p) => {
              setProfile(p);
              go('day');
            }}
            onDelete={() => {
              setProfile(null);
              go('day');
            }}
          />
        )}
      </main>
    </Shell>
  );
}

function Shell({ children, header }: { children: ReactNode; header?: ReactNode }) {
  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="40" height="40">
              <path d="M8 24h32c0 9-7 15-16 15S8 33 8 24Z" fill="#FFD6C9" stroke="#5B4636" strokeWidth="2.6" strokeLinejoin="round" />
              <path d="M13 24c0-6 5-10 11-10s11 4 11 10" fill="#FFF" stroke="#5B4636" strokeWidth="2.6" />
              <path d="M30 6l-4 13" stroke="#5B4636" strokeWidth="2.6" strokeLinecap="round" />
              <ellipse cx="31" cy="6" rx="3" ry="2.2" fill="#FFF1B8" stroke="#5B4636" strokeWidth="2" />
            </svg>
          </span>
          <div>
            <p className="brand-name">Bé Ăn Ngon</p>
            <p className="brand-sub">Thực đơn ăn dặm 6–23 tháng</p>
          </div>
        </div>
        {header}
      </header>
      {children}
      <InstallHint />
      <footer className="foot">
        <p>
          Dựa trên "{SOURCE_DOC.title}" – {SOURCE_DOC.decision}. Thực đơn chỉ mang tính tham khảo; hãy hỏi ý kiến cán bộ y tế
          khi bé có vấn đề sức khỏe, dị ứng hoặc chậm tăng trưởng.
        </p>
      </footer>
    </div>
  );
}
