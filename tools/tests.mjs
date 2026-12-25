// The whole test list, several at a time. npm test runs it here and the
// checks on GitHub run it in parts:
//   node tools/tests.mjs            everything
//   node tools/tests.mjs 2/4        the second of four parts
//   node tools/tests.mjs horse yard only tests with one of these words in the name
// The list is tools/test.sh. A new test does not have to be written there: any
// tests/<department>/<name>.test.ts or .test.mjs is found by itself.
import {spawn} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {availableParallelism} from 'node:os'
const listed=readFileSync('tools/test.sh','utf8').split('\n').map(l=>l.trim()).filter(l=>/^(npx|node|bash) /.test(l)).map(l=>l.replace('npx --no-install ','node_modules/.bin/'))
const found=readdirSync('tests',{recursive:true}).map(f=>'tests/'+f.replaceAll('\\','/')).filter(f=>/^tests\/[^/]+\/.+\.test\.(ts|mjs)$/.test(f)).sort().map(f=>(f.endsWith('.ts')?'node_modules/.bin/tsx ':'node ')+f)
let all=[...new Set([...listed,...found])]
const args=process.argv.slice(2),part=args.find(a=>/^\d+\/\d+$/.test(a)),words=args.filter(a=>a!==part)
if(words.length)all=all.filter(c=>words.some(w=>c.includes(w)))
// The longest first, each to the part that has the least to do so far. Seconds
// of the long ones are in test-times.json, from the log of the checks on GitHub.
const short=cmd=>cmd.replace('node_modules/.bin/','')
if(part){
 const [k,n]=part.split('/').map(Number),times=JSON.parse(readFileSync('tools/test-times.json','utf8')),load=Array(n).fill(0)
 const seconds=c=>times[short(c)]??7
 all=[...all].sort((a,b)=>seconds(b)-seconds(a)).filter(c=>{const i=load.indexOf(Math.min(...load));load[i]+=seconds(c);return i===k-1})
}
if(!all.length){console.error('No such test');process.exit(1)}
const count=all.length,failed=[],slow=[],begun=Date.now(),limit=+(process.env.LIMIT||240)
const one=cmd=>new Promise(done=>{
 const start=Date.now(),child=spawn(cmd,{shell:true,detached:true,env:{...process.env,FORCE_COLOR:'0'}})
 let out='',late=false
 child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>out+=d)
 const clock=setTimeout(()=>{late=true;try{process.kill(-child.pid,'SIGKILL')}catch{}},limit*1000)
 child.on('close',code=>{
  clearTimeout(clock)
  const time=(Date.now()-start)/1000,name=short(cmd)
  slow.push([time,name])
  if(code!==0){failed.push(name);console.log(`\nFAILED ${name}${late?` after ${limit} s`:''}\n${out.slice(-4000)}`)}
  else console.log('ok',time.toFixed(1).padStart(6),name)
  done()
 })
})
await Promise.all(Array.from({length:Math.min(count,+(process.env.JOBS||availableParallelism()))},async()=>{while(all.length)await one(all.shift())}))
console.log(`\n${count-failed.length} of ${count} passed in ${Math.round((Date.now()-begun)/1000)} s. Longest: ${slow.sort((a,b)=>b[0]-a[0]).slice(0,3).map(([t,n])=>n+' '+t.toFixed(0)+' s').join(', ')}`)
if(failed.length){console.log('Failed:\n '+failed.join('\n '));process.exit(1)}
