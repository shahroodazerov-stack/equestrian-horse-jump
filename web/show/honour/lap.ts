// The lap of honour belongs to the player: he has the reins, the others go with him, and
// the stand answers when he greets it. The horse knows the way round and stays at the
// canter by himself, so whoever does nothing is carried round as well. Nobody can ride
// into anything: near a fence or the boards the horse takes his own way again.
import type {Course} from '../../../content/courses'
import {free,open} from '../ground'
import type {At} from '../replay/stock'
import {carriage} from '../../view/tv'
import {along,type Lane} from './place'
const {sin,cos,abs,min,max}=Math
// How far he may ride beside the way, how fast he gets there with the whole rein, how much
// free ground a horse wants there, how far ahead he looks for it, and how many metres he
// comes across for each metre that he goes on. In a bend he stays nearer to it. In metres.
const strays=2.8,drifts=1.4,wants=2.6,sees=22,slants=.2,bends=.3,close=.8,narrow=2
// Seconds until the horse has answered a rein: the hand gives again so much earlier, or he
// swings out of every bend, most of all when he strikes off in one. And how many seconds
// ahead of that he looks along his way.
const answers=.4,looks=.6
// And beside others he looks further ahead, so that he goes straighter.
const steady=.85
export class Reins{
 // Metres to the right of the way on which he wants to be.
 aside=0
 // How fast he turns, and where he looked on the last tick.
 private spin=0
 private was?:number
 constructor(private readonly course:Course,private readonly lane:Lane){}
 private spot(d:number,aside:number){const {p,yaw}=along(this.lane.way,d);return [p[0]+aside*cos(yaw),p[1]-aside*sin(yaw)] as const}
 // How far out on this side he may be now, so that he is back wherever something stands.
 private room(at:number,side:number){
  let most:number=strays
  for(let d=0;d<=sees;d+=2){
   // Between two hedges there is no choice.
   const own=this.spot(at+d,0);if(d<14&&free(this.course,own[0],own[1])<narrow)return 0
   const from=along(this.lane.way,at+d-2).yaw,to=along(this.lane.way,at+d+4).yaw,end=abs(sin(to-from))>bends?close:strays
   let far=0;while(far<end){const p=this.spot(at+d,side*(far+.4));if(free(this.course,p[0],p[1])<wants)break;far+=.4}
   most=min(most,far+slants*max(0,d-4))
  }
  return most
 }
 // The turn for this tick, for what the hands ask, from -1 to 1. At the end of the lap each has a place
 // of his own beside the others, `hold` metres to the right of the way, and the ground there is known to be free.
 turn(at:number,s:Float32Array,ask:number,dt=1/120,hold?:number){
  if(hold!==undefined)this.aside=hold
  else{
   if(abs(ask)>.05)this.aside+=ask*drifts*dt
   const side=this.aside<0?-1:1,out=min(abs(this.aside),max(abs(this.aside)-2*drifts*dt,this.room(at,side)));this.aside=side*out
  }
  this.spin+=((s[3]-(this.was??s[3]))/dt-this.spin)*.1;this.was=s[3]
  // From the place and the look that he has by the time the rein is answered.
  const v=max(1,s[4]),d=max(2,v*(hold===undefined?looks:steady)),on=v*answers,yaw=s[3]+this.spin*answers,mid=(yaw+s[3])/2,p=this.spot(at+on+d,this.aside),x=p[0]-s[1]-on*sin(mid),y=p[1]-s[2]-on*cos(mid)
  const off=Math.atan2(x,y)-yaw,k=cos(off)<0?Math.sign(sin(off)):2*sin(off)/max(d,Math.hypot(x,y))*v/min(1.21,5.95/v)
  return max(-1,min(1,k))
 }
 // The most pace for this tick. Before a bend he takes himself back, whatever the hands ask for,
 // and goes on again when he is out of it.
 most(at:number){
  const from=along(this.lane.way,at+1).yaw,turn=max(...[-5,6,10,14].map(d=>abs(sin(along(this.lane.way,max(0,at+d)).yaw-from))))
  return .5-2.1*turn
 }
}
// Seconds the lens has him from the front when he greets the stand, how long he is at it (`stand` in
// web/people/ride-moments.ts), and how long the next time has to wait.
export const greets=2.9,cheers=3.7,rests=4
// Where that lens goes along: metres ahead of him on his way, and in from it. The stand has to rise
// behind him, so it is as far inside as the fences let it for as long as the picture lasts. Nothing
// where there is no room for it: then the lens stays behind his shoulder.
const front=[[5.4,3.3],[5.9,2.6],[4.8,2.6],[6.2,1.9],[5.2,1.4],[6.6,1.1]] as const
export type Hail=readonly [ahead:number,inside:number]
export function hailing(c:Course,lane:Lane,at:number,pace=6.4):Hail|undefined{
 const spot=(d:number,[ahead,inside]:Hail)=>{const {p,yaw}=along(lane.way,d+ahead);return [p[0]-inside*cos(yaw),p[1]+inside*sin(yaw)] as const}
 for(const k of front){
  let fine=true
  for(let d=0;fine&&d<=greets*pace+1;d+=1){
   const [x,v]=spot(at+d,k),{p}=along(lane.way,at+d);fine=free(c,x,v)>.55&&open(c,[x,1.5,-v],[p[0],2,-p[1]])>.1
  }
  if(fine)return k
 }
}
// The picture: from below his boots, so that the arm stands against the stand.
export function hail(lane:Lane,at:number,s:Float32Array,[ahead,inside]:Hail,slim:boolean):{at:At,to:At,fov:number,open:number}{
 const {p,yaw}=along(lane.way,at+ahead),eye:At=[p[0]-inside*cos(yaw),1.25,-(p[1]+inside*sin(yaw))],to:At=[s[1]-.2*sin(s[3]),1.86,-(s[2]-.2*cos(s[3]))]
 return {at:eye,to,fov:2*Math.atan((slim?1.7:1.42)/Math.hypot(eye[0]-to[0],eye[1]-to[1],eye[2]-to[2]))*180/Math.PI,open:.012}
}
// How many seconds the ride takes on so many metres.
export const rides=(metres:number)=>min(44,metres/5.7)
// --- The lens of the lap --------------------------------------------------------------
// Over the shoulder of the player, a little inside, so that the stand rises on the other
// side of him and he sees where he rides. It goes round after him with some weight, and
// not up and down with every stride. In a bend it looks where he is going. Metres behind,
// inside and up, and the place it looks at.
const lens={back:2.75,inside:1.05,high:2.5,ahead:11,out:4.6,up:2.35,wide:52}
export function shoulder(){
 const x=carriage(),y=carriage(),turn=carriage();let yaw=0
 return (s:Float32Array,dt:number,cut:boolean,slim:boolean):{at:At,to:At,fov:number,open:number}=>{
  // Always the short way round, however often he has been round the ring.
  yaw=cut?s[3]:yaw+Math.atan2(sin(s[3]-yaw),cos(s[3]-yaw))
  const a=turn.to(yaw,dt,3.4,cut,false),u=x.to(s[1],dt,9,cut),v=y.to(s[2],dt,9,cut),p=(ahead:number,out:number,up:number):At=>[u+sin(a)*ahead+cos(a)*out,up,-(v+cos(a)*ahead-sin(a)*out)]
  return {at:p(-lens.back,-lens.inside,lens.high),to:p(lens.ahead,lens.out+max(-6,min(2,16*(yaw-a))),lens.up),fov:slim?64:lens.wide,open:.004}
 }
}
