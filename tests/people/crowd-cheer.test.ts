// The seconds after a clear round. The faces are there before the hands, the hands before the feet leave the floor,
// and everybody has a time of their own: some rise late, some stay in their seats, some go on talking when the others
// sit. When the horse lands behind the last fence nobody lets go of what they held in the same moment as the rest.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {Happens as H,stateSize} from '../../content/ride-events'
import {actor,bearing,lateBy,lingers,natures,restless,rim,sitsBy} from '../../web/people/crowd-acting'
import {feel,told,type Mood} from '../../web/people/crowd-mood'
import {unpack,unit} from '../../web/people/crowd-pack'
import {crush,invite} from '../../web/people/crowd-parties'
import {rand} from '../../web/mesh'
import {reservation} from '../../web/seating'
import type {Person} from '../../web/crowd'
import type {RideEvent} from '../../web/sim'

const raw=readFileSync('public/crowd/near.bin'),{poses,people:figures}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
// A shout. In each of them the lower lip and the chin go down by more than they do in a laugh, and the brows go up.
{
 let least=99,brows=99
 for(const [who,{shape:s}] of figures){
  let chin=0,up=0,n=0,k=0
  for(let v=0;v<s.n;v++){
   const x=s.position[v*4]/unit-s.joints[15],y=s.position[v*4+1]/unit-s.joints[16],z=s.position[v*4+2]/unit-s.joints[17];if(Math.abs(z)>.03||x<.04)continue
   const shout=s.face[v*8+7]
   chin=Math.min(chin,shout);if(y>.035&&y<.09&&shout>0){up+=shout;k++}n++
  }
  assert(n>40,who+' has no face');least=Math.min(least,-chin);if(k)brows=Math.min(brows,up/k)
 }
 console.log('The smallest shout opens',(least/2).toFixed(1),'mm, the calmest brows go up',(brows/2).toFixed(1),'mm');assert(least>=16,'Somebody shouts with closed lips');assert(brows>1,'Somebody shouts with sleepy brows')
}

const site=stops.findIndex(s=>s.scene==='glass'),course=visit(coursesAt(site)[0],site,0,true),last=course.g.length-1
const people:Person[]=[],r=rand(9)
for(let b=0;b<7;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-3)*10.5-4.6+col*.614,yaw:-Math.PI/2+(r()-.5)*.3,size:1,phase:r()*6.283,shade:1})
const list=invite(people,course);crush(list)
const all=natures(list),act=actor(poses),o=bearing(),mood=feel(course)
// The last strides of a clear round, and what comes after it. The last place of the course is the finish, so the last fence is
// the one before it. The horse takes off at -.86, is over the rails at -.44, and lands at 0.
const from=6000,land=(t:number)=>from+Math.round(t*120),event=(type:number,t:number,index:number):RideEvent=>({type,tick:land(t),index,value:1,limb:-1,plane:-1,u:0,v:0})
const events=[last-2,last-1].flatMap((i,k)=>{const down=k?0:-4;return [event(H.TakeOff,down-.86,i),event(H.Cleared,down-.44,i),event(H.Landing,down,i)]})
const ride=(t:number)=>{
 const s=new Float32Array(stateSize),g=course.g[last-1],before=t<-.44?-(t+.44)*7:-(Math.min(t,3)+.44)*6;s[0]=land(t);s[4]=t<2?7:3;s[19]=t>-.86&&t<0?t+.86:-1;s[24]=t<-.44?last-1:last;s[1]=g.p[0]-g.d[0]*before;s[2]=g.p[1]-g.d[1]*before
 return [s,mood.read(s,t<0?Infinity:t,{events:events.filter(e=>e.tick<=s[0]),version:26})] as const
}
type Look={w:Float32Array,cheer:number,shout:number,up:number,hands:number,high:number,dip:number,air:number,heel:number}
const id=poses.map(p=>poses.indexOf(p.replace(/B$/,'A'))),is=(...names:string[])=>names.map(n=>poses.indexOf(n)).filter(i=>i>=0)
const upright=is('stand','sclapA','raise_','pump','one','shout','highA','hug','sphone','stalk'),hands=is('clapA','sclapA','raise_','pump','one','highA'),high=is('raise_','pump','one','highA')
const look=(t:number,of_:(t:number)=>readonly [Float32Array,Mood]=ride):Look[]=>{const [s,m]=of_(t);return all.map(n=>{
 act(n,s[0]/120,m,1,o);const w=new Float32Array(poses.length);let sum=0;for(let i=0;i<o.count;i++){w[id[o.pose[i]]]+=o.weight[i];sum+=o.weight[i]}for(let i=0;i<w.length;i++)w[i]/=sum
 const of=(l:number[])=>l.reduce((a,i)=>a+w[i],0);return {w,cheer:o.cheer,shout:o.shout,up:of(upright),hands:of(hands),high:of(high),dip:o.dip,air:o.air,heel:o.heel}
})}
const step=1/30,film=Array.from({length:Math.round(20/step)},(_,i)=>({t:-3+i*step,l:look(-3+i*step)}))
// Half of the difference between two pictures, summed over all poses, is how much of a person has changed.
const changed=(a:Look,b:Look)=>{let d=0;for(let c=0;c<a.w.length;c++)d+=Math.abs(a.w[c]-b.w[c])/2;return d}
// Nobody jumps.
{
 let worst=0,when=0,who='',crowdly=0,at=0
 for(let i=1;i<film.length;i++){let many=0;film[i].l.forEach((q,k)=>{const d=changed(q,film[i-1].l[k]);if(d>.25)many++;if(d>worst){worst=d;when=film[i].t;who=k+' '+all[k].act}});if(many>crowdly){crowdly=many;at=film[i].t}}
 console.log('Largest step in a thirtieth of a second:',worst.toFixed(2),'at',when.toFixed(2),who,' most quick hands at once:',crowdly,'of',all.length,'at',at.toFixed(2))
 assert(worst<.45,'Somebody becomes another person: '+who);assert(crowdly<all.length*.12,'They all let go at once')
}
const first=(k:number,f:(q:Look)=>boolean)=>{for(const {t,l} of film)if(t>=0&&f(l[k]))return t;return Infinity},middle=(v:number[])=>[...v].sort((a,b)=>a-b)[v.length>>1]
{
 // Faces first.
 const face=all.map((_,k)=>first(k,q=>q.cheer>.4)),clap=all.map((_,k)=>first(k,q=>q.hands>.5)),rise=all.map((_,k)=>first(k,q=>q.up>.5)),both=all.map((_,k)=>k).filter(k=>clap[k]<9)
 const sooner=both.filter(k=>face[k]<clap[k]).length/both.length,shouting=film.filter(f=>f.t>.4&&f.t<2).map(f=>f.l.filter(q=>q.shout>.4).length/all.length)
 console.log('Middle of all: face',middle(face).toFixed(2),'hands',middle(clap).toFixed(2),'feet',middle(rise).toFixed(2),' face before hands:',sooner.toFixed(2),' most mouths open at once:',Math.max(...shouting).toFixed(2))
 assert(middle(face)<middle(clap)-.1&&sooner>.85,'The arms go up under a face that waits for a bus');assert(Math.max(...shouting)>.45,'Nobody shouts')
 // Single people. A tenth gets up well after the rest, some never do, and the last ones sit down seconds after the first.
 const stood=rise.filter(Number.isFinite),sorted=[...stood].sort((a,b)=>a-b),tenth=sorted[Math.floor(sorted.length*.1)],most=sorted[Math.floor(sorted.length*.9)],stay=1-stood.length/all.length
 const sat=all.map((n,k)=>{if(!n.seated||rise[k]===Infinity)return Infinity;for(const {t,l} of film)if(t>rise[k]+1&&l[k].up<.5)return t;return Infinity}).filter(Number.isFinite).sort((a,b)=>a-b)
 console.log('Up:',tenth.toFixed(1),'to',most.toFixed(1),' never:',stay.toFixed(2),' down:',sat[Math.floor(sat.length*.1)]?.toFixed(1),'to',sat[Math.floor(sat.length*.9)]?.toFixed(1),'of',sat.length)
 assert(most-tenth>1.2,'They get up as one');assert(stay>.04&&stay<.4,'All of them stand, or nobody');assert(sat.length>50&&sat[Math.floor(sat.length*.9)]-sat[Math.floor(sat.length*.1)]>3,'They sit down as one')
 const phases=Array.from({length:4000},(_,i)=>i*.0157),late=phases.filter(p=>lateBy(p)>1).length/4000,on=(stake:number)=>phases.filter(p=>lingers(p,stake)>2).length/4000;console.log('Late:',late.toFixed(3),' still talking after a great round and after a small one:',on(1).toFixed(3),on(.3).toFixed(3))
 assert(late>.06&&late<.2&&on(1)>.10&&on(1)<.20&&on(.3)<on(1)*.65)
 // The ovation dies from the rim of a stand, and between the first and the last of the same row lie seconds.
 const near={x:20,y:1.5,z:4},far={x:30,y:8,z:-48};assert(sitsBy(1,.5,rim(near))-sitsBy(1,.5,rim(far))>2,'The top of the stand sits down last');assert(sitsBy(1,1,0)-sitsBy(1,0,0)>4&&sitsBy(0,0,1)>.5)
}
{
 // The legs. Those with their arms up bend their knees, some leave the floor, and never by more than somebody in a row of seats can.
 const loud=film.filter(f=>f.t>1.2&&f.t<4),busy=all.map((_,k)=>k).filter(k=>loud.some(f=>f.l[k].high>.6&&f.l[k].up>.9)),swing=busy.map(k=>{const v=loud.map(f=>f.l[k].dip-f.l[k].air);return Math.max(...v)-Math.min(...v)})
 const bends=swing.filter(v=>v>.012).length/busy.length,leaps=busy.filter(k=>loud.some(f=>f.l[k].air>.01)).length/busy.length,highest=(f:(q:Look)=>number)=>film.reduce((a,{l})=>l.reduce((b,q)=>Math.max(b,f(q)),a),0),top=highest(q=>q.air),deep=highest(q=>q.dip)
 console.log('Arms up:',busy.length,' knees give way:',bends.toFixed(2),' off the floor:',leaps.toFixed(2),' highest',(100*top).toFixed(0),'cm, deepest',(100*deep).toFixed(0),'cm')
 assert(busy.length>60&&bends>.8,'They stand like candles');assert(leaps>.1&&leaps<.7&&top<.16&&deep<.14)
 // Sitting people have no such legs.
 for(const {l} of film)l.forEach((q,k)=>{if(all[k].seated&&q.up<.02)assert(q.air<.003,'Somebody hops in a seat')})
}
// Whoever stands for a long time changes the leg, slowly, and not when the neighbour does.
{
 let quick=0;const legs=[.13,1.7,3.1,4.4].map(p=>Array.from({length:1800},(_,i)=>restless(i/30,p)));for(const v of legs){for(let i=1;i<v.length;i++)quick=Math.max(quick,Math.abs(v[i]-v[i-1]));assert(Math.max(...v)>.4&&Math.min(...v)<-.4)}
 const same=legs[0].filter((v,i)=>v*legs[1][i]>0).length/1800;console.log('Weight from leg to leg, at most',quick.toFixed(3),'in a thirtieth of a second, on the same side as the neighbour',same.toFixed(2));assert(quick<.08&&same>.2&&same<.8)
}
// A pair rides in, is named, halts within a second and salutes. Nobody drops the hands from one picture to the next.
{
 const enters=(t:number)=>{
  const s=new Float32Array(stateSize);s[0]=from+t*120;s[4]=t<5?3.6:Math.max(0,3.6-2.2*(t-5));s[19]=-1;s[24]=1;s[1]=-10+2*t;s[2]=5
  const was=told.scene;told.scene=()=>({what:'arrives',age:t,sees:t,named:Math.max(0,t-1.5),...(t>7.5?{bows:t-7.5}:{})});try{return [s,mood.read(s)] as const}finally{told.scene=was}
 }
 let before=look(0,enters),worst=0,when=0,crowdly=0;const clapping:number[]=[]
 for(let i=1;i<330;i++){const now=look(i/30,enters);let many=0;now.forEach((q,k)=>{const d=changed(q,before[k]);if(d>.25)many++;if(d>worst){worst=d;when=i/30}});crowdly=Math.max(crowdly,many);clapping.push(now.filter(q=>q.hands>.5).length/all.length);before=now}
 const at=(t:number)=>clapping[Math.round(t*30)-1];console.log('Riding in: largest step',worst.toFixed(2),'at',when.toFixed(2),' at once',crowdly,' hands at 1, 2, 4, 6.6 and 10 s',[1,2,4,6.6,10].map(t=>at(t).toFixed(2)).join(' '))
 assert(worst<.45&&crowdly<all.length*.04,'Hands fall as the horse halts');assert(at(1)<at(2)&&at(2)<at(4)&&at(4)>.2&&at(4)<.4&&at(6.6)<.03&&at(10)>.05&&at(10)<.2)
}
