import { availableHours, formatHours, reserve, totalHours } from '../domain/calculations';
import type { Project } from '../domain/types';
import { findWarnings } from '../domain/warnings';
import { t } from '../language/language';

interface Props {
  project: Project;
  onOpenSummary: () => void;
}

/** The most important numbers above the chart. They follow every change. */
export function TotalsBar({ project, onOpenSummary }: Props) {
  const total = totalHours(project);
  const left = reserve(project).planned;
  const warnings = findWarnings(project).length;
  return (
    <div className="totals-bar">
      <dl>
        <Total name={t('Planned team hours')} hours={total.planned} />
        <Total name={t('Actual')} hours={total.actual} />
        <Total name={t('Available')} hours={availableHours(project)} />
        <Total name={left < 0 ? t('Reserve (too much planned)') : t('Reserve')} hours={left} />
      </dl>
      {warnings > 0 && (
        <button type="button" className="warning-link" onClick={onOpenSummary}>
          ⚠ {t(warnings === 1 ? '{count} warning' : '{count} warnings', { count: warnings })}
        </button>
      )}
    </div>
  );
}

function Total({ name, hours }: { name: string; hours: number }) {
  return (
    <div className={hours < 0 ? 'over' : undefined}>
      <dt>{name}</dt>
      <dd>{formatHours(hours)} h</dd>
    </div>
  );
}
