// Run a real scan against a disposable repository, leaving the caller's tree intact.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'

const cwd = mkdtempSync(join(tmpdir(), 'repopulse-demo-'))
const write = (name, text) => writeFileSync(join(cwd, name), text)
const git = (...args) => execFileSync('git', args, { cwd, stdio: 'pipe' })
try {
  git('init', '-q')
  write('README.md', '[Setup](setup.md)\n[Old guide](old.md)\n')
  write('setup.md', '# Setup\n')
  git('add', 'README.md', 'setup.md')
  git('-c', 'user.name=Demo', '-c', 'user.email=demo@example.invalid',
    '-c', 'commit.gpgSign=false', 'commit', '-qm', 'Baseline with one old issue')
  rmSync(join(cwd, 'setup.md'))
  write('app.ts', 'const port = process.env.APP_PORT\n')
  const cli = fileURLToPath(new URL('./src/cli.ts', import.meta.url))
  function scan(expected) {
    const result = spawnSync(process.execPath, [cli, 'scan', '--base', 'HEAD'], { cwd, stdio: 'inherit' })
    if (result.status !== expected) throw result.error ?? Error('Unexpected exit code ' + result.status)
  }
  console.log('1. Deleted setup.md and added APP_PORT')
  scan(1)
  console.log('2. Restored setup.md and documented APP_PORT')
  write('setup.md', '# Setup\n')
  write('.env.example', 'APP_PORT=3000\n')
  scan(0)
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
