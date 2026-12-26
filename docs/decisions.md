# Decisions

Important decisions and the reasons behind them. The newest entries are at the
end.

## 1. ExcelJS for Excel files

ExcelJS 4.4.0 is used to read and write `.xlsx` files. It supports everything
the export needs: styles, conditional formatting, formulas with stored results,
frozen panes and page setup. It also ships a version for the browser.

Checked in December 2026:

- **Maintenance:** the project is inactive. The last stable release is from
  October 2023.
- **Security:** there is no known vulnerability in ExcelJS itself, but `bun audit`
  reports two in packages it depends on. `unzipper` can write files outside a chosen
  folder, and `uuid` can write past the end of a buffer. Neither can happen here: the
  application never unpacks files to a disk and never passes a buffer to `uuid`.
- **Alternatives:** several forks exist, but they are only a few months old or
  have very few users. Writing the file format by hand would be hard to explain
  and to test.

ExcelJS still wins, because its behaviour is well known and all Excel code sits
in one folder (`src/files`), so it can be replaced later.

## 2. TypeScript 6 instead of 7

TypeScript 7 is already available, but the linter `typescript-eslint` supports
only versions below 6.1. The project uses TypeScript 6.0 until that changes.

## 3. Excel loads at the start

ExcelJS is large, about 1 MB. Loading it only for the first export would make the start
faster, but then the export would fail without an internet connection. Working offline is
more important, so everything loads at once.

## 4. No component library

The interface uses React and one stylesheet. The chart is an HTML table, which screen
readers understand and which keeps its headings visible while scrolling. A finished Gantt
library would bring features that are not needed and code that is hard to explain.

## 5. Every opened file has a preview

Only the Excel import needed a preview. Project files show it too, because opening a file
replaces the current project in both cases.

## 6. Rules for unusual cases

- **"Everyone" without a team:** the headcount is 0, so the team hours are 0 until people
  are added.
- **Names with a comma** are not allowed, because Excel lists contributors with commas.
  "Everyone" and "Alle" are not allowed either, because they mean the whole team.
- **Deleting a day with a milestone:** the milestone moves to the day before, or to the
  day after if there is none before. An important result should not disappear by accident.
- **A day keeps at least one lesson.** To remove the last lesson, delete the day.

## 7. One file for the licences of all packages

The browser version of ExcelJS contains 68 packages, and about 40 of them are not
installed in this project. A tool that reads the installed packages would miss them. The
texts are therefore kept in `public/THIRD-PARTY-LICENSES.txt`. They come from the current
version of each package, because ExcelJS does not say which version it contains. A test
fails if the file and the real contents differ.

## 8. Microsoft Excel instead of LibreOffice for the visual check

LibreOffice is not installed on the development computer. The exported files were opened,
recalculated and printed with Microsoft Excel instead. LibreOffice has not been tested.

## 9. German and English

The assignment asked for an English interface only. The project owner later wanted German as
well. All translations are in one file, and the English text itself is the key. The code
stays readable, and TypeScript refuses a text that has no translation. A translation library
would be too much for two languages.

- The application starts in German. After that, the last choice counts.
- "Planned" and "Actual" are called "Soll" and "Ist", like in the German template.
- The letters of the activity IDs, such as `D` for "Entscheiden", are the same in both
  languages. A project therefore does not change when the language changes.
- The exported Excel file uses the language of the interface. The import understands both
  languages, so everybody can open every file. The assignment asked for English labels, but
  the project owner changed this later.
