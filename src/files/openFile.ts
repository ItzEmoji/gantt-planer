import type { Project } from '../domain/types';
import { t } from '../language/language';
import { importExcel } from './excelImport';
import { FileError } from './fileError';
import { parseProject } from './projectFile';

/** A project that was read from a file but has not replaced anything yet. */
export interface OpenedFile {
  kind: 'project file' | 'Excel file';
  project: Project;
  /** What was skipped or unclear. Project files are read completely or not at all. */
  notes: string[];
}

/** A schedule is much smaller. The limit protects the browser from other files. */
const MAX_BYTES = 10 * 1024 * 1024;

/** Reads a project file or an Excel file. Throws a FileError if that fails. */
export async function openFile(file: Blob): Promise<OpenedFile> {
  if (file.size > MAX_BYTES) {
    throw new FileError(
      t('This file is larger than 10 MB, so it is probably not a schedule. Choose another file.'),
    );
  }
  const data = await file.arrayBuffer();
  // The content decides, because a file can have a wrong ending. Excel files are
  // zip archives, and these always begin with the letters "PK".
  const start = new TextDecoder().decode(data.slice(0, 2));
  if (start === 'PK') return { kind: 'Excel file', ...(await importExcel(data)) };

  const text = new TextDecoder().decode(data);
  if (!text.trimStart().startsWith('{')) {
    throw new FileError(
      t(
        'This is neither a project file nor an Excel file. Choose a file that ends in ".iperka.json" or ".xlsx". Save old .xls files as .xlsx in Excel first.',
      ),
    );
  }
  return { kind: 'project file', project: parseProject(text), notes: [] };
}
