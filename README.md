# RepoPulse Guard

[Português](LEIAME.md) · v0.1.0 · Node.js 24+ · Git

Catch broken local Markdown links and undocumented Node.js environment variables before merging. Compare the entire working tree against a commit so deleting a guide catches links in **unchanged** files.

## Run locally

From this repository's root, install with `npm ci --ignore-scripts`. Then run:

```sh
npm run scan
npm run scan -- --base HEAD
npm run --silent scan -- --base HEAD --json
```

To check another Git repository, run `node /absolute/path/to/repopulse-guard/src/cli.ts scan --base HEAD` from its root. Use a revision available locally. No checkout, API token or network request is needed during scanning.

Example after deleting a linked file:

```text
RepoPulse Guard | 1 findings | 1 existing suppressed
  "README.md":7 broken-link "docs/setup.md"
```

Restore the file or update its link. For a missing variable, document its name with an empty or safe example value in the root `.env.example`. Never commit secrets.

## What counts as new?

Without a base, all findings count. With a base, match by rule, source path and target, counting duplicates and ignoring line shifts. Renaming a source can flag its old issues again. Exit codes are 0 for clean, 1 for findings and 2 for execution errors. JSON contains base, existing and issues.

## Scope and limits

- Git tracked and non-ignored untracked files. Use a normal checkout without symlinks or submodules. The baseline reads each relevant blob through Git, which can be slow on large repositories.
- Single-line inline Markdown links and images in .md files. Root paths start at the repository root. No external URL, anchor or reference-link validation. Complex Markdown such as nested parentheses may be misread.
- TypeScript syntax tree for JS/TS including JSX and TSX. Checks direct process.env.NAME and literal bracket access. Ignores CI, NODE_ENV, HOME and PATH. No alias, destructuring, scope or dynamic key resolution. Only the root example file supplies definitions.
- The included [CI workflow](.github/workflows/ci.yml) tests this project, checks all findings on pushes and compares against the base SHA on pull requests.

## Contribute

Run `npm run check` and `npm test`. Include a minimal failing example and regression test with parser changes. Remove private paths and credentials from reports. [MIT license](LICENSE).
