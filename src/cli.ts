import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync } from 'node:fs'
import { posix as path } from 'node:path'
import ts from 'typescript'

type Issue = {rule: string, file: string, line: number, target: string}
const git = (...args: string[]) => execFileSync('git', args, {
  encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore','pipe','pipe']
})
const source = /\.[cm]?[jt]sx?$/i

function scan(base?: string) {
  const rev = base && git('rev-parse','--verify','--end-of-options',base+'^{commit}').trim()
  const names = rev ? git('ls-tree','-rz','--name-only',rev)
    : git('ls-files','-z','--cached','--others','--exclude-standard')
  const files = new Set(names.split('\0').filter(f => {
    if (!f || f.split('/').includes('node_modules')) return false
    if (rev) return true
    try { return lstatSync(f).isFile() } catch (err: any) {
      if (err.code === 'ENOENT') return false
      throw err
    }
  }))
  const read = (f: string) => rev ? git('cat-file','blob',rev+':'+f) : readFileSync(f,'utf8')
  const targets = new Set(files)
  for (const f of files) {
    for (let d = path.dirname(f); d !== '.' && !targets.has(d); d = path.dirname(d)) targets.add(d)
  }
  const env = new Set(['NODE_ENV','CI','PATH','HOME'])
  if (files.has('.env.example')) {
    for (const m of read('.env.example').matchAll(/^[ \t]*(?:export\s+)?([\w]+)\s*=/gm)) env.add(m[1])
  }
  const issues: Issue[] = []
  for (const file of files) {
    if (/\.md$/i.test(file)) {
      let fence = ''
      read(file).split(/\r?\n/).forEach((row,i) => {
        const mark = row.trimStart().match(/^(\x60{3,}|~{3,})/)?.[0]
        if (mark) {
          if (!fence) fence = mark
          else if (mark.startsWith(fence)) fence = ''
          return
        }
        if (fence) return
        const prose = row.replace(/\x60[^\x60]*\x60/g,'')
        for (const m of prose.matchAll(/\[[^\]]*\]\((?:<([^>]+)>|([^\s)]+))(?:\s+"[^"]*")?\)/g)) {
          const raw = (m[1] ?? m[2]).split(/[?#]/)[0]
          if (!raw || /^(?:[a-z][\w+.-]*:|\/\/)/i.test(raw)) continue
          let dest = raw
          try { dest = decodeURIComponent(raw) } catch { /* literal percent */ }
          const target = path.join(dest.startsWith('/') ? '.' : path.dirname(file),dest).replace(/\/$/,'')
          if (!targets.has(target)) issues.push({rule:'broken-link',file,line:i+1,target})
        }
      })
    } else if (source.test(file)) {
      const tree = ts.createSourceFile(file,read(file),ts.ScriptTarget.Latest)
      function visit(n: ts.Node) {
        if (ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) {
          const obj = n.expression
          if (ts.isPropertyAccessExpression(obj) && obj.name.text === 'env' &&
              ts.isIdentifier(obj.expression) && obj.expression.text === 'process') {
            const key = ts.isPropertyAccessExpression(n) ? n.name.text :
              ts.isStringLiteral(n.argumentExpression) ? n.argumentExpression.text : undefined
            if (key && !env.has(key)) {
              const line = tree.getLineAndCharacterOfPosition(n.getStart(tree)).line + 1
              issues.push({rule:'missing-env',file,line,target:key})
            }
          }
        }
        ts.forEachChild(n,visit)
      }
      visit(tree)
    }
  }
  return issues
}

function main() {
  const args = process.argv.slice(2)
  const usage = 'repopulse-guard scan [--base <commit>] [--json] (run at Git root)'
  if (args.includes('--help')) return console.log(usage)
  if (args.shift() !== 'scan') throw Error(usage)
  let base: string | undefined, json = false
  while (args.length) {
    const flag = args.shift()
    if (flag === '--json') json = true
    else if (flag === '--base' && args[0] && !args[0].startsWith('-')) base = args.shift()
    else throw Error(usage)
  }
  if (git('rev-parse','--show-prefix').trim()) throw Error(usage)
  // Compare occurrences, ignoring line shifts but preserving duplicate counts.
  const key = (i: Issue) => JSON.stringify([i.rule,i.file,i.target])
  const counts = new Map<string,number>()
  for (const issue of base ? scan(base) : []) {
    const k = key(issue)
    counts.set(k,(counts.get(k) ?? 0)+1)
  }
  const all = scan()
  const issues = all.filter(issue => {
    const k = key(issue), n = counts.get(k) ?? 0
    if (!n) return true
    counts.set(k,n-1)
    return false
  })
  const existing = all.length - issues.length
  if (json) console.log(JSON.stringify({base:base ?? null,existing,issues},null,2))
  else {
    console.log('RepoPulse Guard | '+issues.length+' findings | '+existing+' existing suppressed')
    for (const i of issues) console.log('  '+JSON.stringify(i.file)+':'+i.line+' '+i.rule+' '+JSON.stringify(i.target))
  }
  process.exitCode = issues.length ? 1 : 0
}

try { main() } catch (err) {
  console.error('RepoPulse Guard:',err instanceof Error ? err.message : String(err))
  process.exitCode = 2
}
