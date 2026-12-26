import {
  availableHours,
  availableOnDay,
  dayHours,
  difference,
  formatHours,
  personHours,
  phaseHours,
  reserve,
  totalHours,
  unassignedHours,
  type Hours,
} from '../domain/calculations';
import { formatDate } from '../domain/dates';
import { PHASES } from '../domain/phases';
import type { Project } from '../domain/types';
import { findWarnings, type WarningKind } from '../domain/warnings';
import { t, type Text } from '../language/language';

const WARNING_TITLES: Record<WarningKind, Text> = {
  'day-overbooked': 'Days with more work than time',
  'person-double-booked': 'People with several activities at the same time',
  'no-responsible': 'Activities without a responsible person',
  'over-plan': 'Activities that took longer than planned',
};

/** Hours per phase, person and day, together with the warnings. */
export function SummaryView({ project }: { project: Project }) {
  const total = totalHours(project);
  const left = reserve(project);
  const available = availableHours(project);
  // The page can be focused, so that the arrow keys can scroll it.
  return (
    <main className="content summary" tabIndex={0}>
      <section className="panel" aria-labelledby="overview-heading">
        <h2 id="overview-heading">{t('Overview')}</h2>
        <table className="numbers">
          <thead>
            <tr>
              <th scope="col">{t('Hours of the whole team')}</th>
              <th scope="col">{t('Planned')}</th>
              <th scope="col">{t('Actual')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{t('Available time')}</th>
              <td>{formatHours(available)}</td>
              <td>{formatHours(available)}</td>
            </tr>
            <tr>
              <th scope="row">{t('Team hours')}</th>
              <td>{formatHours(total.planned)}</td>
              <td>{formatHours(total.actual)}</td>
            </tr>
            <tr>
              <th scope="row">{t('Reserve (available − team hours)')}</th>
              <Reserve hours={left.planned} />
              <Reserve hours={left.actual} />
            </tr>
          </tbody>
        </table>
      </section>
      <Warnings project={project} />
      <HoursTable
        title={t('Hours per phase')}
        rows={[
          ...PHASES.map((phase) => ({ name: t(phase.name), hours: phaseHours(project, phase.id) })),
          { name: t('Total'), hours: total },
        ]}
      />
      <HoursTable
        title={t('Hours per person')}
        rows={[
          ...project.people.map((person) => ({
            name: person.name,
            hours: personHours(project, person.id),
          })),
          { name: t('Unassigned'), hours: unassignedHours(project) },
        ]}
      />
      <DaysTable project={project} />
    </main>
  );
}

function HoursTable({ title, rows }: { title: string; rows: { name: string; hours: Hours }[] }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <table className="numbers">
        <thead>
          <tr>
            <th scope="col">{t('Name')}</th>
            <th scope="col">{t('Planned')}</th>
            <th scope="col">{t('Actual')}</th>
            <th scope="col">{t('Difference')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, hours }, index) => {
            const change = difference(hours);
            return (
              <tr key={index} className={name === t('Total') ? 'total' : undefined}>
                <th scope="row">{name}</th>
                <td>{formatHours(hours.planned)}</td>
                <td>{formatHours(hours.actual)}</td>
                <td className={change > 0 ? 'over' : undefined}>
                  {change > 0 ? `+${formatHours(change)}` : formatHours(change)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function DaysTable({ project }: { project: Project }) {
  return (
    <section className="panel" aria-labelledby="days-summary-heading">
      <h2 id="days-summary-heading">{t('Team hours per day')}</h2>
      {project.days.length === 0 && <p className="hint">{t('There are no working days yet.')}</p>}
      {project.days.length > 0 && (
        <table className="numbers">
          <thead>
            <tr>
              <th scope="col">{t('Day')}</th>
              <th scope="col">{t('Available')}</th>
              <th scope="col">{t('Planned')}</th>
              <th scope="col">{t('Actual')}</th>
              <th scope="col">{t('Reserve (planned)')}</th>
            </tr>
          </thead>
          <tbody>
            {project.days.map((day) => {
              const hours = dayHours(project, day);
              const available = availableOnDay(project, day);
              return (
                <tr key={day.id}>
                  <th scope="row">{formatDate(day.date)}</th>
                  <td>{formatHours(available)}</td>
                  <td>{formatHours(hours.planned)}</td>
                  <td>{formatHours(hours.actual)}</td>
                  <Reserve hours={available - hours.planned} />
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

/** A reserve below zero gets a colour and a minus sign. */
function Reserve({ hours }: { hours: number }) {
  return <td className={hours < 0 ? 'over' : 'within'}>{formatHours(hours)}</td>;
}

function Warnings({ project }: { project: Project }) {
  const warnings = findWarnings(project);
  const kinds = (Object.keys(WARNING_TITLES) as WarningKind[]).filter((kind) =>
    warnings.some((warning) => warning.kind === kind),
  );
  return (
    <section className="panel warnings" aria-labelledby="warnings-heading">
      <h2 id="warnings-heading">{t('Warnings ({count})', { count: warnings.length })}</h2>
      {warnings.length === 0 ? (
        <p>{t('Everything fits together.')}</p>
      ) : (
        <p className="hint">{t('Warnings only inform you. You can still export the schedule.')}</p>
      )}
      {kinds.map((kind) => (
        <div key={kind}>
          <h3>⚠ {t(WARNING_TITLES[kind])}</h3>
          <ul>
            {warnings
              .filter((warning) => warning.kind === kind)
              .map((warning, index) => (
                <li key={index}>{warning.message}</li>
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
