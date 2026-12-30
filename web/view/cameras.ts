// Where each camera stands and what it looks at.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {floorOf} from '../../content/small'
import {crane} from '../crane'
import {type Blow,type Lens,ridingLens,still as steadyLens,strength,type Weight} from '../feel'
import {stand,standLens} from '../grandstand'
import {clip,V} from '../mesh'
import type {pair} from '../pair'
import {boom,lensHeight,portraitAngle,portraitFocus,waterLift} from '../portrait-lens'
import {chaseFrame,pursuit,Spring} from '../pursuit'
import type {Rails} from '../rail-motion'
import {angle} from '../sim'
import {heightOn} from '../wild-relief'
import {ending,engine,type Engine,type Exports,type Looks} from '../engine/engine'
import {overFlags} from './above-flags'
import {afterFall,type Fallen} from './fallen'
import {besideHim,flank} from './flank'
import {approach,aside,downFor,pastLeaf,standing,weight} from './follow'
import {level,rounded} from './level'
import {lingers,type Told} from './linger'
import {arc,crane as raise,overFences,ring} from './over-fences'
import {cleared} from './clear'
import {passing,roomBeside} from './passing'
import {beside,ride as beats,saddle,seat} from './saddle'
import {feels} from './states'
import {carriage,television,tilting} from './tv'
export const cameras=['Follow','Tactical','Rider','Trackside','Overhead','Portrait','Footwork','Grandstand','Close-up']
const {sin,cos,PI}=Math,smooth=(t:number)=>{t=clip(t);return t*t*(3-2*t)}
export type Optics={blur:number,shake:number,speed:number,depth:number,side:number,still?:boolean,patient?:boolean}
export type Take={s:Float32Array,dt:number,time:number,cam:number,comfort:boolean,dist:number,fov:number,bottomInset:number,touchdown:number,hindLens:boolean,turn:number,look:{head:number,eye:number},rails?:Rails}
// More than nothing, and it begins without a corner: the lens feels a hillside before it would touch it.
const rises=(d:number,w=.35)=>d<-w?0:d>w?d:(d+w)**2/4/w
const ZERO_WAIT={back:0,look:0,side:0,up:0}
const ALL_PARTS=[1,.75,.5,.25] as const,ONE_PART=[1] as const,TAIL_PARTS=[.75,.5,.25] as const

interface CamExports{
 eq_cam_make():number
 eq_cam_free(c:number):void
 eq_cam_reset(c:number):void
 eq_cam_track(c:number,slot:number,target:number,dt:number,w:number):number
 eq_cam_value(c:number,slot:number):number
}
class EngineCam implements Looks{
 constructor(readonly x:Exports&CamExports,readonly c:number){}
 look(){}
}

export function cameraman(camera:T.PerspectiveCamera,settings:()=>Optics){
 const chase=pursuit(),carry=weight(),mood=feels(),free=aside(),feel=ridingLens(),past=cleared(),sit=saddle(),leave=afterFall(),live=television(),operator=carriage(),flanks=besideHim(),squeeze=roomBeside(),flags=overFlags()
 const poll=new T.Vector3(),faceVec=new T.Vector3(),anchorVec=new T.Vector3(),posBuf=new T.Vector3(),targetBuf=new T.Vector3(),tmpPos=new T.Vector3()
 const lensOut:Lens={...steadyLens},ownOut:Lens={...steadyLens}
 const jsSprings=[new Spring(),new Spring(),new Spring(),new Spring(),new Spring(),new Spring(),new Spring(),new Spring(),new Spring(),new Spring(),new Spring()]
 const e_=engine(),ex_=e_?.x as (Exports&Partial<CamExports>)|undefined
 let camRig:EngineCam|undefined
 if(e_&&ex_&&typeof ex_.eq_cam_make==='function'){
  const c=e_.run(()=>ex_.eq_cam_make!())
  if(c)camRig=e_.keep(new EngineCam(ex_ as Exports&CamExports,c),ending('eq_cam_free',c))
 }
 const trackSpring=(slot:number,goal:number,dt:number,w:number)=>camRig?camRig.x.eq_cam_track(camRig.c,slot,goal,dt,w):jsSprings[slot].track(goal,dt,w)
 const springVal=(slot:number)=>camRig?camRig.x.eq_cam_value(camRig.c,slot):jsSprings[slot].x
 // Slots: 0=clear, 1=hold, 2=bends, 3=sits, 4=dioptres, 5=along, 6=upward, 7=nodding, 8=board, 9=crag, 10=land
 let lens:Lens=steadyLens
 let seen=-1,filming=-9,climbed=-1,yaw=0,reset=true,offset=0,tilt=0,lift=0
 let known:Course|undefined,flown=-1,over:ReturnType<typeof overFences>|undefined
 const overGround=(course:Course,px:number,py:number,pz:number,tx:number,ty:number,tz:number,parts:readonly number[])=>{
  let up=0
  for(let i=0;i<parts.length;i++){
   const part=parts[i],at=ty+(py+up-ty)*part,ground=rounded(course,tx+(px-tx)*part,-tz-(pz-tz)*part)
   up+=rises(ground+(part===1?1.1:.6)-at)/part
  }
  return up
 }
 function frame(course:Course,actor:ReturnType<typeof pair>,take:Take){
  const {dt,time,cam,comfort,dist,bottomInset,touchdown,hindLens,turn,look,rails}=take,optics=settings()
  // Whoever films him from outside goes over a bank or a drop on a slope. His own eyes and the lenses at his face and his feet don't.
  const fixedCam=cam===2||cam===5||cam===6||cam===8||cam===-1
  const eased=fixedCam?undefined:level(course,take.s,comfort),s=eased?.s??take.s
  let fov=take.fov,near=.27,armless=false,own:Lens|undefined,close=0,hurry=0,stays=0,rides:Lens|undefined
  // What has happened in this ride so far. The knock of a rail comes from here, so a replay has it too.
  const {felt:weight,surge,push}=(actor?.way??{}) as {felt?:Weight,surge?:number,push?:number},knocks=(actor?.way as {told?:{events:readonly Blow[]}}|undefined)?.told?.events
  // The riding knows the track and not the hills beside it. Whoever has left the track can stand up to thirty metres under
  // the land that is drawn, and then no lens finds him by going up. All of them stand on the land that is drawn there.
  const under=course.land?rises(heightOn(course,s[1],s[2])-take.s[33]-1.6,.5):0
  const aspect=camera.aspect,x=s[1],z=-s[2],y=s[33]+under,h=s[17],home=cam===-1,narrow=aspect<1.1
  const arena=course.mode===0||course.mode===3
  const follow=chase(s,reset,comfort,aspect),cut=reset
  const shot=chaseFrame(follow,dist,fov,aspect)
  // The low stand behind the horse. A tall screen, the dressage court and reduced
  // motion keep the high one.
  const ride=carry(follow,look.head,s[4],s[0]/120,cut,s[3]),now=mood(course,s,cut,ride.walk),low=cam===0&&!narrow&&!comfort&&course.mode!==1?standing(ride.f,dist,fov,s[4],ride.head,ride.walk,ride.inner,ride.lead,now):undefined
  yaw=low?low.yaw:cam===0&&arena?shot.yaw:reset||comfort?s[3]:yaw+angle(s[3]-yaw)*(1-Math.exp(-dt*10))
  reset=false
  const a=yaw+offset,dx=sin(a),dz=-cos(a),ox=-dz,oz=dx
  const setPt=(out:T.Vector3,d:number,l:number,side=0)=>out.set(x+dx*d+ox*side,y+l,z+dz*d+oz*side)
  let pos=setPt(posBuf,-dist,3.27+.36*h),target=setPt(targetBuf,2.06,1.08+.28*h)
  if(home){
   const drift=comfort?0:sin(time*.19)
   setPt(pos,2.44+.028*drift,1.81+.016*drift,-2.05-.027*drift)
   setPt(target,narrow?1.035:1.161,1.795,-.02)
   fov=narrow?42:Math.min(37,45/aspect)
   camera.setViewOffset(innerWidth,innerHeight,-innerWidth*(narrow?.117:.191),narrow?innerHeight*.248:0,innerWidth,innerHeight)
  }else{
   camera.clearViewOffset()
   // Whoever films from the ground swings along with the jump and doesn't stop dead
   // in the instant in which the horse lands.
   const step=s[0]/120-seen,tiltedCam=cam===1||cam===3||cam===5||cam===6||cam===7
   const hCam=tiltedCam?operator.to(s[17],step,tilting,cut||cam!==filming||step<0||step>.55):s[17]
   const was=filming;seen=s[0]/120;filming=cam
   if(cam===1){setPt(pos,-9,7.2+.22*hCam);setPt(target,2.7,.6);fov=51}
   if(cam===2){
    // How near the next fence is: he looks up and the rail stands between the ears.
    // On the way down he lowers his eyes again, all of it before he lands.
    // Where the neck is: between his hands, as long as both are at it. A hand that pats or waves says nothing of that.
    const limbs=actor.limbs,l_=limbs?.[0]?.hand.position,r_=limbs?.[1]?.hand.position
    const at_z=actor.face.position.z,apart=l_&&r_?1-smooth((l_.distanceTo(r_)-.32)/.14):0
    const neck_=at_z+(l_&&r_?apart*(.5*(l_.z+r_.z)-at_z):0)
    faceVec.set(actor.face.position.x,actor.face.position.y,beside(actor.face.position.z,neck_))
    const q=s[20]>=0?clip((9.5-s[21])/6.5):0,e=sit(faceVec,{time,s,surge,push,turn,gaze:look.head,near:s[19]>=0?1-smooth((s[19]-.4)/.6):smooth(q),rises:s[19]>=0?1-smooth((s[19]-.4)/.6):s[20]>=0?smooth((seat.tall[0]-s[21])/(seat.tall[0]-seat.tall[1])):0,down:touchdown,arc:s[19],shake:optics.shake,speed:optics.speed,comfort,cut,knocks,weight,aids:(look as {rider?:{aids?:{room:number,waits:number}}}).rider?.aids})
    // He goes over to the new side within a tenth of a second, and in between the neck stays in the middle of what he sees.
    e.side=beside(e.side,neck_,.17)
    const gone=cut||step<0||step>.55?0:step,half=Math.tan((seat.lens+e.wide)*PI/360)
    const nLimbs=limbs?limbs.length:0
    // Where the horse sinks away under him his hands would drop out of the picture. The lens stays behind them.
    const {at,calm,from,most,rate,room}=seat.hands,edge=e.down+Math.atan((comfort?calm:at)*half),tanEdge=Math.tan(edge)
    let maxLate=-Infinity,minClose=Infinity
    for(let i=0;i<nLimbs;i++){
     const p=limbs![i].hand.position
     const lv=(e.up-p.y)/tanEdge-p.x;if(lv>maxLate)maxLate=lv
     const cv=p.x-Math.sqrt(Math.max(0,room*room-(e.up-p.y)**2-(e.side-p.z)**2));if(cv<minClose)minClose=cv
    }
    const late=nLimbs?rises(maxLate+e.forward,from):0
    const close_=nLimbs?rises(e.forward-minClose,.05):0
    e.forward-=trackSpring(1,most*Math.tanh(Math.max(late,close_)/most),gone,comfort?14:rate)
    // Where he bends far over the neck, as when he claps it after the last fence, the lens goes along with his shoulders, and
    // where he sits up, at the halt, it stays before his belt. From behind them one would see that a sleeve ends, or into his clothes.
    const {below,soft,far:reach,rate:quick,belt}=seat.own,lowTan=Math.tan(e.down+Math.atan(below*half))
    let maxEdge=-Infinity,hasEdge=false
    for(let i=0;i<nLimbs;i++){
     const {arm,thigh}=limbs![i]
     if(arm){const v=arm.position.x-(e.up-arm.position.y)/lowTan;if(v>maxEdge)maxEdge=v;hasEdge=true}
     if(thigh){const v=thigh.position.x+belt[0]-(e.up-(thigh.position.y+belt[1]))/lowTan;if(v>maxEdge)maxEdge=v;hasEdge=true}
    }
    e.forward+=trackSpring(2,hasEdge?reach*Math.tanh(rises(maxEdge-e.forward,soft)/reach):0,gone,comfort?5:quick)
    // Where he goes off so close to the fence that the neck comes up straight before him, his hands on it come up to his eyes. He sits
    // up over them then: they stay below the middle of the picture, and nobody looks at a fence
    // between two sleeves. A knock of a rail is over in a tenth of a second and has no part in it.
    {
     const {row,most:top,soft:from_,rate:quick_}=seat.above,struck=e.knock??0,line=Math.tan(e.down-beats.jar*struck+Math.atan((2*row-1)*half))
     let lack=-1
     if(!comfort&&s[19]>=0&&nLimbs){
      let mx=-Infinity
      for(let i=0;i<nLimbs;i++){const p=limbs![i].hand.position,v=p.y+Math.max(.12,p.x-e.forward)*line;if(v>mx)mx=v}
      lack=mx-e.up-beats.knock*struck
     }
     e.up+=trackSpring(3,lack>-from_?top*Math.tanh(rises(lack,from_)/top):0,gone,quick_)
    }
    // When he refuses the neck comes up into the face of the rider, who goes past it. A lens in
    // his place would look through the horse from inside. So it stops an arm's length before the poll.
    if(actor.head){
     poll.set(1.08,1.969,0).applyMatrix4(actor.head.matrix)
     const lack=trackSpring(0,rises(seat.neck-Math.hypot(e.forward-poll.x,e.up-poll.y,e.side-poll.z),.12),gone,comfort?10:30)
     e.forward-=lack;e.side+=.35*lack*Math.tanh(actor.face.position.z/.1)
     // Held back like that it is behind his arms, and they would hang before it. They go only while
     // both hands are below the picture: hands that he sees don't vanish.
     if(lack>.03){
      let belowAll=true
      for(let i=0;i<nLimbs;i++){const p=limbs![i].hand.position;if(!(Math.tan(Math.atan2(e.up-p.y,p.x-e.forward)-e.down)>1.12*half)){belowAll=false;break}}
      armless=belowAll
     }
    }
    setPt(pos,e.forward,e.up,e.side)
    // The picture is sharp where he looks: at the next fence, and in the walk and at the halt at his hands.
    const {hands:own_,far,pace,rate:turns}=seat.eyes,away=1/trackSpring(4,own_+(1/Math.min(far[1],Math.max(far[0],s[20]>=0?s[21]:far[1]))-own_)*smooth((s[4]-pace[0])/(pace[1]-pace[0])),gone,turns)
    setPt(target,e.forward+away*cos(e.look),e.up-away*Math.tan(e.down),e.side+away*sin(e.look))
    fov=seat.lens+e.wide;near=e.near;Object.assign(ownOut,steadyLens);ownOut.roll=e.roll;own=ownOut
   }
   if(cam===3){setPt(pos,1,1.25+.41*hCam,6.4);setPt(target,.19,1.26+.74*hCam);fov=narrow?61:33}
   if(cam===3&&bottomInset>0){
    const half=Math.max(1.93/(1-bottomInset),2.04/aspect)
    fov=2*Math.atan(half/6.4)*180/PI
    setPt(target,.15,1.285+.55*hCam)
    camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===7){
    setPt(pos,stand.ahead,stand.up+.41*hCam,stand.side)
    setPt(target,stand.focus,1.26+.74*hCam)
    fov=standLens(aspect,bottomInset)
    if(bottomInset>0)camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===9){lift=cut?0:lift+dt;const c=crane(course.circuit?.site??0,lift,aspect);pos.set(c.at[0],c.at[1],c.at[2]);target.set(c.to[0],c.to[1],c.to[2]);fov=c.fov}else lift=0
   if(cam>9){
    const tv=live(cam,course,s,cut,aspect,bottomInset);pos.copy(tv.pos);target.copy(tv.target);fov=tv.fov
    if(bottomInset>0)camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===6){
    // Look from the side of the supporting foot. Keep the hoof and point
    // of the shoulder above the transport on both screen orientations.
    const half=Math.max(.93/(1-bottomInset),1.15/aspect)
    fov=2*Math.atan(half/3.31)*180/PI
    setPt(pos,hindLens?-.98:.46,1.16+.79*hCam,hindLens?-3.31:3.31)
    setPt(target,hindLens?-.62:.47,.71+.80*hCam)
    camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*bottomInset*.5,innerWidth,innerHeight)
   }
   if(cam===8){
    // A dedicated replay lens follows the rider's head in world space.
    // Orbit changes the viewing direction without moving the target.
    anchorVec.copy(actor.face.position).applyQuaternion(actor.root.quaternion).add(actor.root.position)
    target.copy(anchorVec);target.y+=.004
    pos.set(target.x+.54*dx+.88*ox,target.y+.142,target.z+.54*dz+.88*oz)
    fov=2*Math.atan(Math.max(.215/(1-bottomInset),.203/aspect)/1.042)*180/PI
    camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*bottomInset*.5,innerWidth,innerHeight)
   }
   // On which side of him it stands, and how high, is said by what stands beside the next fence.
   if(arena&&(cam===3||cam===7)){
    const q=flanks(course,s,cut||cam!==was,cam===3?0:1),on=cam===3?1:stand.ahead,up=pos.y-y
    setPt(pos,on+q.lead+q.away*cos(q.round),up+q.lift,q.away*sin(q.round))
    // Nearer to him it opens a little, but not so much that the ring would bend.
    if(q.away<flank.away-.01)fov=2*Math.atan((flank.away/q.away)**.7*Math.tan(fov*PI/360))*180/PI
   }
   // In the country it passes between him and what stands beside the way, and opens so that he stays as large.
   if(course.mode===2&&(cam===3||cam===7)){
    const {away,up}=squeeze(course,s,cam===3?0:1,cut||cam!==was),full=passing.away[0]
    setPt(pos,cam===3?1:stand.ahead,pos.y-y+up,away);fov=2*Math.atan(full/away*Math.tan(fov*PI/360))*180/PI
   }
   if(course.mode===2&&(cam===3||cam===7))pos.y+=flags(course,s,pos,cut||cam!==was)
   if(cam===4){
    const roof=stops[course.circuit?.site??0].scene
    const indoor=roof==='hall'||roof==='glass'
    setPt(pos,-.1,indoor?20:32);setPt(target,0,0);fov=indoor?82:59
   }
   if(cam===5&&arena){
    setPt(pos,boom.ahead,0,boom.side)
    pos.y=y+lensHeight(pos.x,pos.z,hCam,floorOf(course))+waterLift(course,pos.x,pos.z)
    setPt(target,boom.focus,portraitFocus(hCam))
    fov=portraitAngle(aspect,bottomInset)
    if(bottomInset>0)camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }else if(cam===5){setPt(pos,3.82,1.56+.4*hCam,-3.9);setPt(target,.53,1.38+.65*hCam);fov=32;if(course.mode===2)pos.y+=flags(course,s,pos,cut||cam!==was)}
   if(cam===5&&bottomInset>0&&course.id==='school'){
    // A side view of both hands and the shoulder line at the vertical.
    const half=Math.max(1.04/(1-bottomInset),1.31/aspect)
    setPt(pos,.38,1.79+.76*hCam,3.68);setPt(target,.31,1.80+.76*hCam)
    fov=2*Math.atan(half/3.68)*180/PI
    camera.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===5&&course.mode===1&&bottomInset>0){
    // Keep the open right hand and helmet above the replay controls.
    setPt(pos,1.44,2.27,2.99);setPt(target,.17,1.953)
    fov=2*Math.atan(Math.max(.70/(1-bottomInset),.9/aspect)/3.26)*180/PI
    camera.setViewOffset(innerWidth,innerHeight,0,.48*innerHeight*bottomInset,innerWidth,innerHeight)
   }
   if(cam===0&&!narrow){setPt(pos,-dist,2.86+follow.h,.52);setPt(target,2.5,1.42+follow.h,.47)}
   if(cam===0&&narrow){setPt(pos,-dist*1.17,4.2+.38*hCam);fov=57}
   if(cam===0&&arena&&!narrow){
    const {back,height:high}=shot
    setPt(pos,-back,high)
    setPt(target,2.5,high-shot.drop,follow.look)
    // Leave the transport bar clear on replay.
    if(bottomInset>0)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*bottomInset*.54,innerWidth,innerHeight)
   }
   if(low){
    // He looks into the turn, so the lens pans about itself and the horse moves over.
    fov=low.fov;low.side+=pastLeaf(course,s,low.side);setPt(pos,-low.back,low.high+follow.h,low.side)
    const reach=low.back+2.5
    setPt(target,2.5,low.high+follow.h-reach*Math.tan(downFor(low.sky,fov)),low.side+reach*Math.tan(low.pan))
   }
   if(cam===0&&!narrow&&course.mode!==1){
    // Over a fence the lens does what over-fences.ts says, and leaves the hop of the horse out.
    if(known!==course){known=course;over=overFences(course,(x,v)=>course.mode===2?heightOn(course,x,v):0)}
    const wait=low&&course.mode!==2?lingers(course,s,knocks as readonly Told[]|undefined,rails):ZERO_WAIT
    // What the horse does to the lens in the ring goes into its way over the fence, so that both together have one weight.
    if(low&&course.mode!==2){rides=feel.sample(s,touchdown,optics.shake,cut,false,knocks,time,weight,push)}
    const flight=over!(pos.x,-pos.z,x,-z,y+(low?low.high:arena?2.74:2.86),s[24],s[0]/120,s[4],wait.back,(rides?.up??0)+wait.up),up=comfort?arc.still:flight.lift,hop=follow.h
    pos.y-=hop;target.y-=hop
    if(low&&course.mode!==2){
     // In an arena it stays low until he is up and only passes over the rail, so he rises
     // through the horizon, and it tilts up only so far that his helmet stays in the picture.
     const dtF=s[0]/120-flown,jump=cut||flown<0||dtF<0||dtF>.55?0:dtF;flown=s[0]/120
     const rise=trackSpring(5,ring.follows*s[17],jump,ring.soft),more=Math.max(0,up),lifted=rise+up
     const apart=ring.lands[1]*more-ring.water*flight.water
     close=flight.near;hurry=flight.gone;stays=low.back+apart
     pos.y+=lifted;target.y+=lifted;pos.x-=dx*apart;pos.z-=dz*apart;target.x-=dx*apart;target.z-=dz*apart
     const back=Math.hypot(pos.x-x,pos.z-z),ahead=Math.hypot(target.x-pos.x,target.z-pos.z)
     // In the air the lens opens, so that he and what lies under him have room.
     const above=trackSpring(6,s[17],jump,ring.looks);fov+=ring.opens*above
     const top=Math.atan((1-2*(ring.air[0]+(ring.air[1]-ring.air[0])*flight.near))*Math.tan(fov*PI/360))-Math.atan2(y+ring.helmet[0]+ring.helmet[1]*above-pos.y,back)
     const pitch=downFor(low.sky,fov)+ring.lands[0]*more
     // He lands with his feet in the picture. Where there is no room for both, the helmet counts.
     // It lowers its look for them from the top of his jump on, or it would drop with him.
     const foot=Math.atan2(pos.y-y-above*(1-smooth((s[19]-.3)/.6)),back-ring.feet[0])-Math.atan((1-2*ring.feet[1])*Math.tan(fov*PI/360)),down=pitch+rises(foot-pitch,.03)*flight.near
     const nod=down-pitch-rises(down-top,.045),nods=trackSpring(7,nod,jump,ring.nods[nod<springVal(7)?0:1])
     target.y=pos.y-ahead*Math.tan(pitch+nods+wait.look)
     // It passes the fence near its middle, clear of the wing.
     const ov=low.side*flight.over;pos.x-=ox*ov;pos.z-=oz*ov;target.x-=ox*ov;target.z-=oz*ov
     // When a rail goes it stays with the fence, on the line on which he jumped it.
     if(wait.back){
      pos.x-=dx*wait.back-ox*wait.side;pos.z-=dz*wait.back-oz*wait.side
      target.x-=dx*wait.back-ox*wait.side;target.z-=dz*wait.back-oz*wait.side
     }
    }
    // Also when it is already down but not yet back at its place beside him.
    else if(up||!comfort&&(flight.share>1e-5||flight.middle>1e-5)){
     const back=Math.hypot(pos.x-x,pos.z-z),ahead=Math.hypot(target.x-pos.x,target.z-pos.z),to=raise(back,pos.y-y,pos.y-target.y,ahead,up,comfort?0:arc.grow*flight.share,comfort?arc.calm:arc.steep)
     const nearer=back-to.back
     pos.x+=dx*nearer;pos.z+=dz*nearer;pos.y=y+to.height
     target.y=pos.y-(ahead-nearer)*Math.tan(to.pitch)
     // It crosses the fence nearer to its middle, clear of the wing.
     if(low&&!comfort){const ov=low.side*arc.middle*flight.middle;pos.x-=ox*ov;pos.z-=oz*ov;target.x-=ox*ov;target.z-=oz*ov}
    }
    // Behind a drop he is lower than the lens for some metres, and on a bank higher. It looks after him.
    if(eased?.look)target.y+=eased.look*Math.hypot(target.x-pos.x,target.z-pos.z)/Math.max(1,Math.hypot(x-pos.x,z-pos.z))
    // Before the next fence it stands clear of the pair, so that the take-off can be seen.
    if(low){const ov=free(course,s,pos,flight.middle,cut);pos.x+=ox*ov;pos.z+=oz*ov;target.x+=ox*ov*approach.turn;target.z+=oz*ov*approach.turn}
    // And in the country past the trunks that he has passed.
    if(course.mode===2){const ov=past(course,s,pos.x,-pos.z,cut);pos.x+=ox*ov;pos.z+=oz*ov;target.x+=.5*ox*ov;target.z+=.5*oz*ov}
   }
   if(cam!==2&&cam!==4&&cam!==8&&cam<9&&course.mode!==2){
    const ringBounds=floorOf(course),xbound=course.mode===1?19.35:ringBounds.half+.7,zmin=course.mode===1?-69.45:-ringBounds.north-.6,zmax=course.mode===1?9.5:ringBounds.south+.6
    // Behind the boards of the ring it has to look over them. The low lens rises on its way there.
    // It also goes back a little, or the hoofs would leave the picture. A horse that runs up against
    // the boards stops in one instant, and the lens doesn't.
    if(low){const k=trackSpring(8,clip(1+Math.max(Math.abs(pos.x)-xbound,zmin-pos.z,pos.z-zmax)/9),cut||step<0||step>.55?0:step,6),lack=2.5-pos.y,up=.5*(lack+Math.hypot(lack,.4))*k*k*k*(k*(k*6-15)+10);pos.y+=up;pos.x-=dx*.5*up;pos.z-=dz*.5*up;target.y+=up*.6}
    // Beside him it stays inside the boards, comes nearer for that and goes up a little.
    else if(arena&&(cam===3||cam===7)){
     const keep=flank.room,ov=rises(Math.abs(pos.x)-xbound+keep,1.6),far=rises(zmin+keep-pos.z,1.6)-rises(pos.z-zmax+keep,1.6),wasDist=Math.hypot(pos.x-x,pos.z-z)
     pos.x-=Math.sign(pos.x)*ov;pos.z+=far
     // Where he rides close along the boards it keeps three and a half metres from him and goes nearer to the boards instead.
     const besideDist=Math.hypot(pos.x-x,pos.z-z),out=1+rises(3.55-besideDist,.35)/Math.max(1,besideDist);pos.x=x+(pos.x-x)*out;pos.z=z+(pos.z-z)*out
     pos.x-=Math.sign(pos.x)*rises(Math.abs(pos.x)-xbound+.75,.3);pos.z+=rises(zmin+.75-pos.z,.3)-rises(pos.z-zmax+.75,.3)
     const nowDist=Math.max(2.6,Math.hypot(pos.x-x,pos.z-z)),nearer=Math.max(1,wasDist/nowDist)
     pos.y+=.35*Math.max(0,wasDist-nowDist);fov=2*Math.atan(Math.min(1,nearer*Math.tan(fov*PI/360)))*180/PI
    }
    else if(Math.abs(pos.x)>xbound||pos.z<zmin||pos.z>zmax)pos.y=Math.max(cam===7?stand.up:cam?3.69:2.74,pos.y)
   }
   if(own)lens=own
   else if(cam===0){
    // Behind the horse the lens opens and drops back with the pace.
    const src=comfort?steadyLens:rides?rides:feel.sample(s,touchdown,optics.shake,cut,course.mode===2,knocks,time,weight,push)
    Object.assign(lensOut,src)
    if(!comfort){
     if(rides)lensOut.up=rides.hit??0
     else if(lensOut.hit)lensOut.up+=lensOut.hit
    }
    lens=lensOut
    const wide=lens.wide*optics.speed,back=lens.back*optics.speed,long=Math.hypot(target.x-pos.x,target.z-pos.z)
    // The horizon keeps its height in the picture while the lens opens.
    if(low&&wide)target.y+=long*(Math.tan(downFor(low.sky,fov))-Math.tan(downFor(low.sky,fov+wide)))
    fov+=wide
    pos.x-=dx*back-ox*lens.side;pos.z-=dz*back-oz*lens.side;target.x+=ox*lens.side;target.z+=oz*lens.side
    pos.y+=lens.up;target.y+=lens.up*(low?1:.4)+lens.tilt*long
    // He gathers himself before a high fence and loses pace over it, and the lens runs up on him. Never so near
    // that his feet leave the picture just when he lands. Behind the fence he gallops off and the lens is slow to follow,
    // while he still lies on the neck: it hurries after him, or he would be small just then.
    if(close||hurry){
     const backDist=(x-pos.x)*dx+(z-pos.z)*dz,lack=close*rises(stays-ring.slips[0]-backDist,.12)-hurry*ring.runs*Math.tanh(rises(backDist-stays-ring.slips[1],.12)/ring.runs)
     pos.x-=dx*lack;pos.z-=dz*lack;target.x-=dx*lack;target.z-=dz*lack
    }
    if(low)lensOut.roll+=low.lean*strength(optics.shake)
   }else lens=steadyLens
   pos.y=cam>9?pos.y:Math.max(.4+y,pos.y+tilt)
   // Open country can rise beside the horse. Lift the lens until it clears
   // the ground under it and on the way to the pair.
   if(course.mode===2&&cam!==2&&cam!==8){
    // Beside the track the land is steep. Where it would have to climb over a crag to see him it comes nearer to him instead.
    // It has weight: it goes with the land and not with every fold in it, but it never dips into the ground.
    const t=s[0]/120-climbed,dtC=cut||climbed<0||t<0||t>.55?0:t;climbed=s[0]/120
    const steep=trackSpring(9,rises(overGround(course,pos.x,pos.y,pos.z,target.x,target.y,target.z,ALL_PARTS)-3.5,1),dtC,7),nearT=.55*Math.tanh(steep/5)
    pos.x+=(target.x-pos.x)*nearT;pos.z+=(target.z-pos.z)*nearT
    const ownUp=overGround(course,pos.x,pos.y,pos.z,target.x,target.y,target.z,ONE_PART)
    const moreUp=overGround(course,pos.x,pos.y+ownUp,pos.z,target.x,target.y,target.z,TAIL_PARTS)
    const up=ownUp+moreUp+(3.5*Math.tanh(moreUp/3.5)-moreUp)*smooth(steep)
    pos.y+=Math.max(ownUp-.35,trackSpring(10,up,dtC,9))
   }
  }
  // Looking on from far above, at a hoof or at a face is a choice of its own.
  if(home||cam===4||cam===6||cam>7)return {pos,target,fov,lens,home,narrow,cut,h,x,z,near,armless,rest:0}
  const fallen=(actor?.way as {fallen?:Fallen}|undefined)?.fallen,end=leave(s,cam,cut,comfort,{pos,target,fov},fallen,course.mode===2?(x,v)=>heightOn(course,x,v):undefined)
  if(fallen&&end.rest){Object.assign(lensOut,lens);lensOut.roll*=(1-end.rest);lens=lensOut}
  return {...end,lens,home,narrow,cut,h,x,z,near,armless}
 }
 return {frame,jolt(_amount:number){},rotate(x:number,y:number){offset+=x;tilt=clip(tilt+y,-1.3,5)},reset(){reset=true;offset=tilt=0;camRig?.x.eq_cam_reset(camRig.c)}}
}
