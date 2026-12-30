import {fieldLoad} from './field-load'
import {currentRevision} from './sim'
import {martingale,HOLDS} from './martingale'
import {attention,pinna} from './attention'
import {carried,earsOf,lay,nodded,sleeved} from './horse/ears'
import {living} from './horse/face-life'
import {lookOf,type Look} from './wardrobe'
import {carriageOffset,flightJaw,rebalance,turnLift} from './carriage'
import {crest} from './hair'
import {rein} from './costume/rein'
import {underBonnet} from './costume/bonnet'
import {beside} from './costume/beside'
import {receivingTick} from './back'
import {ramp} from './grip'
import {seated} from './people/ride-pose'
import * as T from 'three'
import {foreCarry} from './pose'
import {mouthing} from './attention'
import {articulate} from './anatomy'
import {fit} from './fit'
import {hide} from './hide'
import {breathing} from './coat'
import {eyes,lashOf} from './eyes'
import {gazing} from './horse/gaze'
import {saddlery} from './tack'
import {breakover,bearingToe,heelRoll} from './hoof'
import {quarters} from './pelvis'
import {levelled,liftOf} from './horse/stride-behind'
import {bounceOf} from './horse/ring-form'
import {spot} from './horse/schooled'
import {begun,contactOf,gaitsOf,ownWave,trunkWave} from './horse/gait-trunk'
import {evenGround,underBody,underHoof} from './horse/field-form'
import {changeOf,notYet,parts,readiness,rearing,regained,resigned,slowed,steady,stillThere,summed} from './horse/gait-change'
import {arrives,carriesOn} from './horse/touchdown'
import type {Shoes} from './plant'
import {curl,folding,overshoot,picked,receiving,rollOver,strideHigh,swingLift,twiceHill} from './horse/gait-limb'
import {lyingIn,pastern,short} from './horse/fetlock'
import {ownHips,pushing,rearWave,ribWave,type Ribs} from './horse/gait-rear'
import {styles,strideOf,plain} from './horse/style-table'
import {supple} from './horse/rig-bend'
import {elbows} from './jump/elbow'
import {neckRoot} from './horse/neck-root'
import {drawnIn,narrowed} from './horse/head-form'
import {haunchShadow} from './horse/haunch'
import {dirty,soiling} from './horse/soil'
import {engineFlesh} from './engine/flesh'
import {Lying} from './horse/lying'
import {looseReins} from './horse/loose-reins'
import {at,exert,neckOf,shakeAt,type Effort} from './horse/muscles'
import {marksFor} from './horse/marks'
import {careOf} from './horse/care'
import {sweated} from './horse/sweat'
import {mouth} from './horse/mouth'
import {heldBack,legLean} from './horse/pace-change'
import {workHorse,type Dressed} from './costume/everyday'
import {straight} from './costume/cheek'
import {onFlesh,pinned} from './horse/strap-skin'
import {bodyFor,coatFor,fitOf,shaped,wear,type Build} from './horse/build'
import {opens,ownWay,spares,uneven} from './jump/flight'
import {apart,tips,late,leads,lowAway,onto,props,reaches,told,since as strides} from './jump/landing'
import {bows,carries,coasts,ups} from './jump/takeoff'
import {tucks} from './jump/stop'
import {approachShape,bold,good,hoofForm,jumpClock,jumpShape,pushFor,railGap,railOf,type Manner,type Top} from './horse/jump-form'
import {calm,meet,type Mood,type Way} from './horse/reactions'
import type {Going} from './horse/life'
import {Dev} from './ride/core'
import {approach} from './stride'
import {plume} from './tail'
import {ownTail} from './horse/tail-strands'
import {balance} from './equitation'
import {placeLegInto,yieldPastern,arrivalSpeed,receivingAngle} from './limb'
import {engine} from './engine/engine'
import {Falls} from './horse/falls'
import {groundAt,terrain,type Course} from '../content/courses'
import {standOn} from './wild-relief'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {V,mesh,group,material,clip,mix} from './mesh'
import {conditionsOf,weather,weatherAt} from './light/conditions'
const pi=Math.PI,{sin,cos}=Math
const brass=material(0xe3b878,.25,.72)
const sx=[-1,1]
const _pv=V(),_pv2=V(),_pe=new T.Euler(),_pm=new T.Matrix4()
function pivotInto(out:T.Matrix4,x:number,y:number,a:number,z=0){
 out.makeRotationZ(a)
 _pv.set(x,y,z).applyMatrix4(out)
 return out.setPosition(x-_pv.x,y-_pv.y,z-_pv.z)
}
// The same with a turn to the side, first about the upright and then up or down.
function pivotYInto(out:T.Matrix4,x:number,y:number,a:number,yaw:number){
 out.makeRotationFromEuler(_pe.set(0,yaw,a,'YZX'))
 _pv.set(x,y,0).applyMatrix4(out)
 return out.setPosition(x-_pv.x,y-_pv.y,-_pv.z)
}
function move(g:T.Object3D,m:T.Matrix4){g.matrix.copy(m);g.matrixAutoUpdate=false;g.matrixWorldNeedsUpdate=true}
// Millimetres of vertical displacement at the withers and croup.
// End values vanish. Blend the two fractional endpoints, then evaluate
// between fixed samples during a slow replay or a seek.
const wholeStep=[0,0,.1,2.6,9.5,21.8,7.9,4.6,2.1,.5,0]
const shortStep=[0,0,3.4,11,26.7,16.1,3.5,2.2,1,0,0]
const rearSupport=[0,0,.6,1.5,3,3.4,2,1.1,.45,0,0]
// The final partial step can end at either of two adjacent ticks.
// Let the croup carry through the transition and the seat absorb it.
const carryThrough=[0,.05,.24,.5,.96,1.95,1,.45,.14,0,0]
const kneeFlex=[0,0,.1,.28,.7,1.26,.81,.24,.04,0,0]
const pollRelease=[0,0,.12,.46,.8,.4,-1.8,-1.15,-.52,-.15,0]
function supportArc(tick:number,over:number){
 const i=Math.floor(tick)+5,f=tick-Math.floor(tick)
 const sample=(a:number[])=>mix(a[i],a[i+1],f)*.001
 const carry=(a:number[])=>mix(sample(a),mix(a[i+1],a[i+2]??0,f)*.001,over)
 const chest=mix(sample(wholeStep),sample(shortStep),over)
 const hip=sample(rearSupport)+carry(carryThrough)
 const release=sample(pollRelease)+over*carry(kneeFlex)
 return {chest,hip,release,seat:carry(kneeFlex)}
}
export function pair(model:T.Object3D,which=0,mode=0,low=false,field?:Course,gpuBreath=false,look?:Look&{build?:Readonly<Build>,winter?:number,work?:boolean}){
 const root=new T.Group(),rig=clone(model),horse=rig.getObjectByName('Thalia') as T.SkinnedMesh
 root.add(rig)
 // A career horse wears what its coat wears in the stable; its rider rides for the nation of the career.
 const entry=field?.entry,mount=entry?.mount??field?.circuit?.mount??which,own=look??lookOf(mount),lent=look?undefined:field?.lent,up=lent?lookOf(lent.from):own,atWork=!!field?.home||!!look?.work,shown=(look?undefined:coatFor(field)??(lent&&{...own.horse,...lent.wears}))??own.horse,turnout=atWork?workHorse(shown):shown
 const kit:Dressed={...up.rider,...entry?{team:entry.team}:{},work:atWork},who=entry?.rider??up.who
 // Its own body. Everything that lies on it goes through the same bend.
 const build_=look?.build??bodyFor(field,look?.mount??mount),fit_=fitOf(build_),BIT=narrowed(fit_.bit),marks=marksFor(build_,mount),care=careOf(build_)
 const necks={side:0,up:0,wide:1},{material:coatMat,state:coatState,film,work}=hide(turnout,low,fit_!==fit,marks,care)
 // The coat grows from October on: winter 1 is as long as it gets on a horse that lives in.
 film.long.value=1+.9*(look?.winter??0)
 rig.scale.setScalar(1);horse.material=coatMat;horse.castShadow=horse.receiveShadow=true;horse.frustumCulled=false
 const flesh=articulate(horse.skeleton,fit_)
 supple(horse);elbows(horse);neckRoot(horse);const oral=low?undefined:mouth(horse,fit_!==fit);horse.geometry=shaped(horse.geometry,build_);wear(horse.skeleton,build_);haunchShadow(horse)
 const bones=['Spine','Neck','Poll',...['LH','LF','RH','RF'].flatMap(l=>['Upper','Lower','Cannon','Foot'].map(j=>l+j))].map(name=>horse.skeleton.getBoneByName(name)!)
 const body=group(root),head=group(root),saddle=group(body)
 const dress=mode===1,xc=mode===2
 const bonnet=turnout.bonnet!=='none',leather=dress?'black':turnout.leather
 const tack=saddlery(horse,{turnout,leather,team:atWork?'':kit.team,number:atWork?0:kit.number,mode,low})
 root.add(tack)
 // The hair under the bonnet goes, the ears of the horse fill the sleeves of the knit, and it follows them.
 const knit=tack.getObjectByName('Tack knit') as T.SkinnedMesh|undefined;if(knit){horse.geometry=underBonnet(horse.geometry,knit.geometry);if(bonnet)sleeved(knit)}
 const ears=[new T.Euler(),new T.Euler()],shells=carried(earsOf(horse.skeleton),fit_.ear,build_)
 const gaze=gazing(field),sight=eyes(head,horse.skeleton,fit_,low,gaze,lashOf(turnout.coat))
 const feet=[0,1,2,3].map(()=>group(root))
 // Nobody plaits for the cross-country. A hogged mane has nothing to plait.
 const plaited=turnout.mane!=='hogged'&&(dress||mode!==2&&turnout.mane==='plaited')
 const {mane,set:setMane}=crest(root,horse,turnout,plaited,bonnet,low)
 if(oral)mane.add(oral)
 // Skin, tack and hair bend with the back. Everything bound to the skeleton is there now.
 // The short hair was made from the skin as it is now.
 for(const part of [tack,mane])part.traverse(o=>{if(o instanceof T.SkinnedMesh&&o.geometry.userData.part!=='fur'){supple(o);o.geometry=shaped(o===oral?o.geometry:drawnIn(o.geometry),build_,true);straight(o.geometry,horse.geometry);o.geometry=onFlesh(o.geometry,horse.geometry)}})
 const dock=group(body);dock.position.set(fit_.dock[0]-fit.dock[0],fit_.dock[1]-fit.dock[1],0)
 const tail=plume(dock,low,mount,turnout,build_,care,field&&breeze(field));root.userData.blows=field&&breeze(field);ownTail(dock,marks,turnout.coat)
 const rear=[V(),V(),V(),V()]
 const neck_=beside(horse),loose=engineFlesh(horse.skeleton.bones)
 const lying=new Lying(),eased=(g:Record<'walk'|'trot'|'canter'|'gallop',number>,by:number)=>({walk:g.walk*by,trot:g.trot*by,canter:g.canter*by,gallop:g.gallop*by})
 const reins=sx.map(side=>Array.from({length:dress?2:1},()=>rein(root,low,side,leather,dress?'stops':'rubber',neck_)))
 const fork=!dress&&turnout.breast==='martingale'?martingale(root,leather,turnout.metal==='brass',low):undefined,breast_=fork&&pinned(horse,...HOLDS),slides=reins.map(r=>r[0].along)
 const dirt=soiling(field,film.dirt,film.water)
 // The rider: people/ride-pose.ts.
 const sit=seated({root,horse,who,mode,mount,low,plaited,leather,kit,reins,bit:BIT}),{person,rider,torso,back,face,limbs,spare}=sit,dropped=field&&mode===2&&!dress?looseReins(horse,neck_,reins.map(r=>r[0]),spare):undefined
 // His boots hang beside the girth, where the forefeet throw what they pick up.
 rider.traverse(o=>{const m=(o as T.Mesh).material as T.MeshStandardMaterial|undefined;if(m?.isMeshStandardMaterial&&/^tack-boot/.test(m.customProgramCacheKey()))dirty(m,film.dirt,'vec3(.08+.36*(uv.x-.5),.80+2.*_rest.x,position.z<0.?-.34:.34)',.3)})
 // How this jump went, how this horse moves and what it feels. web/horse/feature.ts
 // knows the ride and the horse and fills it in before every pose. Left alone it is a
 // good jump of one of the six, with nothing on its mind.
 const way:Way={form:good,manner:styles[mount]??plain,mood:calm,back:{rise:0,push:0,roll:0,side:0,turn:0,across:0,tilt:0}}
 const falls=field&&mode!==1?new Falls(field):undefined
 root.userData.way=way;root.userData.build=build_;meet(way,field)
 const useEngine=!!engine()
 const _swingM=new T.Matrix4(),_veerM=new T.Matrix4(),_baseM=new T.Matrix4(),_levelM=new T.Matrix4(),_spineM=new T.Matrix4(),_carriedM=new T.Matrix4()
 const _turnNeckM=new T.Matrix4(),_chestM=new T.Matrix4(),_neckM=new T.Matrix4(),_headM=new T.Matrix4(),_twistM=new T.Matrix4(),_hindM=new T.Matrix4()
 const _invSpineM=new T.Matrix4(),_tmpM=new T.Matrix4(),_tmpM2=new T.Matrix4(),_toeV=V(),_croupV=V(),_dockBase=V(-.917,1.506,0)
 const _soleMats=[new T.Matrix4(),new T.Matrix4(),new T.Matrix4(),new T.Matrix4()]
 const _footMats=[new T.Matrix4(),new T.Matrix4(),new T.Matrix4(),new T.Matrix4()]
 const _segMats=[[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()],[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()],[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()],[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()]]
 const _ikPts=[[V(),V(),V(),V()],[V(),V(),V(),V()],[V(),V(),V(),V()],[V(),V(),V(),V()]]
 const _limbsNow:T.Matrix4[][]=[[ _segMats[0][0],_segMats[0][1],_segMats[0][2],_footMats[0],_footMats[0] ],[ _segMats[1][0],_segMats[1][1],_segMats[1][2],_footMats[1],_footMats[1] ],[ _segMats[2][0],_segMats[2][1],_segMats[2][2],_footMats[2],_footMats[2] ],[ _segMats[3][0],_segMats[3][1],_segMats[3][2],_footMats[3],_footMats[3] ]]
 const _shoulders:T.Vector3[]=[_ikPts[0][0],_ikPts[1][0],_ikPts[2][0],_ikPts[3][0]]
 const _workPair=[0,0]
 function pose(s:Float32Array,clock=s[0]/120,salute=0,touchdown=Infinity,earlierSeat=false,prepared=1,turn=s[32],look={head:0,eye:0},revision=currentRevision,shoes?:Shoes){
  way.follow?.(s,revision,clock)
  s=slowed(s,revision)
  const t=clock,phase=(s[7]+(s[19]>=0&&!xc&&revision>=strides?coasts(s[10],s[19]*s[43]):0))*2*pi,mood=way.mood,breathes=breathing(t,s[7],s[4],mood.heave,revision<26?.98:.80,way.gasp),air=s[19]>=0,k=s[35],speed=s[4],g=s[6],active=Math.max(clip(speed*.57),spot(s,revision)),col=steady(s,13)
  const landing=air?Infinity:touchdown
  // He holds his breath over a fence and lets it go as he lands. The core begins a new stride in the tick of the touch, and his ribs, that breathe with it, sprang out by 13 mm.
  const breath=revision<strides||landing>=.3?breathes:mix(breathing(t,0,s[4],mood.heave,.80,way.gasp),breathes,ease(landing/.3))
  coatState.set(breath,clip(s[12]*2+.12*active),speed);dirt(s,way);sweated(s,field,film.sweat);gaze.see(s,t,way)
  root.position.set(s[1],s[33],-s[2]);root.rotation.y=pi/2-s[3]
  // Who comes down in the middle of a fence has cleared none, and the core names none. He lands over a rail all the same: the croup went
  // up by 18 cm in the last four ticks before his feet were on the ground.
  const kind=revision>=strides&&!xc&&!s[46]&&(air||way.crossed!==undefined)?field?.g[air?s[24]:way.crossed!]?.k??1:field?.g[s[46]]?.k
  // In a fast combination the next launch can arrive before the
  // neck and rider have finished recovering. Gather both with the
  // actual aid, and the wave of the stride with them. The limbs and
  // the landing itself stay on the real clock.
  const related=(field?.g[s[46]+1]?.part??0)>1
  const gathering=related&&!xc&&kind===1&&landing<.58&&s[36]>0
  // Whoever gets ready less than a third of a second after the landing cannot hurry that along: his neck flew up by 6 cm in a tick.
  const resume=gathering?mix(landing,.58,ramp(s[36],.30,.99)*(revision<strides?1:ramp(landing,.14,.40))):landing
  // Two arcs, one pose: arc counts as the first arc of the game did, fly is the clock
  // of the simulation. They are the same up to revision 21.
  const fly=s[19],arc=jumpClock(fly,s[43],revision,s[Dev.Push])
  // The wave of the stride through trunk and neck. In the air the phase of the
  // stride is held, so the wave fades there and comes back over the landing.
  // Up a bank he is off again a fifth of a second after he has landed. What had come back of his canter by then goes into the air
  // with him, and what the landing had still bent runs out there. It all came and went in one tick, and the croup fell by 12 cm.
  // It goes on coming back there for a moment, while the flight already takes it away: to stop short in that tick was a jerk of 2 cm.
  const stood=air?way.stood??Infinity:Infinity,rested=related&&!xc?mix(Math.min(stood,.58),.58,ramp(prepared,.30,.99)):stood,back=(span:number)=>ease(clip((rested+(revision<26?0:fly*s[43]))/span))
  const stay=air?(1-ease(clip(arc/.155)))*back(.32):ease(clip(landing/.32)),astride=air?ease(clip(1-arc/.232))*back(.42):ease(clip(resume/.42))
  const {asked,stop:refusing,ran,left,held}=way as Going,stride=gaitsOf(s,revision,asked,refusing,ran),steps=parts(s,revision,phase,stride),wave=summed(steps,q=>trunkWave(q.phase+mood.late,q.gaits,active*stay,astride,dress?25:revision))
  // What only the canter has goes by the gait and not by the speed. Up to 22 the two are the same.
  const canters=revision<23?1:stride.canter
  // Its own way of going, as far as it has the freedom. In a dressage frame and over a
  // fence every trunk and every neck does the same.
  const lift=liftOf(s,revision,landing)
  const own=dress?0:active*(air?(1-ease(clip(arc/.232)))*back(.42):ease(clip(resume/.42))),manner=revision<26?way.manner:strideOf(way.manner),going=summed(steps,q=>ownWave(q.phase,q.gaits,own,s[16]-lift,{bounce:mood.bounce?Math.min(1.6,manner.bounce+mood.bounce):manner.bounce,jig:manner.jig,tilt:q===steps[0]?manner.tilt:0,rock:revision<26?1:manner.rock}))
  wave.height+=going.height
  // In the tick after he has touched the core sets its own height of the stride five centimetres off, and the rider's head went up by one with it.
  const bob=(s[16]-lift+wave.height)*(air||revision<strides?1:ramp(landing,0,.14))
  const lacks=way.touched??0 // jump/landing.ts
  let pitch=rearing(s,revision)+wave.pitch+going.pitch+(air?fly>1?tips((fly-1)*s[43],0,speed):0:lacks?tips(lacks,landing,speed):0)
  const dx=sin(s[3]),dv=cos(s[3])
  const localHeight=(x:number,z:number)=>{const u=s[1]+dx*x+dv*z,v=s[2]+dv*x-dx*z;return field?standOn(field,u,v):terrain(u,v)}
  const even=field&&revision>=26?evenGround(field):undefined,under=(x:number,z:number)=>even?underBody(d=>even(s[1]+dx*(x+d)+dv*z,s[2]+dv*(x+d)-dx*z)):localHeight(x,z)
  const grade=xc?Math.atan2(under(.72,0)-under(-.72,0),1.44):0
  pitch+=grade*(1-k*.75)
  // The pelvis follows the pushing hind pair. At the opposite end of
  // flight the ribcage yields to the first carrying forelimb. Preserve
  // the authoritative collision path and all four terrain anchors.
  const push=air?ease(clip(arc/.126))*ease(clip((.384-arc)/.243)):0
  // In the old arc he let go of that before the first hoof was down. The arc of today comes
  // down evenly, and there the trunk hung still for five ticks and then fell: he keeps a little
  // of it and gives it up over the first forefoot.
  const brace=revision<22?air?ease(clip((arc-.63)/.257))*ease(clip((1-arc)/.098)):0:
   .15*(air?ease(clip((arc-.63)/.30)):1-ease(clip(landing/.17)))
  // A low fence, by its flight: one of a metre takes .7 s, one of 1.50 m .85 s. Everything that is told in shares of the flight goes faster there, and he has less to do.
  const small=revision<strides?0:1-ease(clip((s[43]-.62)/.20))
  const effort=clip((speed-5)/4)
  // Let the scapula clear the sternum before the withers turn down.
  // The load moves onto the leading pair as the first foreleg uncurls.
  // Across country that tipped him back up by seven degrees on the way down.
  const opening=air?ease(clip((arc-.494)/.192))*ease(clip((.94-arc)/.163))*(xc&&revision>=strides?.05:1-.65*small):0
  // Up to 24 that let the croup down by 10 cm more, and stifle and thigh vanished in the flank. The body of a real horse rises from the
  // tick in which his hind feet stand: by 27 cm until they leave the ground, over a fence of 1.15 m (Bobbert and Santamaria 2005).
  const crouch=revision<strides?push:.35*push
  pitch+=(.098+.034*effort)*crouch-.102*brace+.182*opening
  let sink=(.077+.038*effort)*crouch+.084*brace-.067*opening-wave.height
  // While both forelegs are folded over the rail and the hind legs have let go, the trunk is
  // carried a hand higher over them, or no elbow could close that far.
  if(air&&revision>=22&&!xc)sink-=.055*ease(clip((arc-.34)/.18))*(1-ease(clip((arc-.62)/.24)))
  // The first flight tick holds the last height and pitch. A small
  // rise as the hind pair load rounds that corner. Near commitment the
  // preparation ramp is 1 - .75 * distance² + .25 * distance³.
  const before=s[36]>.92?Math.sqrt(clip(1-s[36])/.75)/Math.max(speed,4):1
  const ebbing=air&&revision<26?s[36]:readiness(s,revision)
  const committed=ramp(prepared,.68,.98)
  const interval=fly*s[43]*120
  // PoseBuffer keeps the last preparation value while interpolating
  // the first flight tick. Reach the centre only at that tick.
  const age=air&&interval>=.999999?fly*s[43]-1/120:
   -(air?1-interval:1)*(.65/120+.72*before)
  const pushTime=.038
  // From 22 on the core has no such corner, and rounding it off put one in: withers and
  // croup twitched by 3 cm for two ticks at every take-off.
  const roundPush=xc||dress||revision>=22?0:committed*pushTime*.25*clip(1-Math.abs(age)/pushTime)**2
  sink-=3.76*roundPush
  pitch+=1.39*roundPush
  // Banks reach farther out and ditches have a longer low flight.
  // Shift the chest towards the receiving hoof before it loads, with
  // rotation around the hindquarters. Keep all the sole anchors intact.
  const obstacle=xc?field?.g[s[46]]?.k:0
  let counter=0
  if(obstacle===4||obstacle===6){
   const time=air?(fly-1)*s[43]:landing+lacks
   const incoming=ease(clip((time+.205)/.133))
   const settle=ease(clip((.081-time)/.14))
   const yieldAngle=incoming*settle*(obstacle===4?.094:.052)
   counter=.91*yieldAngle
   pitch-=yieldAngle
   sink+=.69*yieldAngle
  }
  // Small additional allowance for the reach demanded by the slope.
  if(xc){
   // Project from the bearing toe when the heels lift. Measuring from
   // the centre after breakover overstates reach and jerks the whole
   // chest down when the trailing foot leaves the ground.
   const rolling=air?0:ease(clip((landing-.22)/.15))
   const reach=(l:number)=>{
    const flex=s[l+3]
    const angle=flex+rolling*heelRoll(s[l],flex,speed)
    const dx=s[l]+bearingToe*cos(flex)-(.079+bearingToe)*cos(angle)+.178*sin(angle)-.569*cos(pitch)+.018*sin(pitch)
    const dy=s[l+1]-bearingToe*sin(flex)+(.079+bearingToe)*sin(angle)+.178*cos(angle)-1.22-s[16]+sink-.569*sin(pitch)-.018*cos(pitch)
    return Math.hypot(dx,dy)
   }
   // From 22 on the blade turns on the ribs and gives the leg this length (glide in limb.ts), as
   // over rails. Pulling the trunk down as well jolted him once in every stride of a gallop.
   const long=revision<22?1.282:1.40,excess=Math.max(0,reach(52)-long,reach(60)-long)
   // At a fast departure the forefoot is still trailing as the trunk
   // rises. Loading the entire shoulder correction at its reach limit
   // made the reins kick back as soon as the toe came up. Spread most
   // of that yield over the initial push. Keep the remaining allowance
   // responsive to actual reach, including on a sloping approach.
   const release=air?ease(clip(arc/.056))*ease(clip((.16-arc)/.099)):0
   const load=release*ease(clip((speed-6)/3))
   const response=revision<strides?Math.min(.043,excess*excess/(excess+.018)):0
   // On a descent the hoof can reach maximum extension for just one
   // tick, then sweep back underneath the shoulder as it plants. Begin
   // yielding ahead of first support and carry that load through it.
   // Keep the reach correction for larger excursions on steep ground.
   const time=air?(fly-1)*s[43]:landing+lacks
   const support=ease(clip((time+.136)/.066))*ease(clip((.013-time)/.065))
   const downhill=ease(clip((.012-grade)/.074))
   const preload=support*(.009+.014*downhill)
   const residual=Math.max(0,response-preload)
   const yieldAngle=support?preload+residual*residual/(residual+.008*support):response+load*(.027-.85*response)
   pitch-=yieldAngle
   sink+=.69*yieldAngle
  }
  // While the forefeet receive the weight, use actual hind toe lift to
  // turn the croup over the shoulders. Keep the pivot just aft of the
  // point of shoulder. Arrest neck rotation as the first leg takes load.
  const incoming=air?(fly-1)*s[43]:landing+lacks
  // The lateral spacing of the hind toes also includes turn placement.
  // Reconstruct the pole tuck from the same drive and flight fractions
  // as the riding core. A lateral foot adjustment must not pitch the seat.
  const pole=air&&kind===1
  const tuck=air&&field?(pole?ease(clip((.275-s[44])/.253))*ease(clip((arc-.555)/.307)):0):
   clip((s[58]-s[50]-.3342)/.0738)
  const carry=clip((.5*(s[49]+s[57])-s[17]-.211)/.702)
  // Follow the spreading pair until the first support. Then lateral
  // spacing depends on the steering aid. Use vertical travel alone so
  // asking for a bend does not whip the dock sideways on recovery.
  const receive=ease(clip((incoming+.032)/.030))
  let transfer=!xc&&incoming>-.23&&incoming<.2?
   .273*ease(carry)*ease(clip((incoming+.23)/.175))*(tuck+(1-tuck)*receive)*ease(clip((.20-incoming)/.04)):0
  transfer*=1-.6*small
  let releaseSeat=0,slideBack=0,soften=0,raise=0,yieldSeat=0,releasePoll=0
  // On a rail the hocks unfold before the hind pair take weight. Stop
  // following toe height through that interval or the croup will dip,
  // then rise again as the canter resumes. Leave older replays before
  // the introduction of the hind tuck (revision 8) alone.
  // Who goes off again within a third of a second, most of a stride too early in a double, still has the end of the last landing in his back. It was gone in the
  // tick of the take-off, and he tipped over by seven degrees: it runs out in the air. Seconds since that landing, and the share that is left.
  const hurried=air&&revision>=strides&&stood+fly*s[43]<.33&&fly*s[43]<.16,ago_=hurried?stood+fly*s[43]:incoming,keeps_=hurried?1-ease(clip(fly*s[43]/.16)):1
  if(!xc&&revision>=8&&(kind===1||kind===2)&&ago_>(revision>=strides?-.33:-.185)&&ago_<.33){
   const duration=s[43]*120
   const over=Math.ceil(duration)-duration
   // From 25 on the clock of the ground is right, and nothing has to be shared out.
   const tick=receivingTick(s[0],incoming,over),time=revision>=strides?ago_:tick/120
   // The contact tick ends a fractional ballistic step. The next
   // tick still holds the core height while stride motion restarts.
   // Blend into the receiving stride across the
   // last four airborne and first four grounded samples.
   if(Math.abs(tick)<5&&revision<22){
    const {chest,hip,release,seat}=supportArc(tick,over)
    yieldSeat=seat
    releasePoll=release
    soften=(chest-hip)/1.07
    raise=hip+.51*soften
   }
   const drive=kind===1?ease(clip((.275-s[44])/.253)):0
   // From 25 on it takes the croup and lets go of it over a quarter of a second, and not in ten ticks. Over a wide fence the croup hung in
   // the air, dropped by 5 cm a tick and stopped again, and between the two parts of a double it did the same on the ground.
   const blend=revision>=strides?ramp(time,-.32,-.06)*(1-ramp(time,.10,.33)):ramp(time,-.18,-.086)*(1-ramp(time,.157,.245))
   const size=clip((s[43]-.79)/.16)
   // A longer flight carries more height and downward speed. Round
   // the end of the weight-bearing beat (5.15/s in the riding core).
   const rail=2.018+.076*size-(2+.32*size)*time+2.71*time*time
   // The hind feet stay much lower over water or after a late aid.
   // Ease the sharper change in descent speed over 90 milliseconds.
   const early=time<-.045?-time:Math.max(0,.045-time)**2/.18
   const flat=1.798-1.14*time+3.71*time*time+1.28*early
   // A high rail carries the quarters over the receiving foreleg
   // while the neck starts to come back. Keep water jumps level.
   const rise=drive*ramp(time,-.165,-.018)*(1-ramp(time,.012,.218))
   const target=mix(flat,rail,drive)+(.032+.041*size)*rise-.13*small*Math.exp(-time/.15)
   // The riding of today ends that beat without a corner, and this put one in: his whole body was held up by six millimetres in one tick.
   if(revision<strides)sink+=.011*clip(1-Math.abs(time-1/5.15)/.032)**2
   // One Newton step on the height of (-.735,1.61,0) in the spine
   // frame. Vary pitch and height together around the shoulder.
   // Over water the way there is long, and with a single step the croup stopped in the air as the first hoof stood.
   let offset=0
   for(let i=0;i<(revision>=strides&&kind===2?3:1);i++){
    const q=pitch-transfer-offset
    const croup=1.22+s[16]-sink+.45*(transfer+offset)+.39*cos(q)-.735*sin(q)
    const slope=.45+.39*sin(q)+.735*cos(q)
    offset+=(target-croup)/slope
   }
   transfer+=blend*offset*keeps_
   // The saddle rotates under the rider. Distribute the slide across
   // both ticks at the join, including a fractional last flight sample.
   const spread=(x:number)=>.048*.25*clip(1-Math.abs(x)/.048)**2
   slideBack=.0021*blend*clip(1-Math.abs(time)*120)
   releaseSeat=blend*((1-over)*spread(time)+over*spread(time+1/120))
  }
  // Soften the field horse's trunk without changing the ballistic
  // reference, judged foot positions or support on sloping ground.
  const cushionXC=xc&&revision<22?fieldLoad(s,incoming,prepared,field?.g[s[20]]):undefined
  if(cushionXC){
   pitch+=cushionXC.angle
   sink-=cushionXC.height
  }
  pitch+=soften-transfer
  sink-=.45*transfer+raise
  counter+=.80*transfer-1.85*soften+releasePoll/.65
  const drift=.425*soften
  // The shape of the whole horse over a fence: jump-form.ts. On the ground it is the
  // last strides before one and the first after one. The core of today counts its strides anew
  // whenever it changes its mind, by a third of one in a tick, so the metres say how far it is.
  // Who has run past one fence and goes round sees the next one as he sees any other, although the no is not a second old.
  const jumps:Manner&Partial<Top>=revision<strides?way.manner:bold(way.manner),owns=revision>=strides&&!!way.manner.top
  const shove=pushFor(revision,s[43],s[Dev.Push]),done=!!refusing&&(revision<26||refusing<1||!!resigned(s,revision)),there=air||!field||done?{s,left:1}:stillThere(s,revision),unseen=air||!field||refusing&&revision<26?[]:notYet(s,revision)
  const readied=ebbing===s[36]?Math.min(s[36],prepared):ebbing
  const goes=({s:q,left}:typeof there)=>{const near=field&&approach(field,q);return approachShape(near?.last?revision<22?near.strides:near.left/Math.max(2.4,.58*speed):Infinity,q===s&&revision>=26?readied:q===s||ebbing===s[36]?Math.min(q[36],prepared):readied,left*ease(clip(landing/.26))*begun(s,revision))}
  const known=refusing&&refusing<1&&revision>=26&&!air&&field?stillThere(s,revision):undefined,kept=known&&known.s!==s?known:undefined
  const form=air?jumpShape(fly*s[43],(1-fly)*s[43],shove,prepared,way.form,jumps,revision<strides?1:ease(clip(stood/.26))):kept?approachShape(Infinity,0):goes(there)
  if(unseen.length){let had=goes({s:unseen[0].s,left:1});unseen.forEach(({left},i)=>{const next=i<unseen.length-1?goes({s:unseen[i+1].s,left:1}):form;for(const k in form)next[k as keyof typeof form]+=left*(had[k as keyof typeof form]-next[k as keyof typeof form]);had=next})}
  const again=done?undefined:regained(s,revision);if(again){const had=goes(again);for(const k in form)form[k as keyof typeof form]+=had[k as keyof typeof form]}
  // Who leaves the ground too early still has his neck down for the last stride.
  if(air&&revision>=22&&way.form.long){const had=approachShape((way.early||.95*way.form.long)/Math.max(2.4,.58*speed),0),fades=1-ease(clip(fly*s[43]/.14));for(const k in form)form[k as keyof typeof form]+=fades*had[k as keyof typeof form]}
  // What he had begun for a fence that he then refuses lets go little by little.
  // One who says no from far off, before he had begun with it, has nothing to let go: his nose went down by 12 cm.
  if(refusing&&refusing<1){const had=kept?goes({s:kept.s,left:1}):approachShape(revision>=26&&!air&&changeOf(s,revision).sure?Infinity:left??Infinity,0);for(const k in form)form[k as keyof typeof form]+=(1-refusing)*had[k as keyof typeof form]}
  if(!air&&landing<.36){const after=jumpShape(s[43]+landing+lacks,-landing-lacks,shove,prepared,way.form,jumps);for(const k in form)form[k as keyof typeof form]+=after[k as keyof typeof form]}
  const bent=stood<.36?1-ease(clip(fly*s[43]/.12)):0;if(bent){const after=jumpShape(1+stood,-stood-fly*s[43],shove,0,way.lately??way.form,jumps);for(const k in form)form[k as keyof typeof form]+=bent*after[k as keyof typeof form]}
  // What it feels goes on top of that, through the same joints (reactions.ts).
  for(const k in form)form[k as keyof typeof form]+=mood[k as keyof typeof form]
  pitch+=form.pitch;sink-=mood.up
  const crossfall=xc?Math.atan2(under(0,-.48)-under(0,.48),.96):0
  // Carry the rib cage over the supporting diagonal. The gait mix
  // changes continuously, with a short handover to the jump pose.
  const walk=1-ease(clip((speed-1.55)/1.29))
  const runWeight=ease(clip((speed-3.65)/1.86))
  const loadBlend=active*(air?(1-ease(clip(arc/.155)))*back(.32):ease(clip(landing/.32)))
  // The lead changes at the stride boundary. Centre the rib cage
  // through suspension and take up the new side over hind support.
  // The envelope and its derivative vanish at the handover.
  const crossing=ease(clip(Math.min(s[7],1-s[7])/.185))
  const leadWave=canters*Math.sin(phase-1.36)*(changeOf(s,revision).led??(s[8]||1))*crossing
  // Quarters, ribs and shoulders each have their own way across (gait-rear.ts).
  // The back swings as far in a walk of 1.2 m/s as in one of 1.7: it is the first step out of a halt that is small.
  const swings=revision<25||!active?loadBlend:loadBlend*Math.max(clip(speed*.82),.8*spot(s,revision))/active
  const aft=summed(steps,q=>rearWave(q.phase,q.lead,q.gaits,swings,air?astride*(1-ease(clip(arc/.155))):astride,revision<strides?0:s[10]))
  for(const part of ['roll','yaw','tip','bend','swing','sway','ribs'] as const)aft[part]*=manner.back*(1+mood.lilt)
  // The barrel of a cob rolls over to each hind foot, and he tucks or trails his quarters.
  aft.sway*=1+own*(manner.roll-1);aft.roll*=1+own*(.6*manner.roll-.6);aft.tip+=own*manner.under
  if(revision>=26&&own){const hips=ownHips(s,own*stride.canter,manner,revision);aft.roll+=hips.roll;aft.tip+=hips.tip}
  const shift=aft.sway+loadBlend*.016*runWeight*leadWave*(revision<26?1:1+own*1.6*(manner.roll-1))
  // Off out of a turn he takes the lean with him. In the core it began to go at once: his withers came upright with three metres a second within one tick.
  const upright=air&&revision>=strides?k*ease(clip(fly*s[43]/.24)):k
  const {roll:incline,load:leans,matrix,bend,neckYaw,shoulder:shoulderRoll}=balance(speed,turn,crossfall,upright,col)
  // At landing the trailing corners continue upward for a few ticks.
  const airTime=air?(fly-1)*s[43]:landing
  const loftWeight=air?ease(clip((arc-.18)/.43)):0
  const flick=airTime<.31?ramp(airTime,-.13,.067)*(1-ramp(airTime,.067,.31)):0
  const barrel=-.79*shift*(1+own*(manner.roll-1)*.8)+mood.bank,roll=incline+barrel
  _swingM.makeRotationX(barrel)
  _swingM.setPosition(0,1.22*(1-cos(barrel)),shift-1.22*sin(barrel))
  matrix.multiply(_swingM)
  // The legs stand outside of the weight in a turn: pace-change.ts. What the ground tips him by is not theirs: with it he leapt a centimetre or
  // two to the side each time he went from one bend over into the other on ground that lies aslant.
  const {side:lean,down:lower}=legLean(speed,turn,leans,1-upright,revision>=26&&!dress)
  matrix.elements[14]+=lean+mood.aside;matrix.elements[13]-=lower+(mood.aside?1.22-Math.sqrt(1.22**2-mood.aside**2):0)
  // In a turn the quarters follow the shoulders. A horse that has lost its balance
  // lets them drift out.
  const loosely=(1-k)*ease(clip((.80-(revision<26?s[11]:steady(s,11)))/.45)),turned=aft.swing-(.012+.062*loosely)*bend+mood.swing+(revision<26?0:own*stride.canter*manner.crook)
  _veerM.makeRotationY(turned)
  _veerM.setPosition(.15*(1-cos(turned)),0,.15*sin(turned))
  // base carries shoulders, neck and pelvis. The ribs between them, with saddle and
  // rider, give way to the side where the back is bent, and to the outside of a turn.
  const base=pivotInto(_baseM,0,1.22,pitch).premultiply(_veerM).premultiply(matrix)
  base.premultiply(_tmpM.makeTranslation(drift+mood.ahead,s[16]-sink,0))
  const level=_levelM.copy(base).multiply(_tmpM.makeTranslation(0,0,aft.ribs-.017*bend))
  // The place under the saddle swings in this trunk, and the rider is carried by it.
  const ribs=summed(steps,q=>ribWave(q.phase,q.lead,q.gaits,swings,air?astride*(1-ease(clip(arc/.155))):astride))
  const ribScale=manner.back*(1+mood.lilt)
  ribs.rise*=ribScale;ribs.side*=ribScale;ribs.roll*=ribScale*(1+own*.35*(manner.roll-1));ribs.yaw*=ribScale;ribs.tilt*=ribScale
  const spine=_spineM.copy(level).multiply(swungInto(_tmpM,ribs,1)),carried=_carriedM.copy(spine).invert().multiply(level)
  // The same in numbers, for the rider: where the place under him goes and turns with the stride,
  // against a trunk that would only be carried along. Nought at the halt and in the air.
  const tipped=wave.pitch+going.pitch+stride.canter*astride*.044*sin(phase-1.2)+ribs.tilt
  way.back.rise=loadBlend*(s[16]-lift)+wave.height+ribs.rise;way.back.push=-.40*tipped;way.back.roll=barrel-mood.bank+ribs.roll;way.back.side=aft.bend;way.back.turn=aft.swing+ribs.yaw;way.back.across=shift+aft.ribs+ribs.side+.40*(barrel-mood.bank)+.16*ribs.roll;way.back.tilt=tipped
  // Blend by speed through gait changes. During flight phase is held,
  // then reset at contact. Settle into the receiving beat in advance.
  const seek=air?ease(clip((arc-.54)/.46)):0
  const sway=sin(phase)*(1-seek)+sin((g===4?.575:.48)*2*pi)*seek
  // The hind beat is phase zero. The nod of the stride itself comes from
  // the wave above. Here are the bearing of the neck at the canter and the
  // part of the trunk's rocking that the rider does not follow.
  // A no takes a quarter of a metre a second away in one tick, and his nose turned round on it.
  const cantering=clip(((revision<26?speed:steady(s,4))-3.7)/1.45)
  // Reach lower at speed and open the jaw as the rider rises over the irons.
  const looks=speed+(way.runs??0),gallop=ease(clip((looks-6.55)/2.72))
  const cycle=ease(cantering)*(dress?0:1)
  const carriage=cycle*(air?ease(clip(1-arc/.232))*back(.42):ease(clip(resume/.42)))
  const beat=canters*wave.beat,rocking=canters*.044*sin(phase-1.2)+wave.pitch
  const baseNod=(1-active)*(.036*sin(t*1.7)+.022*breath*(revision<26?1:1+1.4*mood.heave))
  const offset=carriageOffset(dress?0:mount,phase,active*(air&&revision>=strides?back(.42):1),stride.walk,stride.canter*(1-.41*gallop),bend,arc,resume,stride.trot)
  // Between two fences the neck of a show jumper stands at 32 to 48 degrees, out of photographs, and not at 25.
  const up_=dress||revision<25?0:.06*(1-gallop)*(xc?1:carries(ebbing,s[7],air,landing,fly*s[43]))
  const long=dress||xc||revision<25?1:1-.8*ups(ebbing,s[7],air,fly*s[43])
  const baseAngle=mix(baseNod,-.016+up_-.091*gallop*long,carriage)+wave.neck
  const pollLift=xc?0:turnLift(bend,beat,gallop,col,carriage,mount)
  const {poll:nose}=manner,swinging=1+(manner.nod-1)*(revision<26?1:1-.6*(stride.walk+stride.trot))+mood.nod,proud=manner.neck+manner.rein*stride.walk
  const nod=baseAngle+offset.nod+pollLift+own*(proud+(swinging-1)*wave.neck)+going.neck
  // Keep a soft jaw as the base of the neck pivots. Let the bit
  // travel with the crest instead of swinging out on the up beat.
  // A show jumper goes with his nose 10 to 35 degrees in front of the plumb line, out of photographs. Behind it, where
  // the hand and the neck took it together, he is pulled in and sees no fence.
  const open_=dress||revision<25?0:.20*(1-.75*gallop)
  const jaw=mix(baseNod*.31,-.276+open_+.193*gallop+.79*(.016+.091*gallop),carriage)+wave.face+offset.jaw-.68*pollLift+own*(nose-.76*proud)
  const yaw=neckYaw+offset.yaw+loadBlend*(walk*.036*sin(phase+.32)+.013*runWeight*leadWave)+mood.bend
  _turnNeckM.makeRotationY(yaw)
  _turnNeckM.setPosition(.51*(1-cos(yaw)),0,.51*sin(yaw))
  // Up a bank the weight of the landing before is still in his neck when he goes off again, and it leaves it there as it would have on the ground.
  const before_=rested+fly*s[43],impact=air?Math.max(ease(clip((arc-.72)/.28)),ease(clip(1-before_/.39))):ease(clip(1-resume/.39))
  // Extend from the base of the neck, then let the poll come back
  // as the second forefoot takes support.
  const stretch=air?ease(clip((arc-.21)/.275))*ease(clip((.92-arc)/.267)):0
  // The weight comes into the neck with the forefeet and not before them: until the first one is
  // down he carries it up and back, and then it gives over the next tenth of a second.
  const touched=air?(fly-1)*s[43]:resume+lacks
  const caught=(at:number)=>ease(clip((at+.085)/.165))*ease(clip(1-(at-.035)/.33))
  const catchLoad=revision>=22?caught(touched)+(air?caught(before_):0):air?ease(clip((arc-.897)/.103)):ease(clip(1-resume/.321))
  // As the forehand rises, let the neck reach forward relative to
  // the trunk. The poll flexes separately, staying closed a little
  // longer as the crest rounds, then yielding to the landing reach.
  const shoulderSweep=air?ease(clip(arc/.235))*ease(clip((.583-arc)/.365)):0
  const rounding=air?ease(clip(arc/.344))*ease(clip((.83-arc)/.376)):0
  const follow=air?ease(clip(arc/.221))*ease(clip((.793-arc)/.563)):0
  const strength=xc?.82:1+.055*clip((s[43]-.79)/.21)
  const extend=strength*(.338*shoulderSweep+.102*rounding)
  const flexion=strength*(.346*follow+.052*rounding)
  // Let the rider follow the mouth on the first stride away. Use
  // the cleared fence to keep recovery stable as the next one changes.
  const rebound=!air&&!xc&&kind===1?rebalance(resume,s[43],s[42],speed,col,related,mount):0
  const mouth=!air&&!xc&&kind===1?rebalance(resume-(related?.025:.05),s[43],s[42],speed,col,related,mount):0
  // The simulation records the cleared gate only on crossing its
  // front plane. Before that tick the course cursor still points
  // to this fence. Use one spread through the entire approach arc.
  const fence=air&&!xc?field?.g[s[46]||s[24]]:undefined
  const reachJaw=fence?.k===1?flightJaw(arc,mount,fence.l):0
  const lipMotion=mouthing(t,mount,mouth,col)
  // The front end of the back: withers, shoulders and neck turn against the ribs.
  const chest=_chestM.copy(base).multiply(swungInto(_tmpM,ribs,.45)).multiply(pivotYInto(_tmpM2,.30,1.32,form.chest,-.5*aft.bend-.030*bend))
  // The core counts the arch of the flight straight down to nought, and with it the neck stopped dead as the first hoof stood.
  const arched=revision>=strides?k*ease(clip(k/.35)):k
  const nods=nod+form.neck-form.chest+.067*rebound+counter-.315*arched-.172*stretch-.119*impact-.261*catchLoad+.071*col-.065*ease(clip((looks-6.6)/1.93))-extend
  // Its angle against the ground: at rest it stands at 45 degrees, and a turn above nought takes it up.
  // And steeper than 77 degrees no neck stands under a rider: an upright pony who throws herself back from a fence had hers at 100, in a tenth of a second.
  // The wave of the stride goes on under that. Two of the six carry their necks so high that they touched it all the time, and then the neck stood still for a whole round.
  const beats=revision<26||dress?0:wave.pitch+wave.neck*(1+own*(swinging-1)),stands=.79+pitch+form.chest+nods,low_=dress||revision<strides?0:bows(stands,ebbing,air,fly*s[43]),steep=revision<strides?0:stands-low_-beats-1.14,gives=low_+(steep>0?steep-.21*Math.tanh(steep/.21):0)
  const neckM=_neckM.copy(chest).multiply(_turnNeckM).multiply(pivotInto(_tmpM,.575,1.46,nods-gives))
  const headM=_headM.copy(neckM).multiply(pivotInto(_tmpM,1.08,1.969,form.head+.43*arched+.112*stretch+.153*catchLoad-.17*col-.106*(dress?1:0)+jaw+.234*mouth-flexion+reachJaw))
  _twistM.makeRotationFromEuler(_pe.set(mood.tilt,.045*sin(.79*t)*(1-active)-.094*bend+mood.face,0,'XYZ'))
  headM.multiply(_tmpM.makeTranslation(1.08,1.969,0)).multiply(_twistM).multiply(_tmpM.makeTranslation(-1.08,-1.969,0))
  form.sink-=aft.lift
  const pelvis=quarters(s,loadBlend,push,rounding,bend,stride.canter,aft,form,revision)
  // However much comes together, a canter is no levade (stride-behind.ts).
  if(!air&&(!xc||revision>=26)||air&&revision>=26&&fly*s[43]<.15){const up=levelled(_croupV.set(-.540,1.621,0).applyMatrix4(pelvis.local).applyMatrix4(base).y+.540*Math.sin(grade)-lift,s,air?stood:landing,revision,air?fly*s[43]:-1,field&&!xc&&!dress?bounceOf(s,revision):1);pelvis.local.elements[13]+=up;pelvis.dock.y+=up}
  const hind=_hindM.copy(base).multiply(pelvis.local)
  const inverseSpine=_invSpineM.copy(spine).invert()
  move(body,spine);move(head,headM)
  // The tail hangs in the frame of the ribs and its root goes with the pelvis.
  pelvis.dock.z-=aft.ribs-.017*bend
  pelvis.dock.add(_dockBase).applyMatrix4(carried).sub(_dockBase)
  const focus=attention(mount,t,active,bend,bob,air?prepared:readied,arc,landing)
  const nod_=nodded(neckM,headM)
  living(film.live,t,way.seed??mount,{breath,speed,blown:film.sweat.z,chew:lipMotion,mood,air:k})
  for(let j=0;j<2;j++){
   const {pitch,outward,swivel}=pinna(focus,sx[j])
   // Pricked, or flat against the neck: what it feels comes before its habit.
   const e=mood.ears[j],on=Math.max(0,e),own=1-Math.abs(e)
   // The joint has the small turns of habit, and what he feels lays the shell back from there: horse/ears.ts.
   // Both on one thing stand close and straight up, like two fingers. One that listens alone falls out to the side, or nobody on his back could tell it from the other: from there back is only a little shorter.
   const alone=ease(clip((-e-.08)/.34))*(1-ease(clip((-mood.ears[1-j]-.45)/.35)))
   ears[j].set((outward-.158*sx[j])*own-.20*on*sx[j]+.22*alone*sx[j],(swivel+.12*sx[j])*own+sx[j]*.02*on,(pitch+.327-(1-focus.focus)*way.manner.ears*(way.manner.ears>0?.20:.46))*own-.05*on)
   lay(shells,j,e,nod_,mood.ears[1-j])
  }
  const flare=clip(.15+.116*breath+.356*active+.238*active*breath+.12*k+mood.nostril*(.5+.3*breath)+.5*mood.puff,0,1.6)
  // The country is still ridden on version 21, so its horses get their shoulders as well.
  const hung=revision>=(xc?21:22)
  const limbsNow=_limbsNow,shoulders=_shoulders
  // Share of the stride for which a foot stands, fore and hind.
  const open=Number(g===4),shared=revision<23?[0,stride.walk,stride.trot,stride.canter]:changeOf(s,revision).share,duty=(n:number,fore:boolean)=>n===1?.63:n===2?fore?.49:.40:contactOf(speed,revision),duties=g===1?[.63,.63]:g===2?revision<23?[.404,.404]:[.49,.40]:Array(2).fill(revision<23&&xc?.295-.075*open:contactOf(speed,revision))
  // Who comes off the ground without having got ready for it, out of a trot for instance, still has the stride in his legs: it runs out
  // in the first tenth of a second of the flight. Until 25 it was gone in one tick, and a hind hoof jumped by 14 cm.
  // From the take-off on the core lets go of 36 in a fifth of a second, so here is how ready he was then.
  const cut=air&&revision<26,off_=fly*s[43]+1/120,leaves=air?Math.min(1,ebbing+(revision<26?5*fly*s[43]:5*off_+.10*(1-Math.exp(-off_/.02)))):ebbing,strides_=cut?0:stay*(1-ease(clip((leaves-.5)/.4)))
  const carryFore=revision<26?foreCarry(s):0,knees=swingLift(stride,leaves,stay,cut,clip(way.manner.knee+mood.step,-.35,.9),revision<23?.6:.72,revision<23?0:.30),hocks=swingLift(stride,leaves,stay,cut,clip(way.manner.hock+.6*mood.step,-.25,.6),0)
  const thrown=way.manner.reach*(stride.trot+stride.canter)*strides_
  const carriedOn=(manner.step+mood.under)*(.6*stride.walk+stride.trot+stride.canter)*strides_
  // Both hind feet push him up: from the last half metre before the fence until they let go.
  const heave=air?1-ease(clip((fly*s[43]-.6*shove)/(.5*shove))):ease(clip((readied-.3)/.65))
  // The forefoot that led him over the fence stays the leading one of this landing, whatever lead he goes on: he may change a fifth of a second later.
  const landing_=revision>=strides,since_=(t?:number)=>!air&&(t??9)<landing-.004?-1:1,led=s[8]*since_(way.changed)*since_(way.earlier)
  const fall=revision>=20?arrivalSpeed(s[43],s[42],incoming,xc?localHeight:undefined):0
  // Behind a fence the core counts the next one in the tick of the landing, and the rail that his hind feet are still over was forgotten: they shot out by 15 cm.
  const barely=(y:number)=>{const h=Math.max(0,y);return 3*h+15*h*h}
  const rails=field?[field.g[s[46]],field.g[s[24]],...revision>=26&&!air&&way.crossed!==undefined?[field.g[way.crossed]]:[]]:[]
  for(let i=0;i<4;i++){
   const fore=!!(i%2),side=i<2?-1:1,z=.167*side,l=48+i*4,toe=_toeV.set(s[l]+(landing_?shoes?.on?.[i]??0:0),s[l+1]+(landing_?shoes?.up?.[i]??0:0),s[l+2]);let flex=s[l+3]*(cut?1:air?1+(curl(stride,fore,true)-1)*strides_:curl(stride,fore,revision>=23)),carry=0
   const leadingNow=fore&&landing_?leads(air,led,side,(s[60]-s[52])*side):0,ground=(x:number)=>xc?localHeight(x,toe.z)-s[33]:0,
    // The same as the mean of a pace of ground around that place: over the edge of a bank the ground comes up by ninety centimetres in two ticks, and the hoof was let down by nine with it.
    about=(x:number)=>even?(even(s[1]+dx*(x-.24)+dv*toe.z,s[2]+dv*(x-.24)-dx*toe.z)+even(s[1]+dx*(x-.12)+dv*toe.z,s[2]+dv*(x-.12)-dx*toe.z)+even(s[1]+dx*x+dv*toe.z,s[2]+dv*x-dx*toe.z)+even(s[1]+dx*(x+.12)+dv*toe.z,s[2]+dv*(x+.12)-dx*toe.z)+even(s[1]+dx*(x+.24)+dv*toe.z,s[2]+dv*(x+.24)-dx*toe.z))/5-s[33]:ground(x)
   if(xc&&revision>=26&&revision<30)toe.y-=twiceHill(s,i,duties[fore?0:1],toe.y+s[33]-localHeight(toe.x,toe.z),x=>localHeight(x,z)-s[33])
   if(fore){
    toe.x+=carryFore
    const high=Math.max(0,xc?toe.y+s[33]-localHeight(toe.x,toe.z):toe.y)
    const more=knees*folding(toe.x)*(landing_&&!air?1-lowAway(landing):1)
    toe.y+=more*(landing_?strideHigh(high):high)-(landing_?picked(toe.x,high)*(air?1-ease(clip(fly*s[43]/.16)):1):0);flex*=1+.4*more;carry=clip(more/.6)*ease(clip(high/.2))
    toe.x+=thrown*ease(clip((toe.x-.62)/.36))*ease(clip(high/.12))
    if(!air&&hung)toe.x-=overshoot(toe.x,high)
    // The first and the second forefoot of a landing: jump/landing.ts.
    // Up a step he is off again a fifth of a second after he has landed, and the leading one still stands where he put it.
    if(landing_&&air&&rested<.6)toe.x+=reaches(rested+fly*s[43],speed,Number(s[8]*side>0),s[l+1]-ground(toe.x))
    if(landing_){
     const x=toe.x;toe.x+=reaches(air?told(s[0],incoming):landing,speed,leadingNow,air?0:s[l+1]-onto(ground,x,.2).under,air?0:apart(s[l],speed+(way.braked??0),landing))
     const {under,rise}=onto(ground,x,toe.x-x),high=toe.y-under
     toe.y+=late(incoming,high,s[43],leadingNow)+rise*clip(1-high/.5)
    }
    else if(revision>=23&&side*s[8]>0)toe.x+=receiving(incoming,toe.x,!!(s[15]&1<<i),revision)
   }else if(hocks||carriedOn||mood.curl[i]||mood.trail){
    const high=Math.max(0,xc?toe.y+s[33]-localHeight(toe.x,toe.z):toe.y)
    toe.y+=(hocks+.7*Math.min(0,mood.curl[i]))*high;flex*=1+.4*hocks
    // How far he reaches under himself is let go on the way down. Over the last twelve centimetres alone the hoof was snatched back by fifteen before it stood.
    toe.x+=carriedOn*ease(clip((toe.x+.80)/.40))*ease(clip(high/(landing_?.24:.12)))-mood.trail*(air?strides_:stay)*ease(clip((-.70-toe.x)/.60))*ease(clip(high/.10))
   }
   // In the tick of a no the core lifts a hind hoof that was all but down by a finger's breadth once more, and curls it as if it went a whole stride: the cannon flicked back and forth.
   if(!fore&&revision>=26&&refusing&&refusing<1&&left!==undefined)flex=mix(flex,Math.min(flex,barely(toe.y-ground(toe.x))),1-refusing)
   // He says no at speed: both hocks under him, and not where they stood by chance (jump/stop.ts).
   // A hoof that was all but down goes up again there for three ticks, and it may not curl for that.
   if(!fore&&held){const h=tucks(held,toe.x,side*s[8]>0);flex=Math.min(flex,9*Math.max(0,toe.y));toe.x+=h.ahead;toe.y+=h.up-toe.y*h.share;flex=flex*(1-h.share)+2.6*h.up}
   flex*=1+mood.curl[i]
   // Thrown out behind him in a buck: up as the quarters go up, and back only once it is clear of the ground.
   if(!fore&&revision>=34&&mood.kick[i/2]>0){const k=mood.kick[i/2];if(revision<37){toe.y+=.60*k;toe.x+=(-1.36-toe.x)*.85*k*k;flex+=.55*k*(1-.6*k)}else{const far=k*k*(3-2*k);toe.y+=(1.02-toe.y)*far;toe.x+=(-1.78-toe.x)*far;flex=flex*(1-far)+1.1*k*(1-far)}}
   // Standing at ease a hind foot is put down on its toe, a little forward (life.ts).
   const rest=fore?0:mood.rest[i/2]*(1-active)
   if(rest){flex+=.62*rest;toe.x+=.055*rest;toe.y+=.075*sin(flex)+.12*rest*(1-rest)}
   // And one that cannot stand still picks up a foot and scrapes (restless.ts).
   const picks=mood.picks[i]*(1-active),scrapes=mood.reaches[i]*(1-active)
   if(picks||scrapes){flex+=(fore?1.15:.80)*picks;toe.y+=(fore?.17:.10)*picks+.075*sin(Math.min(1,flex))*clip(picks*6);toe.x+=scrapes}
   // After a halt with his feet all over the place he steps them together, one after the other (feet-square.ts).
   if(way.square){const {ahead,aside,up}=way.square,lifts=up[i];toe.x+=ahead[i];toe.z+=aside[i];if(lifts){flex+=(fore?.75:.55)*lifts;toe.y+=(fore?.085:.065)*lifts+.075*sin(Math.min(1,flex))*clip(lifts*6)}}
   // The toe stays where it is judged. With less curl the fetlock comes up over it, and
   // the forearm with it, to the horizontal.
   if(air&&fore)flex*=1-form.lift*(side*s[8]>0?1:.8)
   // The leg that has touched a rail is snatched up and away from it (flinch).
   if(landing_&&mood.curl[i]>0&&incoming<.2){const quick=mood.curl[i]*(air?1:1-ease(clip(landing/.2)))*ease(clip((toe.y-ground(toe.x))/.35));toe.y+=.24*quick;toe.x-=.10*quick}
   // Clear of the last rail the hind legs open behind him: jump/flight.ts.
   if(!fore&&landing_&&field&&incoming>-.5&&incoming<.2){
    const o=opens(-incoming,railGap(rails,s[1]+dx*toe.x+dv*toe.z,s[2]+dv*toe.x-dx*toe.z),s[43],way.form,jumps,railOf(rails,s[1]+dx*toe.x+dv*toe.z,s[2]+dv*toe.x-dx*toe.z).past)
    toe.x-=o.back;toe.y+=o.up;toe.z+=side*o.out;flex*=1+o.curl
   }
   if(air&&field){
    // A good and a bad jump differ in the hooves too, but only clear of the rails.
    const gap=railGap(rails,s[1]+dx*toe.x+dv*toe.z,s[2]+dv*toe.x-dx*toe.z)
    const more=hoofForm(fore,gap,toe.y,(fly*s[43]-shove)/Math.max(.2,s[43]-shove),way.form,jumps)
    toe.x+=more.x;toe.y+=more.y;flex*=1+more.curl
    // Who takes off right under a fence has his forefeet at the rail before he is off the ground: they came up by seven centimetres in the tick in which he was.
    if(landing_)toe.y+=spares(gap,toe.y-about(toe.x),fore)*(fore&&revision>=26?ease(clip(fly*s[43]/.08)):1)
    if(fore&&landing_){const own=uneven(fly,side*s[8],clip(.6-.5*jumps.tight));toe.x+=own.ahead;flex*=1+own.curl}
    // And what he does over the highest point that no other horse does.
    if(landing_&&owns){
     const {past,left,gate}=railOf(rails,s[1]+dx*toe.x+dv*toe.z,s[2]+dv*toe.x-dx*toe.z),foot=gate&&xc?groundAt(field,gate.p[0]-gate.d[0]*.4,gate.p[1]-gate.d[1]*.4)-s[33]:0
     const own=ownWay(jumps,{fore,first:side*s[8]<0,flight:(fly*s[43]-shove)/Math.max(.2,s[43]-shove),until:(1-fly)*s[43],gap,past,left,room:toe.y-foot-(gate?.h??0),speed});toe.x+=own.ahead;toe.y+=own.up;toe.z+=own.aside;flex*=1+own.curl
    }
   // The forefeet stand and the hind ones are still over the back rail: they fell by two centimetres in the tick of the touch.
   }else if(landing_&&field&&!fore&&landing<.3)toe.y+=spares(railGap(rails,s[1]+dx*toe.x+dv*toe.z,s[2]+dv*toe.x-dx*toe.z),toe.y-about(toe.x),fore)
   // It is drawn back before it touches and slides into its print: touchdown.ts. Behind a fence the forefeet have a way of their own.
   const slid=landing_&&shoes?.stood&&!(fore&&(air||incoming<.18))?Math.min(1,stride.walk+stride.trot+stride.canter+stride.gallop)*(fore?ease(clip((incoming-.18)/.08)):1)*arrives(fore,toe.x,toe.y-ground(toe.x),speed,shoes.stood[i],air?120*fly*s[43]:-1,stride.gallop,shoes.touch?.[i])*(fore||!shoes.touch?.[i]?1:1-ease(clip((toe.y-ground(toe.x)-.05)/.10))):0
   toe.x-=slid
   if(landing_&&!fore&&!air&&landing>.25)toe.x+=stride.canter*ease(clip((landing-.25)/.06))*carriesOn(side*s[8]>0,speed,120*(way.changed??1))
   // Estimate a support plane from the four extremities of the shoe. Use
   // the same local frame for the hoof mesh and the lowest skinned bone.
   const groundWeight=xc?clip(1-Math.max(0,toe.y+s[33]-localHeight(toe.x,toe.z))/.14):0
   const tilt=revision<26?Math.atan:underHoof,slope=groundWeight?tilt((localHeight(toe.x+.084,toe.z)-localHeight(toe.x-.084,toe.z))/.168)*groundWeight:0
   const bank=groundWeight?tilt((localHeight(toe.x,toe.z-.07)-localHeight(toe.x,toe.z+.07))/.14)*groundWeight:0
   // Turn about the terrain normal, then flex in the shoe frame.
   // The entire distal chain follows this transform, including IK.
   const yaw=shoes?.[i]??0
   const sole=_soleMats[i].makeRotationZ(yaw?slope:slope-flex)
   if(yaw){
    sole.multiply(_tmpM.makeRotationY(yaw))
    if(flex)sole.multiply(_tmpM.makeRotationZ(-flex))
   }
   if(bank)sole.premultiply(_tmpM.makeRotationX(bank))
   sole.setPosition(toe)
   // Keep the forward edge of the bearing surface fixed as the heel
   // lifts. The fetlock, skinned foot and rigid shoe share this pivot.
   const lacks=hung?short(i,fore?chest:hind,toe):0,over=!hung?0:rollOver(fore,toe.x,xc?toe.y+s[33]-localHeight(toe.x,toe.z):toe.y,flex,speed,lacks,landing_)
   if(over&&over>(fore&&xc?heelRoll(toe.x,flex,speed):0))tipOver(sole,over)
   else if(fore&&xc)breakover(sole,toe.x,flex,speed)
   const footBaseX=fore?.699:-.71,foot=_footMats[i].copy(sole).multiply(_tmpM.makeTranslation(-footBaseX,0,-z))
   const clearance=xc?toe.y+s[33]-localHeight(toe.x,toe.z):toe.y
   const leading=side*s[8]>0
   // The first forefoot leaves the ground early as the second takes
   // over. Move its peak loading forward during that short support.
   const first=fore&&!leading?ease(clip((incoming+.067)/.065))*(1-ease(clip((incoming-.063)/.07))):0
   const impact=fore&&fall>0?receivingAngle(incoming,leading,fall,s[42])*(1+.40*mood.fetlock):undefined
   // From 22 on the pastern lies down over a hoof that stays where it is (fetlock.ts).
   if(!hung)yieldPastern(foot,fore,toe.x-footBaseX-.19*first,clearance,s[9]*duties[fore?0:1]*(1-.36*first),speed,flex+over,impact)
   const late_=landing_&&fore&&incoming>=.22&&incoming<.3?arrivalSpeed(s[43],s[42],.22,xc?localHeight:undefined):fall,down=late_*(1-shove/Math.max(.2,s[43])),lies=hung?lyingIn(shared,Math.min(3,g),duty,{fore,leading,x:toe.x+slid,high:clearance,tip:flex+over,speed,stride:s[9],duty:duties[fore?0:1],walk:stride.walk,canter:Math.max(stride.canter,stride.gallop),turn,short:lacks,since:incoming,
    fall:down,after:!air&&landing<.6?4.905*Math.max(0,s[43]-shove):0,push:heave,soft:mood.fetlock,home:fore?.699:revision<22?-.71:-.805,core:revision,apart:landing_,left:shoes?.left?.[i]}):0
   const ankle_=lies?pastern(foot,fore,lies,z):foot
   const unfold=air&&fore?ease(clip((arc-.564)/.149))*ease(clip((1-arc)/.124))*(landing_?.55+.45*leadingNow:leading?1:.55):0
   const gather=air&&fore?ease(clip((arc-.127)/.196))*ease(clip((.742-arc)/.182)):0
   const trailFold=!fore&&fence?.k===1?(leading?.34:.39)*ramp(arc,.154,.426)*(1-ramp(arc,.447,.714)):0
   const pts=_ikPts[i]
   placeLegInto(pts,_segMats[i],useEngine,i,fore?chest:hind,foot,flex,unfold,gather,leading,trailFold,arc,carry,hung,ankle_,fore&&landing_?props(incoming,clearance,leadingNow,speed):0)
   if(!fore){
    rear[0].copy(pts[1]).applyMatrix4(inverseSpine)
    rear[1].copy(pts[2]).applyMatrix4(inverseSpine)
    rear[2].copy(pts[3]).applyMatrix4(inverseSpine)
    rear[3].copy(toe).applyMatrix4(inverseSpine)
    tail.leg(i/2,rear)
   }
   limbsNow[i][4]=ankle_
   move(feet[i],sole)
  }
  const exerts:Effort={phase:s[7],rate:s[10],speed,lead:changeOf(s,revision).led??s[8],gaits:stride,changed:way.changed??Infinity,on:active*astride,since:air?fly*s[43]:s[43]+landing,until:air?(1-fly)*s[43]:-landing,
   push:shove,size:(s[43]-.45)/.4,ready:Math.min(s[36],prepared),grade,brake:clip(heldBack(speed,s[5])+.35*col),turn,held:mood.neck,rein:revision<25?undefined:[s[157],s[158]]}
  // Over a fixed fence he falls by his own weight: horse/falls.ts.
  const falling=way.falling=falls?.pose(s,t,way.told?.events??[],way.footed,{trunk:spine,hips:hind,neck:neckM,head:headM,limbs:limbsNow,shoulders},root,way.landed)
  way.body=falling?1:falls?.finds??0;way.fell=falling&&falls
  if(falling||falls?.finds){chest.copy(spine);move(body,spine);move(head,headM);for(let i=0;i<4;i++)move(feet[i],limbsNow[i][3])}
  _workPair[0]=active*pushing(s[48],s[49],speed);_workPair[1]=active*pushing(s[56],s[57],speed)
  flesh(spine,hind,neckM,headM,limbsNow,shoulders,{breath:breath*(1+(revision<26?.55:.95)*mood.heave)-.7*mood.puff-1.1*mood.twitch,jaw:.02+.05*lipMotion+.13*mood.jaw,flare,blink:clip(focus.close+mood.lid,-.25),ears,
   work:_workPair},chest,form.arch,mood.crest,neckOf(exerts,necks))
  // How hard each muscle works and what shakes with the blows (muscles.ts), for the coat.
  exert(work,exerts)
  if(loose){root.updateWorldMatrix(true,false);loose.step(t,root.matrixWorld,work)}
  // The leg that holds him in a tight turn.
  if(mood.dig)for(const g of ['croup','thigh','ham'] as const){const k=at(g,mood.dig>0);work[k]=clip(work[k]+.4*Math.abs(mood.dig))}
  // Under the leg of the rider belly and thigh draw together, and the soft flesh jumps.
  if(mood.twitch)for(const right of [false,true]){work[at('thigh',right)]=clip(work[at('thigh',right)]+.35*mood.twitch);work[at('loin',right)]=clip(work[at('loin',right)]+.2*mood.twitch);if(right)work[shakeAt('bellyUp')]+=.006*mood.twitch}
  for(const e of sight)e.follow()
  const touch=air?(fly-1)*s[43]:landing+lacks
  // Off his feet the stride is over, and what hangs on him comes to the ground: horse/lying.ts.
  const fell=(way as {falling?:{thrown:{t:number}}}).falling?.thrown,lies=fell&&field?lying.to(root,spine,(x,v)=>field.mode===2?standOn(field,x,v):0,t,fell.t,speed):void lying.off(root)
  const up=lies?1-lies.floor[4]:1,drags=lies?lies.speed:speed
  setMane(t,drags,up*sway*(1+mood.mane),touch,lies?undefined:{steps,ground:active*stay,touch,flight:s[43],bounce:mood.mane})
  // He may land on the other lead than he flew on. The tail went over to that side with it, 15 cm in the tick of the touchdown. It swings through instead.
  const landedOn=(at?:number)=>Math.abs((at??9)-landing)<.006,swung_=revision>=strides&&!air&&touch<.34&&(landedOn(way.changed)||landedOn(way.earlier))?mix(-s[8]*since_(way.changed),s[8],ease(touch/.34)):s[8]
  tail.set(t,drags,phase,up*k,up*bend,up*seek,(g===4?.575:.48)*2*pi,touch,swung_,up*pitch,pelvis.dock,s[43],up*s[36],gathering,carriedTail(mood,own*manner.tail,revision<22||xc?0:bend,speed*turn/9.81,revision),lies?eased(stride,up):stride,up*turn,revision>=strides)
  neck_.eyes=!!root.userData.eyes;neck_.fit(neck_.eyes?root.userData.lens:undefined,work);sit.ride({s,t,salute,touchdown,prepared,look,revision,air,fly,arc,phase,speed,k,col,landing,incoming,resume,kind,active,walk,gallop,carriage,loadBlend,bob,pitch,rocking,sway,bend,roll,shoulderRoll,shift,barrel,drift,sink,soften,raise,yieldSeat,releaseSeat,slideBack,roundPush,interval,age,committed,before,impact,cushionXC,nod,mouth,rebound,wave:{neck:wave.neck*(1+own*(swinging-1)),face:wave.face},form:way.form,spine,neckM,headM})
  if(lies)dropped?.to(root.matrixWorld,lies,t,speed);else dropped?.held()
  if(fork){const w=root.userData.blows?.(t);fork.set(chest,slides,t,w?[w[0],-w[1]]:undefined,breast_?.())}
  for(const f of hangs){const w=root.userData.blows?.(t);f(t,w?[w[0],-w[1]]:[0,0])}
 }
 // What somebody has hung on him and moves with a weight of its own: told after every pose. t: the second, wind: in the world, along x and z, metres a second.
 const hangs:((t:number,wind:readonly [number,number])=>void)[]=[]
 firstTime(root,pose)
 // What lies on the coat, on the pad or on a wrist throws its shadow into the shadow of that. Across the country every call counts.
 if(xc)root.traverse(o=>{if(/^(Tack (rope|knit|fleece)|Rein billet|Stopwatch)$/.test(o.name))o.castShadow=false})
 return {root,pose,way,work,necks,rider,back,face,horse,coatState,head,feet,limbs,torso,saddle,bones,reins,spare,fork,tail,mane,film,person,hangs}
}
function ease(x:number){return x*x*(3-2*x)}
// Whatever runs for the first time is slow, and the first pose of a ride stood still for a tenth of a second in full view. So the
// first pair of a page stands once here, behind the loading screen, at a moment no ride ever has, and is put back as it was.
let stood=false
function firstTime(root:T.Object3D,pose:(s:Float32Array,clock:number)=>void){
 if(stood)return;stood=true
 const was:[T.Object3D,T.Matrix4,T.Vector3,T.Quaternion,T.Vector3,boolean][]=[];root.traverse(o=>was.push([o,o.matrix.clone(),o.position.clone(),o.quaternion.clone(),o.scale.clone(),o.visible]))
 const s=new Float32Array(64);s[19]=-1;for(const clock of [-999,-990])pose(s,clock)
 for(const [o,m,p,q,k,v] of was){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(k);o.matrix.copy(m);o.visible=v}
}
// The wind of this place at a moment of the ride, over the course, and a breath of its own when it is still.
function breeze(c:Course){
 const now=weather(),w=conditionsOf(c)
 return (t:number)=>{weatherAt(w,t,now);const g=now.gust*.8;return [g*sin(now.heading+.25*sin(t*.7))+.30*sin(.41*t)+.22*sin(1.13*t+2),g*cos(now.heading+.25*sin(t*.7))+.30*sin(.33*t+1)+.20*sin(.97*t)] as const}
}
// How he carries his tail by habit, under what he feels.
// In a turn it weighs a third more and hangs outwards by as much as he leans in, 19 degrees at a
// tight one. A tail that is carried high all the same stood out sideways like a flag in the wind, with its
// ends above the dock (99 degrees out, 23 now): there the weight takes it down, and the bend of the back does not throw it.
// From 26 on he carries it higher than either his own way or the stride alone would have it, by half of the smaller one: with
// the larger of the two every tail stood alike in the canter, and with both a flag stood level behind him.
const higher=(a:number,b:number)=>Math.max(a,b)+.5*Math.min(a,b)*(1-Math.max(a,b))
function carriedTail(mood:Readonly<Mood>,own:number,bend:number,pull:number,revision:number){
 const heavy=bend?ease(clip(Math.abs(pull)/.28)):0;if(!own&&!heavy)return mood
 return {swish:mood.swish,open:mood.open,still:mood.still*(1-heavy),lay:.22*heavy*bend,flag:(1-.75*heavy)*(own?revision<26?Math.max(mood.flag,own*(1-mood.clamp)):own>0?higher(mood.flag,own*(1-mood.clamp)):mood.flag*(1+own):mood.flag),clamp:own?Math.max(mood.clamp,-own*(1-mood.flag)):mood.clamp}
}
// The ribs about the line of the vertebrae, share of the whole: the belly swings below it.
function swungInto(m:T.Matrix4,{rise,side,roll,yaw,tilt}:Ribs,share:number){
 m.makeRotationFromEuler(_pe.set(share*roll,share*yaw,share*tilt,'XYZ'))
 _pv.set(-.02,1.46,0).applyMatrix4(m)
 return m.setPosition(-.02-_pv.x,1.46-_pv.y+share*rise,-_pv.z+share*side)
}
// The hoof stands up on the forward edge of its toe, as breakover in hoof.ts does it.
function tipOver(sole:T.Matrix4,angle:number){
 _pm.makeRotationZ(-angle)
 _pm.setPosition(bearingToe*(1-cos(angle)),bearingToe*sin(angle),0);sole.multiply(_pm)
}
