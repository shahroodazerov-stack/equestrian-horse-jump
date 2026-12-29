// Local counter-rotation keeps the bearing edge pointing along the
// heading at touchdown. Update at the riding clock, even on skipped
// frames. Let the unloaded leg realign over the next 100 ms.
// stood: ticks since each foot touched, -1 while it is off the ground (horse/touchdown.ts).
// x, v: where each foot is ahead of him and how far it came in the last tick. turns: by how much too hard it was turned round in each of the last ticks.
// on, last: metres by which it is carried on, now and a tick ago (carried).
export type Plant={angle:number[],before:number[],release:number[],stood:number[],x:number[],v:number[],turns:number[][],on:number[],last:number[],down:number,high:number[],way:number[],past:Path[],touch:(Touch|undefined)[],
 up:number[],upped:number[],pace:number[],off:number[],left:number[],
 gait:number,since:number,stands:boolean[],aloft:boolean[],held:number[],was:number[]}
// How a hoof came to the ground, for touchdown.ts: how far it went over the ground in the tick of the touch and in the one before, and where it was a tick and two ticks
// before the touch, ahead of him and above its print.
export type Touch={gone:number,before:number,near:Path,far:Path}
export type Path={x:number,high:number}
export type Shoes=number[]&{stood?:number[],on?:number[],touch?:(Touch|undefined)[],up?:number[],left?:number[]}
// The riding core moves a foot through the air as it likes: at a gallop it drags it on behind him with the ground for some ticks after it has left it, and stops it dead in
// the next, by ten metres a second. No leg does that. Whatever is harder than SOFT in one tick is spread over the next ones: the foot goes on the way that
// it was going, comes round and is back on the path of the core after LONG ticks. A foot that touches or stands is left alone, and so are all
// four in the air, and the forefeet until he has landed on both of them: their way is that of jump/flight.ts and jump/landing.ts.
// down: ticks since he was last in the air.
const SOFT=.015,LONG=10,FAR=.16,BOTH=9
export const carried=(turns:readonly number[])=>{let on=0;turns.forEach((a,k)=>on-=a*(k+1)*(1-(k+1)/LONG)**2);return Math.max(-FAR,Math.min(FAR,on))}
export const tooHard=(a:number)=>Math.abs(a)>SOFT?a-Math.sign(a)*SOFT:0
export function newPlant():Plant{
 return {angle:[0,0,0,0],before:[0,0,0,0],release:[0,0,0,0],stood:[9,9,9,9],x:[],v:[0,0,0,0],turns:[[],[],[],[]],on:[0,0,0,0],last:[0,0,0,0],down:99,high:[0,0,0,0],way:[0,0,0,0],past:[],touch:[],up:[0,0,0,0],upped:[0,0,0,0],pace:[0,0,0,0],off:[0,0,0,0],left:[99,99,99,99],gait:0,since:99,stands:[false,false,false,false],aloft:[false,false,false,false],held:[0,0,0,0],was:[0,0,0,0]}
}
// up, upped: metres that a hoof is higher than the core has it, now and a tick ago, pace: how fast the picture lifts it, off: ticks since it left the ground.
// The core lifts a foot for six ticks and then takes up the path of its swing, which begins lower: in 126 of 127 steps of a walk the hoof came up by six centimetres, sank by one or two
// and rose again. Here it goes on up, slower and slower, until that path has come up to it.
const BEGINS=8,SINKS=16,CLIMBS=.0012,NEAR=.002
// At a walk that lift is a snatch: twice as fast as the swing goes on. There he peels the foot off the ground, and it comes up by LIFTS a tick at the most.
// In the other gaits it is thrown up, but it still has to be set going: PULLS is what it can win in a tick. In a short stride of four a second it left the ground at three metres a second.
// WELLUP: from that height on it has had its dip. In such a stride it is on its way down again after sixteen ticks, and was kept up by fourteen centimetres and then let fall.
// FALLS: a dip goes down by six millimetres in a tick at the most. One that sinks faster is being set down: a horse who turns on the spot or goes backwards has his hoof on the ground
// again after thirteen ticks, and it was still held up by seven centimetres then.
const LIFTS=.0078,PULLS=.012,WELLUP=.11,FALLS=.008
export function lifted(p:Plant,i:number,on:boolean,flies:boolean,high:number,was:number,walks=false,early=false,slow=walks){
 p.upped[i]=p.up[i];p.left[i]=on?0:Math.min(99,p.left[i]+1);p.off[i]=on?0:!walks&&high>WELLUP||slow&&!on&&was-high>FALLS?Math.max(SINKS,p.off[i]+1):p.off[i]+1
 if(on)p.up[i]=p.pace[i]=0
 else{
  const rest=was+p.up[i],over=rest+Math.max(early?0:CLIMBS,.5*p.pace[i])-high,most=walks?LIFTS:Math.max(0,p.pace[i])+PULLS,snatched=high-rest-most
  p.up[i]=!flies&&snatched>0&&(walks?p.off[i]<SINKS:p.up[i]<=0)?-high+rest+most:flies||p.up[i]<-NEAR&&over<0||!early&&(p.off[i]>=SINKS||p.off[i]>BEGINS&&p.up[i]<=2*NEAR)?.75*p.up[i]:p.off[i]<4?0:(over+Math.hypot(over,NEAR))/2
  // At a walk or a halt what it was held back by it makes up for no faster than one lifts a foot there: a horse who said no and stopped with his hind feet in the
  // air had them up by 40 cm in seven hundredths of a second. Mostly the core's hoof is on its way down again before they meet.
  if(slow&&!flies&&p.up[i]<0&&high+p.up[i]>rest)p.up[i]=Math.max(-high,Math.min(p.up[i],rest+PULLS-high))
  p.pace[i]=high+p.up[i]-rest
 }
}
// gait, since: which one he goes in and for how many ticks. stands: a hoof that is down in the picture while the core has it in the air. held, was: metres by which a hoof is ahead
// of the core for that, now and a tick ago.
// Down from one gait to the next the core sets all four feet to the place that they have in the new one. For that it lifts a hoof that is just coming down once more by six
// centimetres, draws one back that was on its way forward and sends another ahead at seven times his speed: for an eighth of a second there was no hoof under him at all, at a walk. In the
// picture the hoof that was coming down stands, on one spot, until it is lifted the next time, and one that swings goes on forward no faster than a horse can.
const SETTLES=45,HOPS=24,REACH=.34
function holds(p:Plant,i:number,on:boolean,s:ArrayLike<number>,x:number,v:number,high:number){
 const flies=s[19]>=0,soft=p.since<SETTLES&&s[6]>0&&s[6]<=2&&!flies,ahead=s[4]/120;let h=p.held[i];p.was[i]=h
 if(!on&&soft&&p.since<=1&&high<.012&&high<=p.high[i]&&p.down>=BOTH)p.stands[i]=true
 if(on||flies||p.since>HOPS||Math.abs(h)>REACH)p.stands[i]=false
 // One that was well up behind him then goes on from there and does not dip to the ground first.
 p.aloft[i]=soft&&!on&&x<(i%2?.45:-1)&&(p.aloft[i]||p.since<=1&&high>.10)
 if(p.stands[i])h-=p.since?v+ahead:0
 else if(!on){
  const home=h*.09*Math.min(1,p.off[i]/9)
  // As fast as a leg swings, and never back while it is up.
  h=soft&&(high>.05||p.aloft[i])?h+Math.max(-.004,Math.min(Math.max(.052,3.4*ahead),v-(h>0?Math.min(h,Math.max(home,.45*v)):home)))-v:h-home
 }
 p.held[i]=h
 return p.stands[i]
}
// s: the state of the ride, from which the feet are read. Without it only the shoes are turned.
export function plantStep(p:Plant,oldMask:number,mask:number,turn:number,s?:ArrayLike<number>){
 if(s){p.down=s[19]>=0?0:p.down+1;p.since=s[6]===p.gait?p.since+1:s[6]<p.gait?0:99;p.gait=s[6]}
 for(let i=0;i<4;i++){
  const bit=1<<i,stood=p.stands[i]
  if(s&&p.x.length>i&&holds(p,i,!!(mask&bit),s,s[48+4*i],s[48+4*i]-p.x[i],s[49+4*i]))mask|=bit
  if(stood)oldMask|=bit
  const a=p.before[i]=p.angle[i]
  p.stood[i]=mask&bit?oldMask&bit?p.stood[i]+1:0:-1
  if(s){
   const x=s[48+4*i],v=p.x.length>i?x-p.x[i]:p.v[i]
   p.turns[i].unshift(mask&bit||p.down<(i%2?BOTH:1)?0:tooHard(v-p.v[i]));if(p.turns[i].length>=LONG)p.turns[i].pop()
   const high=s[49+4*i],gone=p.x.length>i?v+s[4]/120:0
   if(mask&bit&&!(oldMask&bit)&&p.past[i])p.touch[i]={gone,before:p.way[i],near:{x:p.x[i],high:p.high[i]-high},far:{x:p.past[i].x,high:p.past[i].high-high}}
   else if(!(mask&bit))p.touch[i]=undefined
   if(p.stands[i]){p.upped[i]=p.up[i];p.up[i]=-high;p.pace[i]=p.off[i]=p.left[i]=0}
   else lifted(p,i,!!(mask&bit),s[19]>=0,high,p.x.length>i?p.high[i]:high,s[6]===1,p.aloft[i],s[6]<2)
   p.past[i]={x:p.x[i]??x,high:p.high[i]};p.high[i]=high;p.way[i]=gone
   p.x[i]=x;p.v[i]=v;p.last[i]=p.on[i];p.on[i]=carried(p.turns[i])
  }
  if(mask&bit){
   // An abnormally long support in a pivot may exceed the
   // available joint travel. Allow the shoe to turn at the limit.
   p.angle[i]=oldMask&bit?Math.max(-.26,Math.min(.26,a+turn)):0
   p.release[i]=0
  }else if(a){
   const n=++p.release[i]
   const weight=(k:number)=>1-k*k*(36-2*k)/1728
   p.angle[i]=n>=12?0:a*weight(n)/weight(n-1)
  }
 }
}
// One that has just left the ground is not one that is about to touch it, though it is as low and as far back: it was drawn back by 15 mm in the last moment in which it stood.
const LEFT=6
export function plantAt(p:Plant,lag:number):Shoes{
 return Object.assign(p.angle.map((a,i)=>a+(p.before[i]-a)*lag),{stood:p.stood.map((n,i)=>n>=0?n-lag:p.off[i]>0&&p.off[i]<LEFT?99:n),on:p.on.map((a,i)=>a+p.held[i]+(p.last[i]+p.was[i]-a-p.held[i])*lag),touch:[...p.touch],up:p.up.map((a,i)=>a+(p.upped[i]-a)*lag),left:p.left.map(n=>Math.max(0,n-lag))})
}
