![RepoPulse Guard — Git checks for docs and configuration](banner.svg)

[![CI](https://github.com/amytuzzaki/repopulse-guard/actions/workflows/ci.yml/badge.svg)](https://github.com/amytuzzaki/repopulse-guard/actions/workflows/ci.yml)
[![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-12654e)](https://nodejs.org/)
[![MIT](https://img.shields.io/badge/license-MIT-245577)](LICENSE)
[Português](LEIAME.md) · [Contribute](CONTRIBUTING.md) · [Report a bug](https://github.com/amytuzzaki/repopulse-guard/issues/new)

**Find the broken links and undocumented environment variables introduced by your change.** RepoPulse Guard checks local Markdown links and Node.js code against a Git commit. Scans run offline without an API key.

Delete a setup guide and the link in an untouched README breaks. A check limited to edited lines misses it. RepoPulse Guard scans both versions of the repository and reports the difference.

## Install in another repository

Run from the Git root with Node.js 24+ and Git. To install from the GitHub release, use the following commands.

```sh
npm install --save-dev github:amytuzzaki/repopulse-guard#v0.1.0
npx repopulse-guard scan
npx repopulse-guard scan --base HEAD --json
```

The Git install runs a TypeScript build. For a registry installation after npm publication, use `npm install --save-dev repopulse-guard@0.1.0` instead. Commit your lockfile. Scans skip directories named `node_modules`.

## GitHub Actions

Save this workflow as `.github/workflows/guard.yml` in your project. It compares pull requests against the base commit and runs a full scan on manual dispatch.

```yaml
name: RepoPulse Guard
on: [pull_request, workflow_dispatch]
permissions:
  contents: read
jobs:
  guard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: amytuzzaki/repopulse-guard@v0.1.0
        with:
          base: ${{ github.event.pull_request.base.sha }}
```

The action sets up Node.js 24 and installs the scanner's locked dependency in the action directory. It does not install your project's dependencies. Use a separate job if your build requires another Node.js version. For a full scan, omit the `with` block on the last step.

## Try it in a temporary repository

With Git and Node.js 24+ installed, run these commands in your terminal.

```sh
git clone https://github.com/amytuzzaki/repopulse-guard.git
cd repopulse-guard
npm ci --ignore-scripts
node demo.mjs
```

The [demo](demo.mjs) creates a disposable Git repository with one old broken link. It introduces two problems, fixes them and removes the temporary directory.

```text
1. Deleted setup.md and added APP_PORT
RepoPulse Guard | 2 findings | 1 existing suppressed
  "app.ts":1 missing-env "APP_PORT"
  "README.md":1 broken-link "setup.md"
2. Restored setup.md and documented APP_PORT
RepoPulse Guard | 0 findings | 1 existing suppressed
```

## Scan your own project

From the root of another Git repository, point Node.js at your local copy of the CLI. Replace `/path/to` with the parent directory of your clone.

```sh
node /path/to/repopulse-guard/src/cli.ts scan
node /path/to/repopulse-guard/src/cli.ts scan --base HEAD
node /path/to/repopulse-guard/src/cli.ts scan --base HEAD --json
```

| Output | What to do |
| --- | --- |
| `broken-link` | Restore the file or update the link relative to the Markdown file. |
| `missing-env` | Add the variable name with an empty or safe example value to the root `.env.example`. Never commit secrets. |

Use `--base HEAD` for uncommitted edits. For a branch, compare against the commit where it diverged from the target branch. In Bash with a local `origin/main` reference, use `--base "$(git merge-base HEAD origin/main)"`. A shallow clone may need more history.

## What counts as new?

Without a base, all findings count. With a base, match by rule, source path and target, counting duplicates and ignoring line shifts. Renaming a source can flag its old issues again. Exit codes are 0 for clean, 1 for findings and 2 for execution errors. JSON contains base, existing and issues.

## Scope and limits

- Git tracked and non-ignored untracked files. Use a normal checkout without symlinks or submodules. The baseline reads each relevant blob through Git, which can be slow on large repositories.
- Single-line inline Markdown links and images in .md files. Root paths start at the repository root. No external URL, anchor or reference-link validation. Complex Markdown such as nested parentheses may be misread.
- TypeScript syntax tree for JS/TS including JSX and TSX. Checks direct process.env.NAME and literal bracket access. Ignores CI, NODE_ENV, HOME and PATH. No alias, destructuring, scope or dynamic key resolution. Only the root example file supplies definitions.
- The included [CI workflow](.github/workflows/ci.yml) tests this project, checks all findings on pushes and compares against the base SHA on pull requests.

## Contribute

See the [contribution guide](CONTRIBUTING.md) for local checks, example issues and first contributions. Contributions are welcome in English and Portuguese.
