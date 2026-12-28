// WHICH OF TWO COPIES OF THE GAME THINKS LONGER? A machine in the cloud can be a
// third faster in one hour than in the next, so numbers from two sittings prove
// nothing. This rides both in turns and compares each run with its neighbour.
//
//   git worktree add ../before origin/main && cp -al node_modules ../before/
//   node tools/cost-ab.mjs ../before . Paris Burghley
//   node tools/cost-ab.mjs ../before . --turns=5 --seconds=10 --preset=balanced
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
const args=process.argv.slice(2),plain=args.filter(a=>!a.startsWith('--')),[a,b,...wanted]=plain,turns=Number(args.find(q=>q.startsWith('--turns='))?.slice(8)??3)
if(!b)throw Error('Name the two folders')
const pass=args.filter(q=>q.startsWith('--')&&!q.startsWith('--turns=')),box=mkdtempSync(tmpdir()+'/ab-')
if(!pass.some(q=>q.startsWith('--seconds=')))pass.push('--seconds=8')
const middle=l=>[...l].sort((x,y)=>x-y)[l.length>>1]
// Each copy is measured by its own tool, which serves the folder that it lies in.
const run=(folder,place)=>{const to=box+'/run.json';rmSync(to,{force:true});execFileSync('node',['tools/cost-script.mjs',place,...pass,'--json='+to],{cwd:resolve(folder),stdio:['ignore','ignore','inherit']});return JSON.parse(readFileSync(to,'utf8')).ms}
try{
 for(const place of wanted.length?wanted:['Paris']){
  const A=[],B=[]
  // First one, then the other goes first, so that a machine that slows down favours neither.
  for(let i=0;i<turns;i++)for(const second of i%2?[1,0]:[0,1])(second?B:A).push(run(second?b:a,place))
  console.log(place)
  for(const [k,name] of [['middle','usual picture'],['slow','95 of 100 under'],['slowest','99 of 100 under']]){
   const x=A.map(m=>m[k]),y=B.map(m=>m[k]),share=middle(x.map((v,i)=>y[i]/v))
   console.log(`  ${name.padEnd(16)} ${middle(x).toFixed(1).padStart(5)} ms, ${middle(y).toFixed(1).padStart(5)} ms: ${Math.round(100*share)} % (${x.map((v,i)=>Math.round(100*y[i]/v)).join(', ')})`)
  }
 }
}finally{rmSync(box,{recursive:true})}
