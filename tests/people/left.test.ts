// Left behind over a fence has to look like a mistake at the first glance, seen from behind where the player is. Two juries saw a rider
// with a calm, straight back sitting in the saddle over the highest point, and took it for bad animation. So here is held what makes
// it a mistake: he is snapped back, one arm goes out where the sky is behind it, and the landing throws him on the neck.
//   npx tsx tests/people/left.test.ts     WHO=3 one alone, SHOW=1 the table
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
import {St} from '../../content/ride-events'
import {aidsLength,aidsOf,trackAids} from '../../web/people/ride-aids'
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe')
const names=['Elena','Marcus','Marta','Halvard','Luana','Valentin'],who_=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5],wrong:string[]=[];await Promise.all(who_.map(loadRider))
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(1)}, wanted ${lo} to ${hi}`)}
const run=ridden({rider:'good',version:32}),low=await mare(true),deg=180/Math.PI,events=run.rec.events as {type:number,tick:number}[]
const up=events.filter(e=>e.type===3)[5].tick,down=events.find(e=>e.type===12&&e.tick>up)!.tick,v=new Vector3()
// The same ride once as it was, and once by somebody who did not fold over that fence.
const looks=(late:boolean)=>{const a:number[]=Array(aidsLength).fill(0),out=new Map<number,ReturnType<typeof aidsOf>>();for(let t=up-200;t<down+150;t++){run.seek(t);const s=run.s.slice();if(late&&s[19]>=0&&t>=up)s[St.Weight]=-Math.min(1,.4+s[19]*4);trackAids(a,s);out.set(t,aidsOf(a))}return out}
const rides=[looks(false),looks(true)]
for(const who of who_){
 const actor=pair(low,0,0,true,run.course,false,{...lookOf(0),who}),bone=(n:string)=>actor.person.skeleton.bones.find(b=>b.name===n)!.matrix
 const film=(late:number)=>{
  const rows:{t:number,chest:number,arm:number,seat:number,points:Vector3[]}[]=[]
  for(let t=up-20;t<down+130;t++){
   if(run.s[0]!==t)run.seek(t);const s=run.s,look=run.lookAt(s)
   actor.pose(s,t/120,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(s),{...look,rider:{...look.rider!,aids:rides[late].get(t)!}},run.version,run.shoesAt(s))
   const l=actor.limbs,seat=v.set(-.034,1.733,0).applyMatrix4(actor.bones[0].matrix).clone();v.setFromMatrixColumn(bone('Thorax'),1).normalize()
   rows.push({t,chest:Math.atan2(v.x,v.y)*deg,arm:Math.max(...l.map(q=>Math.abs(q.wrist.z-actor.torso.position.z)))*1000,seat:actor.torso.position.clone().sub(seat).y*1000,points:[actor.torso.position,actor.face.position,l[0].wrist,l[1].wrist].map(p=>p.clone().sub(seat))})
  }
  return rows
 }
 const good=film(0),late=film(1),of=(r:typeof good,a:number,b:number,f:(q:typeof good[0])=>number)=>r.filter(q=>q.t>=a&&q.t<b).map(f),mid=up+.45*(down-up)
 const back=Math.min(...of(late,up,mid,q=>q.chest)),fold=Math.max(...of(good,up,mid,q=>q.chest)),arm=Math.max(...of(late,up,down,q=>q.arm)),usual=Math.max(...of(good,up,down,q=>q.arm))
 const thrown=Math.max(...of(late,down,down+80,q=>q.chest)),lands=Math.max(...of(good,down,down+80,q=>q.chest)),ends=of(late,down+110,down+130,q=>q.arm).at(-1)!
 // Nothing of it leaps. An ordinary landing gives the helmet 11.6 mm, and the push that snaps him back may be a little harder. How far a point is from the line of the two pictures before it, over a hundred and twentieth of a second.
 const leaps=(r:typeof good)=>[0,1,2,3].map(k=>{let m=0;for(let i=2;i<r.length;i++)m=Math.max(m,r[i].points[k].clone().addScaledVector(r[i-1].points[k],-2).add(r[i-2].points[k]).length()*1000);return m})
 const jerk=leaps(late)
 if(process.env.SHOW)console.log(names[who].padEnd(9),`back ${back.toFixed(0)} against ${fold.toFixed(0)}, arm ${arm.toFixed(0)} against ${usual.toFixed(0)} mm, thrown ${thrown.toFixed(0)} against ${lands.toFixed(0)}, at the end ${ends.toFixed(0)} mm, jerk ${jerk.map(x=>x.toFixed(1)).join(' ')} mm`)
 hold(`${names[who]}: how much further back than a rider who folds`,fold-back,25,90);hold(`${names[who]}: how far the arm goes out`,arm-usual,190,700)
 hold(`${names[who]}: how much further down the landing throws`,thrown-lands,9,60);hold(`${names[who]}: how far out the arm still is after a second`,ends,0,420)
 jerk.forEach((x,k)=>hold(`${names[who]}: how much the ${['hip','helmet','left hand','right hand'][k]} leaps`,x,0,[6,16,14,14][k]))
}
assert(!wrong.length,'\n'+wrong.join('\n'))
console.log('Whoever is left behind looks like it from behind: ok')
