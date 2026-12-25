// The lines that a rider sees in a horse, tick by tick, out of the pose that the game draws: how steep the
// neck stands, how far the nose is in front of the plumb line, whether he goes uphill, how he leans and
// where his feet are under him. Degrees and centimetres, lean and hips above nought with the right side low.
//   npx tsx tools/gait/body.ts '{"ring":1,"seed":1}'       a round, beside what was measured on real horses
//   npx tsx tools/gait/body.ts '{"flat":1,"to":4190}'      every gait on the flat (flat.ts)
import {Matrix4,Vector3} from 'three'
import {mare} from '../../tests/rig-canvas'
import {follow} from '../../web/horse/life'
import {pointAt,type PointName} from '../../web/horse/rig-points'
import {styles} from '../../web/horse/style-table'
import type {Run} from '../../web/run'
import {empty} from '../../web/sim'
const {pair}=await import('../../web/pair'),deg=180/Math.PI
export type Line={tick:number,v:number,phase:number,gait:number,air:number,prep:number,left:number,turn:number,lead:number,withers:number,croup:number,poll:number,neck:number,nose:number,uphill:number,lean:number,hips:number,trunk:number,tips:number,hipsYaw:number,saddle:number[],toes:number[],stifles:number[],tail:number,points:Record<string,Vector3>}
export async function seen(run:Run,{style,low=true}:{style?:number,low?:boolean}={}){
 const actor=pair(await mare(low),0,run.course.mode,true,run.course);if(style!==undefined)actor.way.manner=styles[style]
 const bones=actor.horse.skeleton.bones,bone=(n:string)=>bones.find(b=>b.name===n)!.matrix
 // How far shank and thigh are turned against each other.
 const pitch=(n:string)=>Math.atan2(bone(n).elements[1],bone(n).elements[0])*deg
 const roll=(m:Matrix4)=>Math.asin(Math.max(-1,Math.min(1,-m.elements[9])))*deg
 return (tick:number):Line=>{
  // A seek rides up to two seconds again from the last checkpoint. To the next few ticks it is the same ride one step further.
  const on=tick-run.s[0];if(on>=0&&on<=8)for(let i=0;i<on;i++)run.step(empty());if(run.s[0]!==tick)run.seek(tick)
  const s=run.s
  follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},s,s[0]/120,run.leanAt())
  actor.pose(s,tick/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
  const at=(n:PointName)=>pointAt(actor.horse.skeleton,n,new Vector3()),[w,c,p,f,n]=(['withers','croup','poll','forehead','nose'] as const).map(at)
  // Points stand in the frame of the horse: x ahead, y up, z to the right.
  return {tick,v:s[4],phase:s[7],gait:s[6],air:s[19],prep:s[36],left:s[136],turn:s[32],lead:s[8],withers:100*w.y,croup:100*c.y,poll:100*p.y,
   neck:Math.atan2(p.y-w.y,Math.hypot(p.x-w.x,p.z-w.z))*deg,nose:Math.atan2(n.x-f.x,f.y-n.y)*deg,uphill:Math.atan2(w.y-c.y,w.x-c.x)*deg,
   lean:roll(bone('Spine')),hips:roll(bone('Pelvis')),trunk:Math.atan2(bone('Spine').elements[1],bone('Spine').elements[0])*deg,tips:Math.atan2(bone('Pelvis').elements[1],bone('Pelvis').elements[0])*deg,hipsYaw:(Math.atan2(-bone('Pelvis').elements[2],bone('Pelvis').elements[0])-Math.atan2(c.z-w.z,w.x-c.x))*deg,saddle:Object.values(actor.way.back),toes:actor.feet.map(f=>100*new Vector3().setFromMatrixPosition(f.matrix).y),stifles:['LH','RH'].map(n=>pitch(n+'Lower')-pitch(n+'Upper')),tail:100*mean(actor.tail.ends.map(e=>new Vector3().copy(e).applyMatrix4(actor.tail.mesh.matrixWorld).y)),points:{withers:w,croup:c,poll:p,nose:n,bit:at('bitL'),dock:at('dock'),seat:at('seat'),...Object.fromEntries([0,1,2,3].map(i=>['foot'+i,new Vector3(s[48+4*i],s[49+4*i],s[50+4*i])]))}}
 }
}
const mean=(a:number[])=>a.reduce((x,y)=>x+y,0)/a.length
export const middle=(l:Line[],k:'neck'|'nose'|'uphill'|'lean'|'withers'|'croup'|'poll'|'v')=>mean(l.map(q=>q[k]))
// Whole strides, cut where the phase begins anew. A stride with a jump, or a change of gait or of lead in it, is left out.
export function strides(l:Line[]){
 const out:Line[][]=[];let one:Line[]=[]
 for(let i=1;i<l.length;i++){
  if(l[i].phase<l[i-1].phase-.5){if(one.length>5&&one[0].phase<.1&&one.at(-1)!.phase>.9&&one.every(q=>q.air<0&&q.gait===one[0].gait&&q.lead===one[0].lead))out.push(one);one=[]}
  one.push(l[i])
 }
 return out
}
// How far something goes to and fro in one stride. What it has gone on by from the beginning to the end of it is taken out:
// a horse that is just coming into a turn leans over by 10 degrees and does not roll by them.
export function travel(l:Line[],f:(q:Line)=>number){
 const v=l.map(f),on=(v[v.length-1]-v[0])/(v.length-1),w=v.map((x,i)=>x-on*i);return Math.max(...w)-Math.min(...w)
}
// What has been measured on real horses at the canter, as in tools/gaits.ts. nose is out of photographs of show jumpers between two fences.
const real:Record<string,[number,number]>={withers:[13,23],croup:[16,24],poll:[18,28],neck:[5,11],trunk:[7,9],hipsRoll:[7,9.5],hipsTip:[15,16],saddleRoll:[4,7.8],hipsYaw:[5.2,7.2],nose:[6,14]}
if(process.argv[1]?.endsWith('body.ts')){
 const {ridden}=await import('../shoot/scripted'),{ridden:flat}=await import('./flat'),o=JSON.parse(process.argv[2]??'{}')
 const run=o.flat?flat(o):ridden({rider:'good',ring:1,seed:1,...o}),f=await seen(run,o),all:Line[]=[]
 for(let t=o.from??240;t<Math.min(o.to??6000,run.end??1e9);t+=o.step??3){const q=f(t);all.push(q)}
 const flatly=all.filter(q=>q.air<0&&q.gait>=3&&(q.left<0||q.left>3)),show=(name:string,l:Line[])=>{if(l.length)console.log(name.padEnd(22),String(l.length).padStart(5),(['v','neck','nose','uphill','withers','croup','poll'] as const).map(k=>{const v=l.map(q=>q[k]).sort((a,b)=>a-b),at=(p:number)=>v[Math.floor(p*(v.length-1))].toFixed(k==='v'?1:0);return k+' '+mean(v).toFixed(1)+' ('+at(.1)+' to '+at(.9)+')'}).join('  '))}
 console.log('Where he carries himself, mean and the middle eight tenths')
 show('canter, no fence',flatly);show('straight',flatly.filter(q=>Math.abs(q.turn*q.v/9.81)<.08));show('in a turn',flatly.filter(q=>Math.abs(q.turn*q.v/9.81)>.2));show('last three strides',all.filter(q=>q.air<0&&q.gait>=3&&q.left>=0&&q.left<=3));for(const g of [0,1,2])show(['halt','walk','trot'][g],all.filter(q=>q.gait===g))
 const cut=strides(all).filter(l=>l[0].gait>=3&&l.every(q=>q.left<0||q.left>2.6))
 const ways:Record<string,(q:Line)=>number>={withers:q=>q.withers,croup:q=>q.croup,poll:q=>q.poll,neck:q=>q.neck,nose:q=>q.nose,trunk:q=>q.trunk,hipsRoll:q=>q.hips,hipsTip:q=>q.tips,saddleRoll:q=>q.lean,hipsYaw:q=>q.hipsYaw,hipsOnSaddle:q=>q.hips-q.lean,croupAcross:q=>100*q.points.croup.z,withersAcross:q=>100*q.points.withers.z}
 console.log('\n'+cut.length,'strides of the canter between the fences: how far each thing goes to and fro in one stride')
 for(const [k,f] of Object.entries(ways)){const v=cut.map(l=>travel(l,f)).sort((a,b)=>a-b),at=(p:number)=>v[Math.floor(p*(v.length-1))],r=real[k],m=at(.5);console.log(k.padEnd(14),m.toFixed(1).padStart(6),`  (${at(.1).toFixed(1)} to ${at(.9).toFixed(1)})`.padEnd(20),r?`real ${r[0]} to ${r[1]}   ${m<r[0]?(m-r[0]).toFixed(1):m>r[1]?'+'+(m-r[1]).toFixed(1):'ok'}`:'')}
}
