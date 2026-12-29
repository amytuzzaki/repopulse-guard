import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync, spawnSync} from 'node:child_process'

function fixture(t,files) {
  const cwd = mkdtempSync(join(tmpdir(),'pulse-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const git = (...args)=>execFileSync('git',args,{cwd,stdio:'pipe'})
  const put = (f,s)=>writeFileSync(join(cwd,f),s)
  git('init')
  for(const [file,data] of Object.entries(files)) put(file,data)
  git('add','.')
  git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-m','base')
  function run(status,...args) {
    const cli = fileURLToPath(new URL('../src/cli.ts',import.meta.url))
    const r = spawnSync(process.execPath,[cli,'scan','--json',...args],{cwd,encoding:'utf8'})
    assert.equal(r.status,status,r.stderr+r.stdout)
    if(status!==2) return JSON.parse(r.stdout)
  }
  return {run,put,remove:f=>rmSync(join(cwd,f))}
}

test('deleting a target breaks untouched documentation',t=>{
  const {run,remove}=fixture(t,{'README.md':'[guide](guide.md)','guide.md':'ok'})
  remove('guide.md')
  assert.equal(run(1,'--base','HEAD').issues[0].target,'guide.md')
})
test('shifted lines are suppressed, additional duplicates count',t=>{
  const link='[old](a.md)'
  const {run,put}=fixture(t,{'README.md':link})
  put('README.md','\n'+link+'\n'+link)
  const result=run(1,'--base','HEAD')
  assert.equal(result.existing,1)
  assert.deepEqual(result.issues.map(i=>i.line),[3])
})
test('ignore code examples, anchors and external links, resolve URL encoding',t=>{
  fixture(t,{'a b.md':'ok','README.md':'[ok](a%20b.md#x) [web](https://example.org) [here](#a)\n~~~\n[x](y)\n~~~'}).run(0)
})
test('only real direct JS references, no values',t=>{
  const {run}=fixture(t,{'.env.example':'export PORT=123','.env':'TOKEN=private',
    'app.ts':"// process.env.FAKE\nconst a='process.env.NO'; process.env.PORT; process.env['TOKEN']"})
  assert.deepEqual(run(1).issues,[{rule:'missing-env',file:'app.ts',target:'TOKEN',line:2}])
})
test('removing documentation for a variable creates a finding',t=>{
  const {run,remove}=fixture(t,{'.env.example':'URL=','app.js':'process.env.URL'})
  remove('.env.example')
  assert.equal(run(1,'--base','HEAD').issues[0].target,'URL')
})
test('preexisting findings alone pass and invalid revision fails',t=>{
  const {run}=fixture(t,{'a.md':'![x](gone.png)'})
  assert.equal(run(0,'--base','HEAD').existing,1)
  run(2,'--base','no-such-revision')
})
