// What somebody who rides behind him sees: how far pelvis, chest and head roll and turn, and
// where hips, shoulders, elbows and boots are across the way. In the frame of the horse's
// place, which only knows where he stands and where he looks. Degrees and millimetres. Roll above
// nought lowers the right side, turn above nought looks to the right.
import {readFileSync} from 'node:fs'
import {Matrix4,Vector3} from 'three'
import {Run} from '../../web/run'
import {follow} from '../../web/horse/life'
import type {Actor} from './seat-kit'
const deg=180/Math.PI,z=new Vector3()
const lie=(m:Matrix4)=>{z.setFromMatrixColumn(m,2).normalize();return [Math.asin(-z.y)*deg,-Math.atan2(z.x,z.z)*deg]}
export type Behind=ReturnType<typeof behind>
export function behind(a:Actor){
 const m=new Matrix4(),r=a.person.skeleton.bones,[saddleRoll,saddleTurn]=lie(a.bones[0].matrix),bone=(n:string)=>r.find(b=>b.name===n)!.matrix
 const [hipRoll,hipTurn]=lie(bone('Pelvis')),[chestRoll,chestTurn]=lie(bone('Thorax')),[headRoll,headTurn]=lie(bone('Head'))
 const l=a.limbs,mm=(v:Vector3)=>v.z*1000,sh=l[0].arm.position.clone().add(l[1].arm.position).multiplyScalar(.5)
 m.copy(a.bones[0].matrix).invert()
 const boot=l.map(q=>q.shoe.position.clone().applyMatrix4(m).x*1000),seat=new Vector3(-.034,1.733,0).applyMatrix4(a.bones[0].matrix)
 return {saddleRoll,saddleTurn,hipRoll,hipTurn,chestRoll,chestTurn,headRoll,headTurn,
  seatAcross:mm(a.torso.position),chestAcross:mm(sh),headAcross:mm(a.face.position),saddleAcross:mm(seat),headUp:a.face.position.y*1000,chestUp:sh.y*1000,seatUp:a.torso.position.y*1000,saddleUp:seat.y*1000,
  elbowL:l[0].arm.position.z*1000-l[0].sleeve.position.z*1000,elbowR:l[1].sleeve.position.z*1000-l[1].arm.position.z*1000,bootL:boot[0],bootR:boot[1]}
}
const cores:Record<string,WebAssembly.Module>={}
export const core=(version:number)=>{const f=version<5?'ride-v4':version<22?'ride':'ride'+version;return cores[f]??=new WebAssembly.Module(readFileSync('public/'+f+'.wasm'))}
// A ride as it lies in a save, or as quick.mjs takes it with ride=FILE.
export function savedRide(file:string){const d=JSON.parse(readFileSync(file,'utf8'));return new Run(core(d.version),d.c,d.horse,d.help,d.fatigue,d.start,d)}
// The same words to horse and rider as in the game. The events come with it.
export function poseOf(actor:Actor,run:Run,tick:number){
 if(run.s[0]!==tick)run.seek(tick)
 const s=run.s;if(run.version>=22)follow(actor.way,run.rec,s)
 actor.pose(s,tick/120,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(s),run.lookAt(s),run.version,run.shoesAt(s))
 return s
}
