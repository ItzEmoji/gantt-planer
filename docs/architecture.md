# Architecture

The application runs completely in the browser. There is no server program and no
database. This page explains the parts and where to change what.

## Overview

```mermaid
flowchart TD
  UI["src/ui and App.tsx<br>What the user sees"]
  State["src/state<br>Current project, undo, automatic copy"]
  Domain["src/domain<br>Data, rules and calculations"]
  Files["src/files<br>Project file and Excel"]
  Language["src/language<br>Texts in English and German"]
  Browser[("Local storage<br>of the browser")]
  Disk[("Files of the user<br>.iperka.json and .xlsx")]

  UI --> State
  UI --> Domain
  UI --> Files
  State --> Domain
  State --> Files
  Files --> Domain
  UI --> Language
  State --> Language
  Files --> Language
  Domain --> Language
  State <--> Browser
  Files <--> Disk
```

An arrow means “uses”. `src/domain` uses only the texts. It knows nothing about
React, Excel or the browser, so its rules are easy to test and to explain.

## The parts

**`src/domain`** describes a project (`types.ts`) and everything that can happen to
it. All functions are pure: they receive a project and return a result or a changed
copy. They never change the project they receive.

**`src/state`** holds the current project. `history.ts` keeps earlier versions for
undo. This is simple because every change creates a new project. `storage.ts` writes
the automatic copy. `useProject.ts` connects both with React.

**`src/files`** reads and writes files. `projectFile.ts` handles JSON and
`excelExport.ts` and `excelImport.ts` handle Excel. `excelLayout.ts` decides which row
and column everything goes to. Only this folder knows ExcelJS.

**`src/language`** translates every text. `t('Add person')` returns the text in the current
language. `german.ts` contains all translations.

**`src/ui`** contains the React components. `ui/gantt` is the chart and `ui/settings`
the settings page. `App.tsx` chooses the view.

## What happens when a lesson is clicked

1. `GanttChart.tsx` notices the click and calls `setLessons` from `src/domain`.
2. `setLessons` returns a changed copy of the project.
3. `useProject.ts` puts the old version into the history and saves the new one in the
   browser.
4. React draws the page again. All hours are calculated from the project each time.
   They are never stored, so they can never be out of date.

## Important rules in the code

- **Internal IDs:** people, days, lessons and activities refer to each other by an
  internal ID. Renaming a person or moving a day therefore loses nothing. The visible
  ID, such as `R2`, is only text.
- **Dates are text:** a date is always written as `2026-11-05`. This avoids time zones
  that could move it to the day before.
- **Files are checked:** a file is read completely before the current project is
  replaced. If something is wrong, a `FileError` explains it to the user.

## Where to change what

| I want to …                         | Look at                                              |
| ----------------------------------- | ---------------------------------------------------- |
| change how hours are calculated     | `src/domain/calculations.ts` and `excelExport.ts`    |
| add or change a warning             | `src/domain/warnings.ts` and `ui/SummaryView.tsx`    |
| change the phases or the ID letters | `src/domain/phases.ts`                               |
| change or add a text                | `src/language/german.ts` and the place that shows it |
| change the usual lesson times       | `src/domain/project.ts`                              |
| add a field to an activity          | `types.ts`, `projectFile.ts`, `ActivityDialog.tsx`   |
| change the look of the Excel file   | `src/files/excelExport.ts`                           |
| accept another label in an import   | `src/files/excelLabels.ts`                           |
| change colours or spacing           | `src/styles.css`                                     |
| change the demo project             | `src/domain/demo.ts`                                 |
| update the licences of the packages | `public/THIRD-PARTY-LICENSES.txt`                    |

The hours are calculated twice on purpose: once in the application and once by the
formulas in the Excel file. Tests compare both. If you change a rule, change both.

## Tests

- Unit tests sit next to the code as `*.test.ts`. They run with Vitest.
- `tests/unit` holds tests about the whole project, such as the licences.
- `tests/e2e` holds browser tests. Playwright builds the application and uses it like a
  person would.
