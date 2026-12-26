// Nothing in the country is a ghost. A horse does not run into a tree: he has seen it long before his rider thinks of it, bends
// round it on the side where there is room, and where there is none he sits down and stands. That is what this gives him, as the
// hand of the rider would: it goes into the inputs of the ride and is saved with them. So no riding changes by it, and a replay
// needs to know of no tree at all.
//
// What stands there is told once, as the land is built: a round thing is [x,v,r], anything long is [x,v,x2,v2,r]. Metres of the
// course, r half its thickness. What he brushes through is left out.
import type {Course} from '../../content/courses'
import type {Controls} from '../sim'
import {packAssists,unpackAssists} from '../../content/ride-events'
export type Solid=readonly [x:number,v:number,r:number]|readonly [x:number,v:number,x2:number,v2:number,r:number]
const {hypot,sin,cos,floor,min,max,abs}=Math
export const room={
 half:.46,        // metres from the middle of the pair to a stirrup and a bit of air
 nose:1.35,       // from his middle to the breast, which gets there first
 rump:1.0,        // and to the quarters, which follow
 sees:[7,2.7],    // metres that he looks ahead, and more of them for each m/s
 air:.35          // metres that he likes to leave beside him
}
// Counted on riding 33 with weight, outer leg and rein together: radians a second at a pace, how much of that is left without
// them, and the metres until he stands when he is asked for it with all there is.
export const turns=(v:number)=>min(.62,.03+.095*v,5.6/max(1,v)),reins=.45,halts=(v:number)=>1.1+1.55*v+.02*v*v
const cell=8,key=(i:number,j:number)=>i*4096+j
type Field={cells:Map<number,Solid[]>,all:Solid[]}
// By the line of the course: whoever changes its weather has another course with the same line.
const fields=new WeakMap<Course['route'],Field>()
export function stands(c:Course,list:readonly Solid[]){
 const f:Field=fields.get(c.route)??{cells:new Map(),all:[]};fields.set(c.route,f)
 for(const s of list){
  f.all.push(s)
  const [x,v]=s,a=s.length===5?s[2]:x,b=s.length===5?s[3]:v,r=s[s.length-1]
  for(let i=floor((min(x,a)-r)/cell);i<=floor((max(x,a)+r)/cell);i++)for(let j=floor((min(v,b)-r)/cell);j<=floor((max(v,b)+r)/cell);j++){const k=key(i+2048,j+2048),q=f.cells.get(k);q?q.push(s):f.cells.set(k,[s])}
 }
}
// Down a slope he walked on for ever at half a metre a second after he had been asked to stand: hands alone do not hold him there.
// Whoever wants him to stand sits up for it.
export function sitsUp(cmd:Controls,s:Float32Array){if(s[5]===0&&s[6]>0&&s[6]<3&&s[4]<1.6&&s[19]<0&&!(cmd[5]&(1|8))&&cmd[4]>-.9&&!cmd[8]&&!cmd[9])cmd[4]=-1}
// The trunks among the plants of a land, and whoever stands there to look on, as web/wild.ts has them (z is -v there).
export const trunksOf=(trees:readonly {x:number,z:number,h:number,kind:string}[]):Solid[]=>trees.filter(t=>t.kind!=='scrub'&&t.h>2.5).map(t=>[t.x,-t.z,.06+.0105*t.h])
export const peopleOf=(people:readonly {x:number,z:number}[]):Solid[]=>people.map(p=>[p.x,-p.z,.28])
export const forgets=(c:Course)=>fields.delete(c.route)
export const solidOf=(c:Course)=>fields.get(c.route)?.all??[]
// Metres of air between a point and a thing, below 0 inside it.
export function gap(s:Solid,x:number,v:number){
 if(s.length===3)return hypot(x-s[0],v-s[1])-s[2]
 const dx=s[2]-s[0],dv=s[3]-s[1],t=min(1,max(0,((x-s[0])*dx+(v-s[1])*dv)/(dx*dx+dv*dv||1)))
 return hypot(x-s[0]-dx*t,v-s[1]-dv*t)-s[4]
}
function near(f:Field,x:number,v:number,far:number){
 const out:Solid[]=[]
 for(let i=floor((x-far)/cell);i<=floor((x+far)/cell);i++)for(let j=floor((v-far)/cell);j<=floor((v+far)/cell);j++)for(const s of f.cells.get(key(i+2048,j+2048))??[])if(!out.includes(s)&&gap(s,x,v)<far)out.push(s)
 return out
}
// How near the pair is to anything, breast and quarters too: for the tests.
export function clearance(c:Course,s:Float32Array){
 const f=fields.get(c.route);if(!f)return Infinity
 let least=Infinity;const dx=sin(s[3]),dv=cos(s[3]);for(const o of near(f,s[1],s[2],4))for(const a of [room.nose,0,-room.rump])least=min(least,gap(o,s[1]+dx*a,s[2]+dv*a)-room.half)
 return least
}
const paces=[0,1.9,3.7,6.4,9.5]
const tries=[0,.2,-.2,.4,-.4,.6,-.6,.8,-.8,1,-1,1.5,-1.5,2,-2]
// One for each run. It changes the word of the rider only when there is something in his way.
export class Wary{
 private steer=0;private way=0;private brake=0;private until=0;private at=-1;private back=0
 // 0 nothing in the way, 1 he goes round something, 2 he sits down in front of it, 3 he steps back from it to have room
 does:0|1|2|3=0
 constructor(private readonly course:Course,private readonly version:number){}
 // led: he is on the way of the course, which nothing stands on, and it is ridden for him.
 hand(cmd:Controls,s:Float32Array,led=false){
  const f=fields.get(this.course.route);if(!f||led||s[19]>=0||s[29]){this.does=0;return}
  const wish=max(-1,min(1,cmd[0])),wants=!!(cmd[5]&1)||cmd[1]>.05||cmd[8]>0||cmd[9]>0||abs(wish)>.2,helps=unpackAssists(cmd[6])
  // He thinks twenty times a second, and at once when the rider asks for something else.
  if(this.at<0||s[0]<this.at||s[0]-this.at>=6||abs(wish-this.steer)>.2){this.at=s[0];this.steer=wish;this.look(f,wish,s,!!(cmd[5]&64),!!helps.turn,wants)}
  if(!this.does)return
  if(this.does===3){cmd[0]=cmd[1]=cmd[2]=cmd[3]=cmd[4]=cmd[8]=cmd[9]=0;cmd[5]=cmd[5]&~(1|8)|64;if(s[5]>0)cmd[5]|=4;return}
  if(this.way!==wish){cmd[0]=Math.round(this.way*64)/64;if(!helps.turn)cmd[6]=packAssists({...helps,turn:true},this.version)}
  if(this.does===2){
   cmd[1]=-1;cmd[2]=0;cmd[3]=1;cmd[4]=-1;cmd[8]=cmd[9]=0;cmd[5]&=~(1|8);if(s[5]>0)cmd[5]|=4
  }else if(this.brake){if(s[5]>0)cmd[5]&=~1;cmd[1]=min(cmd[1],0);if(s[4]>4.5){cmd[1]=min(cmd[1],-.5);cmd[3]=max(cmd[3],.5)}}
 }
 private look(f:Field,wish:number,s:Float32Array,backs:boolean,whole:boolean,wants:boolean){
  const was=this.does;this.does=0;this.brake=0
  if(backs)return
  // What he is about to do counts, not only what he does: out of a halt he can be in a canter in two seconds.
  const v=max(1.6,s[4],min(paces[s[5]]??0,s[4]+2.4)),far=room.sees[0]+v*room.sees[1],sx=sin(s[3]),sv=cos(s[3]),things=near(f,s[1]+sx*far*.5,s[2]+sv*far*.5,far*.5+3.5);if(!things.length)return
  const n=max(12,Math.ceil(far/.8)),h=far/v/n
  let best=0,most=-1e9,hits=Infinity,spare=0
  for(const t of tries){
   const c=max(-1,min(1,wish+t));if(t&&abs(c-wish)<abs(t)-.19)continue
   const to=c*turns(v)*(t||whole?1:reins)
   let x=s[1],y=s[2],yaw=s[3],turn=s[32],hit=Infinity,air=9
   for(let i=1;i<=n;i++){
    turn+=(to-turn)*min(1,h*2.4);yaw+=turn*h;const dx=sin(yaw),dy=cos(yaw);x+=dx*v*h;y+=dy*v*h
    let a=9;for(const o of things)a=min(a,gap(o,x+dx*room.nose,y+dy*room.nose),gap(o,x,y))
    a-=room.half;air=min(air,a);if(a<0){hit=i*h*v;break}
   }
   if(!t&&hit===Infinity&&air>.08&&!(was===1&&air<room.air))return
   // Behind a bend of the way there is always a tree straight ahead. As long as it is far enough off the rider has the word.
   if(!t&&hit>halts(s[4])+9&&was!==1)return
   // The smallest change that leaves some air is the best, and what he has begun he goes on with.
   const good=(hit<Infinity?-50+hit:-abs(t)*1.2+min(0,air-room.air)*3)+(was===1&&abs(c-this.way)<.12?.5:0)
   if(good>most){most=good;best=c;hits=hit;spare=air}
  }
  this.way=best
  if(hits===Infinity&&(was!==2||spare>=room.air)){this.does=1;this.back=0;this.brake=+(s[4]>6.5&&(abs(best-wish)>.7||spare<.15||things.length>20));return}
  // No way round. He goes on as long as he can still stand in front of it, and looks for one.
  const need=halts(max(s[4],v-1.2))
  if(hits===Infinity)hits=0
  if(s[4]<.45&&hits<9){
   // He stands there. If the rider wants to go on, he steps back until he can turn away, as long as there is room behind him.
   let free=true;for(const o of things)if(gap(o,s[1]-sx*(room.rump+.7),s[2]-sv*(room.rump+.7))<room.half)free=false
   if(wants)this.back=s[0]+360
   this.does=free&&s[0]<this.back?3:2;return
  }
  if(hits<need+2.4+.5*s[4]||was===2){this.does=2;return}
  this.does=1;this.brake=+(hits<need+5+1.2*s[4])
 }
}
