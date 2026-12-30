// The rider in the saddle: seat, trunk, head, legs, arms and what the hands do with
// the reins. The pair calls ride() once a frame with what it already knows about the
// horse. ride-seat.ts says how he sits at this moment, ride-fit.ts how his leg lies on
// this horse, and here a body is made of it. Everything is a function of that one
// moment, so a replay or a step back shows the same rider.
import type {Group,Material,Mesh,Object3D,SkinnedMesh} from 'three'
import {beside} from '../costume/beside'
import {sides,type Sides} from './ride-sides'
import {coated,type Coated} from './ride-spare'
import {Euler,Matrix4,Quaternion,Vector3} from 'three'
import {landingFlex,landingPad,riderBack,wristTravel} from '../back'
import {bight} from '../bight'
import {catchStride,clavicle} from '../clavicle'
import type {fieldLoad} from '../field-load'
import {ramp} from '../grip'
import {gaits,gaitsOf} from '../horse/gait-trunk'
import type {Form} from '../horse/jump-form'
import {rigPoints} from '../horse/rig-points'
import {stirrupLeather} from '../costume/stirrup'
import {V,clip,group,loft,mix} from '../mesh'
import {rider as dressed,type Limb} from '../rider'
import type {Dressed} from '../costume/everyday'
import {bendJoint,reach,turnAids} from './joints'
import {flank,ironOf,kneeOf} from './ride-fit'
import {seatOf} from './ride-seat'
import {early,flightBefore,fromBehind,habits,leadOf,landingWave} from './ride-behind'
import type {Looking} from './ride-look'
import {answerOf} from './ride-aids'
import {bearingOf,bearsOf,louder} from './ride-state'
import {mannered,standing,standsFrom} from './ride-light'
import {bell} from '../horse/reactions'
import {blank as unmoved,endOf,faceAt} from './ride-face'
import {patAt} from './ride-pat'
import {actOf,clasp,earned,nothing,smiles,type Asked} from './ride-moments'
import {leftBehind} from './ride-left'
import {byHimself,closes,down as sunk,foldsBy,goes,heels,seen,stays,tips,tucks,waitsBy,waveOf} from './ride-shape'
import {engineStirrup} from '../engine/stirrup'
import {engine} from '../engine/engine'
import {byWeight as hangs_} from './ride-skirts'
import {ironsAt,joltAt,slipsOut,thrownAt} from './ride-jolt'
import {coatOf,fistsOf} from './ride-fists'
import {ARM,PATS,leansFor,nearFor,touchAt,type Touch} from './ride-touch'
import {bar,shade} from './ride-shade'
import {flap} from './ride-tails'
import {rises,rising} from './ride-rise'
import {satOn,type Goes} from './ride-fall-horse'
import {Carried} from './ride-carried'
import {HIGH,LOW,fallOf,into,fallenAt,planOf,spineOf,type Body,type Frame,type Seated} from './ride-fall'
import {fallsBy,heavyOf,leaves,weighsFrom,type Fallen} from './ride-fall-weight'
import {standsAt,type Stands} from './afoot'
import {terrain} from '../../content/courses'
import {St} from '../../content/ride-events'
import type {Way} from '../horse/reactions'
import type {Going} from '../horse/life'
const pi=Math.PI,{sin,cos}=Math,sx=[-1,1]
// Fixed points of the horse, named in docs/horse-rig.md.
const {gripR:{at:GRIP},ironR:{at:IRON},seat:{at:SEAT}}=rigPoints()
// The leather is buckled to the bar under the skirt and comes out at its lower edge.
const BAR=[.105,1.598] as const
// The reins, in metres: between fist and middle, how far they lie
// round the neck, and how far the hands go along it over a fence.
// The rein from the fist to the mouth in metres, how much of a longer or a shorter way the arms do, and how far they go for it.
const CONTACT={long:.79,much:.62,goes:.125}
// How far under the shoulders the hands stay on the way up, how softly, and how much of that goes straight down and not back along the crest.
const UNDER=[.19,.05,.55]
const REIN={apart:.092,bow:.006,least:.012,walk:.07,deepest:.075,along:.15,climb:.25,rise:.04,sink:.09,taut:.8}
// Where a hand pats: on the side of the neck in front of the withers, metres in the frame of
// the horse at rest, and how a flat hand lies there.
const NECK=[.63,1.745,.092],FLAT=[-.42,.0,.16]
// For his own eyes further up, where he sees it, and further still for the quiet lens in front of his face.
const SEEN=[.84,1.897,.099],CALM=[.94,1.950,.126]
// Where both hands lie on the crest: of somebody who lies on the neck, and of one who props himself.
const CREST={up:[.88,1.850],low:[.57,1.855],wide:.056,round:.096}
const _h0=V(),_h1=V(),_lkD=V(),_upY=V(0,1,0)
const apply=(p:Vector3,m:Matrix4)=>p.clone().applyMatrix4(m)
// What he sees himself of his hands is made in ride-fists.ts: the real fists lie sixty-five degrees below his horizon,
// where no lens shows them and an eye only knows of them. The trunk is left out of that picture
// (web/saddle-view.ts), and what the ride knows stays as it is.
function ease(x:number){return x*x*(3-2*x)}
// A joint of the back so high above the hip.
const hinge=(m:Matrix4,q:Quaternion,h:number)=>{_h0.set(0,h,0);_h1.set(0,h,0).applyQuaternion(q);return m.makeRotationFromQuaternion(q).setPosition(_h0.x-_h1.x,_h0.y-_h1.y,_h0.z-_h1.z)}
function link(g:Object3D,a:Vector3,b:Vector3){
 _lkD.subVectors(b,a);g.position.copy(a);g.scale.y=_lkD.length()
 g.quaternion.setFromUnitVectors(_upY,_lkD.normalize())
}
export type Rein={set(start:Vector3,grip:Vector3,sag:number,bow:number,time?:number,speed?:number,hum?:number,beat?:number):void,along?(u:number,out:Vector3):Vector3}
// How far along the thigh a hand lies, how high its middle is over the bone, and how far to the outside.
const LAP=[.60,.105,.012] as const
// The models stand for their portrait with a long neck. Somebody on a horse has the collar under the jaw: so many metres shorter.
// From the saddle nobody sees it, and the lens sits where his eyes were.
const COLLAR=.030
// Before a fence the chin goes on by so many metres, down by so many, and up by this angle.
const AHEAD=[.026,-.007,.075] as const
// The hand that has all the reins: metres higher than beside the neck, and from the middle of the horse.
const HELD=[.040,.020] as const
// So many metres are left over at least on a long rein. And the larger of two that goes over into the other within so much.
const HANGS=.030,softly=(a:number,b:number,over:number)=>.5*(a+b+Math.sqrt((a-b)**2+over*over))
// What the pair knows about the horse at this moment. The names are those of pair.ts.
// A place in the world that the eyes rest on, and how much: whoever films a scene puts it into root.userData.sees.
export type Sees={at:Vector3,much:number}
export type Moment={s:Float32Array,look:{head:number,eye:number,rider?:Looking},cushionXC:ReturnType<typeof fieldLoad>,spine:Matrix4,neckM:Matrix4,headM:Matrix4,air:boolean,kind:number|undefined,form:Readonly<Form>}&
 Record<'t'|'salute'|'touchdown'|'prepared'|'revision'|'fly'|'arc'|'phase'|'speed'|'k'|'col'|'landing'|'incoming'|'resume'|'active'|'walk'|'gallop'|'carriage'|'loadBlend'|'bob'|'pitch'|'rocking'|'sway'|'bend'|'roll'|'shoulderRoll'|'shift'|'barrel'|'drift'|'sink'|'soften'|'raise'|'yieldSeat'|'releaseSeat'|'slideBack'|'roundPush'|'interval'|'age'|'committed'|'before'|'impact'|'nod'|'mouth'|'rebound',number>&{wave:{neck:number,face:number}}
export type Saddled={root:Group,horse:SkinnedMesh,who:number,mode:number,mount:number,low:boolean,plaited:boolean,leather:string,kit:Dressed,reins:Rein[][],bit:readonly number[]}
// The stirrup leather lies on the flap from the bar down and hangs free below it.
const LINKS=11
export function seated({root,horse,who,mode,mount,low,plaited,leather,kit,reins,bit:BIT}:Saddled){
 const dress=mode===1,xc=mode===2
 const person=dressed(who,mode,low,kit) as ReturnType<typeof dressed>&{grip?:(side:number,closed:number)=>void},build=person.fit,{room}=person
 const rider=group(root),torso=group(rider),back=riderBack(group(torso)),face=group(rider)
 rider.add(person.root)
 let lies_:Coated|undefined,sides_:Sides|undefined
 const spare=dress?undefined:bight(root,horse,low,plaited,leather,person.thumbs)
 // The coat and the plaits know where his hands are, in his own picture: ride-shade.ts.
 const under=dress||Array.isArray(horse.material)?undefined:shade(root),p_=V(),q_=V()
 if(under){under.cover(horse.material as Material);root.getObjectByName('Mane')?.traverse(o=>{const m=(o as Mesh).material as Material|undefined;if(m?.customProgramCacheKey?.().startsWith('hair-'))under.cover(m)})}
 // Where the rein is buckled to the ring, at rest. The ring is bent to the body of this horse like all of his tack, and stands up to
 // two and a half centimetres further in or out than on the horse it was drawn for: there the rein ended in the air.
 type Ring=readonly [number,number,number];const drawn:Ring[]=[[BIT[0]-.024,BIT[1]-.026,.083],[BIT[0]-.008,BIT[1]-.052,.083]];let bent:Ring[]|undefined
 const ringAt=(x:number,y:number):Ring=>{
  const p=(root.getObjectByName('Tack metal') as Mesh|undefined)?.geometry.attributes.position;let best=.026,at:Ring=[x,y,.083];if(!p)return at
  for(let i=0;i<p.count;i++){const z=p.getZ(i),off=Math.hypot(p.getX(i)-x,p.getY(i)-y);if(z>.04&&off<.016&&off+.25*Math.abs(z-.083)<best){best=off+.25*Math.abs(z-.083);at=[p.getX(i),p.getY(i),z]}}
  return Math.hypot(at[0]-x,at[1]-y,at[2]-.083)>.0025?at:[x,y,.083]
 }
 const armLength=(build.upper+build.fore+.080)/.588,wristOwn=[0,1].map(j=>person.wristOf({position:V(),quaternion:new Quaternion()} as unknown as Object3D,j,V()))
 const iron=ironOf(room,build,mode,dress?-.010:IRON[0],[SEAT[0],SEAT[1]])
 const limbs=sx.map(()=>({thigh:group(rider),shin:group(rider),shoe:group(rider),arm:group(rider),sleeve:group(rider),hand:group(rider),
  wrist:V(),leather:stirrupLeather(root,leather,LINKS)}))
 // From the ankle to the ball of the foot, which stands on the iron: the heel sinks about it.
 const BALL=[.112,-.074],STAND=dress?.085:.19
 // ---- Out of the saddle ------------------------------------------------------------
 // From the tick of the fall on he lives in the world and not on the horse: his group gets
 // the inverse of the horse's place, and every joint is given in the world.
 const idleHands=[group(root),group(root)],frame:Frame={thigh:build.thigh,shin:build.shin,upper:build.upper,fore:build.fore,hip:build.hip,shoulder:person.shoulder,nape:person.nape,face:person.face}
 const restOf=(j:number,neckM:Matrix4,phase:number,since:number)=>apply(V(GRIP[0]+.10-.02*j+.012*sin(phase),GRIP[1]-.062+.035*bell(since,.12,.02,.25),sx[j]*(.084+.006*sin(phase+1)+.02*bell(since,.2,.05,.5))),neckM)
 let known:{key:string,plan:ReturnType<typeof planOf>,heavy?:Fallen,crash?:Way['crash']}|undefined,body_:ReturnType<typeof heavyOf>
 const home=new Matrix4(),unit=V(1,1,1)
 let carried:Carried|undefined,carriedOn:{at:Seated,home:Matrix4,clock:number,goes:Goes[]}|undefined,lastClock=-9;const lastSpine=new Matrix4(),lastHome=new Matrix4()
 // How the last picture had him, in the place of the horse.
 const seatedNow=():Seated=>({hip:torso.position.clone(),turn:torso.quaternion.clone(),chest:new Quaternion().setFromRotationMatrix(back.thoracic),face:face.quaternion.clone(),head:face.position.clone(),
  shoulders:limbs.map(l=>l.arm.position.clone()),elbows:limbs.map(l=>l.sleeve.position.clone()),wrists:limbs.map(l=>l.wrist.clone()),hands:limbs.map(l=>l.hand.quaternion.clone()),knees:limbs.map(l=>l.shin.position.clone()),ankles:limbs.map(l=>l.shoe.position.clone()),feet:limbs.map(l=>l.shoe.quaternion.clone())})
 function comeOff({t,tick,start}:NonNullable<ReturnType<typeof fallOf>>,way:Way,spine:Matrix4){
  const key=[tick,...Object.values(start)].join()
  if(known?.key!==key||known.crash!==way.crash)known={key,plan:planOf(frame,start),crash:way.crash}
  const over=(x:number,z:number)=>xc?terrain(x,-z):start.ground
  // With the engine his own weight decides how he comes down. He is one body for all his falls, and begins again with each.
  const {position:place,quaternion:q}=root;home.compose(place,q,unit)
  const world=(v:Vector3)=>v.clone().applyMatrix4(home),turned=(r:Quaternion)=>q.clone().multiply(r)
  // Where he is. Had he his own weight already, then where that has brought him since the last picture.
  const on=carriedOn,his=on?new Matrix4().makeTranslation(on.goes[0].goes.clone().add(on.goes[1].goes).multiplyScalar(clip(tick/120-on.clock,0,.05)/2)).multiply(on.home):home,turn_=on?new Quaternion().setFromRotationMatrix(his):q
  const now=on?.at??seatedNow(),to=(v:Vector3)=>v.clone().applyMatrix4(his),as=(r:Quaternion)=>turn_.clone().multiply(r)
  const from:Seated={hip:to(now.hip),turn:as(now.turn),chest:now.chest,face:as(now.face),head:to(now.head),shoulders:now.shoulders.map(to),elbows:now.elbows.map(to),wrists:now.wrists.map(to),
   hands:now.hands.map(as),knees:now.knees.map(to),ankles:now.ankles.map(to),feet:now.feet.map(as)}
  // Did his horse fall with him, then his weight decides from the blow on.
  const horse_=way.fell,sits=!horse_?on&&{body:{...from,hips:[-1,1].map(o=>new Vector3(0,0,frame.hip*o).applyQuaternion(from.turn).add(from.hip))},goes:(v:Vector3)=>v,turns:new Quaternion(),own:on.goes}:satOn(horse_,from,home.clone().multiply(spine),frame.hip,start,carriedOn?.goes),by=(t>=leaves||sits||known.heavy)&&(way.told?.version??0)>=weighsFrom&&(body_??=heavyOf(frame))?known.heavy??=fallsBy(body_,frame,known.plan,over,xc?.6:1,start.speed,start.yaw,way.crash,sits&&{horse:horse_,sits}):undefined
  const at=(when:number)=>by&&(when>=leaves||by.first)?by.at(when,world(V(.6,1.5,0))):fallenAt(frame,known!.plan,when,from,world(V(.6,1.5,0)),floor),floor=xc?(x:number,z:number)=>terrain(x,-z):()=>place.y
  const b:Body=t<rises?at(t):rising(frame,at(rises),start.side,t-rises,world(V(.6,1.5,0)),floor)
  // The irons stay with the horse.
  settle(b,irons.map(hung=>hung&&home.clone().multiply(hung)))
  if(t>rises)person.finger(start.side===1?0:1,PATS,ramp(t-rises,2.1,2.8))
  way.fallen={at:b.hip.clone().lerp(b.head,.45),since:t,now:way.falling&&tick/120+t}
  // Where the horse is, as his head sees it.
  return world(V(.8,1.7,0)).sub(b.head).applyQuaternion(b.face.clone().invert())
 }
 // Every joint where the body has it in the world. `home` is the place of the horse.
 function settle(b:Body,hung:readonly (Matrix4|undefined)[]){
  const {lumbar,thoracic}=spineOf(b.chest)
  torso.position.copy(b.hip);torso.quaternion.copy(b.turn);back.lumbar.copy(lumbar);back.thoracic.copy(thoracic);face.position.copy(b.head);face.quaternion.copy(b.face)
  limbs.forEach((l,j)=>{
   link(l.arm,b.shoulders[j],b.elbows[j]);link(l.sleeve,b.elbows[j],b.wrists[j]);l.wrist.copy(b.wrists[j]);l.hand.quaternion.copy(b.hands[j]);l.hand.position.set(0,0,0)
   person.wristOf(l.hand,j,l.hand.position);l.hand.position.negate().add(b.wrists[j])
   link(l.thigh,b.hips[j],b.knees[j]);link(l.shin,b.knees[j],b.ankles[j]);l.shoe.position.copy(b.ankles[j]);l.shoe.quaternion.copy(b.feet[j])
   const iron=hung[j];if(iron)person.iron(j,iron)
  })
  rider.matrixAutoUpdate=false;rider.matrix.copy(home).invert();rider.matrixWorldNeedsUpdate=true
 }
 const irons:(Matrix4|undefined)[]=[undefined,undefined]
// ---- On foot beside the horse: afoot.ts ---------------------------------------------
 // How thick the neck is on the left at one place, from the skin itself.
 let flankOf:((x:number,y:number)=>number)|undefined
 const neckSide=()=>{
  const p=horse.geometry.attributes.position,near:number[]=[];for(let i=0;i<p.count;i++)if(p.getZ(i)<0&&p.getX(i)>.55&&p.getX(i)<1.12&&p.getY(i)>1.3&&p.getY(i)<1.95)near.push(i)
  return (x:number,y:number)=>{let sum=0,z=0;for(const i of near){const d=(p.getX(i)-x)**2+(p.getY(i)-y)**2,w=d<.0036?1/(d+.0002)*(-p.getZ(i))**2:0;sum+=w;z-=w*p.getZ(i)};return sum?z/sum:.12}
 }
 // The iron goes up the inner strap as far as the skirt, and the rest of the leather is drawn through it.
 function runUp(j:number,spine:Matrix4){
  const side=sx[j],at=(y:number,off:number)=>V(BAR[0]-.004,y,side*(flank(BAR[0],y)+off)),eye=at(BAR[1]-.150,.030),strap=limbs[j].leather
  person.iron(j,irons[j]=new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromEuler(new Euler(side*.02,-side*1.42,0,'ZXY')).premultiply(new Quaternion().setFromRotationMatrix(spine))).setPosition(apply(eye,spine)))
  for(let i=0;i<LINKS;i++){const u=i/(LINKS-1);strap.at[i].copy(at(BAR[1]-.02-.40*u,.004+.024*ramp(u,.12,.30)*(1-ramp(u,.42,.75)))).applyMatrix4(spine)}
  strap.lay(side)
 }
 const held={position:V(),quaternion:new Quaternion()} as unknown as Object3D
 function getDown(stands:Stands,spine:Matrix4,neckM:Matrix4,headM:Matrix4){
  flankOf??=neckSide();const {position:place,quaternion:q}=root,you=stands.you?stands.you.clone().sub(place).applyQuaternion(q.clone().invert()):V(4.2,1.55,-3.1)
  const b=standsAt(frame,stands,{neckM,headM,you,side:flankOf,wrist:(turn,j)=>{held.position.set(0,0,0);held.quaternion.copy(turn);return person.wristOf(held,j,V())}},who),{lumbar,thoracic}=spineOf(b.chest)
  torso.position.copy(b.hip);torso.quaternion.copy(b.turn);back.lumbar.copy(lumbar);back.thoracic.copy(thoracic);face.position.copy(b.head);face.quaternion.copy(b.face)
  limbs.forEach((l,j)=>{
   link(l.arm,b.shoulders[j],b.elbows[j]);link(l.sleeve,b.elbows[j],b.wrists[j]);l.wrist.copy(b.wrists[j]);l.hand.quaternion.copy(b.hands[j]);l.hand.position.set(0,0,0)
   person.wristOf(l.hand,j,l.hand.position);l.hand.position.negate().add(b.wrists[j]);person.spread(j,b.flat[j]);person.grip(j,b.closed[j])
   link(l.thigh,b.hips[j],b.knees[j]);link(l.shin,b.knees[j],b.ankles[j]);l.shoe.position.copy(b.ankles[j]);l.shoe.quaternion.copy(b.feet[j]);runUp(j,spine)
  })
  return b
 }
 // Pre-allocated per-rider scratch math objects (eliminates ~80+ allocations per frame).
 const _sV0=V(),_sV1=V(),_sV2=V(),_sV3=V(),_sV4=V(),_sLat=V(),_sHipAxis=V(),_sHip=V(),_sH=V(),_sFoot=V(),_sHung=V(),_sHeel=V(),_sEye=V()
 const _starts=[V(),V()],_croupOut:[number,number]=[0,0]
 const _qHips=new Quaternion(),_qRibs=new Quaternion(),_qLower=new Quaternion(),_qUpper=new Quaternion(),_qTmp=new Quaternion()
 const _eTmp=new Euler(),_mTmp=new Matrix4(),_mTmp2=new Matrix4(),_mInv=new Matrix4()
 // How much higher than at the halt the horse stands behind the saddle, seen from the saddle.
 const hind=horse.skeleton?.bones.findIndex(b=>b.name==='Pelvis')??-1
 const croupOf=(inverse:Matrix4)=>{
  if(hind<0){_croupOut[0]=0;_croupOut[1]=0;return _croupOut}
  const hm=horse.skeleton.bones[hind].matrix,hi=horse.skeleton.boneInverses[hind]
  _sV1.set(1,0,0).transformDirection(hm).transformDirection(inverse)
  const ratio=_sV1.y/_sV1.x
  _sV0.set(-.48,1.61,0).applyMatrix4(hi).applyMatrix4(hm).applyMatrix4(inverse);_croupOut[0]=_sV0.y-1.61+(-.48-_sV0.x)*ratio
  _sV0.set(-.72,1.61,0).applyMatrix4(hi).applyMatrix4(hm).applyMatrix4(inverse);_croupOut[1]=_sV0.y-1.61+(-.72-_sV0.x)*ratio
  return _croupOut
 }
 // How long the leather is, from the bar to the eye of the iron in the quiet seat.
 const calmEye=[0,1].map(j=>person.eyelet[j].clone().applyAxisAngle(V(0,0,1),STAND).add(V(iron[0],iron[1],sx[j]*iron[2])))
 const LEATHER=Math.hypot(calmEye[1].x-BAR[0],calmEye[1].y-BAR[1],calmEye[1].z-flank(BAR[0],BAR[1]))
 // With the engine it has its own weight, engine/soft/stirrup.h. As long as it is seen picture after picture it goes on from the last one. The first
 // one, and all of them without the engine, are drawn by hangIron.
 const loose_=[0,1].map(()=>({iron:undefined as ReturnType<typeof engineStirrup>,tried:false,clock:-9,runs:false,world:new Matrix4(),eye:V(),turn:new Quaternion()}))
 function swings(j:number,eye:Vector3,q:Quaternion,since:number,spine:Matrix4,t:number){
  const l=loose_[j];if(!l.tried){l.tried=true;l.iron=engineStirrup();l.iron?.fit(V(BAR[0],BAR[1],sx[j]*(flank(BAR[0],BAR[1])-.01)),LEATHER,.125,-sx[j]*1.30,(x,y)=>flank(x,y)+.012)}
  const {iron}=l;if(!iron)return
  const dt=t-l.clock,world=home.compose(root.position,root.quaternion,unit).multiply(spine),ground=()=>xc?terrain(root.position.x,-root.position.z):0
  if(dt===0&&l.runs)iron.show(eye,q)
  else if(dt>0&&dt<.12){
   if(!l.runs){iron.ribs(0,l.world,ground());iron.ribs(1,world,ground());iron.begin(l.eye,l.turn,dt,since<.2?.9:0);l.runs=true}else iron.ribs(1,world,ground())
   iron.step(dt);iron.show(eye,q)
  }else l.runs=false
  if(dt)l.world.copy(world);l.eye.copy(eye);l.turn.copy(q);l.clock=t
 }
 // The empty iron hangs plumb from the bar and swings: once with the stride, and in its
 // own slow beat after the kick with which the boot left it. The horse's side is hard.
 // eye is where the boot has it and becomes where it hangs, in the frame of the ribs.
 function hangIron(j:number,eye:Vector3,boot:Quaternion,gone:number,since:number,phase:number,active:number,pitch:number,spine:Matrix4,t:number){
  const side=sx[j],own=Math.exp(-since/1.1)*sin(4.25*since+.4),fore=.30*active*sin(phase+2.5+.3*j)+.40*own-pitch
  const beat=sin(phase+.9),out=.10*active*Math.abs(beat)+.20*Math.abs(Math.exp(-since/.8)*sin(3.6*since))
  const at=V(BAR[0]+LEATHER*sin(fore)*cos(out),BAR[1]-LEATHER*cos(fore)*cos(out),0);at.z=Math.max(flank(at.x,at.y),flank(at.x+.08*sin(fore),at.y-.08),flank(at.x+.14*sin(fore),at.y-.14)-.03)+.028+LEATHER*sin(out)*.62
  at.z*=side
  // It turns flat against the side and rattles when it knocks.
  const rattle=.30*active*Math.exp(-6*Math.abs(beat))*sin(3*phase)
  const q=new Quaternion().setFromEuler(new Euler(side*(-.10-.9*out),-side*(1.30+rattle),fore+.12*active*sin(phase+1.7),'ZXY')),own_=new Quaternion().setFromRotationMatrix(spine)
  // In the picture in which the boot leaves it, it is still where the boot was.
  if(since<.1&&loose_[j].clock<t-.12){at.copy(eye);q.copy(boot).premultiply(own_.clone().invert())}
  swings(j,at,q,since,spine,t);q.premultiply(own_);eye.lerp(at,gone)
  person.iron(j,irons[j]=new Matrix4().makeRotationFromQuaternion(q.slerp(boot,1-gone)).setPosition(apply(eye,spine)))
 }
 function ride({s,t,salute,touchdown,prepared,look,revision,air,fly,arc,phase,speed,k,col,landing,incoming,resume,kind,active,walk,gallop,carriage,loadBlend,bob,pitch,rocking,sway,bend,roll,shoulderRoll,shift,barrel,drift,sink,soften,raise,yieldSeat,releaseSeat,slideBack,roundPush,interval,age,committed,before,impact,cushionXC,nod,mouth,rebound,wave,form,spine,neckM,headM}:Moment){
  const push=air?ease(clip(arc/.467))*ease(clip((1-arc)/.372)):0,recovery=resume<.48?ease(clip(resume/.206))*ease(clip((.48-resume)/.258)):0
  const close=(.43*k+.57*push)*(1-.29*(air?ease(clip((arc-.57)/.384)):0))+.18*impact+.178*recovery
  const ready=air?ease(clip(1-arc/.236)):s[36]
  // Seconds since the last landing. A prepared take-off in a short combination ends the recovery, but not in its first tick: up two banks in a row he was still folded from
  // the first, and his head flew up by seven centimetres. In the ring it has ended on the ground already (resume).
  const since=air?touchdown<.58?mix(touchdown,.58,ramp(prepared,.30,.99)*(xc?ramp(arc,0,.3):1)):touchdown:resume
  // What the horse has just done to him: ride-jolt.ts. Undefined when nothing is the matter.
  const way=root.userData.way as Way|undefined,told=way?.told,fall=told&&told.version>=22&&s[St.Down]>0?fallOf(told.events,s[0],s,s[St.Down],s[St.DownSide]):way?.falling?.thrown,stands=root.userData.afoot as Stands|undefined,letGo=fall?ramp(fall.t,0,.20):stands?1:0,goneFor=fall?.t??99
  const byWeight=fall||stands||dress?0:Math.max(way?.body??0,told?thrownAt(told.events,s[0],told.version):0),j_=told&&!dress?joltAt(told.events,s[0],s,told.version,byWeight):undefined,free=told?way?.fell&&fall?slipsOut(fall.t):ironsAt(told.events,s[0],s,told.version):undefined
  // What his face does: ride-face.ts, or what a ceremony wants of it: web/faces/prize.ts.
  const given=root.userData.mien as ReturnType<typeof unmoved>|undefined,mien=given?{...given}:(told?faceAt(told,s[0],s,who,t):unmoved())
  // A hand on the neck after the last fence: ride-pat.ts. Marcus pats with his left. From standsFrom on (ride-light.ts), and
  // whenever a film asks for it, there is more: ride-moments.ts.
  // Left behind over a fence: ride-left.ts.
  const left_=revision>=standsFrom&&!dress&&!fall&&!salute&&!stands&&look.rider?.aids?leftBehind(look.rider.aids,air,arc,who,nothing,!!root.userData.eyes):undefined
  const end=told&&!dress&&!fall&&!salute&&!stands?endOf(told,s[0],s):undefined,played=root.userData.moment as Asked|undefined,asked=played??(revision>=standsFrom&&end&&told?.c?earned(told,s[0],end):undefined),act=asked&&!fall&&!stands?actOf(asked,who):left_?.act,pat=!asked&&end&&end.last<9?patAt(end.last,end.clean):undefined,patHand=who===1?0:1,by=sx[patHand]
  // For the ear (palmOf in web/horse/reactions.ts): how far the palm is off the neck.
  root.userData.palm=pat?pat.there>.6?pat.out:1:Math.min(...(act?.hands??[]).map(h=>h.neck>.6?h.on[2]:1),1)
  // Leg, reins and weight of the player: ride-aids.ts. Undefined in every ride before version 25.
  const asks=dress||fall||salute||stands?undefined:look.rider?.aids
  // What one has to know from behind at one look: ride-shape.ts.
  const shape=asks&&revision>=standsFrom&&!xc&&!root.userData.eyes?asks:undefined,aid=shape?byHimself(shape,who):asks
  // The same gait as the horse shows, or he posts to the trot of a horse that has struck off.
  const pace=way as Going|undefined,gait=revision<25?gaits(speed):gaitsOf(s,revision,pace?.asked,pace?.stop,pace?.ran)
  // How far he stands in the irons between the fences: ride-light.ts.
  const half=revision>=standsFrom&&!dress&&!xc&&!salute&&!fall&&!stands?standing(s,aid,bearsOf(s,1,told?.events),who,bend,touchdown,revision):undefined
  if(half&&act)half.up=Math.max(half.up*(1-.8*act.long),act.up)
  // Across the country he stands up and sits down when the player does it, from version 27 on.
  const far_=!aid||root.userData.eyes||dress||xc?0:1-ramp(aid.behind,0,.6),light=xc&&revision>=27&&aid?clip(aid.perch):1,crouch=xc&&revision>=25?gait.gallop*light:0,sit=seatOf({half,mode,phase,gaits:gait,active,carriage:revision<25?carriage:carriage*gait.canter,race:crouch,light,loaded:loadBlend,pitch,rocking,bob,sway,air,arc,since,
   ready:air?prepared:Math.min(s[36],prepared),size:revision<22?clip((s[43]-.79)/.15):clip((s[43]-.62)/.2),deep:form.deep,long:form.long,fold:aid&&(air||since<1)?aid.fold/.83:undefined,far:far_,fly})
  // ---- Seat ---------------------------------------------------------------------
  // What the player sees of it: ride-behind.ts. Of what he looks at: ride-look.ts.
  const told_=look.rider,sight=told_?shape?seen(told_,clip(shape.turns-.62*shape.swaps,-1,1)):told_:{head:0,chest:0,hips:0}
  person.root.userData.stands=half?.up??0
  const behind=fromBehind({t:s[0]/120,who,phase,gaits:gait,active:active*(1-letGo),loaded:loadBlend,carriage,lead:s[8],changed:way?.changed,earlier:way?.earlier,field:xc,own:!!aid})
  const wave_=landingWave(since,flightBefore(told?.events,s[0]),bend+.3*leadOf(s[8],way?.changed,0,way?.earlier)*carriage,who,half?.up),down=air?1-ramp(arc,0,.2):1
  for(const k in wave_)wave_[k as keyof typeof wave_]*=down*(dress?.3:1)
  // Seen from outside the hands prop on the neck, both elbows go out and the head sinks between the shoulders: ride-shape.ts.
  if(shape){wave_.elbow*=3;wave_.shoulders*=.35;wave_.nod*=1.5;wave_.drop*=1.3}
  const across=behind.across+.010*bend
  sit.lift+=wave_.drop+habits[who].deep;sit.pelvis+=wave_.pelvis;sit.chest+=wave_.chest+early(air?prepared*(1-ramp(arc,0,.35)):Math.min(s[36],prepared),who);sit.heel+=wave_.heel;sit.head+=wave_.nod
  const his=habits[who];sit.chest+=his.stoop;sit.head=sit.head*his.neck+his.chin
  // How much of him belongs to the jump, with the same weights as in seatOf.
  const flying=1-(air?1-ramp(arc,0,.22):1)*(1+since/.9<1.63?ramp(1+since/.9,1.14,1.62):1)
  // Across the country he is down there already, and the light seat adds less.
  // A long leg stays on the horse when the aid is over: the calf springs off by less in the light seat.
  const less=(x:number)=>x>0?x*(1-.65*crouch):x,does=aid?answerOf({...aid,hips:less(aid.hips),chest:less(aid.chest),calf:half&&aid.calf<0?aid.calf*(1-.6*clip(half.up)):aid.calf},who,phase,flying,gait.canter,bend,
   // In the air there is no stride. He may come down in the middle of one, and who still pulled then had back and arms of it in that tick, eight centimetres at the hands.
   air?1-ramp(arc,0,.25):ramp(touchdown,0,.16)):undefined
  // One rein alone, seen from behind: he sits down into that side, and the shoulder goes back and down with the hand.
  let stands_=0
  if(does&&half&&aid){
   // The hand that steers does the same at once and by half as much, before the rein is tight.
   // Which hand it is the reins say. The turn of his shoulders has more in it than that: where it went through nought with one rein still
   // tighter, he sat over to the other side in one picture, and his head moved by 24 mm.
   const lies=1-flying,tighter=Math.max(0,aid.right-.5)-Math.max(0,aid.left-.5),mine=Math.sign(tighter)*clip(Math.abs(tighter)/.42-.12),whole=clip(mine+.62*aid.turns*(1-Math.abs(mine)),-1,1)*lies*(1-.6*clip(1.4*Math.abs(bend))),one=whole>0?1:-1,alone=Math.abs(whole)
   // Its elbow comes back along the ribs, and the elbow of the other hand leaves them and gives: that is what a hand on a rein looks like.
   const pulls=one>0?1:0,follows=1-pulls
   does.elbow[pulls]-=.030*alone;does.hand[pulls][0]-=.130*alone;does.elbow[follows]+=.055*alone;does.hand[follows][0]+=.045*alone
   does.sway+=.095*whole;does.across+=.022*whole;does.chest-=.05*alone;does.pelvis-=.03*alone
   // The leg that he uses takes that side of him down with it.
   does.sway+=.030*clip(aid.side,-1,1)*clip(aid.calf)*lies
   // The other lead. He sits over to the side that is to lead, opens that shoulder and looks there, and grows a little for it.
   const over_=does.swaps*(1-.45*flying);does.sway-=.105*over_;does.across-=.030*over_;does.turn-=.085*over_;does.chest-=.045*Math.abs(over_);does.lift+=.008*Math.abs(over_)
   // The player rides with two hands and a seat, and in the picture from behind nothing of it was to be seen: a half-halt moved him by
   // four pixels of 1080 and a hand that gives by two. Both hands take: he grows out of his waist, the shoulders come up and back and he
   // sits into the horse, and through his own eyes by half of that. Both give: the hands go up the neck, the elbows leave the ribs and the shoulders follow. Weight forward: he
   // stands up out of the knee, and one sees the light under him.
   const takes=clip(aid.takes)*lies,both=clip(aid.both)*lies*(root.userData.eyes?.55:1),gives=clip(aid.yields)*(1-clip(aid.behind))*ramp(since,.6,1.1)*lies
   stands_=clip(asks!.hips)*lies
   does.chest+=-.15*both+.14*gives;does.pelvis+=-.07*both+.02*gives;does.shoulders[1]+=.010*both-.012*gives;does.lift+=-.018*both+.05*stands_
   for(const j of [0,1]){does.elbow[j]+=.034*gives+.012*stands_;does.hand[j][0]+=-.024*takes+.045*gives}
  }
  // Into a turn he goes with the inside first: that hip and that shoulder down, the seat a little over to it, the trunk open to
  // where he looks. The outside elbow stays with the rein that holds the shoulder of the horse, the inside one leaves the ribs.
  let rides=0,floats=0,stills=0,stays_=0,deeper=0
  if(does&&shape){
   const i=tips(shape.into,sight.head,air?1-.5*ramp(arc,0,.3)*(1-ramp(arc,.7,1)):1),l=Math.abs(i),inner=i>0?1:0
   // A horse that leans takes him along. Of that he does not do the same again: his line goes on from the line of the horse.
   const under=apply(V(SEAT[0],SEAT[1],0),spine),bends=Math.sign(i),twice=Math.max(0,bends*Math.atan2(under.z,under.y)-.66*Math.atan(.36*l)),less_=l>1e-4?Math.tanh(10*twice/l):0
   does.sway+=(.150-.090*less_)*i;does.across+=(.030-.015*less_)*i;does.turn+=.110*i;does.elbow[inner]+=.050*l;does.shoulders[1]-=.012*l
   const g=goes[who]*shape.room,n=sunk(since)*(1-(air?ramp(arc,0,.2):0));does.lift+=.055*g
   for(const j of [0,1]){does.elbow[j]+=.044*g-tucks[who]*shape.waits+.030*n;does.hand[j][0]+=.05*n-.080*shape.waits-.012*(1-shape.room);does.hand[j][1]-=.022*shape.waits}
   does.pelvis+=.10*n;does.chest+=.31*n;does.head-=.26*n;does.shoulders[1]+=.018*n
   const up_=stays(touchdown)*(1-(air?ramp(arc,0,.2):0)),heel=heels(touchdown,air?arc:undefined)
   does.sole+=.24*heel;stays_=closes(touchdown,air?arc:undefined);deeper=waitsBy(touchdown,air?arc:undefined)*(1-clip(1.4*Math.max(aid!.behind,aid!.arms)))
   for(const j of [0,1]){does.hand[j][1]-=.05*up_;does.elbow[j]+=.012*up_}
   // Bent elbows to take it with, before it comes: the hands come back to him on the way down, over the crest and not along it.
   const bent=air?ramp(arc,.60,.92):1-ramp(since,0,.22)
   for(const j of [0,1]){does.hand[j][0]-=.105*bent/(1-.6*flying);does.hand[j][1]+=.065*bent;does.elbow[j]+=.030*bent}
   does.foot[0]+=.062*heel
   // The stride goes through him from below, and arrives at the head last.
   const on=gait.canter*active*(1-flying),through=waveOf(phase,half?clip(half.up):0,g,clip(shape.waits),who)
   rides=on*through.lift;does.chest+=on*through.chest;does.pelvis+=on*through.pelvis;does.head+=on*through.head;floats=on*through.neck;stills=on*through.fore;does.shoulders[1]+=on*through.back
   does.turn+=on*through.turn*(s[8]<0?-1:1);for(const j of [0,1])does.elbow[j]+=on*through.elbow
  }
  if(does&&left_){does.pelvis+=left_.pelvis;does.chest+=left_.chest;does.head+=left_.head;does.sway+=left_.sway;does.turn+=left_.turn;does.lift+=left_.lift;does.stretch=Math.max(does.stretch*(1-.8*left_.straight),left_.long);for(const i of [0,1])does.grip[i]=mix(does.grip[i],.10,left_.open[i])}
  if(does){
   sit.pelvis+=does.pelvis;sit.chest+=does.chest;sit.ahead+=does.ahead;sit.lift+=does.lift;sit.head+=does.head;sit.give=clip(sit.give+(1-sit.give)*Math.max(does.give,.9*does.stretch))
   sit.slack*=1-does.stretch
  }
  // How the horse goes, in his back and his arms: ride-state.ts.
  const how=revision<25||dress||fall||salute?undefined:bearsOf(s,1-flying,told?.events),said=how&&bearingOf(how,phase,gait.canter,s[0]/120,who),bears=said&&half?mannered(louder(said,how!,phase,gait.canter,s[0]/120),half,phase,gait.canter*(1-flying)):said
  if(bears){
   sit.pelvis+=bears.pelvis;sit.chest+=bears.chest;sit.ahead+=bears.ahead;sit.lift+=bears.lift;sit.head+=bears.head;sit.heel+=bears.sole
   behind.roll*=bears.swing;behind.turn*=bears.swing;for(const i of [0,1]){behind.elbow[i]*=bears.quiet;behind.calf[i]*=bears.quiet}
  }
  if(j_){
   sit.pelvis+=j_.pelvis;sit.chest+=j_.chest;sit.ahead+=j_.ahead;sit.lift+=j_.rise;sit.head+=j_.nod;sit.slack=Math.max(sit.slack,j_.slack)
  }
  // Who lies along the neck already is not folded any farther by a horse that throws him: belly and thigh are in the way.
  // Whoever falls on his neck at the landing does lie flatter.
  if(air&&aid&&!fall){const over=sit.pelvis+sit.chest-1.97;if(over>0)sit.chest-=(over-.15*(1-Math.exp(-over/.15)))*ramp(arc,0,.3)*(1-ramp(arc,.7,1))}
  if(act){sit.pelvis+=act.pelvis;sit.chest+=act.chest;sit.lift+=act.lift;sit.head+=.25*act.nod;sit.slack=Math.max(sit.slack,.6*act.long)}
  if(pat){sit.pelvis+=.17*pat.lean;sit.chest+=.36*pat.lean;sit.slack=Math.max(sit.slack,.5*pat.off)}
  if(stays_){const more=stays_*foldsBy(sit.pelvis,sit.chest,deeper);sit.pelvis+=.48*more;sit.chest+=1.37*more;sit.head+=.15*more}
  // A knee keeps a bend to spring with: he never stands higher than that over the saddle.
  // While he waits he sits: the loin goes with the back of the horse, and no light comes under him.
  if(shape&&sit.lift>0)sit.lift*=1-.8*Math.min(1,shape.waits)*(1-flying)
  if(half){const most=.055+.050*(shape?.room??0)+.030*stands_;if(sit.lift>most)sit.lift=mix(most+.055*Math.tanh((sit.lift-most)/.055),sit.lift,flying)}
  // Late over the saddle, and never into it.
  if(shape||rides)sit.lift=.5*(sit.lift+rides+Math.hypot(sit.lift+rides,.012))-.003
  const beside_=across+(j_?.across??0)+(does?.across??0)+(bears?.across??0)
  const seat=apply(V(SEAT[0]+sit.ahead,SEAT[1]+sit.lift,beside_),spine)
  // The saddle begins lifting first. Hip and elbows take the rest as the ballistic part
  // of the flight starts.
  // The riding of today has no corner at push and landing. Rounding it off put one in: hands
  // and seat twitched by two centimetres in the first tick of every flight and the last.
  const corner=revision<25
  const riderPush=air&&corner?clip(interval)*clip(1-age/.044)**2:0
  seat.y-=1.13*roundPush+(xc?0:.014*riderPush)
  // The withers stop falling faster than the rider. The knees take up the last few
  // centimetres. The corner is rounded about the landing, so a step back needs no memory.
  const clearance=corner?.024*clip(1-Math.abs(incoming)/.042)**2:0
  const pad=corner?landingPad(s[0],s[43],incoming)+landingFlex(s[0],s[43],incoming):0
  if(soften||raise){
   const u=seat.x-drift,v=seat.y-1.22-s[16]+sink
   seat.x+=(cos(soften)-1)*u+sin(soften)*v-drift
   seat.y+=(cos(soften)-1)*v-sin(soften)*u-raise
  }
  if(cushionXC){
   // The saddle moves under the rider during the landing. On departure he goes with the
   // horse through the irons.
   seat.x+=cushionXC.angle*(cushionXC.takingOff?.067:.49)
   seat.y-=cushionXC.height*(cushionXC.takingOff?.4:1)
   if(cushionXC.takingOff)seat.y+=cushionXC.seat-.014*cushionXC.drive*riderPush
  }
  seat.y+=clearance+pad+yieldSeat
  // The pitch of the flight stops at its end. The hip is half a metre above that pivot.
  const round=.067,slide=!corner?0:.51*.296*2*pi/Math.max(.72,s[43])*clip(1-Math.abs(incoming)/round)**2*round*.25
  if(corner){seat.x+=slide-2.1*releaseSeat-slideBack;seat.y-=1.52*releaseSeat+.45*slideBack}
  // While the horse looks for his feet his weight goes its own way: ride-carried.ts.
  // Does the horse go down from there, then he goes on as he was in the last picture: how he sat on the back, and what he did on it.
  if(!byWeight){const goes=(fall||way?.fell)&&carried?.goes(t);carriedOn=goes?{at:seatedNow(),home:lastHome.clone(),clock:lastClock,goes}:undefined;carried?.off()}else if(body_??=heavyOf(frame))carried??=new Carried(body_,frame)
  const own=byWeight&&carried?carried.to({home:home.compose(root.position,root.quaternion,unit),spine,neck:neckM,seat:seat.clone().applyMatrix4(spine.clone().invert()),pelvis:sit.pelvis,chest:sit.chest,much:byWeight,bits:sx.map(o=>apply(V(BIT[0]-.02,BIT[1]-.03,.083*o),headM)),mane:j_?.hold??[0,0],clock:t,ready:!!(way as {landed?:unknown}|undefined)?.landed&&!way?.footed},t>=lastClock&&t-lastClock<.12?seatedNow():undefined,lastSpine):undefined;lastSpine.copy(spine);lastHome.compose(root.position,root.quaternion,unit);lastClock=fall||stands?-9:t
  if(own){seat.add(V(own.ahead,own.lift,own.across).applyQuaternion(new Quaternion().setFromRotationMatrix(spine)).multiplyScalar(byWeight));sit.pelvis=mix(sit.pelvis,own.pelvis,byWeight);sit.chest=mix(sit.chest,own.chest,byWeight);sit.head+=byWeight*own.nod}
  // ---- Trunk --------------------------------------------------------------------
  // The pelvis goes with the saddle and a little further, the loin takes most of it, and the
  // shoulders answer the other way. In a turn the whole of him leans with the horse, on a slope
  // he stays upright.
  torso.position.copy(seat)
  const saddle=_sV0.set(0,0,1).transformDirection(spine),saddleRoll=Math.asin(clip(-saddle.y,-1,1)),saddleTurn=-Math.atan2(saddle.x,saddle.z)
  const incline=roll-barrel,load=(shoulderRoll-.16*incline)/.28,slope=incline-load
  // The place under him swings by itself (web/pair.ts, way.back), and spine has that already.
  // He only has to know how far it carries him across: a part of that he takes up in the trunk,
  // so that the shoulders stay nearer to the middle than the hips.
  const swung=shift+barrel*(seat.y-s[16]+sink-1.22),swayAtHip=.6*swung+.4*(way?.back.across??swung),follows=told_?0:.118*bend
  const hipRoll=.92*saddleRoll-.5*slope+behind.roll+wave_.roll+(bears?.hips??0)+.22*(act?.lean??0),hipTurn=.6*saddleTurn+behind.turn+sight.hips+follows+.2*(act?.turn??0)
  const chestRoll=.74*load+.2*slope+behind.chestRoll+wave_.chestRoll-1.15*(behind.across+swayAtHip+.5*behind.ribs)+.10*sight.chest+(does?.sway??0)+(bears?.sway??0)+(act?.lean??0),chestTurn=.25*saddleTurn+behind.chestTurn+sight.chest+.04*bend+follows+(does?.turn??0)+(act?.turn??0)
  // Flat over a fence, long in the loin on the flat. What the pelvis does more than the
  // chest is taken up below the ribs.
  const SX=person.shoulder.x,SY=person.shoulder.y,SZ=person.shoulder.z,FX=person.face.x,FY=person.face.y,NX=person.nape.x,NY=person.nape.y
  const at=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(back.thoracic).applyQuaternion(torso.quaternion).add(seat)
  const hips=_qHips,fold=()=>{
   hips.setFromEuler(_eTmp.set(hipRoll,-hipTurn,-sit.pelvis-.19*salute))
   _qRibs.copy(hips).invert().multiply(_qTmp.setFromEuler(_eTmp.set(chestRoll,-chestTurn,-sit.chest-.19*salute)))
   torso.quaternion.copy(hips)
   _qLower.identity().slerp(_qRibs,.62);_qUpper.copy(_qLower).invert().multiply(_qRibs)
   hinge(back.lumbar,_qLower,LOW);hinge(back.thoracic,_qUpper,HIGH).multiply(_mTmp.makeTranslation(.25*wave_.shoulders+.4*(does?.shoulders[0]??0)+.4*(bears?.shoulders[0]??0),wave_.shoulders+.6*(does?.shoulders[1]??0)+.6*(bears?.shoulders[1]??0)+.6*(act?.shoulders??0),behind.ribs)).premultiply(back.lumbar)
  }
  // A hand that lies on the neck, seen from outside (ride-touch.ts): he goes after it until his arm is long enough.
  const touches:Touch[]=root.userData.eyes||revision<standsFrom?[]:sx.flatMap((side,j)=>{const own=act?.hands[j],much=pat&&j===patHand?pat.there:own?.off?own.neck:0;if(!much)return []
   const [x,y,off]=pat&&j===patHand?[pat.along,pat.up,pat.out]:own!.on;return [{side,much,x:NECK[0]+x,y:NECK[1]+y,off}]})
  const goes_=Math.max(0,...touches.map(q=>q.much)),far=ARM*armLength,shoulderAt=(side:number)=>at(SX,SY,SZ*side)
  fold();const after=touches.length?goes_*leansFor(coatOf(horse),horse,touches,shoulderAt,far,Math.max(.15,1.05-sit.chest)):0
  if(after){sit.pelvis+=.45*after;sit.chest+=after;fold()}
  const lies=[0,1].map(j=>{const q=touches.find(q=>q.side===sx[j]);return q&&{...touchAt(coatOf(horse),horse,q,nearFor(coatOf(horse),horse,q,shoulderAt(q.side),far)),much:q.much}})
  if(own){torso.rotation.x+=byWeight*own.tip;back.thoracic.multiply(_mTmp.makeTranslation(0,.20,0)).multiply(_mTmp2.makeRotationX(byWeight*own.bend)).multiply(_mTmp.makeTranslation(0,-.20,0))}
  if(j_){
   // He hangs over to one side about the hip, and bends to the side below the ribs.
   torso.rotation.x+=j_.tip;torso.rotation.y+=j_.turn*.4
   _mTmp2.makeRotationFromEuler(_eTmp.set(j_.bend,j_.turn*.6,0));back.thoracic.multiply(_mTmp.makeTranslation(0,.20,0)).multiply(_mTmp2).multiply(_mTmp.makeTranslation(0,-.20,0))
  }
  const catchUp=corner?catchStride(s[0],s[43],incoming):0
  // ---- Head ---------------------------------------------------------------------
  // The eyes arrive before the helmet. The neck takes up most of what the chest leans, so
  // that the face stays upright and looks to the next fence.
  const scan=look.head*(1-.28*Math.abs(bend)),nape=_sV1.set(NX,NY,0).applyMatrix4(back.thoracic).applyQuaternion(torso.quaternion).add(seat),nick=.52*(sit.chest+build.fold)
  const low_=1-(root.userData.eyes?0:COLLAR)/Math.hypot(FX-NX,FY-NY),fx=low_*(FX-NX),fy=low_*(FY-NY)
  _mTmp.copy(back.thoracic).setPosition(0,0,0)
  face.position.set(fx*cos(nick)-fy*sin(nick),fx*sin(nick)+fy*cos(nick),0).applyMatrix4(_mTmp).applyQuaternion(torso.quaternion).add(nape)
  face.position.y-=.18*bob*(1-k)-floats;face.position.x+=stills
  face.rotation.z=-.035-.05*(sit.chest-.26)+sit.head-.28*salute+mien.nod
  face.rotation.y=told_?-sight.head*his.neck-.24*bend*(1-Math.abs(sight.head)):-.396*bend-scan
  // The eyes stay level, whatever the shoulders do.
  face.rotation.x=shoulderRoll*.24-.063*(told_?.7*sight.head:scan)+.12*(chestRoll-.74*load)
  // The eyes stay level: of what the trunk hangs over, the head takes a fifth.
  if(j_){face.rotation.x+=j_.tilt+.20*(j_.tip+j_.bend);face.rotation.y+=j_.face+.25*j_.turn}
  if(does){torso.rotation.x+=does.tilt;torso.rotation.y-=.35*does.turn;face.rotation.x-=.4*does.tilt}
  if(half){const w=half.reach*(air?1-ramp(arc,.45,.95):1);face.position.x+=AHEAD[0]*w;face.position.y+=AHEAD[1]*w;face.rotation.z+=AHEAD[2]*w}
  // The neck stays with the movement of the horse while the trunk sits against it, and in a good canter it takes the bound.
  if(bears){face.rotation.x+=bears.face;face.position.z+=bears.neck;face.position.y-=bears.rails*bob}
  if(pat){face.rotation.z-=.17*pat.look;face.rotation.y-=by*.20*pat.look;torso.rotation.y-=by*.05*pat.lean}
  // Where he looks in a moment of his own. A fence that he is told of lies somewhere in the world.
  let seek=0
  if(act){
   seek=act.look;if(asked?.at&&seek>.01){const to=_sV2.copy(asked.at).sub(root.position).applyQuaternion(_qTmp.copy(root.quaternion).invert()).sub(face.position);seek*=clip(Math.atan2(to.z,to.x),-1.35,1.35)/.52*.8}
   face.rotation.y-=seek;face.rotation.z+=.75*act.nod;face.rotation.x+=.10*act.lean
  }
  // ---- Legs ---------------------------------------------------------------------
  // They lie on the horse, so they are worked out in the frame of its ribs.
  const lateral=_sLat.set(0,0,1).transformDirection(spine),inverse=_mInv.copy(spine).invert()
  const hipAxis=_sHipAxis.set(0,0,1).applyQuaternion(hips)
  const light_=xc?gallop:0,contact=dress?0:loadBlend*(1-.68*ready),aids=sx.map(side=>turnAids(side,bend,contact))
  const laps:Vector3[]=[]
  for(let j=0;j<limbs.length;j++){
   const {thigh,shin,shoe,leather:strap}=limbs[j]
   const side=sx[j],hip=_sHip.copy(seat).addScaledVector(hipAxis,build.hip*side),h=_sH.copy(hip).applyMatrix4(inverse);h.z*=side
   // The foot stands on the iron with its ball. As the horse comes down the lower leg comes
   // forward, and the heel sinks.
   const gone=free?.[j].free??0,kick=j_?.foot[j]
   const press=does&&!gone?does:undefined
   if(act&&!gone)aids[j].heelForward-=.055*act.leg
   const sole=(gone?mix(sit.heel,-.42+.07*sin(5.1*t+j),gone):sit.heel+(press?press.sole+press.legs[j]*press.calf.sole+.10*press.outer[j]:0))-(j_?.18*j_.grip*(1-gone):0),c=cos(sole)-cos(STAND),n=sin(sole)-sin(STAND)
   const foot=_sFoot.set(iron[0]-(his.back??0)+.125*sit.shin+aids[j].heelForward+behind.calf[j]-c*BALL[0]+n*BALL[1],iron[1]-his.long-n*BALL[0]-c*BALL[1],iron[2]+his.boot*light_)
   if(press){foot.x+=press.foot[0]+press.legs[j]*press.calf.foot[0];foot.y+=press.foot[1]+press.legs[j]*press.calf.foot[1];foot.z+=press.foot[2]+press.legs[j]*press.calf.foot[2]}
   // The outer leg lies a hand's breadth behind the girth until he has changed, the inner one stays there and goes long.
   if(press){foot.x-=(.100*press.outer[j]-.014*press.outer[1-j])*(1-.6*flying);foot.y+=.010*press.outer[j]-.008*press.outer[1-j]}
   const goes=gone?undefined:bears?.foot[j]
   if(goes){foot.x+=goes[0];foot.y+=goes[1];foot.z+=goes[2]}
   if(kick){foot.x+=kick[0];foot.y+=kick[1];foot.z+=kick[2]}
   // Out of the iron the leg hangs long with the toe down, close to the horse, and the toe
   // looks for the iron. The knee holds instead.
   if(gone){
    const seek=gone*ramp(free![j].since,.35,.9)
    foot.x+=gone*-.045+seek*(.050*sin(4.3*t+1.3)+.016*sin(phase));foot.y+=gone*-.105+seek*.018*sin(4.3*t+2.9);foot.z+=gone*-.022+seek*.022*sin(4.3*t+.2)
   }
   const hung=_sHung.copy(foot),stretched=()=>reach(h,foot,(build.thigh+build.shin)*(press?.982:.992),.034+.03*(press?.stretch??0));stretched()
   // Knee on the flap, calf on the horse.
   // Where the calf would lift it off, the iron swings out a little.
   const near=iron[2]+his.apart+(press?press.foot[2]+press.legs[j]*press.calf.foot[2]:0)+(goes?.[2]??0)
   // And it must not pull the leg straight then: from there the knee has nowhere to go but round in one tick.
   let out_=foot.z;const {knee}=kneeOf(room,build,h,foot,4,lift=>{out_=near+.024*Math.tanh((out_-near+1.2*lift)/.024);foot.set(hung.x,hung.y,out_);stretched()},press&&press.legs[j]*press.calf.into+.016*press.outer[j],his.snug)
   knee.z*=side;foot.z*=side
   const heel=_sHeel.copy(foot).applyMatrix4(spine);knee.applyMatrix4(spine)
   // The toe looks out a little and the outer edge of the foot is up, as the leg slopes.
   shoe.rotation.set(roll*.72-side*.10,-side*(his.toe+(press?press.toe+press.legs[j]*press.calf.toe+.22*press.outer[j]:0)),0)
   const shank=_sV2.copy(knee).sub(heel).applyQuaternion(_qTmp.copy(shoe.quaternion).invert())
   const flex=Math.atan2(shank.x,shank.y)+sole,excess=Math.max(0,flex-.60)
   shoe.rotation.z=sole-excess+.17*Math.tanh(excess/.17)
   link(thigh,hip,knee);link(shin,knee,heel);shoe.position.copy(heel)
   // Where a hand that has nothing to do lies on it.
   if(act?.hands[j].lap){const along=_sV2.copy(knee).sub(hip).normalize(),up=_sV3.set(0,1,0);laps[j]=hip.clone().lerp(knee,LAP[0]).addScaledVector(up.addScaledVector(along,-up.dot(along)).normalize(),LAP[1]+(act.hands[j].over??0)).add(_sV0.set(0,0,side*LAP[2]))}
   const eye=_sEye.copy(person.eyelet[j]).applyQuaternion(shoe.quaternion).add(heel).applyMatrix4(inverse)
   if(gone)hangIron(j,eye,shoe.quaternion,gone,free![j].since,phase,active*(air?.4:1),pitch,spine,t);else person.iron(j,irons[j]=undefined)
   // A leather is as long as it is. When the boot comes up it bulges.
   const spareLeather=j_||does||gone?Math.max(0,LEATHER**2-(eye.x-BAR[0])**2-(eye.y-BAR[1])**2-(Math.abs(eye.z)-flank(BAR[0],BAR[1]))**2):0,bulge=Math.sqrt(.375*spareLeather)*.8*(1-.6*gone)
   const top=flank(BAR[0],BAR[1])-.018
   for(let i=0;i<LINKS;i++){
    const u=i/(LINKS-1),x=mix(BAR[0],eye.x,u)-bulge*sin(pi*u),y=mix(BAR[1],eye.y,u),free=mix(top,side*eye.z,u),lie=flank(x,y)+.004-.022*ramp(y,1.462,1.486)
    strap.at[i].set(x,y,side*(i===LINKS-1?free:.5*(free+lie+Math.sqrt((free-lie)**2+.00004)))).applyMatrix4(spine)
   }
   strap.lay(side,shoe.quaternion)
  }
  // ---- Hands --------------------------------------------------------------------
  const gatherHands=ramp(salute,0,.35),handoff=ramp(salute,.35,.49),drop=ramp(salute,.49,1)
  // The knuckles rise just before the withers do, less when the aid came at the last moment.
  const passed=air?fly*s[43]:0,anticipate=corner?committed*(1-ramp(before,0,.027)):0
  // Blend over the first interval. A whole flight tick can round down in a float32.
  const first=passed*120>=.999999?1:passed*120
  const handUp=(!corner?0:air?mix(.024*anticipate,mix(.014*(1-ramp(passed,1/120,.026)),.034*clip(1-(passed-1/120)/.025)**2,committed),first):.024*anticipate)-3.94*roundPush
  const handOn=!corner?0:air?mix(.0044*anticipate,-.0036*committed*clip(1-(passed-1/120)/.042)**2,first):.0044*anticipate
  const shrug=!corner?0:air?mix(1.07*anticipate,committed*clip(1-(passed-1/120)/.032)**2,first):1.07*anticipate
  const wrist=!xc&&kind===1&&revision>=8&&corner?wristTravel(s[0],s[43],incoming):undefined
  // On a long rein in the walk, on the bit in the other gaits. Over a fence the hands go
  // along the neck and take the rein back in the first stride.
  const loose=Math.max(act?.long??0,dress?0:walk*ramp(speed,.17,1.18)*(1-clip(k)))
  const rings=revision<standsFrom?drawn:bent??=[ringAt(BIT[0]-.024,BIT[1]-.026),ringAt(BIT[0]-.008,BIT[1]-.052)]
  _starts[0].set(rings[0][0],rings[0][1],-rings[0][2]).applyMatrix4(headM);_starts[1].set(rings[0][0],rings[0][1],rings[0][2]).applyMatrix4(headM)
  const starts=_starts
  // The mouth goes round with every stride. Take that out, and there is the place to which
  // the rein leads on the whole. Upper arm nearly hanging, forearm and rein in one line:
  // this is where the fist belongs, for every rider on every horse.
  const mouthAt=_sV0.copy(starts[0]).lerp(starts[1],.5),stir=_sV1.set(0,0,0)
  _sV2.set(.575,1.46,0).applyMatrix4(neckM);stir.x-=wave.neck*(mouthAt.y-_sV2.y);stir.y+=wave.neck*(mouthAt.x-_sV2.x)
  _sV2.set(1.08,1.969,0).applyMatrix4(headM);stir.x-=wave.face*(mouthAt.y-_sV2.y);stir.y+=wave.face*(mouthAt.x-_sV2.x)
  const still=_sV2.copy(mouthAt).sub(stir).applyMatrix4(inverse),hang=dress?.03:.186
  const sway0=sit.base,elbow0=_sV3.set(SEAT[0]+SX*cos(sway0)+SY*sin(sway0)+build.upper*sin(hang),SEAT[1]+sit.above-SX*sin(sway0)+SY*cos(sway0)-build.upper*cos(hang),0)
  const line=_sV4.copy(still).setZ(0).sub(elbow0).normalize(),fist=elbow0.addScaledVector(line,build.fore+.080),low=1.80-(xc?.045*gallop:0)
  // At the gallop across the country the hands stand on the neck.
  fist.x+=.03*loose+(xc?.030*gallop:0)+.070*crouch+his.fist[0];fist.y=his.fist[1]+.5*(fist.y+low+Math.sqrt((fist.y-low)**2+.0004))
  // A rein is a strap and no rubber band. When the horse stretches in front of the fence or puts the head up, his arms go after the
  // mouth and come back with it, as far as arms do that, and only the rest runs through the fingers.
  if(aid&&shape&&!dress)fist.addScaledVector(line.copy(still).setZ(0).sub(fist).normalize(),CONTACT.goes*Math.tanh(CONTACT.much*(Math.hypot(still.x-fist.x,still.y-fist.y)-CONTACT.long)/CONTACT.goes)*(1-loose))
  const long=still.setZ(0).distanceTo(fist),follow=(1-loose*.45)*.85*(1-sit.give)*active
  // Over a fence the hands go along the neck by themselves.
  const mine=root.userData.eyes&&!fall&&!stands&&!salute
  if(mine){lies_??=coated(horse,root.getObjectByName('Mane'));lies_.fit()}
  // Worked out with the first picture, while the ring is still dark, and not in the middle of his first pat.
  sides_??=sides(horse)
  const own_=mine?fistsOf({skin:lies_,who,tick:s[0],t,phase,canter:gait.canter,walk,active,speed,bend,air,arc,since:touchdown,far:s[21],ready:Math.min(s[36],prepared),horse,h:s[17],starts,face:face.position,
   aid,act,jolt:j_,later:j_&&joltAt(told!.events,s[0]-14,s,told!.version,byWeight),events:told?.events,slips:left_?.slip,calm:root.userData.eyes===2,coat:coatOf(horse),gone:sx.map((_,j)=>Math.max(pat&&j===patHand?pat.off:0,act?.hands[j].off??0)),wrist:wristOwn,fore:build.fore}):undefined
  const strokes=!own_?NECK:root.userData.eyes===2?CALM:SEEN
  const targets=sx.map((side,i)=>{
   const cue=aids[i],apart=(REIN.apart+his.fist[2]-(xc?.004*gallop:0)+.026*sit.give+.75*cue.handOut)*side
   const grip=apply(V(fist.x-.02*col+cue.handForward+.07*Math.max(0,-side*sight.chest)*(1-sit.give),fist.y+cue.handUp,apart),spine).addScaledVector(stir,follow)
   // Over a fence the hands go along the neck.
   if(sit.give>0)grip.lerp(apply(V(GRIP[0]+REIN.along*sit.give+REIN.climb*sit.along+.11*sit.catch,GRIP[1]-REIN.sink*sit.low+REIN.rise*sit.along+nod*.076,apart),neckM),ramp(sit.give,0,.8))
   // The mouth is lower than his shoulders, and so are the hands that follow it. Where the neck stands steeply they stay nearer to him.
   if(far_&&sit.give>0){const over=grip.y-at(SX,SY,SZ*side).y+UNDER[0],much=far_*ramp(sit.give,0,.8)*.5*(over+Math.sqrt(over*over+UNDER[1]**2)),way=apply(V(1,.63,0),neckM).sub(apply(V(),neckM)).normalize();grip.addScaledVector(way,-much*way.y*(1-UNDER[2]));grip.y-=much*UNDER[2];grip.z+=.4*side*much*UNDER[2]}
   if(does){
    // The hand that takes comes back to the hip, the other one goes to the mouth. Whoever is left
    // behind has his arms pulled out, and whoever lies on the neck props himself on it.
    grip.add(V(does.hand[i][0]*(1-.6*flying),does.hand[i][1],0));grip.z-=side*.010*does.turned[i]
    if(does.hug)grip.lerp(apply(V(CREST.up[0]-.05*i,CREST.up[1]-.03*i,CREST.round*side),neckM),does.hug)
    if(does.prop)grip.lerp(apply(V(CREST.low[0]-.04*i,CREST.low[1]-.02*i,CREST.wide*side),neckM),Math.min(1,does.prop))
   }
   if(bears){const [x,y,z]=bears.hand[i];grip.add(V(x,y,z*side))}
   // Up the rein, one hand after the other. On a long rein they lie lower and nearer to him.
   if(act){if(act.crawl[i])grip.addScaledVector(starts[i].clone().sub(grip).normalize(),act.crawl[i]);grip.x-=.045*act.long;grip.y-=.030*act.long}
   if(cushionXC){
    // The grip already expects the lift. Take out the extra motion of its anchor.
    grip.x+=cushionXC.angle*.59
    grip.y-=cushionXC.height+grip.x*cushionXC.angle
   }
   if(j_){
    // Forward with the reins, up to keep the balance, or into the mane just before the saddle.
    grip.add(V(j_.reach,j_.raise-.35*j_.reach,0))
    if(j_.hold[i])grip.lerp(apply(V(GRIP[0]+.17-.05*i,GRIP[1]-.012,.050*side),neckM),j_.hold[i])
   }
   grip.x+=.052*mouth+handOn+slide+.0011*catchUp
   if(wrist){grip.x+=wrist.x;grip.y+=wrist.y}
   grip.y+=.048*rebound+handUp+pad+.38*clearance
   if(own_)grip.copy(own_[i].at)
   // Over the top he opens the hand on the side to which he will turn, and the horse goes after it: jump/aims.ts.
   const opens=Math.max(0,side*(way?.opens??0));if(opens){grip.z+=.10*opens*side;grip.x-=.03*opens}
   return grip
  })
  // Whoever has both reins in one hand carries it over the withers, a hand's breadth above the crest. Beside the neck one of the two reins would
  // lead through it. In his own picture the fists stay where he sees them: ride-fists.ts.
  const straps=beside(horse);straps.much=0
  // While he leans down to her the hand with both reins lies on the crest before him, or it would stand in front of his chest.
  if(touches.length===1){const j=touches[0].side>0?0:1;targets[j].lerp(apply(V(.515,1.842,.022*sx[j]),neckM),.85*goes_*clip(2.5*after))}
  if(!own_)for(const j of [0,1]){const free=(i:number)=>pat&&i===patHand?pat.off:act?.hands[i].off??0,both=free(1-j)*(1-free(j));straps.much=Math.max(straps.much,both);if(both)targets[j].lerp(V(targets[j].x-.015,targets[j].y+HELD[0],sx[j]*HELD[1]),both)}
  if(!own_)straps.much=Math.max(straps.much,act?.long??0)
  if(straps.much){sides_.fit();straps.coat=sides_}
  // Each shoulder goes a little with its own hand. Ribs, head and seat don't.
  const liftArm=air?ramp(arc,0,.14)*(1-ramp(arc,.22,.54)):0,openArm=mix(.45,1,sit.give)
  const sockets=sx.map((side,i)=>clavicle(side,at(SX,SY,SZ*side).distanceTo(targets[i])/armLength,openArm,liftArm,catchUp,shrug))
  // An arm above the head takes its shoulder with it, up to the ear, and the other one goes down for it.
  const highs=[0,1].map(j=>act?act.hands[j].air*ramp(act.hands[j].to[1],.0,.52):0)
  limbs.forEach(({arm,sleeve,hand,wrist:joinHand},j)=>{
   const side=sx[j],joint=sockets[j],shoulder=at(SX+joint.x+(does?.shoulders[0]??0)+(bears?.shoulders[0]??0),SY+joint.y+(does?.shoulders[1]??0)+(bears?.shoulders[1]??0)+(act?.shoulders??0)+.038*highs[j]-.028*highs[1-j],(SZ-.020*highs[j])*side+joint.z),grip=targets[j]
   if(salute){
    // Join above the crest, exchange reins, then swing the free arm clear.
    grip.lerp(seat.clone().add(V(.394,.224,side*.034)),gatherHands)
    if(j===1){
     grip.lerp(seat.clone().add(V(.047,-.069,.347)),drop)
     grip.z+=.114*sin(pi*drop)
    }
   }
   const patting=pat&&j===patHand?pat:undefined,freed=patting?grip.clone():undefined
   if(patting)grip.lerp(lies[j]?.at??apply(V(strokes[0]+patting.along,strokes[1]+patting.up,side*(strokes[2]+patting.out)),neckM),patting.there)
   // A hand that has left its rein in a moment of his own.
   const does_=act?.hands[j],own=does_&&does_.off>0?does_:undefined,held_=own?grip.clone():undefined,meet=own?.held?asked!.ears?{at:asked!.ears[j].clone().sub(root.position).applyQuaternion(root.quaternion.clone().invert()),turn:undefined}:asked!.to?clasp(asked!,root):undefined:undefined
   if(own){
    if(own.neck)grip.lerp(lies[j]?.at??apply(V(strokes[0]+own.on[0],strokes[1]+own.on[1],side*(strokes[2]+own.on[2])),neckM),own.neck)
    // On a bow round the shoulder, never straight past it.
    if(own.air){const bow=sin(pi*own.air);grip.lerp(shoulder.clone().add(V(own.to[0],own.to[1],side*own.to[2])),own.air).add(V(.13*bow,0,side*.07*bow))}
    if(own.apart)grip.z=mix(grip.z,side*own.apart,own.air)
    // Home from the neck or the reins it comes down on the thigh from above.
    if(own.lap&&laps[j])grip.lerp(laps[j],own.lap).add(V(0,.05*sin(pi*own.lap),side*.03*sin(pi*own.lap)))
    if(meet)grip.lerp(meet.at,own.held)
   }
   // A fist never comes so close to its own shoulder that the elbow does not know where to go.
   if(does||bears){const from=grip.clone().sub(shoulder),short=.27-from.length();if(short>-.10)grip.addScaledVector(V(.86,-.50,0),.5*(short+Math.sqrt(short*short+.0016))*ramp(short,-.10,-.02))}
   // The bit pulls the arms of one who was left behind out until they are straight.
   if(does&&does.stretch)grip.lerp(starts[j].clone().sub(shoulder).setLength(.548*armLength).add(shoulder),.8*does.stretch*(1-(own?.off??0)))
   // The hand that lets the rein run comes back to him, and a little up and out.
   // Drawn after the horse he puts them down before him on the neck, and not before his chest.
   if(left_?.comes)grip.add(V(.10*left_.comes,-.11*left_.comes,0))
   if(left_?.slip[j])grip.addScaledVector(starts[j].clone().sub(shoulder).normalize(),-left_.slip[j]).add(V(0,.12*left_.slip[j],.10*side*left_.slip[j]))
   // The elbow keeps a bend, so that it can give.
   // The place where he lets go of the rein and takes it again is one that he can reach, or the leather lies beside his fist.
   {const far=left_?ramp(left_.long,0,.6):0;for(const to of [grip,held_,freed])if(to){const on=to===grip?lies[j]?.much??0:0;reach(shoulder,to,mix(.560+.014*(to===grip?own?.far??0:0)+.014*far,ARM+.024,on)*armLength,mix(.05+.11*ramp(aid?.behind??0,0,.25)*(1-far),.022,on))}}
   // Elbows close to the body and in front of the hip.
   const guide=seat.clone().addScaledVector(lateral,(SZ+.030+.020*sit.give+behind.elbow[j]+wave_.elbow+.08*side*sight.chest+(does?.elbow[j]??0)+(bears?.elbow[j]??0))*side)
   // Since the hands are his own the elbow hangs from the shoulder and goes along with it, in a turn most of all.
   if(aid)guide.addScaledVector(lateral,.7*(shoulder.clone().sub(seat).dot(lateral)-SZ*side))
   // The elbow of a free arm keeps to the outside, or it snaps through when the arm is long.
   if(own)guide.addScaledVector(lateral,.09*side*own.off)
   const above=own?ramp(own.to[1],-.15,own.far===undefined?.14:.24):0
   // An arm that goes all the way up or out never passes the place its elbow points to: down, back and away from him.
   if(own?.air)guide.lerp(shoulder.clone().add(own.far!==undefined?V(-.15,-.35,side*.25):V(-.20,-.30,side*.10).lerp(V(.25,.05,side*.20),above)),own.air)
   const el=bendJoint(shoulder,grip,build.upper,build.fore+.080,-1,guide,lateral)
   // On a way that goes from the lap to over the head the elbow points to one place all the time, or it snaps through.
   const rule=own?.lap?{thumb:[.35,.25,-1],elbow:[-.30,-.22,.16],much:own.lap}:own?.thumb&&own.elbow?{thumb:own.thumb,elbow:own.elbow,much:own.air}:undefined
   if(rule){guide.lerp(shoulder.clone().add(V(rule.elbow[0],rule.elbow[1],side*rule.elbow[2])),rule.much);el.copy(bendJoint(shoulder,grip,build.upper,build.fore+.080,-1,guide,lateral))}
   hand.position.copy(grip)
   const forearm=grip.clone().sub(el),flat=Math.max(.03,Math.hypot(forearm.x,forearm.z))
   // Forearm, fist and rein are one line: most of it in the forearm, some in the wrist.
   const wristUp=.62*Math.atan2(forearm.y,flat)-.058-.05*sit.give,wristIn=.55*Math.atan2(-forearm.z,Math.max(.03,forearm.x))
   hand.rotation.set(roll*.4,j===1?mix(wristIn,-.073,drop):wristIn,j===1?mix(wristUp,-1.46,drop):wristUp)
   if(does){hand.rotation.x+=side*does.turned[j];hand.rotation.y-=side*.35*does.turned[j]}
   person.spread(j,patting?.flat??own?.flat??0,own?own.off:patting?.flat??0);if(look.rider?.aids||act)person.grip?.(j,own?mix(.62,own.shut,own.off):does&&!patting?does.grip[j]:.62)
   if(lies[j])person.finger(j,PATS,lies[j]!.much)
   // Flat on the neck, the fingers forward along it.
   if(patting)hand.quaternion.slerp(lies[j]?.turn??new Quaternion().setFromRotationMatrix(neckM).multiply(new Quaternion().setFromEuler(new Euler(side*FLAT[0],side*FLAT[1],FLAT[2],'YXZ'))),patting.there)
   if(own){
    if(own.neck)hand.quaternion.slerp(lies[j]?.turn??new Quaternion().setFromRotationMatrix(neckM).multiply(new Quaternion().setFromEuler(new Euler(side*FLAT[0],side*FLAT[1],FLAT[2],'YXZ'))),own.neck)
    // In the air the wrist is straight: thumb to the head above the shoulder, to the front below it, up in a handshake.
    const free=own.held||own.air;if(meet?.turn)hand.quaternion.slerp(meet.turn,own.held);else if(free){const x=forearm.clone().normalize(),y=own.held?V(0,1,0):V(Math.cos(pi*above),0,-side*(sin(pi*above)+.6*above));y.addScaledVector(x,-y.dot(x)).normalize();hand.quaternion.slerp(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,x.clone().cross(y))),free)}
   }
   // Round the ear of a cup the thumb goes where the ear goes, and on his thigh it is on the inside.
   if(rule?.much){const x=forearm.clone().normalize(),y=V(rule.thumb[0],rule.thumb[1],side*rule.thumb[2]);y.addScaledVector(x,-y.dot(x)).normalize();hand.quaternion.slerp(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,x.clone().cross(y))),rule.much)}
   person.wristOf(hand,j,joinHand)
   // A hand that lies on the neck draws the shoulder after it before the arm is straight: a straight arm has no elbow, and the sleeve turns over.
   const follows_=Math.max(own?.off??0,patting?.off??0);if(follows_){const whole=build.upper+build.fore,way=joinHand.clone().sub(shoulder),far=way.length()/whole-.97;shoulder.addScaledVector(way.normalize(),follows_*whole*.5*(far+Math.hypot(far,.02)))}
   el.copy(bendJoint(shoulder,joinHand,build.upper,build.fore,-1,guide,lateral))
   // In his own picture: as ride-fists.ts has it, as far as the hand is at the rein. The upper arm is not seen there.
   const fist_=own_?.[j],on=fist_?1-Math.max(patting?.off??0,own?.off??0):0
   if(fist_&&on){
    grip.lerp(fist_.at,on);hand.position.copy(grip);hand.quaternion.slerp(fist_.turn,on);person.wristOf(hand,j,joinHand)
    el.lerp(fist_.elbow.clone().sub(fist_.wrist).add(joinHand),on).sub(joinHand).setLength(build.fore).add(joinHand)
    shoulder.sub(el).normalize().addScaledVector(el.clone().sub(joinHand).normalize(),1.3*on).setLength(build.upper).add(el);person.finger(j,fist_.fingers,on)
   }
   link(arm,shoulder,el);link(sleeve,el,joinHand)
   const holding=j===1&&salute?grip.clone().lerp(limbs[0].hand.position,handoff):grip
   // Without a hand the reins lie on the crest where they are buckled, and slide with it.
   if(letGo)holding.lerp(restOf(j,neckM,phase,goneFor),letGo)
   // The other hand takes this rein as well, a finger's breadth above its own.
   if(patting){holding.copy(freed!).lerp(grip,1-patting.off).lerp(targets[1-j].clone().add(V(.004,.012,side*.012)),patting.off);idleHands[j].position.copy(hand.position).lerp(holding,patting.off);idleHands[j].quaternion.copy(hand.quaternion)}
   if(own){const other=act!.hands[1-j].off;holding.copy(held_!).lerp(targets[1-j].clone().add(V(.004,.012,side*.012)),own.off*(1-other)).lerp(restOf(j,neckM,phase,99),own.off*other);idleHands[j].position.copy(holding);idleHands[j].quaternion.copy(hand.quaternion)}
   reins[j].forEach(({set},r)=>{
    const start=r?apply(V(rings[1][0],rings[1][1],rings[1][2]*side),headM):starts[j],target=r?holding.clone().add(V(-.004,.013,0)):holding
    // What hangs through is what the leather is longer than the way. Seen from the saddle it is hardly anything on contact,
    // a little more where the little finger is open. The neck keeps the two apart.
    const out=side*(REIN.bow+.008*r+.077*gatherHands+.017*handoff+.050*letGo),way=start.distanceTo(target)
    // Who gives while the mouth goes forward goes with it, and the rein stays straight. Given against the beat it hangs. And between
    // two beats a fist takes up what the neck brings back: what is left of that is a trembling in the leather.
    const goes=own_?gait.canter*active*(1-flying)*.5*(1+Math.cos(phase-1.7)):0,drops=(does?.hangs[j]??0)*(1-.85*goes),given=long+.004+REIN.walk*loose+.03*r+.055*drops,opens=clip(3.2-(own_?.[j].fingers[4]??3.2))
    // On a long rein the mouth never comes to the end of the leather, or it would drop by a hand's breadth in one picture.
    const easy=.003+.012*opens*opens+.020*opens*flying+.3*Math.max(loose,letGo,drops*drops,sit.slack),paid=own_?given>way?way+easy*Math.tanh((given-way)/easy):given:softly(given,way+HANGS*loose,.010),spare_=way*(paid-way)*.405+.0004,spareLength=own_?Math.max(0,spare_):softly(spare_,0,.0012)
    // Held, it is as straight as its own weight lets it be, w g L^2 / 8 T, for 120 grams a metre: 8 newtons on a soft contact,
    // 60 when he takes, and in the canter a third more as the leading foreleg stands.
    const pull=60*clip(aid?j?aid.right:aid.left:.36)**2*(1+.3*gait.canter*Math.cos(phase-.56*2*pi)),least=own_?.003+.012*Math.tanh(.178*(way/1.1)**2/Math.max(1,pull)/.012):REIN.least
    const deep=(own_?REIN.deepest+.045*sit.slack*flying:REIN.deepest*(1-REIN.taut*flying*far_))*(1-loose)+.15*loose+.03*r,sag=least+.012*r+deep*Math.tanh(Math.sqrt(spareLength)*(.35+.65*Math.max(loose,sit.slack,.7*letGo,drops))/deep)
    const hums=active*(1-flying)*(.0050*gait.canter+.0025*gait.trot)*ramp(.045-sag,0,.02)*(1-loose)
    set(start,target,sag,out,dress||xc||salute?Infinity:incoming,speed,hums,phase*(gait.trot>.5?2:1))
   })
  })
  if(letGo)idleHands.forEach((h,j)=>{h.position.copy(limbs[j].hand.position).lerp(restOf(j,neckM,phase,goneFor),letGo);h.quaternion.copy(limbs[j].hand.quaternion).slerp(new Quaternion().setFromRotationMatrix(neckM),letGo)})
  // Who holds both reins in one hand holds both ends there. One of them still turned with the free arm, and stood in the air.
  const off_=(i:number)=>letGo?0:pat&&i===patHand?pat.off:act?.hands[i].off??0,joined=[0,1].map(j=>off_(j)*(1-off_(1-j)))
  joined.forEach((much,j)=>{if(much>0)idleHands[j].quaternion.slerp(limbs[1-j].hand.quaternion,much)})
  const [holdL,holdR]=letGo?idleHands:limbs.map((l,j)=>pat&&j===patHand||act&&act.hands[j].off>0?idleHands[j]:l.hand);
  const blows=(root.userData.blows as ((t:number)=>readonly [number,number])|undefined)?.(t),wind=blows?[blows[0],-blows[1]] as const:undefined
  spare?.pose(holdL,holdR,t,close,active,own_?lies_:undefined,joined,hangs_.loose?{home:root,t,wind}:undefined)
  if(under){
   under.amount=own_?1:0
   if(own_)limbs.forEach(({hand,wrist,sleeve},j)=>{
    const side=sx[j],at=(q:Vector3,x:number,y:number,z:number)=>q.set(x,y,side*z).applyQuaternion(hand.quaternion).add(hand.position)
    bar(under,2*j,at(p_,.012,.020,-.018),at(q_,-.046,.028,-.010),.040,1);bar(under,2*j+1,wrist,sleeve.position,.044,.9)
    for(let k=0;k<4;k++){const v=spare!.points,n=v.length-1,i=j*4+k;bar(under,4+i,v[Math.round(i*n/8)],v[Math.round((i+1)*n/8)],.0095,.9)}
    for(let k=0;k<3;k++){const r=reins[j][0].along;if(r){r(1-.16*k,p_);r(.84-.16*k,q_);bar(under,12+3*j+k,p_,q_,.0095,.8)}}
   })
  }
  // A blink every few seconds, held back over a fence.
  const beatOf=t/3.4,slot=Math.floor(beatOf),since_=(beatOf-slot-.2-.6*((slot*.61803)%1))*3.4
  // His face in that moment, unless the ride already gives it to him.
  if(act?.hush)for(const n of smiles)mien[n]*=1-act.hush
  if(act)for(const n in act.face){const v=act.face[n as 'jaw'];if(typeof v==='number'&&(played||n!=='close'))mien[n as 'jaw']=Math.max(mien[n as 'jaw'],v)}
  let blink=k>.4||!mien.blinks?0:since_>0&&since_<.19?Math.sin(pi*since_/.19)**.7:0
  if(way)way.fallen=undefined
  let afoot:ReturnType<typeof getDown>|undefined,gaze=.42*clip(((told_?.3:1)*bend+2.35*(look.eye-.68*scan))*(1+.9*bell(since-.16,.12,.22,.40)),-1,1)+mien.gaze+(pat?by*.18*pat.look:0)+(act?.gaze??0),up=.05+.10*k+mien.raise-(pat?.16*pat.look:0)+(act?.raise??0)
  if(fall){
   // Once he sits, the eyes look for the horse.
   const to=comeOff(way!.crash?{...fall,start:into(fall.start)}:fall,way!,spine),seek=ramp(fall.t,2.3,2.9)
   gaze=seek*clip(Math.atan2(to.z,Math.max(.1,to.x)),-.55,.55);up=mix(.05,clip(Math.atan2(to.y,Math.hypot(to.x,to.z)),-.35,.25),seek)
  }
  // On his own feet beside the horse: whoever leads it says where every joint is.
  else if(way?.afoot){
   home.compose(root.position,root.quaternion,unit);const on=way.afoot(frame,t),near=home.clone().invert()
   settle(on.body,on.irons);gaze=on.gaze??0;up=on.raise??.02;Object.assign(mien,on.face)
   on.reins.forEach((hold,j)=>{const a=starts[j],b=hold.clone().applyMatrix4(near);reins[j].forEach(({set})=>set(a,b,on.sag??.06,sx[j]*.02))})
   on.flat?.forEach((flat,j)=>{person.spread(j,flat);person.grip?.(j,.8)})
  }
   else if(stands){afoot=getDown(stands,spine,neckM,headM);gaze=afoot.gaze;up=afoot.raise}
  // Somebody in particular: the eyes go to that place exactly. What is too far aside for them the head has to give.
  const sees=root.userData.sees as Sees|undefined
  if(sees&&sees.much>0&&!fall&&!stands&&!way?.afoot){
   const from=sees.at.clone().sub(root.position).applyQuaternion(root.quaternion.clone().invert()).sub(face.position),aim=()=>{const d=from.clone().applyQuaternion(face.quaternion.clone().invert()).applyAxisAngle(V(0,0,1),build.nod);return [Math.atan2(d.z,d.x),Math.atan2(d.y,Math.hypot(d.x,d.z))]}
   // At somebody who stands below him he looks down with his eyes and keeps his chin up: under the peak nobody would see them.
   const [side,high]=aim(),below=Math.atan2(-from.y,Math.hypot(from.x,from.z)),rest=(x:number,ease:number,most:number)=>clip(x-clip(x,-ease,ease),-most,most)
   face.rotation.y-=.85*sees.much*rest(side,.22,.75);face.rotation.z+=sees.much*(below>.2?clip(high+Math.min(.42,.75*below),-.45,.60):.85*rest(high,.18,.45))
   const [g_,r_]=aim();gaze=mix(gaze,clip(g_,-.55,.55),sees.much);up=mix(up,clip(r_,-.50,.32),sees.much)
  }
  if(!fall&&!way?.afoot&&!rider.matrixAutoUpdate){rider.matrixAutoUpdate=true;rider.matrix.identity();rider.matrixWorldNeedsUpdate=true}
  const openUp=air?.75*sin(pi*arc)**1.5:0
  // Out of the saddle the coat runs up over the seat and hangs free of the cantle: more as he folds, and on the side
  // whose hip is up. The vents gape and the breeches show white.
  const out=half?half.up*gait.canter*active*(1-flying)*clip(.35+9*sit.lift)+.8*flying:0,fold_=clip((sit.pelvis-.30)/.35)
  // Over the thigh that he has stretched away from himself the front of the coat lies tight and holds the back of it down.
  const aside=(bears?.across??0)+(does?.across??0)
  // With the engine all that lifts them is wind and weight, web/people/ride-skirts.ts, and only what the folded hip does to the cloth is drawn.
  const weighs=!dress&&!xc&&!afoot&&!way?.afoot&&hangs_.loose&&!!engine(),byHand=weighs?0:1
  // The wind gets under them once a stride, one after the other, and lets go again as the horse comes down.
  const gusts=shape?sx.map((_,i)=>gait.canter*active*(1-flying)*clip(speed/6.5)*flap(phase-.7-.35*i)):[0,0]
  // On the way down he falls faster than the cloth: the skirts stay up in the air behind him until the landing has thrown them once.
  const drops=shape?(air?ramp(arc,.42,.88):1-ramp(since,.02,.26)):0
  const hem=half?sx.map((k,i)=>clip(out*(.22+.13*fold_+.10*(shape?.room??0))-k*.7*behind.roll+byHand*(.06*wave_.hem+(.05+.15*out)*gusts[i]+.10*drops),0,.46)*(1-.75*clip(-24*k*aside))) as [number,number]:undefined,slit=sx.map(k=>out*(.25+.6*fold_-k*5*behind.roll)+byHand*.35*drops),lifts=byHand*(.5*wave_.hem+openUp)
  const swing=afoot?afoot.sway:-.10*clip(bob,-1,1)-.16*behind.hem-.10*wave_.hem-.22*(air?sin(pi*arc)**2:0)-.34*drops+.10*impact
  blink=afoot?afoot.close:clip(Math.max(blink,mien.close));person.feel(afoot?.face_??mien)
  person.drive(torso,back.lumbar,back.thoracic,face,limbs as Limb[],{gaze,raise:up,close:blink,stood:afoot?1:0,clock:s[26],
   swing,flies:weighs?{home:home.compose(root.position,root.quaternion,unit).multiply(rider.matrix),t,wind,drawn:sx.map(k=>clip(-swing*(1+.12*k))) as [number,number]}:undefined,
   rise:hem,
   vents:way?.afoot?[.12,.12,.05,t]:afoot?[.12,.10,.05,stands!.t]:fall?weighs?[.1,.1,.25,9*fall.t]:[.5,.5,.35,9*fall.t]:[clip(behind.vents[0]+lifts)+slit[0],clip(behind.vents[1]+lifts-byHand*.15*openUp)+slit[1],clip(.55*behind.hem+.8*wave_.hem+openUp),behind.flutter],
   // Loose hair at the temples and the nape: the wind of the ride, and a hop late in every stride.
   stir:way?.afoot?[0,.1,0,t]:afoot?[.10+.12*sin(.7*t),.16,.05*sin(1.1*t),2.1*t]:fall?[-.4,.5,0,6*fall.t]:[-1.9*clip(speed/9),.55*clip(speed/9)+1.5*clip(.7*behind.hem+wave_.hem+openUp),-14*behind.roll,1.15*behind.flutter],
   // The tails of the coat: up while he goes with the stride, down on the horse when it lands. In the trot
   // twice and half as high. Over a fence they fly, and the landing throws them once more.
   tails:dress?{saddle:fall||afoot||way?.afoot?undefined:spine,croup:croupOf(inverse),lift:sx.map((_,i)=>clip(carriage*gait.canter*active*.62*flap(phase-.9-.22*i)+active*gait.trot*loadBlend*.24*flap(2*phase-.6-.4*i)+active*walk*.05*flap(phase+pi*i)+.80*openUp+2.2*wave_.hem)) as [number,number],
    wind:clip(speed/11)*.55+.35*openUp,swing:clip(-2.6*behind.roll-.9*bend*clip(speed/6),-1,1),beat:behind.flutter,flies:hangs_.loose&&!fall&&!afoot&&!way?.afoot?{home:home.compose(root.position,root.quaternion,unit).clone(),t,wind}:undefined}:undefined},!!fall||!!afoot||!!way?.afoot)
 }
 return {person,rider,torso,back,face,limbs,spare,ride}
}
