# Contributing to RepoPulse Guard

A small example that reproduces a wrong result is a useful contribution. Reports in English or Portuguese are welcome.

## Report a problem

[Open an issue](https://github.com/amytuzzaki/repopulse-guard/issues/new) with the following details.

- OS, Node.js and Git versions
- Minimal file tree and sample contents using dummy values
- Command, expected result and actual output
- For comparisons, which files existed in the base commit and what changed

Remove secrets, personal paths and private repository names before posting.

## Work on a change

Fork the project, clone your fork and create a branch. Use Node.js 24 or newer and Git.

```sh
git switch -c fix/describe-the-case
npm ci --ignore-scripts
node demo.mjs
npm run check
npm test
npm run scan
```

The CLI lives in `src/cli.ts`. Integration tests in `test/scan.test.mjs` create temporary Git repositories. For a parser fix, start with a test that fails before your edit. Check both full scans and comparisons when the behavior affects a baseline.

Keep scans offline. Never read actual .env values to resolve a missing name. If the CLI changes, update both [English](README.md) and [Portuguese](LEIAME.md) examples. In your pull request, include the original symptom, the change and the commands you ran.

## Ideas for a first contribution

- Add a test for an image filename containing URL-encoded spaces.
- Document an example of parsing the JSON output in a CI script.
- Reproduce a false positive from an inline link containing nested parentheses and propose a focused fix.
