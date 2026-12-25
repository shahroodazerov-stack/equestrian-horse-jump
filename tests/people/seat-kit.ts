// Measures a rider in the saddle, from the skinned bodies that ship: how close the leg
// lies to flap, cloth and horse, and the angles that a trainer looks at. Used by
// seat.test.ts. Lengths in millimetres, angles in degrees.
import {readFileSync} from 'node:fs'
import {Matrix4,SkinnedMesh,Vector3} from 'three'
import {mare} from '../rig-canvas'
import {pieces} from '../../web/people/suit'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {schooling} from '../../content/courses'
import {trails} from '../../content/country'
import {coursesAt,visit} from '../../content/circuit'
const {pair}=await import('../../web/pair'),{lookOf}=await import('../../web/wardrobe')
export type Actor=ReturnType<typeof pair>
const deg=180/Math.PI

// ---- The horse's side ------------------------------------------------------------
// Half the width of horse, cloth and saddle for every length and height, seen from the
// side, in a grid of 1 cm. All of it stays with the ribs, so one picture of the horse at
// rest is enough. The leathers are not in it: they hang from the bar and give way.
const nx=80,ny=100,x0=-.40,y0=.80,cell=.01
export function outline(actor:Actor){
 const all=new Float32Array(nx*ny),bare=new Float32Array(nx*ny)
 actor.root.traverse(o=>{
  if(!(o instanceof SkinnedMesh)||o!==actor.horse&&!/^Tack (leather|cloth|rope|fleece)$/.test(o.name))return
  const p=o.geometry.attributes.position,ix=o.geometry.index!.array
  for(let i=0;i<ix.length;i+=3){
   const [a,b,c]=[ix[i],ix[i+1],ix[i+2]],az=p.getZ(a),bz=p.getZ(b),cz=p.getZ(c)
   if(az<0||bz<0||cz<0)continue
   const ax=(p.getX(a)-x0)/cell,bx=(p.getX(b)-x0)/cell,cx=(p.getX(c)-x0)/cell,ay=(p.getY(a)-y0)/cell,by=(p.getY(b)-y0)/cell,cy=(p.getY(c)-y0)/cell
   const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
   if(Math.abs(area)<1e-9)continue
   for(let v=Math.max(0,Math.ceil(Math.min(ay,by,cy)));v<=Math.min(ny-1,Math.max(ay,by,cy));v++)for(let u=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));u<=Math.min(nx-1,Math.max(ax,bx,cx));u++){
    const s=((u-ax)*(cy-ay)-(cx-ax)*(v-ay))/area,t=((bx-ax)*(v-ay)-(u-ax)*(by-ay))/area
    if(s<-1e-5||t<-1e-5||s+t>1.00001)continue
    const z=az*(1-s-t)+bz*s+cz*t,k=v*nx+u
    if(z>all[k])all[k]=z
    if(o===actor.horse&&z>bare[k])bare[k]=z
   }
  }
 })
 const read=(g:Float32Array)=>(x:number,y:number)=>{
  const u=(x-x0)/cell,v=(y-y0)/cell,i=Math.floor(u),j=Math.floor(v)
  if(i<0||j<0||i>=nx-1||j>=ny-1)return 0
  const at=(a:number,b:number)=>g[b*nx+a],s=u-i,t=v-j
  // Beyond the edge of a part there is nothing to touch.
  const z=[at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1)]
  return (z[0]*(1-s)+z[1]*s)*(1-t)+(z[2]*(1-s)+z[3]*s)*t
 }
 return {side:read(all),skin:read(bare)}
}

// ---- The rider's leg -------------------------------------------------------------
type Leg={mesh:SkinnedMesh,at:Uint32Array,part:Uint8Array}[]
// Every third point of the leg that looks to the horse. Part 1 is the knee, 2 the calf, 0 the rest.
function legs(actor:Actor){
 const names=actor.person.skeleton.bones.map(b=>b.name),{fit}=actor.person,out:[Leg,Leg]=[[],[]]
 const rest=new Vector3()
 actor.person.root.traverse(o=>{
  if(!(o instanceof SkinnedMesh)||o.name!=='Rider suit')return
  const {position:p,normal:n,skinIndex:j,skinWeight:w}=o.geometry.attributes,lists=[0,1].map(()=>({at:[] as number[],part:[] as number[]}))
  // Breeches and boots are two pieces of the suit: the same points as when each was a mesh.
  const of=o.geometry.attributes._rest,piece=(i:number)=>pieces[Math.round(of.getW(i)*32.767)]
  for(let i=0,start=0;i<p.count;i++){
   if(!i||piece(i)!==piece(i-1))start=i
   if(!/twill|boot/.test(piece(i))||(i-start)%3)continue
   rest.fromBufferAttribute(p,i)
   const side=rest.z>0?1:0,S=side?'R':'L'
   let best=0;for(let k=1;k<4;k++)if(w.getComponent(i,k)>w.getComponent(i,best))best=k
   const bone=names[j.getComponent(i,best)]
   if(!/^(Hip|Thigh|Knee|Shin|Foot)/.test(bone)||n.getZ(i)*(side?1:-1)>.2)continue
   const knee=(fit as unknown as Record<string,number[]>)['knee'+S],ankle=(fit as unknown as Record<string,number[]>)['ankle'+S]
   const down=(knee[1]-rest.y)/(knee[1]-ankle[1])
   lists[side].at.push(i);lists[side].part.push(Math.abs(down)<.11&&bone!=='Thigh'+S+'x'?1:down>.20&&down<.62?2:0)
  }
  lists.forEach((l,s)=>out[s].push({mesh:o,at:Uint32Array.from(l.at),part:Uint8Array.from(l.part)}))
 })
 return out
}

export type Reading={
 knee:[number,number],calf:[number,number]  // gap between leg and saddle or horse, left and right. Below nought it is pressed in
 inside:number                              // deepest point of the leg in saddle or horse
 skin:number                                // deepest point in the bare horse
 trunk:number,hip:number,kneeBend:number,elbow:number
 thigh:number                               // below the horizontal
 toeOut:number,heel:number                  // the foot's turn outwards, and how much lower the heel is
 kneeOut:number                             // where the kneecap looks, away from straight ahead
 hands:number,line:number                   // between the fists, and the bend between forearm and rein
 upperArm:number                            // of the upper arm in front of the hanging line
 seat:number                                // of the hip above its place on the leather
 head:Vector3,points:Vector3[]
}
const angle=(a:Vector3,b:Vector3,c:Vector3)=>a.clone().sub(b).angleTo(c.clone().sub(b))*deg
export function measure(actor:Actor){
 const {side,skin}=outline(actor),leg=legs(actor),p=new Vector3(),back=new Matrix4()
 return ():Reading=>{
  const spine=actor.bones[0].matrix;back.copy(spine).invert()
  const m=actor.limbs
  // The pose of the rider is in the frame of the horse. Skinning wants the world matrices.
  actor.root.updateMatrixWorld(true)
  const home=actor.person.root.matrixWorld.clone().invert(),out={knee:[1e3,1e3],calf:[1e3,1e3],inside:0,skin:0}
  leg.forEach((parts,s)=>{for(const {mesh,at,part} of parts)for(let i=0;i<at.length;i++){
   mesh.getVertexPosition(at[i],p);p.applyMatrix4(mesh.matrixWorld).applyMatrix4(home).applyMatrix4(back)
   const out_=(s?1:-1)*p.z
   if(out_<.03)continue
   const surface=side(p.x,p.y),body=skin(p.x,p.y)
   if(!surface)continue
   const gap=(out_-surface)*1000
   // Above the skirt the seat itself lies between the thighs, and they give.
   if(p.y<1.56){out.inside=Math.max(out.inside,-gap);if(body)out.skin=Math.max(out.skin,(body-out_)*1000)}
   if(part[i]===1)out.knee[s]=Math.min(out.knee[s],gap)
   if(part[i]===2)out.calf[s]=Math.min(out.calf[s],gap)
  }})
  const R=m[1],hipC=actor.torso.position,sh=m[0].arm.position.clone().add(R.arm.position).multiplyScalar(.5),hip=R.thigh.position,knee=R.shin.position,ankle=R.shoe.position
  const mean=(f:(l:typeof R)=>number)=>(f(m[0])+f(m[1]))/2
  const rise=sh.clone().sub(hipC),slant=knee.clone().sub(hip)
  // As a judge at the side sees it. From above the two forearms close to the hands.
  const rein=(i:number)=>{const r=actor.reins[i][0],a=r.along(.90,new Vector3()).sub(r.last).setZ(0),f=r.last.clone().sub(m[i].sleeve.position).setZ(0);return a.angleTo(f)*deg}
  const shin=ankle.clone().sub(knee),face=new Vector3().crossVectors(slant,shin).normalize(),front=new Vector3().crossVectors(face,slant.clone().normalize());if(front.x<0)front.negate()
  // The kneecap looks along the bisector of thigh and shin.
  const cap=slant.clone().normalize().sub(shin.clone().normalize())
  const seat=new Vector3(-.034,1.733,0).applyMatrix4(spine)
  return {...out,knee:out.knee as [number,number],calf:out.calf as [number,number],
   trunk:Math.atan2(rise.x,rise.y)*deg,hip:mean(l=>angle(sh.clone().setZ(l.thigh.position.z),l.thigh.position,l.shin.position)),kneeBend:mean(l=>angle(l.thigh.position,l.shin.position,l.shoe.position)),
   elbow:mean(l=>angle(l.arm.position,l.sleeve.position,l.wrist)),thigh:Math.atan2(-slant.y,slant.x)*deg,
   toeOut:-R.shoe.rotation.y*deg,heel:R.shoe.rotation.z*deg,kneeOut:Math.atan2(cap.z,cap.x)*deg,
   hands:m[0].hand.position.distanceTo(R.hand.position)*1000,line:(rein(0)+rein(1))/2,
   upperArm:mean(l=>Math.atan2(l.sleeve.position.x-l.arm.position.x,l.arm.position.y-l.sleeve.position.y)*deg),
   seat:hipC.clone().sub(seat).dot(new Vector3(0,1,0).transformDirection(spine))*1000,
   head:actor.face.position.clone(),points:[hipC.clone(),sh.clone(),actor.face.position.clone(),...m.flatMap(l=>[l.shin.position.clone(),l.shoe.position.clone(),l.sleeve.position.clone(),l.hand.position.clone()])]}
 }
}

// ---- The rides -------------------------------------------------------------------
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
export type Moment={s:Float32Array,look:()=>void}
export const gaits=['halt','walk','trot','canter','gallop','jump','small'] as const
export type Gait=typeof gaits[number]
// One steady stride of a gait, or one jump from its last stride to the second after it.
// 'jump' is an upright of 1.29 m, 'small' the 0.80 m of the fixed viewpoints.
export async function ride(which:number,gait:Gait,low=true,mode=gait==='gallop'?2:0){
 const field=gait==='gallop',big=gait==='jump',shown=gait==='small'
 // The rivals ride horses of the career. Here they get the three of the stable in turn.
 const foe=which>2?{...lookOf(which%3),who:which}:undefined,mount=which%3
 const c=field?trails[2]:big?visit(coursesAt(0)[1],0,mount,false):schooling,actor=pair(await mare(low),mount,mode,low,c,undefined,foe)
 // The small jump is what shoot.mjs shows. The rest is ridden by hand.
 let run:Run
 if(shown){const r=JSON.parse(readFileSync('public/rounds.json','utf8')).find((r:{id:string})=>r.id==='balanced');r.c=schooling;r.version=14;run=new Run(wasm,schooling,0,r.help,0,0,r)}
 else run=new Run(wasm,c,0,0)
 const presses=gait==='halt'?0:gait==='walk'?1:gait==='trot'?2:field?4:3
 const step=()=>{const cmd=empty();if(!shown){cmd[6]=0;if(run.s[0]<presses)cmd[5]=1;cmd[1]=field?.12:0}run.step(cmd)}
 const pose=(tick=run.s[0])=>{const s=run.s;actor.pose(s,tick/120,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,run.shoesAt(s))}
 const want={halt:0,walk:1,trot:2,canter:3,gallop:4,jump:0,small:0}[gait]
 return {actor,run,pose,course:c,
  // Calls f at every tick of the stride, with its place in it from 0 to 1, or for a jump
  // the seconds since take-off.
  each(f:(at:number,s:Float32Array)=>void){
   if(gait==='halt'){step();for(let i=0;i<3;i++){pose();f(i/3,run.s)}return}
   if(gait==='jump'||gait==='small'){
    let launch=0
    for(let n=0;!launch&&!run.finished;){const before=run.s[19];step();if(before<0&&run.s[19]>=0&&++n===(gait==='jump'?2:1))launch=run.s[0]}
    // Go back and ride it again, so that every tick has its picture.
    const end=launch+170;while(run.s[0]<end&&!run.finished)step()
    const again=shown?run:new Run(wasm,c,0,0,0,0,run.finish());run=again
    again.seek(launch-70)
    while(again.s[0]<Math.min(end-1,again.rec.ticks)){again.step(empty());pose();f((again.s[0]-launch)/120,again.s)}
    return
   }
   const states:{tick:number,phase:number}[]=[]
   while(!run.finished&&run.s[0]<120*40){
    const before=run.s[7];step();const s=run.s,calm=s[6]===want&&s[19]<0&&Math.abs(s[32])<.12&&(want<3||s[21]>7)&&run.sinceTouchdown()>1.2&&(want<3||s[0]>330)
    if(!calm){states.length=0;continue}
    if(s[7]<before){if(states.length>20){run.seek(states[0].tick-1);for(const {tick,phase} of states){while(run.s[0]<tick)step();pose();f(phase,run.s)}return}states.length=0}
    if(states.length||s[7]<before)states.push({tick:s[0],phase:s[7]})
   }
   throw Error('No steady '+gait)
  }}
}
