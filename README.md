# IPERKA Schedule Planner

Plan an IPERKA project as a Gantt chart in the browser, compare planned time with
the time actually worked, and export the result as an Excel file.

The application is being built. The order of work is in
[docs/plan.md](docs/plan.md), and the reasons for important choices are in
[docs/decisions.md](docs/decisions.md).

## Requirements

- [Bun](https://bun.sh) 1.4.2, which installs packages and runs the scripts
- [Node.js](https://nodejs.org) 22.19 or newer for the browser tests and Wrangler (tested with 26.7.0)

## Quick start

```bash
bun install
bun run dev
```

Open the address shown in the terminal, usually <http://localhost:5173>.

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

## Publish

The application consists of static files that any web server can host.
[docs/deployment.md](docs/deployment.md) explains how to publish it on Cloudflare.

## Contribute

[CONTRIBUTING.md](CONTRIBUTING.md) explains branches, commits, pull requests and releases.

## Licence

GNU General Public License, version 3 only. See [LICENSE](LICENSE).
