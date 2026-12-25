// A trainer's eye on the three riders: does the leg lie on the horse, how far do they lean,
// how do hip, knee and elbow close, and do the hands lead to the mouth. One stride of
// every gait and one jump each, measured on the bodies that ship.
//   npx tsx tests/people/seat.test.ts           table and check
//   TABLE=1 npx tsx tests/people/seat.test.ts   a new table of the horse's side for ride-fit.ts
import assert from 'node:assert/strict'
import {mare} from '../rig-canvas'
import {schooling} from '../../content/courses'
import {flank,knots} from '../../web/people/ride-fit'
import {gaits,measure,outline,ride,type Gait,type Reading} from './seat-kit'
const {pair}=await import('../../web/pair')
const {loadRider}=await import('../../web/rider')
// The three of the player and the three rivals of the career. WHO=3 looks at one alone.
const all_=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5];await Promise.all(all_.map(loadRider))
const {cut}=await import('../../content/jumpoff'),{tour}=await import('../../content/tour')

// ---- The horse's side ------------------------------------------------------------
{
 const {side}=outline(pair(await mare(false),0,0,false,schooling)),{x0,y0,step,rows,cols}=knots,seen:[number,number,number][]=[]
 for(let x=x0;x<=.3205;x+=.01)for(let y=y0;y<=1.6205;y+=.01)if(side(x,y))seen.push([x,y,side(x,y)*1000])
 if(process.env.TABLE){
  // Least squares, with a weak pull to a straight line where the table has nothing to hold.
  const n=rows*cols,A=Array.from({length:n},()=>new Float64Array(n+1)),b3=(t:number)=>{t=Math.abs(t);return t<1?2/3-t*t+t**3/2:t<2?(2-t)**3/6:0}
  const add=(row:[number,number][],value:number)=>{for(const [i,a] of row){for(const [j,b] of row)A[i][j]+=a*b;A[i][n]+=a*value}}
  for(const [x,y,z] of seen){const row:[number,number][]=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const w=b3((x-x0)/step+1-i)*b3((y-y0)/step+1-j);if(w)row.push([j*cols+i,w])}add(row,z)}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*cols+i;if(i&&i<cols-1)add([[k-1,.15],[k,-.3],[k+1,.15]],0);if(j&&j<rows-1)add([[k-cols,.15],[k,-.3],[k+cols,.15]],0)}
  for(let i=0;i<n;i++){
   let p=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k
   const row=A[p];A[p]=A[i];A[i]=row
   for(let k=0;k<n;k++)if(k!==i){const f=A[k][i]/A[i][i];if(f)for(let m=i;m<=n;m++)A[k][m]-=f*A[i][m]}
  }
  console.log(Array.from({length:rows},(_,j)=>' ['+Array.from({length:cols},(_,i)=>Math.round(A[j*cols+i][n]/A[j*cols+i][j*cols+i])).join(',')+']').join(',\n'))
 }
 const off=seen.map(([x,y,z])=>flank(x,y)*1000-z),rms=Math.sqrt(off.reduce((a,b)=>a+b*b,0)/off.length),most=Math.max(...off.map(Math.abs))
 console.log(`The horse's side in ride-fit.ts is ${rms.toFixed(1)} mm off on the whole and ${most.toFixed(0)} mm at an edge`)
 assert(rms<4&&most<20,'Horse or saddle have changed. Run with TABLE=1 and copy the table into web/people/ride-fit.ts')
}

// ---- Every class can be ridden --------------------------------------------------
// A speed class and a jump-off are a mode of their own. Whoever starts there sits as in
// any other show jumping class, and no foot is lost on the way to it.
{
 const model=await mare(true),classes=[...tour.flat(),...tour.map(([round])=>cut(round)),schooling]
 const modes=new Map(classes.map(c=>[c.mode,c]))
 assert(modes.has(0)&&modes.has(3),'There is no speed class and no jump-off to try')
 const placed=(who:number,mode:number,c=modes.get(mode))=>pair(model,who,mode,true,c).limbs.flatMap(l=>[l.thigh,l.shin,l.shoe,l.arm,l.sleeve,l.hand].flatMap(o=>[...o.position.toArray(),...o.quaternion.toArray()]))
 for(const who of all_){
  const usual=placed(who,0,schooling)
  for(const mode of [0,1,2,3])assert(placed(who,mode,modes.get(mode)??schooling).every(Number.isFinite),`Rider ${who} cannot be seated in mode ${mode}`)
  assert.deepEqual(placed(who,3),usual,`Rider ${who} sits differently in a speed class`)
 }
}

// ---- The seat --------------------------------------------------------------------
type Band=[number,number]
// Leg: millimetres of air between knee or calf and the horse, below nought pressed into
// cloth, leather and flesh. The rest in degrees. Trunk 0 is upright, forward is above it.
const want:Record<'halt'|'walk'|'trot'|'canter'|'gallop',Record<'knee'|'calf'|'trunk'|'elbow'|'line',Band>>={
 halt:{knee:[-22,4],calf:[-8,8],trunk:[0,8],elbow:[95,130],line:[0,12]},
 // The heads of the horses are measured from photographs since horse-19, the bit lies up to 2 mm elsewhere, and the elbow goes
 // along by a tenth of a degree or two: 91.9 at the trot, where 92.1 was, and just over the 130.0 of before at the walk.
 walk:{knee:[-22,4],calf:[-8,9],trunk:[2,11],elbow:[95,130.5],line:[0,30]},
 trot:{knee:[-24,10],calf:[-8,8],trunk:[5,20],elbow:[91.5,130],line:[0,20]},
 canter:{knee:[-26,10],calf:[-8,8],trunk:[10,22],elbow:[82,137],line:[0,26]},
 // Across the country: out of the saddle, the back flat and the shoulders low. Until behind-5 it
 // was 25 to 43, which is a show jumper's canter and looked like somebody sitting down.
 gallop:{knee:[-11,17],calf:[-15,4],trunk:[42,56],elbow:[80,142],line:[0,30]}
}
const span=(list:number[])=>[Math.min(...list),Math.max(...list)] as Band,show=([a,b]:Band)=>(a.toFixed(0)+'..'+b.toFixed(0)).padStart(9)
const wrong:string[]=[]
const hold=(what:string,[a,b]:Band,[lo,hi]:Band)=>{if(a<lo||b>hi)wrong.push(`${what} ${a.toFixed(1)}..${b.toFixed(1)}, wanted ${lo}..${hi}`)}
console.log('rider gait       knee     calf    trunk      hip    elbow     line     seat    hands')
for(const who of all_)for(const gait of gaits as readonly Gait[]){
 if(gait==='small'&&who)continue
 const r=await ride(who,gait),read=measure(r.actor),all:(Reading&{at:number})[]=[],points:Reading['points'][]=[]
 // Every tick for the points, every sixth for the skin.
 let n=0
 r.each(at=>{const m=n++%6===0||gait==='halt';if(m)all.push({...read(),at});const p=r.actor,l=p.limbs;points.push([p.torso.position,l[0].arm.position.clone().add(l[1].arm.position).multiplyScalar(.5),p.face.position,...l.flatMap(q=>[q.shin.position,q.shoe.position,q.sleeve.position,q.hand.position])].map(v=>v.clone()))})
 const of=(f:(r:Reading)=>number,when=(_:number)=>true)=>span(all.filter(r=>when(r.at)).map(f)),name=who+' '+gait
 const knee=span(all.flatMap(r=>r.knee)),calf=span(all.flatMap(r=>r.calf)),trunk=of(r=>r.trunk),hip=of(r=>r.hip),elbow=of(r=>r.elbow),line=of(r=>r.line),seat=of(r=>r.seat),hands=of(r=>r.hands)
 console.log(name.padEnd(12),[knee,calf,trunk,hip,elbow,line,seat,hands].map(show).join(''))
 // No part of the leg is in the horse itself.
 hold(name+' in the horse',of(r=>r.skin),[0,2]);hold(name+' in the saddle',of(r=>r.inside),[0,26])
 // The heel is the lowest point of the rider.
 hold(name+' heel',of(r=>r.heel),[5,24])
 hold(name+' kneecap',of(r=>Math.abs(r.kneeOut)),[0,25])
 if(gait in want){
  const w=want[gait as keyof typeof want]
  for(const [k,v] of Object.entries({knee,calf,trunk,elbow,line}))hold(name+' '+k,v,w[k as keyof typeof w])
  hold(name+' hands',hands,[150,215])
  // The head stays level: it rises and falls half as much as the withers do in canter, and
  // it does not swing to and fro.
  if(gait==='canter'||gait==='gallop'){
   const swing=(k:0|1)=>{const v=points.map(p=>p[2].getComponent(k)*1000);return Math.max(...v)-Math.min(...v)}
   hold(name+' head up and down',[0,swing(1)],[0,90]);hold(name+' head to and fro',[0,swing(0)],[0,75])
  }
  if(gait==='canter'||gait==='trot'){
   // The body lives: hip and elbow open and close, and the seat comes up with the horse.
   const open=(b:Band)=>b[1]-b[0]
   if(open(hip)<5||open(elbow)<8||open(seat)<15)wrong.push(`${name} is stiff: hip ${open(hip).toFixed(1)}, elbow ${open(elbow).toFixed(1)}, seat ${open(seat).toFixed(0)}`)
  }
 }
 if(gait==='jump'){
  const over=(t:number)=>t>.3&&t<.62,land=(t:number)=>t>.95&&t<1.1
  hold(name+' trunk before',of(r=>r.trunk,t=>t<-.05),[11,24]);hold(name+' trunk in the air',of(r=>r.trunk,over),[49,63]);hold(name+' trunk landing',of(r=>r.trunk,land),[18,33])
  hold(name+' hip in the air',of(r=>r.hip,over),[65,100]);hold(name+' hip landing',of(r=>r.hip,land),[104,136])
  hold(name+' knee',knee,[-26,14]);hold(name+' calf',calf,[-14,8]);hold(name+' elbow',elbow,[62,150]);hold(name+' hands',hands,[150,275])
  // Fist, forearm and mouth in one line once the neck is stretched.
  hold(name+' line in the air',of(r=>r.line,t=>t>.45&&t<.8),[0,25])
 }
 // Nothing jumps from one tick to the next: hip, shoulders, head, knees, feet, elbows and
 // hands, in millimetres per tick and per tick squared. The take-off itself is a push.
 let fast=0,sharp=0
 for(let i=1;i<points.length;i++)for(let k=0;k<points[i].length;k++){
  fast=Math.max(fast,points[i][k].distanceTo(points[i-1][k])*1000)
  if(i>1)sharp=Math.max(sharp,points[i][k].clone().add(points[i-2][k]).addScaledVector(points[i-1][k],-2).length()*1000)
 }
 if(gait!=='halt')hold(name+' step',[0,fast],[0,gait==='jump'||gait==='small'?50:22]);if(gait!=='halt')hold(name+' jerk',[0,sharp],[0,gait==='jump'||gait==='small'?22:6])
}
assert(!wrong.length,'\n'+wrong.join('\n'))
