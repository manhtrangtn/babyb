import type { ReactNode } from 'react';
import type { SourceRef } from '../data/document';
import { MAIN_GROUP_LABEL, type MainGroup } from '../data/foods';
import type { Reason } from '../engine/planner';

const short = (s: SourceRef) => `${s.where.split(' – ')[0]}, ${s.page}`;

/** Trích dẫn ngắn đặt cuối câu, ví dụ: (Bảng 8, tr. 38) */
export function SourceTag({ source }: { source: SourceRef | SourceRef[] }) {
  const list = Array.isArray(source) ? source : [source];
  return <span className="cite">({list.map(short).join('; ')})</span>;
}

/** Dòng "Nguồn: ..." cho một đoạn có nhiều trích dẫn. */
export function Sources({ sources }: { sources: SourceRef[] }) {
  if (!sources.length) return null;
  return <p className="cite-line">Nguồn: {sources.map(short).join('; ')}.</p>;
}

export function ReasonList({ reasons }: { reasons: Reason[] }) {
  return (
    <ul className="reasons">
      {reasons.map((r, i) => (
        <li key={i}>
          {r.text}{' '}
          {r.kind === 'site' ? (
            <span className="cite">
              (gợi ý của trang{r.source ? `, dựa trên ${short(r.source)}` : ''})
            </span>
          ) : (
            r.source && <SourceTag source={r.source} />
          )}
        </li>
      ))}
    </ul>
  );
}

export function GroupLine({ groups, missing = [] }: { groups: MainGroup[]; missing?: MainGroup[] }) {
  const names = (gs: MainGroup[]) => gs.map((g) => MAIN_GROUP_LABEL[g].toLowerCase()).join(', ');
  return (
    <p className="group-line">
      {missing.length === 0 ? (
        <>Đủ 4 nhóm thực phẩm.</>
      ) : (
        <>
          Có: {names(groups)}. Còn thiếu: {names(missing)}.
        </>
      )}
    </p>
  );
}

export function Callout({ tone = 'info', children }: { tone?: 'info' | 'warn' | 'new' | 'health'; children: ReactNode }) {
  return <div className={`callout ${tone}`}>{children}</div>;
}

export function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section className="card section" id={id}>
      <h2 className="section-title">{title}</h2>
      {children}
    </section>
  );
}
