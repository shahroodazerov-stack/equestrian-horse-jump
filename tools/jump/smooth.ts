// Does anything twitch over a jump, and does a hoof slide while it stands?
//   npx tsx tools/jump/smooth.ts '{"jumps":[0,4,7]}'
// For every joint the largest change of its speed from one tick to the next, in metres a second
// (the ground may stop a hoof at once, nothing else), and where it was. Then for every
// stance how far that hoof went over the ground while it was flat on it.
import type {Vector3} from 'three'
import {Happens} from '../../content/ride-events'
import {skeleton,type Joints} from './joints'
import {kept} from './rides'
const o={jumps:[0,4,7],from:-.5,to:1.6,horse:0,worst:12,...JSON.parse(process.argv[2]??'{}')}
const run=kept({rider:'near',seed:1,site:5,tall:150,...o}),k=await skeleton(run,o.horse),legs=['LH','LF','RH','RF'],parts=['shoulder/hip','elbow/stifle','knee/hock','fetlock','coronet','toe']
for(const n of o.jumps as number[]){
 const at=run.rec.events.filter(e=>e.type===Happens.TakeOff)[n].tick,rows:{j:Joints,x:number}[]=[],bad:{a:number,t:number,what:string}[]=[]
 let way=0
 for(let i=Math.round(o.from*120);i<=o.to*120;i++){const s=run.s,a=[s[1],s[2]];const j=k.at(at+i,i/120);if(rows.length)way+=Math.hypot(run.s[1]-a[0],run.s[2]-a[1]);rows.push({j,x:way})}
 const points=(j:Joints)=>({...Object.fromEntries(legs.flatMap((l,i)=>parts.map((p,q)=>[l+' '+p,j.legs[i][q]]))),withers:j.withers,croup:j.croup,poll:j.poll,nose:j.nose,seat:j.seat,eyes:j.eyes}) as Record<string,Vector3>
 const all=rows.map(r=>points(r.j))
 for(const what of Object.keys(all[0]))if(!/toe|coronet/.test(what)){
  let worst={a:0,t:0,what}
  for(let i=2;i<all.length;i++){const [a,b,c]=[all[i-2][what],all[i-1][what],all[i][what]],d=120*Math.hypot(a.x-2*b.x+c.x,a.y-2*b.y+c.y,a.z-2*b.z+c.z);if(d>worst.a)worst={a:d,t:rows[i-1].j.t,what}}
  bad.push(worst)
 }
 const landing=run.rec.events.find(e=>e.type===Happens.Landing&&e.tick>at)!
 console.log('jump',n+1,'lands at',((landing.tick-at)/120).toFixed(3))
 console.log(' '+bad.sort((a,b)=>b.a-a.a).slice(0,o.worst).map(b=>b.what+' '+b.a.toFixed(2)+' at '+b.t.toFixed(2)).join(', '))
 const slips:string[]=[]
 legs.forEach((l,i)=>{let first:number|undefined,most=0,t0=0;rows.forEach(({j,x},r)=>{const p=j.legs[i][5].x+x,on=!!(j.mask>>i&1)&&!!(rows[r+1]?.j.mask>>i&1)&&j.legs[i][5].y<.005;if(on){if(first===undefined){first=p;t0=j.t;most=0}most=Math.max(most,Math.abs(p-first))}else if(first!==undefined){slips.push(l+' '+t0.toFixed(2)+': '+(most*100).toFixed(1));first=undefined}})})
 console.log(' centimetres over the ground: '+slips.join(', '))
}
