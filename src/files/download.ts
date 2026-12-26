import type { Project } from '../domain/types';
import { t } from '../language/language';
import { exportExcel } from './excelExport';
import { serializeProject } from './projectFile';

/** Turns a title into a file name that every operating system accepts. */
export function toFileName(title: string): string {
  const name = title
    .replace(/[<>:"/\\|?*\p{Cc}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
    // Windows does not accept a full stop at the end.
    .replace(/[. ]+$/, '');
  return name || t('Schedule').toLowerCase();
}

/** Saves the project as a file in the download folder. */
export function downloadProjectFile(project: Project): string {
  const name = `${toFileName(project.title)}.iperka.json`;
  download(new Blob([serializeProject(project)], { type: 'application/json' }), name);
  return name;
}

/** Saves the schedule as an Excel file in the download folder. */
export async function downloadExcelFile(project: Project): Promise<string> {
  const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const name = `${toFileName(project.title)}.xlsx`;
  download(new Blob([await exportExcel(project)], { type }), name);
  return name;
}

/** Browsers save a file when an invisible link to it is clicked. */
function download(content: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(content);
  link.download = name;
  link.click();
  // The browser needs the address until the download has started.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
