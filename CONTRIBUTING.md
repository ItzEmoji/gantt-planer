# Contributing

This page explains how changes get into the project.

## Words used on this page

- **Commit:** a saved step in the history, with a message that explains it.
- **Branch:** a separate line of work. `main` always holds the working version.
- **Pull request:** the proposal to merge a branch into `main`.
- **Workflow:** a list of commands that GitHub runs automatically.

## 1. Create a branch

Never commit directly to `main`. Start every subtask from the latest version:

```bash
git switch main
git pull
git switch -c feat/excel-export
```

A branch name consists of a type and a short description, for example
`feat/excel-export`, `fix/week-number-at-new-year` or `docs/user-guide`.

## 2. Commit every step

One commit contains one step that leaves the project working. Messages follow
[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```text
feat(hours): calculate team hours from headcount

Multiply the hours per person by the number of distinct people on an
activity. Activities without any assignment count as one person.
```

- The first line has at most 72 characters, starts in lower case and has no full stop.
- The text below explains what changed and why.

| Type       | Use it for                           |
| ---------- | ------------------------------------ |
| `feat`     | a new function for the user          |
| `fix`      | a corrected mistake                  |
| `docs`     | documentation                        |
| `test`     | tests only                           |
| `refactor` | clearer code with the same behaviour |
| `style`    | formatting only                      |
| `perf`     | faster code                          |
| `build`    | packages, build tools and hosting    |
| `ci`       | the workflows on GitHub              |
| `chore`    | other maintenance                    |

## 3. Sign your commits

A signature proves who wrote a commit. Set up your own GPG key once for this
repository:

```bash
git config --local user.signingkey <your-key-id>
git config --local commit.gpgsign true
```

Commit with `git commit -S`, then check the signature with
`git verify-commit HEAD`. Two kinds of commit do not carry a personal signature:
merge commits made by GitHub and commits made by Release Please.

## 4. Check your work

```bash
bun run check
bun run build
bun run test:e2e
```

Update the documentation in the same branch as the change it describes.

If you add or update a package that becomes part of the application, check that its
licence is compatible with the GPL version 3 and add its text to
`public/THIRD-PARTY-LICENSES.txt`. A test reminds you if you forget it.

## 5. Open a pull request

The title follows Conventional Commits. The description says what changed, why, and
how it was tested. GitHub then runs the workflow **PR Checks**
(`.github/workflows/pr-checks.yml`), which uses the same scripts as you do.

If a check fails, open it on GitHub, read the first error, and fix the cause with a
new commit on the same branch.

When all checks pass, merge with **Create a merge commit** and delete the branch.
Use `chore(merge): <branch name>` as the title, which keeps merge commits out of the
changelog. Do not squash, because that would combine all steps into one commit. Do
not rebase on GitHub, because that would remove the signatures.

## How a release is made

The workflow **Release Please** (`.github/workflows/release.yml`) runs after every
change to `main`. It reads the commit messages and keeps one pull request open with
the next version and the changelog.

- A `feat` raises the middle number, for example from 0.1.0 to 0.2.0.
- A `fix` raises the last number, for example from 0.2.0 to 0.2.1.

The project owner decides when to merge that pull request. Merging it creates the
release on GitHub and attaches the built application as a zip file. Do not edit
`CHANGELOG.md` or `version.json` by hand.

The project starts at version 0.1.0, so the first published release is 0.2.0.

### Two settings to know about

The workflow uses the token that GitHub creates for every run. This needs no extra
secret, but it has two consequences.

**1. GitHub Actions must be allowed to open pull requests.** The owner switches this
on once: **Settings → Actions → General → Workflow permissions → Allow GitHub Actions
to create and approve pull requests**. Without it, the workflow fails with the message
"GitHub Actions is not permitted to create or approve pull requests".

**2. The checks on the release pull request wait for approval.** GitHub does not start
workflows by itself for a pull request that another workflow opened. Open the pull
request and select **Approve workflows to run**. If this button is missing, close the
pull request and reopen it. That counts as your own action and starts the checks.
