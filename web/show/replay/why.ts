// Why a fence went as it did. The simulation adds up the trouble of a take-off
// from seven parts and lets the hind legs hang by that much (launch in
// sim/ride.cpp). The same sum is taken apart here, so the reason in the picture
// is the one that really cost the rail. Rides from revision 22 on name the
// cause themselves, and then theirs counts.
import {small,tr} from '../../../content/text'
import type {Course} from '../../../content/courses'
import type {Cause} from '../../../content/ride-events'
import {reason,type Why as Reason} from '../facts'
import type {Jump} from '../moments'
import type {At,Effort,Stock} from './stock'
export type Part='distance'|'aid'|'balance'|'line'|'angle'|'slow'
export function parts(j:Jump,width:number):Record<Part,number>{
 return {distance:1.46*Math.max(0,-j.spot-.09),aid:.96*Math.max(0,.52-j.aid),balance:.66*(1-j.balance),
  line:.42*Math.abs(j.offset)/width,angle:1.32*(1-Math.cos(j.angle*Math.PI/180)),slow:.16*Math.max(0,5.6-j.speed)}
}
// The largest part, and how far it stands above the next one.
export function largest(j:Jump,width:number){
 const [a,b]=Object.entries(parts(j,width)).sort((p,q)=>q[1]-p[1]) as [Part,number][]
 return {part:a[0],share:a[1],clear:a[1]-b[1]}
}
export type Call='deep'|'right'|'long'
export type Study={
 gate:number,effort:Effort
 // Metres from the hind feet to the front rail, the same at the ideal spot, the
 // difference (below 0 too close), and both places on the ground.
 take?:{at:At,ideal:At,metres:number,best:number,off:number,call:Call}
 // The highest point of the body, its tick, and metres behind (+) or in front
 // (−) of the middle of the fence.
 apex?:{at:At,tick:number,past:number}
 // The hoof that touched, or came closest: its tick, its place, metres above the
 // rail (below 0 it touched).
 hoof?:{at:At,tick:number,limb:number,plane:number,air:number,touched:boolean,down:boolean}
 why:Why,say:Said[]
}
// A sentence comes when the picture shows what it says: at the take-off, on the
// way up, or when the hoof is at the rail.
export type Said={when:'before'|'lift'|'air'|'rail',text:string}
export type Why=Part|'turn'|Exclude<Cause,'distance'|'aid'|'balance'|'line'|'slow'|'none'>|'stop'|'none'
export const limbs=[()=>tr`Left hind`,()=>tr`Left fore`,()=>tr`Right hind`,()=>tr`Right fore`]
const near=.1 // metres: a take-off this close to the ideal one was right
const seenFar=.3 // and from here on everybody sees that it was not
function causeOf(j:Jump,width:number,trouble:boolean):Why{
 const told=j.report?.cause
 if(told&&told!=='none')return told==='balance'&&j.radius<13&&Math.abs(j.turn)>60?'turn':told
 if(!trouble)return 'none'
 // The two voices beside the ring have their own words for it. They agree.
 const r=reason(j,false),big=largest(j,width)
 if(big.share<.05)return 'none'
 // A bend of seventeen degrees between two fences is no turn, however short it is.
 if(big.part==='balance'&&(r==='turn'&&Math.abs(j.turn)>35||j.radius<13&&Math.abs(j.turn)>60))return 'turn'
 return big.part
}
export function study(c:Course,film:Stock,effort:Effort):Study{
 const g=c.g[effort.gate],j=effort.jump,s:Study={gate:effort.gate,effort,why:'none',say:[]}
 const along=(p:At)=>(p[0]-g.p[0])*g.d[0]+(-p[2]-g.p[1])*g.d[1]
 if(!j){s.why='stop';s.say=words(s,j);return s}
 if(effort.print){
  const yaw=film.yaw(effort.lift),off=j.report?.off??j.spot,at=effort.print,metres=j.report?.takeOff??-along(at)
  s.take={at,ideal:[at[0]+Math.sin(yaw)*off,at[1],at[2]-Math.cos(yaw)*off],metres,best:metres-off,off,
   call:j.report?.call??(off<-near?'deep':off>near?'long':'right')}
 }
 let top=effort.lift
 for(let t=effort.lift;t<=effort.down;t++)if(film.body(t)[1]>film.body(top)[1])top=t
 s.apex={at:film.body(top),tick:top,past:along(film.body(top))-g.l/2}
 const touch=effort.touches.find(t=>t.down)??[...effort.touches].sort((a,b)=>b.depth-a.depth)[0]
 if(touch)s.hoof={at:film.hoof(touch.tick,touch.limb),tick:touch.tick,limb:touch.limb,plane:touch.plane,air:-touch.depth,touched:true,down:touch.down}
 else if(j.leg>=0&&j.air<9){
  // The tick in which that hoof goes over that rail.
  const line=j.plane?g.l:0
  for(let t=effort.lift+1;t<=effort.down;t++)if(along(film.hoof(t,j.leg))>=line){s.hoof={at:film.hoof(t,j.leg),tick:t,limb:j.leg,plane:j.plane,air:j.air,touched:false,down:false};break}
 }
 s.why=causeOf(j,g.w,j.touched||j.wet)
 s.say=words(s,j);return s
}
// The same reason as the two at the microphone call it. A horse that slipped or did not
// trust the fence has no word there. But a take-off that stands in red in the picture is
// said, or the voice would find nothing wrong with it.
export function spokenWhy(s:Study):Reason|undefined{
 const far=s.take&&Math.abs(s.take.off)>=seenFar&&s.take.call!=='right'?s.take.call:undefined
 if(s.why==='distance')return s.take?.call==='right'?undefined:s.take?.call
 return ({aid:'early',angle:'line',impulsion:'slow',heat:'fast',turn:'turn',balance:'balance',line:'line',slow:'slow',fast:'fast',tired:'tired',sight:'sight',rider:'rider'} as Partial<Record<Why,Reason>>)[s.why]??far
}
const m=(n:number)=>Math.abs(n).toFixed(Math.abs(n)<.995?2:1),pc=(n:number)=>Math.round(100*n),cm=(n:number)=>Math.max(1,Math.round(Math.abs(n)*100))
type Facts={s:Study,j:Jump}
// The sentence is built from three rows: where the horse left the ground, what was
// wrong, and what became of it. In each the first row whose question is
// answered with yes gives its words. A row without words says nothing.
type Row=[when:(f:Facts)=>boolean,text:(f:Facts)=>string]
const always=()=>true
export const spotWords:Row[]=[
 [f=>f.s.take?.call==='deep',f=>tr`${m(f.s.take!.off)} m too close.`],
 [f=>f.s.take?.call==='long',f=>tr`${m(f.s.take!.off)} m too far off.`],
 // A touched rail with nothing wrong before it: at least that is said.
 [f=>!!f.s.hoof?.touched&&f.s.take?.call==='right'&&!causeWords[f.s.why]?.(f),()=>tr`Distance right.`],
 [always,()=>'']
]
export const causeWords:Partial<Record<Why,(f:Facts)=>string>>={
 distance:f=>f.s.apex&&f.s.apex.past>.12?tr`Highest point ${m(f.s.apex.past)} m behind the fence.`:f.s.apex&&f.s.apex.past<-.12?tr`Highest point ${m(f.s.apex.past)} m in front of the fence.`:'',
 aid:f=>f.s.take?.call==='right'&&f.j.aid<.86?tr`Asked ${(1.02-f.j.aid).toFixed(1)} s before take-off.`:tr`Asked too soon.`,
 turn:f=>tr`${pc(f.j.balance)}% balance after a turn of ${f.j.radius.toFixed(0)} m.`,
 balance:f=>tr`${pc(f.j.balance)}% balance at take-off.`,
 line:f=>tr`${m(f.j.offset)} m off the middle.`,
 angle:f=>tr`${Math.round(f.j.angle)}° off straight.`,
 slow:f=>tr`Too slow, ${Math.round(f.j.speed*60)} m/min.`,
 fast:f=>tr`Too fast, ${Math.round(f.j.speed*60)} m/min.`,
 impulsion:()=>tr`No power at take-off.`,
 tired:()=>tr`Tired at take-off.`,
 ground:()=>tr`The ground slipped at take-off.`,
 height:()=>tr`High for this horse.`,
 sight:()=>tr`Looking at something else.`,
 trust:()=>tr`Did not trust the fence.`,
 rider:()=>tr`The rider was behind.`,
 heat:()=>tr`Pulled to the fence.`,
 // With a take-off that was not right the row above has said enough.
 touch:f=>f.s.take&&f.s.take.call!=='right'?'':tr`Ridden right. A leg trailed.`
}
export const endWords:Row[]=[
 [f=>f.j.wet,()=>tr`Foot in the water.`],
 [f=>!!f.s.hoof?.down,f=>tr`${limbs[f.s.hoof!.limb]()}, ${cm(f.s.hoof!.air)} cm too low. The ${rail(f)} fell.`],
 [f=>!!f.s.hoof?.touched&&solid(f),f=>tr`${limbs[f.s.hoof!.limb]()} touched it.`],
 [f=>!!f.s.hoof?.touched,f=>tr`${limbs[f.s.hoof!.limb]()} on the ${rail(f)}. It stayed up.`],
 [f=>!!f.s.hoof&&f.s.hoof.air<.1&&solid(f),f=>tr`${cm(f.s.hoof!.air)} cm to spare, ${small(limbs[f.s.hoof!.limb]())}.`],
 [f=>!!f.s.hoof&&f.s.hoof.air<.1,f=>tr`${cm(f.s.hoof!.air)} cm to spare over the ${rail(f)}, ${small(limbs[f.s.hoof!.limb]())}.`],
 [f=>!!f.s.hoof&&f.j.kind==='oxer',f=>tr`${cm(f.s.hoof!.air)} cm to spare over the ${rail(f)}.`],
 // A wall or a plank has no rail to clear.
 [f=>!!f.s.hoof,f=>tr`${cm(f.s.hoof!.air)} cm to spare.`],
 [always,()=>'']
]
// The fences of open country are built to stay.
const solid=(f:Facts)=>f.j.kind!=='oxer'&&f.j.kind!=='vertical'
const rail=(f:Facts)=>f.j.kind!=='oxer'?tr`rail`:f.s.hoof!.plane?tr`back rail`:tr`front rail`
// The reason in a few words, for the label at the top: it is read in the time of one stride.
export function brief(d:{study:Study,kind:string,say:Said[]}):string{
 const {take,why,effort:{jump}}=d.study,bad=take&&take.call!=='right'&&!['turn','bold','last','lost'].includes(d.kind)
 if(bad&&(why==='distance'||Math.abs(take.off)>=seenFar))return take.call==='deep'?tr`Took off too close`:tr`Took off too far away`
 const text=jump&&d.kind==='rail'&&causeWords[why]?.({s:d.study,j:jump})||d.say[0]?.text||''
 return text.replace(/\.$/,'')
}
// Why the horse stopped, as the run notes it at that moment, or as the ride says it.
export const stopWords:Record<string,()=>string>={
 pace:()=>tr`Too slow.`,
 line:()=>tr`Too far off the middle.`,
 angle:()=>tr`At an angle.`,
 request:()=>tr`Nobody asked.`,
 none:()=>tr`Stopped.`
}
function words(s:Study,j:Jump|undefined):Said[]{
 if(!j){const t=s.effort.stop;return [{when:'lift',text:(stopWords[t?.why??'none']??stopWords.none)()}]}
 const f={s,j},first=(rows:Row[])=>rows.find(([when])=>when(f))![1](f)
 return ([{when:'lift',text:first(spotWords)},{when:'air',text:causeWords[s.why]?.(f)??''},{when:'rail',text:first(endWords)}] as Said[]).filter(q=>q.text)
}
