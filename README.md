# IPERKA Schedule Planner

Plan an IPERKA project as a Gantt chart in the browser, compare planned time with
the time actually worked, and export the result as an Excel file.

IPERKA is a method with six steps that is used in Swiss vocational training: inform,
plan, decide, realise, check and evaluate. The application is made for school teams that
have to hand in a schedule.

![Gantt chart with planned and actual lessons, grouped by phase](docs/images/schedule.png)

## Features

- **Gantt chart:** mark planned and actual lessons with the mouse or the keyboard
- **Live totals:** team hours per phase, person and day, available time and reserve
- **Warnings:** full days, people with two activities at once, missing responsibility
- **Excel export:** a formatted schedule with formulas that still calculate in Excel
- **Excel import:** with a preview, also for the original German template
- **German and English:** for the application and the exported Excel file
- **Undo** for every change, and automatic saving in the browser
- **Private:** works offline once it has loaded and never sends your data anywhere

## Requirements

- [Bun](https://bun.sh) 1.4.2, which installs packages and runs the scripts
- [Node.js](https://nodejs.org) 22.19 or newer for the browser tests and Wrangler (tested with 26.7.0)

## Quick start

```bash
git clone https://github.com/ItzEmoji/gantt-planer.git
cd gantt-planer
bun install
bun run dev
```

Open the address shown in the terminal, usually <http://localhost:5173>, and choose
**Load the demo project** to look around. The
[user guide](docs/user-guide.md) explains every step.

## Scripts

| Command                      | What it does                                        |
| ---------------------------- | --------------------------------------------------- |
| `bun run dev`                | Starts the application for development              |
| `bun run build`              | Creates the finished files in `dist/`               |
| `bun run preview`            | Serves the finished files on this computer          |
| `bun run format`             | Formats all files                                   |
| `bun run format:check`       | Checks the formatting without changing anything     |
| `bun run lint`               | Looks for common mistakes in the code               |
| `bun run typecheck`          | Checks the types                                    |
| `bun run test`               | Runs the unit tests                                 |
| `bun run test:e2e`           | Runs the browser tests against the finished files   |
| `bun run check`              | Runs formatting, linting, type check and unit tests |
| `bun run preview:cloudflare` | Serves the finished files the way Cloudflare does   |
| `bun run deploy`             | Checks, builds and publishes on Cloudflare          |

Before the first browser test, download the test browser with
`bunx playwright install chromium`.

`bun run test` and `bun test` are different. The second one starts Bun's own test
runner, which this project does not use.

## Build and publish

`bun run build` writes the finished application to `dist/`. It consists of static files
that any web server can host. [docs/deployment.md](docs/deployment.md) explains how to
publish it on Cloudflare.

## Project structure

```text
src/domain/   data, rules and calculations, without any user interface
src/files/    project file (JSON) and Excel
src/state/    current project, undo and automatic saving
src/language/ texts in English and German
src/ui/       everything you see
tests/        browser tests and tests about the whole project
docs/         documentation
public/       files that are copied into the finished application
.github/      checks for pull requests and releases
```

## Documentation

| Page                                 | Content                                             |
| ------------------------------------ | --------------------------------------------------- |
| [User guide](docs/user-guide.md)     | From an empty project to the finished Excel file    |
| [Architecture](docs/architecture.md) | How the parts fit together and where to change what |
| [File formats](docs/file-formats.md) | Structure of the project file and the Excel file    |
| [Decisions](docs/decisions.md)       | Important choices and their reasons                 |
| [Deployment](docs/deployment.md)     | Publishing on Cloudflare                            |
| [Contributing](CONTRIBUTING.md)      | Branches, commits, pull requests and releases       |
| [Implementation plan](docs/plan.md)  | The order in which the project was built            |

## Licence

GNU General Public License, version 3 only. See [LICENSE](LICENSE). The licences of the
included packages are in
[public/THIRD-PARTY-LICENSES.txt](public/THIRD-PARTY-LICENSES.txt).
