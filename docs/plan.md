# Implementation plan

This page lists the subtasks of the project in the order they are built. Every
subtask has its own branch and pull request. Every step in a subtask is one
signed commit.

## Findings before the start

- The repository contains only the licence (GNU GPL v3) and the assignment in
  `docs/prompts/`.
- The reference workbook `reference/Zeitplan_IPERKA.xlsx` was not available when
  this plan was written. The Excel layout therefore follows the description in
  the assignment. One test checks the real workbook as soon as it is present.
- LibreOffice is not installed on the development computer.

## Subtasks

| #   | Branch                          | Steps, one commit each                                                                         |
| --- | ------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | `chore/protect-private-files`   | ignore the private workbook; line endings                                                      |
| 2   | `docs/implementation-plan`      | this plan; first decisions                                                                     |
| 3   | `build/project-setup`           | package and TypeScript; Vite and React; Prettier; ESLint; Vitest; Playwright; README           |
| 4   | `ci/pr-checks`                  | workflow for pull requests                                                                     |
| 5   | `build/cloudflare-workers`      | Wrangler configuration; scripts; check in the workflow; deployment page                        |
| 6   | `ci/release-please`             | Release Please configuration; workflow; contributing guide                                     |
| 7   | `feat/domain-model`             | types; calendar dates; phases and activity IDs; demo project                                   |
| 8   | `feat/hour-calculations`        | hours and headcount; totals per person, phase and day; warnings                                |
| 9   | `feat/project-file`             | validation; JSON save and open; format documentation                                           |
| 10  | `feat/excel-export`             | library; sheet plan; formulas; formatting; file tests; documentation                           |
| 11  | `feat/excel-import`             | labels; reading the sheet; German template fixture; round trip; reference check                |
| 12  | `feat/project-editing`          | changes to activities, people, days and milestones; undo history; autosave                     |
| 13  | `feat/app-shell`                | styles; start screen; header with undo and redo; messages                                      |
| 14  | `feat/gantt-chart`              | timeline; bars; mouse; keyboard                                                                |
| 15  | `feat/activity-editing`         | activity form; row actions                                                                     |
| 16  | `feat/project-settings`         | project and people; working days; milestones                                                   |
| 17  | `feat/summary`                  | totals; warnings                                                                               |
| 18  | `feat/file-actions`             | save, open and export; import preview                                                          |
| 19  | `feat/about-and-licences`       | licence notices in the build; About area                                                       |
| 20  | `test/browser-journeys`         | main journey; undo and rejected files; accessibility                                           |
| 21  | `fix/visual-review`             | corrections found by looking at screenshots                                                    |
| 22  | `docs/user-documentation`       | user guide; architecture; README; final check of every page                                    |

The Excel files are built before the interface because they carry the greatest
technical risk.
