// Where the crane stands before a ride, and how it comes down behind the horse.
// Metres of the ring: x across, y up, z towards the gate, which is -v of a course.
// One rule for all arenas. The crane hangs behind the boards on the outer side of
// the pair and looks across the ring, so that the pair, the start and as many
// fences as can be lie in the picture, clear of the letters. Knows no page.
import type {Course} from '../../content/courses'
import {floorOf} from '../../content/small'
import {stops} from '../../content/circuit'
import {entryOf} from '../arena/entry'
export type V3=[number,number,number]
export type Stand={at:V3,to:V3,fov:number}
type Floor=(x:number,v:number)=>number
const {hypot,max,min,abs,sin,cos,tan,PI}=Math
export type Spot={x:number,y:number,away:number}
// Where a point lies in the picture, from 0 to 1, and how far away it is along the lens.
export function lens(e:Stand,aspect:number){
 const f=[0,1,2].map(i=>e.to[i]-e.at[i]),n=hypot(...f),[a,b,c]=f.map(q=>q/n),k=hypot(a,c),r=[-c/k,0,a/k],u=[-a*b/k,k,-c*b/k],half=tan(e.fov*PI/360)
 return (p:readonly number[]):Spot=>{
  const d=[p[0]-e.at[0],p[1]-e.at[1],p[2]-e.at[2]],away=d[0]*a+d[1]*b+d[2]*c,over=max(away,.05)*half
  return {x:.5+(d[0]*r[0]+d[2]*r[2])/over/aspect/2,y:.5-(d[0]*u[0]+d[1]*u[1]+d[2]*u[2])/over/2,away}
 }
}
const round=(n:number)=>Math.round(n*100)/100
// Lamp masts right behind the gate, x and z: one of them five metres before the lens cut the picture in half.
const masts:Record<string,readonly (readonly [number,number])[]>={alula:[[.2,62],[22.8,61.9]]}
const usual={side:15,up:10.5,back:13,turn:.66,down:.158,fov:44}
function arena(c:Course,aspect:number):Stand{
 const [x,v]=c.spawn,z=-v,tall=aspect<1,gate=entryOf(c),jumps=c.g.filter(g=>g.k&&!g.alt).map(g=>[g.p[0],g.h+1.2,-g.p[1]]),start=[c.g[0].p[0],.5,-c.g[0].p[1]],poles=masts[stops[c.circuit?.site??-1]?.place??'']??[]
 let best:Stand|undefined,least=Infinity
 for(const way of [-1,1])for(const side of [4,6.5,9,12,15,18])for(const turn of [.3,.42,.54,.66,.78,.9])for(const down of [.13,.158,.19,.225])for(const fov of tall?[56,62]:[44,48,52]){
  const ax=x+way*side;if(abs(ax)>floorOf(c).half+6)continue
  const at:V3=[ax,usual.up,z+usual.back],far=60,to:V3=[ax-way*far*sin(turn),usual.up-far*tan(down),at[2]-far*cos(turn)]
  const stand={at,to,fov},see=lens(stand,aspect),head=see([x,2.5,z]),foot=see([x,0,z+1.4]),s=see(start)
  let cost=abs(side-usual.side)*.03+abs(turn-usual.turn)*.5+abs(down-usual.down)*3+(fov-(tall?56:usual.fov))*.05+max(0,7-abs(ax-gate))*.14
  // Not over the frame of the gate, which would hide him.
  // The pair stands over the lower edge, right of what one can choose, or above it.
  const low=head.x>.57?.93:tall?.74:.83
  cost+=9*max(0,foot.y-low)*10+6*max(0,.3-head.x)+16*max(0,head.x-.78)+(head.x>.44&&head.x<.57?.12:0)
  // The way to the first fences is what one looks at first. They stand well inside.
  jumps.forEach((p,i)=>{const q=see(p),first=i<3;cost+=(first?2.5:1)*(q.away<1?2:min(2,12*max(0,(first?.07:.05)-q.x,q.x-(first?.93:.95))+8*max(0,.17-q.y)+(q.x<.34?6*max(0,.21-q.y):0)))})
  cost+=6*max(0,.02-s.x,s.x-.98,s.y-.96)
  for(const [px,pz] of poles){const q=see([px,8,pz]);if(q.away>.3&&q.away<16)cost+=5*max(0,min(1,(q.x+.04)*9,(1.04-q.x)*9))}
  if(cost<least){least=cost;best=stand}
 }
 return best!
}
export function standOf(c:Course,aspect:number,floor:Floor=()=>0):Stand{
 const tall=aspect<1
 if(c.mode===1){
  // The court is 20 by 60 metres and he waits before A. The lens looks up the middle.
  const [x,v]=c.spawn;return {at:[x-9.5,6.4,-v+11.5],to:[x+2.6,0,-v-25],fov:tall?56:42}
 }
 if(c.mode===2){
  // Over his shoulder to the first fence. The crane stands on the ground that it finds,
  // and is turned until the pair is right of what one can choose and above it.
  const [x,v]=c.spawn,first=c.g.find(g=>g.k)??c.g[0],[dx,dv]=[first.p[0]-x,first.p[1]-v],n=hypot(dx,dv)||1,a=dx/n,b=dv/n,back=15,side=9
  const ex=x-a*back-b*side,ev=v-b*back+a*side,up=max(floor(ex,ev),floor(x,v))+8.2,fov=tall?56:42,half=tan(fov*PI/360)
  const yaw=Math.atan2(x-ex,v-ev)-Math.atan((tall?.1:.38)*half*aspect),pitch=Math.atan2(up-floor(x,v),hypot(x-ex,v-ev))-Math.atan((tall?.36:.66)*half)
  return {at:[ex,up,-ev],to:[ex+60*sin(yaw),up-60*tan(pitch),-ev-60*cos(yaw)],fov}
 }
 return arena(c,aspect)
}
// He hangs on a long arm: half a metre to and fro in most of a minute.
export function drift(e:Stand,seconds:number,much=1):Stand{
 const t=seconds*.15,dx=e.to[0]-e.at[0],dz=e.to[2]-e.at[2],n=hypot(dx,dz)||1,a=.8*much*sin(t),b=.22*much*(1-cos(t*.8)),d=.7*much*(1-cos(t*.6))
 return {...e,at:[e.at[0]-dz/n*a+dx/n*d,e.at[1]-b,e.at[2]+dx/n*a+dz/n*d]}
}
// The way down: one arm movement. He goes forward first and is level with the
// horse while he is still beside him, for behind the horse stands the gate. Then
// he swings in behind him, going his way. t from 0 to 1.
export const lasts=1.8
export function down(from:Stand,to:Stand,t:number):Stand{
 // Soft away, quick in the middle, and long to come to rest.
 const w=t**1.25,k=Math.min(1,w*w*w*(w*(w*6-15)+10)*.45+(1-(1-t)**3)*(t*t*(3-2*t))*.55),m=1-k,mix=(a:number,b:number,q:number)=>a+(b-a)*q
 const f=from.to.map((v,i)=>v-from.at[i]),fn=hypot(...f),ex=to.to[0]-to.at[0],ez=to.to[2]-to.at[2],n=hypot(ex,ez)||1,e=[ex/n,ez/n]
 const gx=to.at[0]-from.at[0],gz=to.at[2]-from.at[2],along=gx*e[0]+gz*e[1],aside=-(gx*-e[1]+gz*e[0]),off=Math.sign(aside)*Math.min(7,abs(aside)*.5)
 const on=max(3,along+6.4),one=[from.at[0]+e[0]*on,from.at[1]+1,from.at[2]+e[1]*on],two=[to.at[0]-e[1]*off+e[0]*.8,to.at[1]+1.7,to.at[2]+e[0]*off+e[1]*.8]
 // He looks where he is going a little before he is there.
 const q=1-(1-k)**1.35
 return {at:from.at.map((v,i)=>m*m*m*v+3*m*m*k*one[i]+3*m*k*k*two[i]+k*k*k*to.at[i]) as V3,to:from.at.map((v,i)=>mix(v+f[i]/fn*24,to.to[i],q)) as V3,fov:mix(from.fov,to.fov,q)}
}
export const seen=(c:Course,aspect:number,floor?:Floor)=>{const e=standOf(c,aspect,floor),see=lens(e,aspect);return {stand:e,see}}
export const tidy=(e:Stand)=>[...e.at,...e.to,e.fov].map(round)
