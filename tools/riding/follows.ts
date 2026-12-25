// Somebody who has never ridden a dressage test and does what the screen says. He looks along
// the line, late and not quite, taps the arrows, reads a hint half a second after it came, does
// just that and nothing else, and lets go as late. Where he gets stuck, the hints are wrong.
//   npx tsx tools/riding/follows.ts [test|event|gp|special|music] [guided|novice|club|expert] [rides]
import {Coach} from '../../web/interface/court-cue'
import type {Aid} from '../../web/interface/court-cue'
import {presetAids,type Preset} from '../../web/interface/aids'
import {Body,noPad} from '../../web/ride/body'
import {court,followTest,helpInTest} from '../../web/ride/court'
import {packAssists} from '../../content/ride-events'
import {len} from '../../content/courses'
import {module29,rideTest,type Hand} from './dressage'
type Cue=(Aid|'halt'|'salute')[]
const keyOf:Partial<Record<Aid,string>>={legs:'jump',reins:'collect',back:'down',forward:'up',lead:'lead',left:'left',right:'right',legL:'latL',legR:'latR',reinL:'short',reinR:'long'}
const late=54,looks=24,misses=.077 // ticks to read and act, ticks behind with his eyes, and how far off they wander
export function follows(set:Preset,seed=1):Hand{
 let r=seed*7919;const chance=()=>{r=r*16807%2147483647;return r/2147483647}
 const help=presetAids[set],coach=new Coach(),body=new Body(),held=new Map<string,number>(),read:Cue[]=[],eyes:number[]=[]
 let off=0,lead=-999,halt=-999,salute=-999,slower=-999,pushed=false,spins=0,straight=0
 return (s,j,m,x)=>{
  const ms=s[0]*1000/120,still=j.still&&m.special!==1
  let cue:Cue=still?j.hold>=j.holdGoal?['salute']:s[4]>.01?['halt']:[]:[]
  const told=coach.ask(s,j);if(told)cue=told.aids
  if(!j.still&&j.moves[j.index+1]?.gait===0&&j.progress>.72&&len([s[1],s[2]],m.path.at(-1)!)<Math.max(1.75,s[4]*s[4]/9.4+.92))cue=['halt']
  read.push(cue);eyes.push(followTest(s,m,j.j));off+=-off*.02+(chance()-.5)*misses
  const now=read[Math.max(0,read.length-1-late)]!,want=eyes[Math.max(0,eyes.length-1-looks)]!+off,on=new Set(now.map(a=>keyOf[a as Aid]))
  const key=(k:string,down:boolean)=>{if(!down)held.delete(k);else if(!held.has(k))held.set(k,ms)}
  for(const k of ['collect','down','up','short','long'])key(k,on.has(k))
  for(const k of ['jump','latL','latR'])key(k,on.has(k)&&s[0]%78<24)
  // Nobody rides round and round one spot: after a while he goes straight for a moment.
  spins=Math.abs(want)>.8?spins+1:Math.max(0,spins-2);if(spins>960){straight=240;spins=0}if(straight>0)straight--
  const turn=straight?0:on.has('left')?-1:on.has('right')?1:want,taps=(n:number)=>n>.12&&(n>.5||s[0]%40<n*70)
  key('left',taps(-turn));key('right',taps(turn))
  let act=on.has('up')&&!pushed&&s[5]<1?1:0;pushed=on.has('up')
  if(on.has('lead')&&s[0]-lead>200){act|=16;lead=s[0]}
  if(now[0]==='halt'&&s[0]-halt>150){act|=4;halt=s[0]}
  if(now[0]==='salute'&&s[0]-salute>60){act|=8;salute=s[0]}
  if(on.has('down')&&s[0]-slower>90&&s[5]>m.gait){act|=2;slower=s[0]}
  const since=(k:string)=>held.has(k)?ms-held.get(k)!:undefined,look=body.look(since)
  const c=body.read({help,target:s[5],air:false,country:false,own:true,test:true},since,Math.round(look*64)/64,noPad())
  c[5]|=act;c[6]=helpInTest(packAssists(help,court),s);c.forEach((v,i)=>x[i]=v)
 }
}
if(process.argv[1]?.endsWith('riding/follows.ts')){
 const [,,id='test',set='novice',n='5']=process.argv,wasm=module29()
 for(let i=1;i<=+n;i++){const r=rideTest(wasm,id,follows(set as Preset,i),{seed:i});console.log(id,set,i,r.done?r.score.toFixed(1)+' %':'NOT FINISHED at '+r.lines.length,r.seconds.toFixed(0)+' s')}
}
