// The whole test list, several at a time. npm test runs it here and the
// checks on GitHub run it in parts:
//   node tools/tests.mjs            everything
//   node tools/tests.mjs 2/6        the second of six parts
//   LIST=1 node tools/tests.mjs     only names them
//   node tools/tests.mjs horse yard only tests with one of these words in the name
// The list is tools/test.sh. A new test does not have to be written there: any
// tests/<department>/<name>.test.ts or .test.mjs is found by itself.
import {spawn} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {availableParallelism,tmpdir} from 'node:os'
import {Passed} from './passed.mjs'
const listed=readFileSync('tools/test.sh','utf8').split('\n').map(l=>l.trim()).filter(l=>/^(npx|node|bash) /.test(l)).map(l=>l.replace('npx --no-install ','node_modules/.bin/'))
const found=readdirSync('tests',{recursive:true}).map(f=>'tests/'+f.replaceAll('\\','/')).filter(f=>/^tests\/[^/]+\/.+\.test\.(ts|mjs)$/.test(f)).sort().map(f=>(f.endsWith('.ts')?'node_modules/.bin/tsx ':'node ')+f)
let all=[...new Set([...listed,...found])]
const args=process.argv.slice(2),part=args.find(a=>/^\d+\/\d+$/.test(a)),words=args.filter(a=>a!==part)
if(words.length)all=all.filter(c=>words.some(w=>c.includes(w)))
// The longest first, each to the part that has the least to do so far. Seconds
// of the long ones are in test-times.json, from the log of the checks on GitHub.
// Every other test has its part from its name, so a new one moves nobody else and
// each part finds again what it has passed before.
const short=cmd=>cmd.replace('node_modules/.bin/','')
if(part){
 const [k,n]=part.split('/').map(Number),times=JSON.parse(readFileSync('tools/test-times.json','utf8')),load=Array(n).fill(0)
 const place={};for(const [name,s] of Object.entries(times)){const i=load.indexOf(Math.min(...load));load[i]+=s;place[name]=i}
 const named=c=>[...c].reduce((h,q)=>(h*31+q.charCodeAt(0))>>>0,7)%n,seconds=c=>times[short(c)]??0
 all=all.filter(c=>(place[short(c)]??named(short(c)))===k-1).sort((a,b)=>seconds(b)-seconds(a))
}
if(!all.length){console.error('No such test');process.exit(1)}
if(process.env.LIST){console.log(all.map(short).join('\n'));process.exit()}
// A test is left out if nothing it reads has changed since it last passed (tools/passed.mjs).
// The list lies in node_modules/.cache, or in the folder of PASSED. ALL=1 runs every one and
// still writes the list. PASSED= (empty) knows nothing and notes nothing.
const folder=process.env.PASSED??(process.env.CI?'':'node_modules/.cache/passed-tests'),passed=folder?new Passed(folder):undefined,notes=passed&&mkdtempSync(tmpdir()+'/touched-')
if(passed&&!process.env.ALL){
 const before=all.length;all=all.filter(c=>!passed.same(short(c)))
 console.log(`${before-all.length} of ${before} tests are left out: nothing they read has changed since they passed. ALL=1 runs them too`)
 if(!all.length){rmSync(notes,{recursive:true,force:true});process.exit()}
}
const count=all.length,failed=[],slow=[],begun=Date.now(),limit=+(process.env.LIMIT||240)
let begin=0
const alive=new Set
const keepPassed=()=>{if(passed){passed.save(process.env.PASSED_AS||'passed');rmSync(notes,{recursive:true,force:true})}}
// A newer push stops the checks: what has passed until then still counts.
for(const s of ['SIGINT','SIGTERM'])process.once(s,()=>{for(const c of alive)try{process.kill(-c.pid,'SIGKILL')}catch{};keepPassed();process.exit(130)})
const one=cmd=>new Promise(done=>{
 const start=Date.now(),note=notes&&notes+'/'+begin+++'.json',quick=cmd.replace(/^node_modules\/\.bin\/tsx /,'node --import tsx --import ./tools/quick.mjs '),run=note?quick.replace(/^node /,'node --import ./tools/touched.mjs '):quick,child=spawn(run,{shell:true,detached:true,env:{...process.env,FORCE_COLOR:'0',...(note?{TOUCHED:note}:{})}})
 let out='',late=false;alive.add(child)
 child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>out+=d)
 const clock=setTimeout(()=>{late=true;try{process.kill(-child.pid,'SIGKILL')}catch{}},limit*1000)
 child.on('close',code=>{
  clearTimeout(clock);alive.delete(child)
  const time=(Date.now()-start)/1000,name=short(cmd)
  slow.push([time,name])
  if(code!==0){failed.push(name);console.log(`\nFAILED ${name}${late?` after ${limit} s`:''}\n${out.slice(-4000)}`)}
  else{console.log('ok',time.toFixed(1).padStart(6),name);if(note&&existsSync(note))passed.add(name,JSON.parse(readFileSync(note,'utf8')),start)}
  done()
 })
})
await Promise.all(Array.from({length:Math.min(count,+(process.env.JOBS||availableParallelism()))},async()=>{while(all.length)await one(all.shift())}))
keepPassed()
console.log(`\n${count-failed.length} of ${count} passed in ${Math.round((Date.now()-begun)/1000)} s. Longest: ${slow.sort((a,b)=>b[0]-a[0]).slice(0,3).map(([t,n])=>n+' '+t.toFixed(0)+' s').join(', ')}`)
if(failed.length){console.log('Failed:\n '+failed.join('\n '));process.exit(1)}
