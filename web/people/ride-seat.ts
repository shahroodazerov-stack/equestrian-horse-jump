// The seat as numbers: how far pelvis, chest and head lean, how high the rider is over the
// leather, how much the hands give and how deep the heel is, for every gait and through
// a jump. ride-pose.ts makes a body of it. Angles in radians, forward is above nought.
//
// Sources for the leans: elite riders over 1.20 m have the trunk 15 degrees in front of
// the vertical in the approach, 56 in the air and 23 on landing, with 117, 80 and 135
// degrees between trunk and thigh. In the canter between fences it is 10 to 20.
import {clip,mix} from '../mesh'
import {ramp} from '../grip'
import type {Gaits} from '../horse/gait-trunk'
import type {Light} from './ride-light'
const {sin,cos,PI}=Math,rad=PI/180

// A smooth line through a table of [place, value]. It never swings past a value.
export function curve(keys:readonly (readonly [number,number])[]){
 const n=keys.length,x=keys.map(k=>k[0]),y=keys.map(k=>k[1]),step=x.slice(1).map((v,i)=>(y[i+1]-y[i])/(v-x[i]))
 const slope=y.map((_,i)=>{
  if(!i||i===n-1||step[i-1]*step[i]<=0)return 0
  const a=x[i]-x[i-1],b=x[i+1]-x[i]
  return 3*(a+b)/((2*b+a)/step[i-1]+(b+2*a)/step[i])
 })
 return (t:number)=>{
  if(t<=x[0])return y[0]
  if(t>=x[n-1])return y[n-1]
  let i=0;while(t>x[i+1])i++
  const h=x[i+1]-x[i],u=(t-x[i])/h,v=u*u*(3-2*u)
  return y[i]*(1-v)+y[i+1]*v+h*u*(1-u)*(slope[i]*(1-u)-slope[i+1]*u)
 }
}

// ---- The jump --------------------------------------------------------------------
// Place 0 is the push, 1 the first forefoot on the ground. After that the same clock goes
// on, so that every line runs through the landing without a corner.
const LAND=.9 // seconds from 1 to 2
const lean=curve([[0,20],[.08,25],[.20,40],[.32,51],[.45,56],[.58,55],[.72,49],[.86,38],[1,27],[1.09,23],[1.20,22],[1.34,23],[1.62,17]])
// Hip over its place on the leather, in millimetres.
const lift=curve([[0,16],[.12,34],[.28,74],[.45,94],[.62,95],[.80,84],[1,64],[1.10,46],[1.24,22],[1.40,12],[1.62,14]])
const back=curve([[0,0],[.14,8],[.34,-22],[.55,-42],[.80,-40],[1,-26],[1.2,-6],[1.4,0]])
// The hand on its way along the neck, and the leather it lets through.
const give=curve([[0,.05],[.07,.24],[.16,.60],[.28,.88],[.42,1],[.62,1],[.80,.92],[1,.72],[1.12,.50],[1.34,.13],[1.55,0]])
// While the horse goes up its neck comes to the hands. Later they follow the mouth down.
const low=curve([[.04,0],[.17,.9],[.45,1],[1,1],[1.3,0]])
const slack=curve([[0,0],[.12,.35],[.30,1],[.60,1],[.85,.55],[1,.45],[1.12,.8],[1.3,.45],[1.55,0]])
// Over the big ones the shoulders come down to the mane and the hips go up and back over the saddle: the photographs of
// 1.50 m and more show 62 to 75 degrees where the mean of all of them is 56. In degrees, and in millimetres.
const FAR={lean:12,lift:40,back:-44},top=curve([[.08,0],[.30,.85],[.44,1],[.60,.92],[.80,.45],[1,0]])
// While the neck stands steeply in front of him the hands go up it, and not to his own chin. They go with the forehand, which
// leaves the ground long before the hind legs have pushed: by the time of the flight itself, and not of the fold.
const climb=curve([[0,0],[.10,.38],[.20,1.05],[.31,1.45],[.46,.95],[.61,.45],[.82,.30],[.98,0]])
// The lower leg swings forward as the horse comes down.
const swing=curve([[.38,0],[.72,1],[1,1],[1.12,.6],[1.32,0]])
const heel=curve([[0,12],[.12,17],[.30,12],[.60,11],[.85,14],[1,19],[1.08,23],[1.24,17],[1.5,12]])

// ---- The gaits -------------------------------------------------------------------
// Across the country the seat is out of the saddle and the back nearly level.
const LEAN={stand:.045,trot:.115,canter:.21,gallop:.33},LEVEL=.235,CROUCH=.19
// Lags in radians of the stride: pelvis first, then chest, then head.
const ROUND=.035
const LAG={pelvis:1.5,chest:1.9,head:1.15}

export type Riding={
 mode:number,phase:number,gaits:Gaits
 active:number,carriage:number,loaded:number   // weights of the moving horse, of the canter and of its feet on the ground
 pitch:number,rocking:number,bob:number,sway:number
 air:boolean,arc:number,since:number           // since the last landing, in seconds
 ready:number,size:number                      // prepared for the take-off, and how big the jump is, 0 to 1
 deep:number,long:number                       // how it went, see jump-form.ts
 race?:number                                  // from version 25 on: how much he crouches at the gallop across the country
 light?:number                                 // from version 27 on, across the country: 1 stands in the stirrups, 0 sits down in the saddle
 fold?:number                                  // from version 25 on: how far the rider himself folds, 1 is all the way
 half?:Light                                   // from version 26 on: how far he stands between the fences
 far?:number                                   // seen from outside: how far he goes with a horse that uses itself over a big fence, 0 to 1
 fly?:number                                  // the time of the flight itself, 0 to 1; without it the clock of the fold
}
export type Seat={pelvis:number,chest:number,head:number,lift:number,ahead:number,give:number,catch:number,low:number,slack:number,heel:number,base:number,above:number,shin:number,along:number}
export function seatOf(r:Riding):Seat{
 const {mode,phase,gaits,active,carriage,loaded,pitch,rocking,bob,sway,air,arc,since,ready,size,race=0,light=1,far=0,fly=arc}=r
 const dress=mode===1,{walk,trot,canter,gallop}=gaits,level=mode===2?(.35*canter+.65*gallop)*light:0,out=gallop*(.3+.7*light)
 // The saddle rocks once in a canter stride and twice in the walk, see gait-trunk.ts.
 const rock=(lag:number)=>carriage*(.070+.045*gallop)*cos(phase-.754+.45*gallop-lag)
 const step=(lag:number)=>loaded*walk*.062*cos(2*phase-.82-lag)
 const post=loaded*trot*sin(phase),slope=.24*(pitch-(dress?0:rocking))
 if(dress){
  // Long leathers, upright, the loin takes the swing.
  const upright=-.045+.06*sway*active+slope
  return {pelvis:-(upright+.5*rock(.2)+.4*step(.2)),chest:-(upright-.12*rock(.7)),head:0,lift:-.14*bob,ahead:.012*carriage*cos(phase-3.04),give:0,catch:0,low:0,slack:0,heel:.085,base:-upright,above:0,shin:0,along:0}
 }
 const base=LEAN.stand+LEAN.trot*trot+LEAN.canter*canter+LEAN.gallop*gallop+LEVEL*level+CROUCH*race+.055*ready*(1-.6*level)-slope
 // The leading forefoot takes the weight at .62 of the stride: ankles and knees give.
 const fall=carriage*(.5+.5*cos(phase-2*PI*.62))
 // The pelvis stands a little steeper than the chest, so that the loin is long and flat.
 let pelvis=base-ROUND-.03*post-1.05*rock(LAG.pelvis)-.6*step(.3),chest=base+ROUND-.03*post-.1*rock(LAG.chest)-.15*step(.8)
 let head=.07*rock(LAG.head)
 // Close to the leather, never through it.
 const off=.045*trot*loaded+.045*post+.016*carriage+.074*out+.004*level+.020*race-.4*bob
 let high=.5*(off+Math.sqrt(off*off+.000144))-.006
 // Without the waves of the stride: where the hands find their place.
 const stand=LEAN.stand+LEAN.trot*trot+LEAN.canter*canter+LEAN.gallop*gallop+LEVEL*level+CROUCH*race+(r.half?r.half.up*r.half.lean*canter:0),above=.045*trot+.016*canter+.074*out+.004*level+(r.half?r.half.up*r.half.gap*canter:0)
 let ahead=.030*(post+trot*loaded)-.030*carriage*(1+.6*gallop)*cos(phase-3.6)-.012*gallop-.004*level-.045*race,hand=0,prop=0,down=0,loose=0,shin=0,along=0,sole=(8+3*trot+5*canter+gallop)*rad+.075*fall-.03*post
 if(r.half){
  // His hips stay in the world and the horse comes up to them: the gap is what the back of the horse
  // has fallen. As it comes up he folds and gives way backwards, as it falls he opens, and so
  // the helmet stays where it is. Hip, loin and shoulders do it one after the other.
  const {up,lean,gap,hinge,loin,back}=r.half,u=up*canter,on=u*active,high_=1.15*Math.tanh(bob/.115),late=carriage*cos(phase-5.35)
  const open=.115*hinge*(.62*high_+.38*late),rounded=high+gap+.006*carriage-.41*bob-.018*(1-loin)*high_
  pelvis+=on*(lean+open+.6*rock(LAG.pelvis)-.02);chest+=on*(lean+(1-loin)*open+.03*(1-u))
  high=mix(high,.5*(rounded+Math.sqrt(rounded*rounded+.0001)),clip(on));ahead+=on*(-.056-back-.13*lean-.024*hinge*high_-.011*late)
  // The heel under the hip and not behind it: the lower leg hangs at the girth.
  shin+=.36*on;sole+=on*(.07-.05*high_);head+=on*(-.30*lean-.35*(1-loin)*open)
 }
 const go=(q:number,w:number)=>{
  if(w<=0)return
  // The curve knows how a good rider folds. From version 25 on this one does it himself: without
  // his weight nothing is left of the curve but what the horse does to a body that sits.
  const much=mix(.74,1,size),own=r.fold===undefined?1:mix(.72,1,clip(r.fold))
  const leanAt=(t:number)=>r.fold===undefined?rad*(15+(lean(t)-15)*(lean(t)>15?much:1)):rad*(15+(Math.min(lean(t),23)-15+33*Math.max(-.2,r.fold))*much)
  // Too close: thrown forward. Too far: the body stays behind and the hands slip on.
  const early=ramp(q,.02,.22)*(1-ramp(q,.45,.80)),form=early*(.13*r.deep-.22*r.long)
  const over=far*(.35+.65*size)*clip(r.fold??1)**2*(1-r.long)
  pelvis=mix(pelvis,leanAt(q)-ROUND+.7*form+rad*FAR.lean*over*top(q),w);chest=mix(chest,leanAt(q-.035)+ROUND+form+rad*FAR.lean*over*top(q-.03),w)
  head*=1-w;high=mix(high,.001*lift(q)*mix(.8,1,size)*own-.02*early*r.long+.001*FAR.lift*over*top(q),w)
  ahead=mix(ahead,.001*(back(q)+FAR.back*over*top(q))+.03*early*(r.deep-r.long),w)
  hand=mix(hand,give(q)*mix(.8,1,size),w);prop+=w*early*r.deep;down=mix(down,low(q),w);loose=mix(loose,slack(q),w);along*=1-w;shin=mix(shin,swing(q)*Math.tanh(Math.max(0,-pitch)*3),w);sole=mix(sole,heel(q)*rad,w)
 }
 // Out of the last landing first, then into this jump.
 const after=1+since/LAND
 if(after<1.63)go(after,1-ramp(after,1.14,1.62))
 if(air)go(arc,ramp(arc,0,.22))
 if(air&&far){along=far*size*(1-r.long)*climb(fly);hand=1-(1-hand)*(1-clip(.75*along))}
 return {pelvis,chest,head,lift:high,ahead,give:hand,catch:prop,low:down,slack:loose,heel:sole,base:stand,above,shin,along}
}
