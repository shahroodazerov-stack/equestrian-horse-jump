// Somebody else is at work in the ring. A yard where one rides alone is a stage set: here a young horse goes round
// on a big circle at a working trot, his rider rises and sits, and neither of them minds you.
// Nothing of it is drawn by hand. When the ring is fetched a horse is really ridden on such a circle by the ride of today,
// until he goes evenly, and two beats of it are kept. On a circle every beat is the last one, turned by a few degrees.
// So where he is at a tick is known without any of those before it, and a ride that is seen again has him in the same place.
import * as T from 'three'
import {schooling,type Course} from '../../content/courses'
import {freeId,standing} from '../../content/home'
import {packAssists,presets} from '../../content/ride-events'
import {coreOf,loadCore,newest} from '../riding-core'
import {Run} from '../run'
import {empty} from '../sim'
import {fetching,friend,ready} from '../show/honour/company'
import type {Placed} from '../show/honour/when'
import {lightHorse} from './horses'
import {things} from './gear'
import {standsAt} from './people'
const {abs,cos,floor,hypot,max,min,sin}=Math

// --- one round of it ------------------------------------------------------------------------
export type Beat={frames:Float32Array[],turn:number,radius:number,centre:readonly [number,number]}
export function beatOf(wasm:WebAssembly.Module,version:number):Beat|undefined{
 const course={...schooling,spawn:[0,0] as [number,number],yaw:0,limit:999,g:[schooling.g[0],schooling.g[schooling.g.length-1]]},help=packAssists(presets.guided,version),run=new Run(wasm,course,0,help,0,0,undefined,{version}),all:Float32Array[]=[]
 for(let i=0;i<1560&&!run.finished;i++){const m=empty();m[0]=i>330?bend:0;m[5]=i===30||i===200?1:0;m[6]=help;run.step(m);if(i>=1360)all.push(run.s.slice())}
 if(all.length<200||all[0][6]!==2)return
 // Two beats of the trot, because he rises every other time: the tick at which everything is again as it was.
 const first=all[0];let n=0,least=1e9
 for(let k=70;k<110;k++){let e=0;for(let j=4;j<first.length;j++)if(j!==15&&j!==174&&j!==186){const d=all[k][j]-first[j];e+=d*d}if(e<least){least=e;n=k}}
 const last=all[n],turn=last[3]-first[3],dx=last[1]-first[1],dv=last[2]-first[2],chord=hypot(dx,dv),radius=chord/(2*sin(abs(turn)/2)),side=turn>0?1:-1
 // The one point about which this turn takes him from the first of these ticks to the last. He does not look quite the way he goes.
 const deep=side*chord/(2*Math.tan(abs(turn)/2))
 return {frames:all.slice(0,n),turn,radius,centre:[(first[1]+last[1])/2+deep*dv/chord,(first[2]+last[2])/2-deep*dx/chord]}
}
const bend=.78
// The state of the ride at a tick, on a circle round (x,v).
export function going(b:Beat,tick:number,x:number,v:number,out:Float32Array){
 const n=b.frames.length,k=floor(tick/n),f=b.frames[tick-k*n],a=k*b.turn,c=cos(a),s=sin(a),dx=f[1]-b.centre[0],dv=f[2]-b.centre[1]
 out.set(f);out[0]=tick;out[1]=x+dx*c+dv*s;out[2]=v+dv*c-dx*s;out[3]=f[3]+a;return out
}

// --- where there is room for it --------------------------------------------------------------
const near2=(x:number,v:number,a:readonly number[],b:readonly number[])=>{const dx=b[0]-a[0],dv=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(v-a[1])*dv)/(dx*dx+dv*dv||1))),p=x-a[0]-dx*t,q=v-a[1]-dv*t;return p*p+q*q}
export const berth=4.5
export function circleIn(c:Course,radius:number):{x:number,z:number,r:number}|undefined{
 // A guest who rides against you is company enough, and in the free ride all of the sand is yours.
 if(c.id===freeId||/^duel/.test(c.id))return
 const way=[[c.spawn[0],c.spawn[1]] as const,...c.route],fences=standing(c).map(q=>q.g),her=standsAt(c),r=radius+1,least=(r+berth)**2;let best=-1e9,out:{x:number,z:number,r:number}|undefined
 for(let x=-44+r;x<=44-r;x+=2)for(let v=-58+r;v<=58-r;v+=2){
  if(hypot(x-her.x,v+her.z)<r+3||things.some(q=>hypot(x-q.x,v+q.z)<q.r+r+1)||fences.some(g=>hypot(x-g.p[0],v-g.p[1])<g.w/2+r+3))continue
  let room=1e4;for(let k=1;k<way.length&&room>least;k++)room=min(room,near2(x,v,way[k-1],way[k]))
  if(room<=least)continue
  // Where he who starts has it before him, thirty to fifty metres on.
  const ahead=(x-c.spawn[0])*sin(c.yaw)+(v-c.spawn[1])*cos(c.yaw),score=-abs(ahead-42)-.35*abs(Math.sqrt(room)-r-berth-2);if(score>best){best=score;out={x,z:-v,r}}
 }
 return out
}

// --- and who it is --------------------------------------------------------------------------
const who:Placed={place:0,name:'Femke Bosman',team:'NED',horse:'Juniper'}
let beat:Beat|undefined,going_:Promise<void>|undefined
// He takes forty more shaders, and on Windows that is half as long again before the first ride of all begins. So nobody is there
// until one ride has been ridden. The game tells whether that is so (app/boot.ts).
let first=()=>false
export const aloneWhile=(asks:()=>boolean)=>{first=asks}
export const loadAtWork=()=>first()?Promise.resolve():going_??=(typeof document==='undefined'?Promise.resolve():Promise.all([loadCore(newest(0)),ready()]).then(()=>{beat=beatOf(coreOf(newest(0)),newest(0));fetching(who)})).catch(e=>{going_=undefined;console.warn('Nobody else rides today: '+e)})
export const circleAt=(c:Course)=>beat&&circleIn(c,beat.radius)
export function atWork(sc:T.Scene,c:Course,low:boolean){
 const model=lightHorse();if(!low&&!beat)void loadAtWork()
 if(low||!beat||!model||first())return {step(_:Float32Array){},change(_:Course){},dispose(){}}
 const pair=friend(sc,model,c,who,[],undefined),{root}=pair.actor,state=new Float32Array(beat.frames[0].length)
 // Under this name nobody takes him for the pair of the player (light/contact.ts), and the light of the place reaches him.
 root.name='Placed at work'
 let at=circleIn(c,beat.radius),idle=0,then=0
 const step=(s:Float32Array)=>{
  root.visible=!!at;if(!at)return
  // Before the start the clock of the ride stands still, and he goes on all the same. At the first glance he is before you.
  const now=performance.now();if(s[0]<2)idle+=min(12,(now-then)*.12);then=now
  going(beat!,max(0,floor(s[0]+idle))+1250,at.x,-at.z,state)
  // Two horses are never in one place. Whoever rides through the circle all the same has it to himself.
  if(hypot(state[1]-s[1],state[2]-s[2])<3.2){root.visible=false;return}
  pair.actor.pose(state,state[0]/120,0,Infinity,false,1,state[32])
 }
 step(new Float32Array([0,-999,-999]))
 return {step,change(next:Course){at=circleIn(next,beat!.radius);root.visible=!!at},dispose(){pair.drop()}}
}
