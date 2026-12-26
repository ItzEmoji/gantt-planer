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
- **Security:** there is no known vulnerability in ExcelJS itself. Two of its
  dependencies (`uuid` and `tmp`) have known problems.
- **Alternatives:** several forks exist, but they are only a few months old or
  have very few users. Writing the file format by hand would be hard to explain
  and to test.

ExcelJS still wins, because its behaviour is well known and all Excel code sits
in one folder (`src/files`), so it can be replaced later.

## 2. TypeScript 6 instead of 7

TypeScript 7 is already available, but the linter `typescript-eslint` supports
only versions below 6.1. The project uses TypeScript 6.0 until that changes.
