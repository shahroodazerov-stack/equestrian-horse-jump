// The rider in the saddle: seat, trunk, head, legs, arms and what the hands do with
// the reins. The pair calls ride() once a frame with what it already knows about the
// horse. Everything here is a function of that one moment, so a replay or a step back
// shows the same rider.
import type {Group,Matrix4,Object3D,SkinnedMesh,Vector3} from 'three'
import {backAngles,landingFlex,landingInclination,landingPad,landingRelease,lightSeat,openingAt,riderBack,wristTravel} from '../back'
import {bight} from '../bight'
import {carriageHeight} from '../carriage'
import {catchStride,clavicle} from '../clavicle'
import type {fieldLoad} from '../field-load'
import {fit} from '../fit'
import {ramp} from '../grip'
import {ironHeight as ironsFor,rigPoints} from '../horse/rig-points'
import {bridleLeather} from '../keeper'
import {V,clip,group,loft,mix} from '../mesh'
import {canterLength,followBit,hangingRein,walkingRein} from '../rein'
import {rider as dressed,type Limb} from '../rider'
import type {Rider} from '../../content/wardrobe'
import {bendJoint,reach,turnAids} from './joints'
const pi=Math.PI,{sin,cos}=Math,BIT=fit.bit,sx=[-1,1]
// Fixed points of the horse, named in docs/horse-rig.md.
const {gripR:{at:GRIP},stirrupBarR:{at:BAR},ironR:{at:IRON}}=rigPoints()
const apply=(p:Vector3,m:Matrix4)=>p.clone().applyMatrix4(m)
function ease(x:number){return x*x*(3-2*x)}
function link(g:Object3D,a:Vector3,b:Vector3){
 const d=b.clone().sub(a);g.position.copy(a);g.scale.y=d.length()
 g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
}
export type Rein={set(start:Vector3,grip:Vector3,sag:number,bow:number,time?:number,speed?:number):void}
// What the pair knows about the horse at this moment. The names are those of pair.ts.
export type Moment={s:Float32Array,look:{head:number,eye:number},cushionXC:ReturnType<typeof fieldLoad>,spine:Matrix4,neckM:Matrix4,headM:Matrix4,air:boolean,earlierSeat:boolean,kind:number|undefined}&
 Record<'t'|'salute'|'touchdown'|'prepared'|'revision'|'fly'|'arc'|'phase'|'speed'|'k'|'col'|'landing'|'incoming'|'resume'|'active'|'walk'|'cantering'|'gallop'|'runWeight'|'carriage'|'loadBlend'|'bob'|'pitch'|'rocking'|'sway'|'bend'|'roll'|'shoulderRoll'|'shift'|'barrel'|'drift'|'sink'|'soften'|'raise'|'yieldSeat'|'releaseSeat'|'slideBack'|'roundPush'|'interval'|'age'|'committed'|'before'|'effort'|'brace'|'impact'|'grade'|'nod'|'mouth'|'rebound',number>
export type Saddled={root:Group,horse:SkinnedMesh,who:number,mode:number,mount:number,low:boolean,plaited:boolean,leather:string,kit:Rider,reins:Rein[][]}
export function seated({root,horse,who,mode,mount,low,plaited,leather,kit,reins}:Saddled){
 const dress=mode===1,xc=mode===2
 const person=dressed(who,mode,low,kit),build=person.fit
 const rider=group(root),torso=group(rider),back=riderBack(group(torso)),face=group(rider)
 rider.add(person.root)
 const spare=dress?undefined:bight(rider,horse,low,plaited,leather)
 const armLength=(build.upper+build.fore+.080)/.588,legLength=build.thigh+build.shin
 const ironHeight=ironsFor(legLength,build.hip,mode)
 const limbs=sx.map(()=>({thigh:group(rider),shin:group(rider),shoe:group(rider),arm:group(rider),sleeve:group(rider),hand:group(rider),
  wrist:V(),leather:loft(rider,bridleLeather(leather),[[0,.0135,.0032],[1,.0135,.0032]])}))
 function ride({s,t,salute,touchdown,earlierSeat,prepared,look,revision,air,fly,arc,phase,speed,k,col,landing,incoming,resume,kind,active,walk,cantering,gallop,runWeight,carriage,loadBlend,bob,pitch,rocking,sway,bend,roll,shoulderRoll,shift,barrel,drift,sink,soften,raise,yieldSeat,releaseSeat,slideBack,roundPush,interval,age,committed,before,effort,brace,impact,grade,cushionXC,nod,mouth,rebound,spine,neckM,headM}:Moment){
  // The seat absorbs the horse's vertical acceleration. A longer stirrup line is used for dressage.
  const trotWeight=clip(1-Math.abs(speed-3.28)/1.04)
  const rise=(!dress?.065*trotWeight*(1+sin(phase)):0)+.079*clip((speed-7.3)/1.1)
  // The seat rises over the irons while the horse is still coming up.
  // Fade the weight off the saddle separately from the rider's inclination.
  // Arc is a fraction of flight. Incoming and landing are in seconds.
  const gather=air?ease(clip(arc/.467))*ease(clip((1-arc)/.372)):0
  const release=air?ease(clip((arc-.57)/.384)):0
  const recovery=resume<.48?ease(clip(resume/.206))*ease(clip((.48-resume)/.258)):0
  const close=(.43*k+.57*gather)*(1-.29*release)+.18*impact+.178*recovery
  const ready=air?ease(clip(1-arc/.236)):s[36]
  // Roll forward as the leading fore takes weight, then return with
  // the saddle. Keep the seat close to the leather at the top of the
  // stride. The transverse motion and its first derivative vanish at
  // phase wrap, where a flying change can reverse the lead.
  const load=.5*(1-cos(phase))
  const inside=carriage*(1-.48*gallop)*s[8]*load
  const advance=.022*carriage*cos(phase-3.04)
  const across=.009*inside
  const sweep=.061*inside
  const cant=.058*inside*sin(phase)
  const seat=apply(V(-.034-.017*close-.018*impact+advance,
   1.733+rise+.079*close-(dress?.14:.4)*bob+.005*carriage*load,across),spine)
  // The saddle begins lifting first. Absorb the rest in the hip
  // and elbows as the ballistic contribution to bob starts.
  const riderPush=air?clip(interval)*clip(1-age/.044)**2:0
  seat.y-=1.13*roundPush+(xc?0:.014*riderPush)
  // The withers arrest their descent faster than the rider. Let the
  // knees take up the last few centimetres before the pelvis settles.
  // This rounded corner is relative to the landing event on either side,
  // so a reverse seek needs no previously simulated rider velocities.
  const clearance=.024*clip(1-Math.abs(incoming)/.042)**2
  const pad=landingPad(s[0],s[43],incoming)+landingFlex(s[0],s[43],incoming)
  if(soften||raise){
   // The existing thigh travel already absorbs the old join. Move
   // only the spine under the rider during the interpolation.
   const u=seat.x-drift,v=seat.y-1.22-s[16]+sink
   seat.x+=(cos(soften)-1)*u+sin(soften)*v-drift
   seat.y+=(cos(soften)-1)*v-sin(soften)*u-raise
  }
  if(cushionXC){
   // Let the saddle move under the rider during the landing. On
   // departure the rider moves with the horse through the irons.
   seat.x+=cushionXC.angle*(cushionXC.takingOff?.067:.49)
   seat.y-=cushionXC.height*(cushionXC.takingOff?.4:1)
   if(cushionXC.takingOff)seat.y+=cushionXC.seat-.014*cushionXC.drive*riderPush
  }
  seat.y+=clearance+pad+yieldSeat
  // The ballistic pitch stops at the end of flight. The hip sits half
  // a metre above its pivot, so copying that stop checks the rider's
  // head and hands abruptly. Round the corner over the two fore beats,
  // allowing the thigh to slide while the irons stay with the saddle.
  // 0.296 sin(2π arc) is the pitch of the simulation at the join.
  const blendTime=.067
  const cushion=clip(1-Math.abs(incoming)/blendTime)**2*blendTime*.25
  const slide=.51*.296*2*pi/Math.max(.72,s[43])*cushion
  seat.x+=slide-2.1*releaseSeat-slideBack
  seat.y-=1.52*releaseSeat+.45*slideBack
  // Keep a quiet upper body relative to the horizon as the saddle pitches
  // down through the hands. Interpolate toward the receiving angle before
  // first support and come back over the foot on the following canter beat.
  const forward=xc||dress?0:lightSeat(touchdown,phase,carriage,gallop,col,prepared)
  const riding=mix(-.089-.133*cantering*(dress?0:1)+.06*sway*active+.24*pitch,
   -.164-.195*gallop-.026*cos(phase-.99-.25*gallop)+.24*(pitch-rocking),carriage)-.19*salute-forward
  // The rider follows the withers as the horse leaves the ground.
  // A quicker initial close is followed by a quieter approach to the
  // crest. Use flight progress so scrubbing needs no animation history.
  const give=air&&!earlierSeat?ease(clip(arc/.203))*ease(clip((.493-arc)/.29)):0
  const groundReady=earlierSeat||air?ready:Math.min(ready,prepared)
  const inclination=landingInclination(incoming,s[43],s[42],xc)
  const releaseArm=!xc&&kind===1?landingRelease(incoming,inclination):0
  const wrist=releaseArm&&revision>=8?wristTravel(s[0],s[43],incoming):undefined
  let fold=riding-.134*groundReady
  if(air||landing<.48){
   const effort=clip((s[43]-.79)/.206)
   const apex=-1.134-.052*effort+.08*grade
   const receiver=-.278-.042*effort+.17*grade
   if(air){
    // Keep the pelvis on its existing path. A long, flat gallop
    // needs slightly less extra inclination than a stadium vertical.
    const rise=ease(clip(arc/.493))
    // Start to open from the hip at the crest. A constant angular
    // acceleration leads into a Hermite segment that meets the old
    // receiving pose and its angular velocity before hoof contact.
    const open=openingAt(arc)
    // If the aid arrived at takeoff there was no prepared inclination
    // to inherit. Let the rider catch up as the horse rises.
    const entry=mix(riding-.134*(earlierSeat?1:prepared),-.375+.16*grade,ease(clip(arc/.207)))
    const lift=ease(clip(arc/.137))*ease(clip((.487-arc)/.35))
    const early=mix(mix(entry,apex,rise),receiver,open)-(.119+.019*effort)*lift
    fold=early-(xc?.192:.231)*give
   }else{
    const compress=ease(clip(resume/.233))
    const recover=ease(clip((resume-.233)/.247))
    fold=mix(receiver-.327*compress,fold,recover)
   }
   fold-=inclination
  }
  // Carry the hands with the reaching neck. Allow a longer arm as
  // the leading hoof approaches the turf, then soften again as the
  // withers come back. The landing clock is continuous across replay seeks.
  const offer=air?ease(clip((arc-.17)/.34)):ease(clip(1-landing/.29))
  // Begin feeding the leather as the horse pushes off. Waiting for
  // full arm extension forced a large change midway through the rise.
  const feed=air?ramp(arc,0,.22):offer
  // Take up the surplus near the crest, returning to the full range
  // before the horse reaches out for landing.
  const maxDrop=air?mix(.17,.219,ramp(arc,.28,.72)):.219
  const extendArm=ease(clip((incoming+.24)/.152))*ease(clip((.132-incoming)/.178))
  const gatherHands=ramp(salute,0,.35),handoff=ramp(salute,.35,.49)
  const drop=ramp(salute,.49,1)
  // Leave dressage contact and airborne release to their own cues.
  // Blend on speed, including both the halt and the transition to trot.
  const loose=dress?0:walk*ramp(speed,.17,1.18)*(1-clip(k))*(1-feed)
  torso.position.copy(seat);torso.rotation.z=fold
  // Stabilize the shoulders above a turning saddle.
  // Counter the side travel of the saddle at seat height. Keep the
  // turn inclination and the lead-dependent rotation of the hips.
  // The upper back absorbs the roll before it reaches the helmet.
  const swayAtHip=shift+barrel*(seat.y-s[16]+sink-1.22)
  torso.rotation.x=shoulderRoll-1.59*across-1.59*swayAtHip
  torso.rotation.y=-.118*bend-.17*sweep
  const angles=backAngles(seat.x,incoming,xc,close,carriage,phase,
   trotWeight*(dress?.58*sin(2*phase-1.8):sin(phase)))
  const catchUp=catchStride(s[0],s[43],incoming)
  // Start lifting the knuckles before the withers rise.
  // Keep the shorter response for a last-instant aid or a missed line.
  const since=air?fly*s[43]:0
  const anticipate=committed*(1-ramp(before,0,.027))
  // Blend the three offsets over just the first rendered interval.
  // A whole flight tick can round down when the arc is stored as float32.
  const liftProgress=since*120>=.999999?1:since*120
  const wristBase=air?mix(.024*anticipate,mix(.014*(1-ramp(since,1/120,.026)),
   .034*clip(1-(since-1/120)/.025)**2,committed),liftProgress):.024*anticipate
  const wristLift=wristBase-3.94*roundPush
  const wristReach=air?mix(.0044*anticipate,-.0036*committed*clip(1-(since-1/120)/.042)**2,liftProgress):.0044*anticipate
  // Rotate the clavicles up and slightly back with the hands, without
  // driving the elbows outward or moving the rider’s chest.
  const shrug=air?mix(1.07*anticipate,committed*clip(1-(since-1/120)/.032)**2,liftProgress):1.07*anticipate
  const liftArm=air?ramp(arc,0,.14)*(1-ramp(arc,.22,.54)):0
  const openArm=air?ramp(arc,0,.27):1-ramp(landing,.029,.304)
  // Release the steering aids through takeoff and restore them after
  // the first landing beat. Both hand and boot targets stay in the
  // horse frame so the elbows and knees solve to the new contact.
  const contact=dress?0:loadBlend*(1-.68*ready)
  const aids=sx.map(side=>turnAids(side,bend,contact))
  // Use the same gather at the last ground tick and first flight
  // interval, including a late request with no preceding preparation.
  const following=dress||xc?0:runWeight*(1-ramp(prepared,0,.87))*
   (air?1-ramp(arc,0,.137):ramp(landing,.32,.66))
  const lengthFor=(side:number)=>canterLength(carriageHeight(mount),speed,col,bend,side)
  const targets=sx.map((side,i)=>{
   const cue=aids[i]
   const grip=apply(V(GRIP[0]+.235*close-.035*col+cue.handForward,GRIP[1]-.049*k+nod*.076+cue.handUp,
    (GRIP[2]+.016*k+cue.handOut)*side),neckM)
   if(cushionXC){
    // The grip already anticipates lift. Cancel the extra motion
    // of its anchor to first order about the spine pivot.
    grip.x+=cushionXC.angle*.59
    grip.y-=cushionXC.height+grip.x*cushionXC.angle
   }
   grip.x+=.052*mouth+wristReach+.082*give+slide+.0011*catchUp
   if(wrist){grip.x+=wrist.x;grip.y+=wrist.y}
   grip.y+=.048*rebound+wristLift+pad+.028*k+.38*clearance-.071*give
   if(following>0){
    const bit=apply(V(BIT[0]-.024,BIT[1]-.026,.083*side),headM)
    followBit(bit,grip,side*(.131+.027*k),lengthFor(side),following)
   }
   return grip
  })
  // Fit each shoulder from the unshifted chest to its own hand.
  // The ribcage, head and seat are independent of the sleeve correction.
  back.align(angles.lumbar,angles.thoracic)
  const [SX,SY,SZ]=person.shoulder.toArray(),[FX,FY]=person.face.toArray()
  const at=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(back.thoracic).applyQuaternion(torso.quaternion).add(seat)
  const sockets=sx.map((side,i)=>clavicle(side,at(SX,SY,SZ*side).distanceTo(targets[i])/armLength,openArm+(1-openArm)*.81*following,liftArm,catchUp,shrug))
  // Let the eyes arrive before the helmet. Both offsets decay when
  // the target comes onto the centre line, even when still banking.
  const scan=look.head*(1-.28*Math.abs(bend))
  face.position.copy(at(FX,FY,0))
  face.position.y-=.23*bob*(1-k)
  // Keep the rider looking past the ears. Retract the chin over the
  // collar as the shoulders close. The cap follows the head, not the back.
  face.position.x-=.028*give
  face.position.y+=.059*give
  face.rotation.z=.081*fold-.006-.28*salute+.103*give
  face.rotation.y=-.396*bend-scan
  face.rotation.x=shoulderRoll*.24-.063*scan
  const lateral=V(0,0,1).transformDirection(spine)
  const hipAxis=V(0,0,1).applyAxisAngle(V(1,0,0),roll)
  // Rotate the line between the femoral heads in the saddle frame.
  // Both knees solve to their existing stirrup targets.
  if(inside)hipAxis.set(sin(sweep)*cos(cant),-sin(cant),cos(sweep)*cos(cant)).transformDirection(spine)
  limbs.forEach(({thigh,shin,shoe,leather,arm,sleeve,hand,wrist:joinHand},j)=>{
   const side=sx[j],hip=seat.clone().addScaledVector(hipAxis,build.hip*side)
   // Let the lower leg come forward under load as the horse pitches
   // down. The longer dressage leathers already open the knee.
   const down=dress?0:k*Math.tanh(Math.max(0,-pitch)*2.6)**2
   const heel=apply(V(dress?-.01:IRON[0]+.011*close+.104*down+aids[j].heelForward,
    ironHeight-.025*down,IRON[2]*side),spine)
   reach(hip,heel,legLength*.992,.034)
   const knee=bendJoint(hip,heel,build.thigh,build.shin,1,apply(V(.21,1.365,.394*side),spine),lateral)
   const anklePitch=.085+.079*cantering-.015*k+.052*brace+clip(-bob,-.035,.039)
   // Soften dorsiflexion as the saddle tips down. In boot space the
   // shin rotates towards the toe by exactly the boot pitch (XYZ).
   shoe.rotation.set(roll*.72,-side*.16,0)
   const shank=knee.clone().sub(heel).applyQuaternion(shoe.quaternion.clone().invert())
   const flex=Math.atan2(shank.x,shank.y)+anklePitch
   const excess=Math.max(0,flex-.52)
   shoe.rotation.z=anklePitch-excess+.17*Math.tanh(excess/.17)
   link(thigh,hip,knee);link(shin,knee,heel);shoe.position.copy(heel)
   link(leather,apply(V(BAR[0],BAR[1],BAR[2]*side),spine),heel.clone().add(person.eyelet[j].clone().applyQuaternion(shoe.quaternion)))
   // Follow the motion of the crest with the knuckles outside the neck.
   const joint=sockets[j]
   const shoulder=at(SX+joint.x,SY+joint.y,SZ*side+joint.z)
   const grip=targets[j]
   if(salute){
    // Join above the crest, exchange reins, then swing the free arm clear.
    grip.lerp(seat.clone().add(V(.394,.224,side*.034)),gatherHands)
    if(j===1){
     grip.lerp(seat.clone().add(V(.047,-.069,.347)),drop)
     grip.z+=.114*Math.sin(Math.PI*drop)
    }
   }
   // Leave enough bend for the elbows to receive the landing.
   const limit=.582-offer*(.039-.021*extendArm)-.242*inclination+releaseArm-.013*following
   reach(shoulder,grip,limit*armLength,.024+.014*offer)
   const guide=seat.clone().addScaledVector(lateral,(SZ+.047+.031*liftArm+.012*openArm)*side)
   const el=bendJoint(shoulder,grip,build.upper,build.fore+.080,-1,guide,lateral)
   hand.position.copy(grip)
   const forearm=grip.clone().sub(el)
   const wrist=.48*Math.atan2(forearm.y,Math.max(.03,forearm.x))-.058-.08*close
   hand.rotation.set(roll*.4,-.073*side,j===1?mix(wrist,-1.46,drop):wrist)
   // The hand sets the wrist; the elbow then closes the arm.
   person.wristOf(hand,j,joinHand)
   el.copy(bendJoint(shoulder,joinHand,build.upper,build.fore,-1,guide,lateral))
   link(arm,shoulder,el);link(sleeve,el,joinHand)
   const holding=j===1&&salute?grip.clone().lerp(limbs[0].hand.position,handoff):grip
   reins[j].forEach(({set},r)=>{
    const start=apply(V(BIT[0]-(r?.008:.024),BIT[1]-(r?.052:.026),.083*side),headM)
    const target=r?holding.clone().add(V(-.004,.013,0)):holding
    const bow=side*(.131+.012*r+.027*k+.077*gatherHands+.017*handoff)
    let sag=.068-.043*col+.038*r+.018*k+.024*close
    if(loose>0)sag=mix(sag,walkingRein(start,target,bow,col),loose)
    if(following>0)sag=mix(sag,hangingRein(start,target,bow,lengthFor(side),.122,.018),following)
    if(feed>0){
     // Feed leather over the crest as the horse opens, then shorten
     // it on recovery. Outside the slack range the arm takes the load.
     const paid=1.026+.060*extendArm-.036*col+.031*effort
     sag=mix(sag,hangingRein(start,target,bow,paid,maxDrop),feed)
    }
    set(start,target,sag,bow,dress||xc||salute?Infinity:incoming,speed)
   })
  })
  spare?.pose(limbs[0].hand,limbs[1].hand,t,close,active)
  // A blink every few seconds, held back over a fence.
  const beatOf=t/3.4,slot=Math.floor(beatOf),since_=(beatOf-slot-.2-.6*((slot*.61803)%1))*3.4
  const blink=k>.4?0:since_>0&&since_<.19?Math.sin(pi*since_/.19)**.7:0
  person.drive(torso,back.lumbar,back.thoracic,face,limbs as Limb[],{gaze:.42*clip(bend+2.35*(look.eye-.68*scan),-1,1),raise:.05+.10*k,close:blink,
   swing:-.10*clip(bob,-1,1)-.22*(air?sin(pi*arc)**2:0)+.10*impact})
 }
 return {person,rider,torso,back,face,limbs,spare,ride}
}
