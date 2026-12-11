import { BookOpen, Globe, Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';
import type { SourceRef } from '../data/document';
import { MAIN_GROUP_LABEL, type MainGroup } from '../data/foods';
import type { Reason } from '../engine/planner';

export function SourceTag({ source }: { source: SourceRef }) {
  if (source.external)
    return (
      <a
        className="source-tag external"
        href={source.external.url}
        target="_blank"
        rel="noreferrer"
        title={`Nguồn ngoài tài liệu Bộ Y tế: ${source.where}`}
      >
        <Globe size={12} aria-hidden="true" />
        Ngoài tài liệu: {source.external.org}
      </a>
    );
  return (
    <span className="source-tag" title={`Nguồn: ${source.where}, ${source.page}`}>
      <BookOpen size={12} aria-hidden="true" />
      {source.where.split(' – ')[0]}, {source.page}
    </span>
  );
}

export function ReasonList({ reasons }: { reasons: Reason[] }) {
  return (
    <ul className="reason-list">
      {reasons.map((r, i) => (
        <li key={i} className={r.kind === 'site' ? 'reason site' : 'reason'}>
          {r.kind === 'site' && (
            <span className="site-flag">
              <Lightbulb size={12} aria-hidden="true" /> Gợi ý của trang
            </span>
          )}
          <span>{r.text}</span> {r.source && <SourceTag source={r.source} />}
        </li>
      ))}
    </ul>
  );
}

const GROUP_CLASS: Record<MainGroup, string> = {
  carb: 'g-carb',
  protein: 'g-protein',
  fat: 'g-fat',
  veg: 'g-veg',
};

export function GroupDots({ groups, missing = [] }: { groups: MainGroup[]; missing?: MainGroup[] }) {
  return (
    <div className="group-dots" aria-label="Nhóm thực phẩm trong bữa">
      {groups.map((g) => (
        <span key={g} className={`group-dot ${GROUP_CLASS[g]}`}>
          {MAIN_GROUP_LABEL[g]}
        </span>
      ))}
      {missing.map((g) => (
        <span key={g} className="group-dot missing">
          Chưa có: {MAIN_GROUP_LABEL[g].toLowerCase()}
        </span>
      ))}
    </div>
  );
}

export function Callout({
  tone = 'info',
  icon,
  children,
}: {
  tone?: 'info' | 'warn' | 'new' | 'health';
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`callout ${tone}`}>
      {icon && <span className="callout-icon">{icon}</span>}
      <div>{children}</div>
    </div>
  );
}

export function Section({ title, icon, children, id }: { title: string; icon?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className="card section" id={id}>
      <h2 className="section-title">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}
