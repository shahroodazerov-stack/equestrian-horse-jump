// Where the lens goes that rides along beside him (Trackside and Grandstand). It is a hand
// with a camera on a car: six metres from him, on one side of him. Before each fence somebody
// asks what stands there: a pillar of the wing, flowers, an orange tree. The side on which less
// stands between the lens and the horse is taken for the whole way to that fence, and where
// something tall stands on both sides the lens goes up and past it, from three strides before.
//
// It changes the side only where a turn does it by itself: he turns round while the lens stays
// where it was seen from the middle of the ring, so the stands behind him do not run past. On a
// line of fences it stays, whatever stands there.
import * as T from 'three'
import type {Course,Gate} from '../../content/courses'
import {floorOf,inside,sheet} from '../../content/small'
import {engine} from '../engine/engine'
import {besideTheWay} from '../engine/making'
import {plain} from '../engine/shapes'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
import {angle} from '../sim'
import {things} from '../show/ground'
import {onVenue} from '../venue/parts'
import {stand} from '../grandstand'
import {aside} from './second'
export const flank={
 away:6.4,            // metres beside him
 ahead:1,             // and before the middle of the horse
 lifts:[0,.4,.8,1.2,1.6], // metres it may go up for a fence, and
 leads:[0,.8,-.8,1.6,-1.6], // forward and back along his way
 lift:.05,lead:.03,   // what each metre of that costs, as a share of the jump that is hidden
 fill:.8,             // and the share of the picture that is filled by what stands before him
 change:.10,          // the same for going to the other side
 turn:1.75,           // radians that he turns on the way to a fence, or it stays on its side
 before:[15.5,5.5],   // metres to the fence between which it goes up. That is three strides, and it is there one stride before the take-off
 after:[2.5,9],       // metres behind the fence between which it comes down again
 swing:2.6,           // how heavily it goes round. Lower is heavier
 soft:5,              // the same for the way up and down
 rest:.55,            // radians a second that it still goes round when he has stopped turning
 room:.9              // metres it keeps from the boards
}
// Between the fences it went through the crowns of trees and through wings that he passes, for up to seven seconds of a round
// in Rome. So before the round somebody walks along the line of the course and writes down for each metre what the
// lens has to do besides, for Trackside and for Grandstand.
export const past={
 away:[6.4,5.4,4.5,3.7], // metres beside him,
 up:[[0,.6,1.2,1.9,2.7],[0,-.9,-1.8,.9,1.8,2.8]], // metres higher or lower,
 lead:[0,1.6,-1.6],      // and metres further forward or back
 nearer:.03,higher:.03,ahead:.02, // what each metre of that costs, as a share of the pair that is hidden,
 hurry:.09,              // and each metre by which it moves on the way
 beside:[-.6,0,.6],      // he never rides the line itself: so many metres to its side nothing may be in the way either
 clear:1.5,              // metres before the lens in which nothing may hang
 skin:.45,               // and round it
 pace:6.2,               // metres a second at which he is thought to go
 holds:3,soft:5,         // metres that it is there before the thing begins, and over which that is drawn out into a slope, to both sides
 off:[2.5,5.5],          // metres from the line between which it no longer holds
 weight:6                // how heavily it goes where he leaves the line
}
const {abs,max,min,hypot,sin,cos,PI}=Math
const smooth=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
// --- What stands where ---------------------------------------------------------
// The height of all that stands in the ring, four numbers to a metre.
const fine=4,W=2*sheet.x*fine,H=2*sheet.z*fine,none=new Float32Array(0)
const name=(c:Course)=>c.id+' '+(c.circuit?.site??'')+' '+c.g.length
const nothing=new Uint32Array(0)
let built:{of:string,map:Float32Array,bits:Uint32Array}={of:'',map:none,bits:nothing}
// The same with a bit for each quarter of a metre above the ground: under a crown there is room.
const fill=(m:Uint32Array,x:number,z:number,from:number,to:number)=>{const i=Math.floor((x+sheet.x)*fine),j=Math.floor((z+sheet.z)*fine);if(i>=0&&j>=0&&i<W&&j<H)for(let k=max(0,Math.floor(from*4));k<=min(31,Math.floor(to*4));k++)m[j*W+i]|=1<<k}
const put=(m:Float32Array,x:number,z:number,h:number)=>{const i=Math.floor((x+sheet.x)*fine),j=Math.floor((z+sheet.z)*fine);if(i>=0&&j>=0&&i<W&&j<H&&m[j*W+i]<h)m[j*W+i]=h}
type Points=T.BufferAttribute|T.InterleavedBufferAttribute
// Every corner of a shape once, as bare numbers: as it was made, and where it stands.
const corners=(p:Points,at:T.Matrix4)=>{
 const n=p.count,own=new Float64Array(3*n),out=new Float64Array(3*n),[a0,a1,a2,,b0,b1,b2,,c0,c1,c2,,d0,d1,d2]=at.elements,bare=plain(p)
 if(bare)own.set(bare.subarray(0,3*n));else for(let i=0;i<n;i++){own[3*i]=p.getX(i);own[3*i+1]=p.getY(i);own[3*i+2]=p.getZ(i)}
 for(let i=0;i<3*n;i+=3){const x=own[i],y=own[i+1],z=own[i+2];out[i]=a0*x+b0*y+c0*z+d0;out[i+1]=a1*x+b1*y+c1*z+d1;out[i+2]=a2*x+b2*y+c2*z+d2}
 return {n,own,out}
}
// What is planted is made of thousands of small leaves, so its corners are enough.
const plants=(map:Float32Array,bits:Uint32Array,p:Points,index:ArrayLike<number>|undefined,at:T.Matrix4)=>{
 const {n:all,own,out}=corners(p,at)
 for(let i=0;i<3*all;i+=3)if(out[i+1]>.4){put(map,out[i],out[i+2],out[i+1]);fill(bits,out[i],out[i+2],out[i+1],out[i+1])}
 // Trunks and boxes are larger than that.
 const n=index?.length??all
 for(let i=0;i<n;i+=3)for(let k=0;k<3;k++){
  const a=3*(index?index[i+k]:i+k),b=3*(index?index[i+(k+1)%3]:i+(k+1)%3),u=own[a]-own[b],v=own[a+1]-own[b+1],w=own[a+2]-own[b+2];if(u*u+v*v+w*w<.09)continue
  const x=out[a],y=out[a+1],z=out[a+2],dx=out[b]-x,dy=out[b+1]-y,dz=out[b+2]-z,parts=Math.ceil(Math.sqrt(dx*dx+dy*dy+dz*dz)*5);for(let q=1;q<parts;q++){const t=q/parts,h=y+dy*t;if(h>.2)fill(bits,x+dx*t,z+dz*t,h,h)}
 }
}
const timber=(map:Float32Array,bits:Uint32Array,p:Points,index:ArrayLike<number>|undefined,at:T.Matrix4)=>{
 const {n:all,out}=corners(p,at),n=index?.length??all
 for(let i=0;i<n;i+=3)for(let k=0;k<3;k++){
  const a=3*(index?index[i+k]:i+k),b=3*(index?index[i+(k+1)%3]:i+(k+1)%3),x=out[a],y=out[a+1],z=out[a+2],dx=out[b]-x,dy=out[b+1]-y,dz=out[b+2]-z
  if(max(y,y+dy)<.4)continue
  const parts=Math.ceil(Math.sqrt(dx*dx+dz*dz)*fine)||1
  for(let q=0;q<parts;q++){const X=x+dx*q/parts,Z=z+dz*q/parts,Y=y+dy*q/parts;put(map,X,Z,Y);if(Y>.4)fill(bits,X,Z,0,Y)}
 }
}
// The fences as they are built, without the poles that he jumps, and the flowers and trees.
export function build(scene:T.Object3D,course:Course){
 const map=new Float32Array(W*H),bits=new Uint32Array(W*H)
 for(const o of scene.children)if(o.userData.fence||o.name==='Flower border'){
  o.updateMatrixWorld(true)
  for(const part of o.children)if(!part.userData.jumpingPole)part.traverse(m=>{
   if(!(m instanceof T.Mesh)||m instanceof T.InstancedMesh)return
   const {position}=((m.userData.stand??m.geometry) as T.BufferGeometry).attributes;if(o.userData.fence)timber(map,bits,position,m.geometry.index?.array,m.matrixWorld);else plants(map,bits,position,m.geometry.index?.array,m.matrixWorld)
  })
 }
 built={of:name(course),map,bits}
}
onVenue('flank',({scene,course})=>{
 if(course.mode!==0&&course.mode!==3)return
 // Asked behind the loading screen, so that the first picture from the side does not wait for it.
 // It takes half a second and is wanted only from the side, so another core does it.
 build(scene,course);const {map}=built
 if(engine()||typeof Worker!=='undefined')aside('flank',{c:course,built},({plan,way})=>{if(built.map!==map)return;made={of:course,list:0,map,plan};walked={of:course.route,map,way}})
 else wayPast(course)
 return {change(){built={of:'',map:none,bits:nothing}}}
})
const across=(g:Gate,x:number,v:number)=>{const u=x-g.p[0],w=v-g.p[1];return [u*g.d[0]+w*g.d[1],u*g.d[1]-w*g.d[0]]}
function heights(c:Course){
 if(built.of===name(c))return built.map
 const map=new Float32Array(W*H)
 for(const t of things(c))for(let x=t.x-t.r;x<=t.x+t.r;x+=1/fine)for(let z=t.z-t.r;z<=t.z+t.r;z+=1/fine)if(hypot(x-t.x,z-t.z)<=t.r)put(map,x,z,t.h)
 // Nobody has built the fences yet: a wing is a metre wide and as high as most of them.
 for(const g of c.g)if(g.k)for(const s of [-1,1])for(let u=0;u<=1.05;u+=.2)for(const l of g.l>.6?[0,g.l]:[g.l/2]){const o=s*(g.w/2+u);put(map,g.p[0]+g.d[0]*l+g.d[1]*o,-(g.p[1]+g.d[1]*l-g.d[0]*o),1.75)}
 return map
}
// --- Which side, and how high ---------------------------------------------------
export type Stand={side:number,lift:number,lead:number,hidden:number}
// Chest, head and rider: metres before the middle of the horse and above his ground.
export const seenAt=[[.85,1.4],[1.95,2.05],[.12,2.2]] as const
// And belly, quarters and knees, of which a wing always hides some for a moment.
export const bodyAt=[[.1,1.1],[-.8,1.25],[.9,.75]] as const
// The share of a jump, from the last stride to the landing, in which chest, head or rider cannot be seen from there.
export function hiddenFrom(c:Course,g:Gate,from:readonly number[]){
 planOf(c);const map=made.map;let n=0,out=0
 for(const [u,h] of jumpOf(g))for(const [on,up] of seenAt){
  const px=g.p[0]+g.d[0]*(u+on),pz=-(g.p[1]+g.d[1]*(u+on)),far=hypot(px-from[0],pz-from[2]),parts=far*fine;n++
  for(let k=1;k<parts-4;k++){const t=k/parts,sx=from[0]+(px-from[0])*t,sz=from[2]+(pz-from[2])*t,i=Math.floor((sx+sheet.x)*fine),j=Math.floor((sz+sheet.z)*fine);if(i>=0&&j>=0&&i<W&&j<H&&map[j*W+i]>from[1]+(up+h-from[1])*t){out++;break}}
 }
 return out/n
}
// The way of a jump along its line: metres past the front rail, and how high he is there.
export function jumpOf(g:Gate){
 const off=-1.9-.1*g.h,on=g.l+2.1+.2*g.h,out:number[][]=[],top=.35+.45*g.h
 for(let u=off-3.6;u<=on;u+=.4){const t=clip((u-off)/(on-off));out.push([u,4*top*t*(1-t)])}
 return out
}
function hidden(c:Course,map:Float32Array,g:Gate,q:Stand){
 let out=0,n=0,near=0,beyond=0,fills=0,fullest=0;const f=floorOf(c),way=jumpOf(g)
 for(const [u,h] of way){
  const at=(along:number,side:number)=>[g.p[0]+g.d[0]*along+g.d[1]*side,-(g.p[1]+g.d[1]*along-g.d[0]*side)]
  const [x,z]=at(u+flank.ahead+q.lead,q.side*flank.away),y=1.25+.41*h+q.lift
  beyond+=smooth(-inside(f,x,z)/2)
  for(const [points,much] of [[seenAt,1],[bodyAt,.35]] as const)for(const [on,up] of points){
   const [px,pz]=at(u+on,0),py=up+h;let clear=true
   for(let k=1;k<fine*flank.away-4&&clear;k++){
    const t=k/(fine*flank.away),sx=x+(px-x)*t,sz=z+(pz-z)*t,i=Math.floor((sx+sheet.x)*fine),j=Math.floor((sz+sheet.z)*fine)
    if(i<0||j<0||i>=W||j>=H)continue
    const top=map[j*W+i];if(!top||top<y+(py-y)*t)continue
    // Over the rails of his own fence he is seen: that is the picture.
    const [along,off]=across(g,sx,-sz);if(abs(off)<g.w/2-.1&&along>-.5&&along<g.l+.5)continue
    clear=false;near+=much*max(0,1-k/(3*fine))
   }
   n+=much;if(!clear)out+=much
  }
  // How much of the picture is filled by what stands nearer than he does.
  const px=x-(g.p[0]+g.d[0]*(u+.2)),pz=z+(g.p[1]+g.d[1]*(u+.2)),far=hypot(px,pz),dy=(1.26+.74*h-y)/far;let full=0
  for(let c=-2;c<=2;c++)for(let r=-2;r<=2;r++){
   const tx=(-px+c*.23*pz)/far,tz=(-pz-c*.23*px)/far,ty=dy+r*.13
   for(let d=.4;d<.84*far;d+=1/fine){const i=Math.floor((x+tx*d+sheet.x)*fine),j=Math.floor((z+tz*d+sheet.z)*fine);if(i>=0&&j>=0&&i<W&&j<H&&map[j*W+i]>max(.4,y+ty*d)){full++;break}}
  }
  fills+=full/25;fullest=max(fullest,full/25)
 }
 // What stands right before the lens is worse than what stands far away, for it fills the picture.
 return (out+near)/n+flank.fill*(fills/way.length+.5*fullest)+1.5*beyond/way.length
}
// The same for another core, which has no scene.
export function walkThere(q:{c:Course,built:typeof built}){built=q.built;return {plan:planOf(q.c),way:wayPast(q.c)}}
export type Plan={stands:(Stand|undefined)[],turns:number[]}
let made:{of:Course|undefined,list:unknown,map:Float32Array,plan:Plan}={of:undefined,list:0,map:none,plan:{stands:[],turns:[]}}
export function planOf(c:Course):Plan{
 // Where nothing is planted there is a new empty list each time.
 const known=things(c),list=built.of===name(c)?0:known.length?known:0;if(made.of===c&&made.list===list&&made.map===built.map)return made.plan
 const map=heights(c),jumps=c.g.flatMap((g,i)=>g.k?[i]:[]),best=c.g.map(g=>g.k?[-1,1].map(side=>{
  let best:Stand={side,lift:0,lead:0,hidden:9},least=9
  for(const lift of flank.lifts)for(const lead of flank.leads){const q={side,lift,lead,hidden:0},all=hidden(c,map,g,q)+flank.lift*lift+flank.lead*abs(lead);if(all<least-1e-6){least=all;best={...q,hidden:all}}}
  return best
 }):undefined)
 // How far he turns on the way from one fence to the next, by the line of the course.
 const near=(g:Gate)=>{let at=0,least=1e9;c.route.forEach((p,i)=>{const d=hypot(p[0]-g.p[0],p[1]-g.p[1]);if(d<least-1e-6){least=d;at=i}});return at}
 const turns=c.g.map(()=>0);let from=0
 for(const i of jumps){const to=near(c.g[i]);let sum=0,was:number|undefined
  for(let k=from+1;k<=to;k++){const [p,q]=[c.route[k-1],c.route[k]];if(hypot(q[0]-p[0],q[1]-p[1])<.05)continue;const yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);if(was!==undefined)sum+=angle(yaw-was);was=yaw}
  turns[i]=sum;from=max(from,to)}
 // The best sides for the whole round: it goes to the other one only where a turn allows it.
 const cost:number[][]=[],back:number[][]=[]
 jumps.forEach((i,n)=>{cost[n]=[0,1].map(s=>best[i]![s].hidden);back[n]=[0,1]
  if(n)[0,1].forEach(s=>{const stay=cost[n-1][s],go=cost[n-1][1-s]+flank.change+(abs(turns[i])>flank.turn?0:9);back[n][s]=go<stay?1-s:s;cost[n][s]+=min(go,stay)})})
 const stands:(Stand|undefined)[]=c.g.map(()=>undefined);let s=jumps.length?+(cost.at(-1)![1]<=cost.at(-1)![0]):1
 for(let n=jumps.length-1;n>=0;n--){stands[jumps[n]]=best[jumps[n]]![s];s=back[n][s]}
 made={of:c,list,map:built.map,plan:{stands,turns}};return made.plan
}
// --- Past what stands between the fences --------------------------------------------
type Way={x:Float32Array,z:Float32Array,away:Float32Array[],up:Float32Array[],lead:Float32Array[]}
let walked:{of:Course['route']|undefined,map:Float32Array,way:Way|undefined}={of:undefined,map:none,way:undefined}
// Trackside and Grandstand: metres ahead of him and above his ground.
const lenses=[[flank.ahead,1.25],[stand.ahead,stand.up]] as const
export function wayPast(c:Course):Way|undefined{
 // Only where the fences stand as they are built. Without them nobody knows what hangs over the way.
 if(built.of!==name(c)||c.route.length<3)return
 if(walked.of===c.route&&walked.map===built.map)return walked.way
 const bits=built.bits,line:number[][]=[[...c.route[0]]]
 // Every metre of the line.
 for(const q of c.route){let p=line.at(-1)!,d=hypot(q[0]-p[0],q[1]-p[1]);while(d>=1){p=[p[0]+(q[0]-p[0])/d,p[1]+(q[1]-p[1])/d];line.push(p);d=hypot(q[0]-p[0],q[1]-p[1])}}
 const m=line.length,yaw=line.map((_,i)=>{const p=line[max(0,i-2)],q=line[min(m-1,i+2)];return Math.atan2(q[0]-p[0],q[1]-p[1])})
 const solid=(x:number,y:number,z:number)=>{const i=Math.floor((x+sheet.x)*fine),j=Math.floor((z+sheet.z)*fine),k=Math.floor(y*4);return i>=0&&j>=0&&i<W&&j<H&&k>=0&&k<32&&(bits[j*W+i]>>>k&1)>0}
 // What the lens does at each metre by itself.
 const s=new Float32Array(64),own=besideHim(false),does:Beside[]=[];let next=0
 for(let i=0;i<m;i++){
  while(next<c.g.length&&(()=>{const [on,off]=across(c.g[next],line[i][0],line[i][1]);return on>c.g[next].l+.5&&on<4&&abs(off)<3})())next++
  s[0]=i/past.pace*120;s[1]=line[i][0];s[2]=line[i][1];s[3]=yaw[i];s[4]=past.pace;s[24]=min(next,c.g.length-1);does.push(own(c,s,!i,0))
 }
 const f=floorOf(c),S=past.soft,way:Way={x:Float32Array.from(line,p=>p[0]),z:Float32Array.from(line,p=>-p[1]),away:[],up:[],lead:[]}
 lenses.forEach(([on,high],which)=>{
  const K=past.away.flatMap(a=>past.up[which].flatMap(u=>past.lead.map(l=>[a,u,l] as const))),n=K.length,step=K.map(([a,u,l])=>K.map(([b,v,o])=>past.hurry*(abs(a-b)+abs(u-v)+.7*abs(l-o))))
  const look=(i:number,k:number)=>{
   const [away,up,lead]=K[k],q=does[i],y=high+q.lift+up;let out=0
   for(const side of past.beside){
    const dx=sin(yaw[i]),dz=-cos(yaw[i]),x=line[i][0]-dz*side,z=-line[i][1]+dx*side,d=on+q.lead+lead+away*cos(q.round),r=away*sin(q.round),lx=x+dx*d-dz*r,lz=z+dz*d+dx*r
    let hit=0;for(const a of [-1,0,1])for(const b of [-1,0,1])if(solid(lx+a*past.skin,y+b*past.skin,lz)||solid(lx,y+b*past.skin,lz+a*past.skin))hit=1
    out+=hit
    const wall=inside(f,lx,lz);if(wall<flank.room)out+=min(1,.4*(flank.room-wall))
    for(const [points,much] of [[seenAt,1],[bodyAt,.35]] as const)for(const [a,h] of points){
     const px=x+dx*a,pz=z+dz*a,far=hypot(px-lx,pz-lz,h-y);for(let t=0;t<far-.7;t+=.2){const e=t/far;if(solid(lx+(px-lx)*e,y+(h-y)*e,lz+(pz-lz)*e)){out+=much/4.05*(1+max(0,1-t/past.clear));break}}
    }
   }
   return out/past.beside.length
  }
  const e=engine(),{half,north,south}=f,all=e&&besideTheWay(e,bits,line.map((p,i)=>[p[0],p[1],yaw[i],does[i].lift,does[i].lead,does[i].round]),K,{ahead:on,high,half,north,south,skin:past.skin,room:flank.room,clear:past.clear,beside:past.beside})
  const alone=line.map((_,i)=>all?all[i*n]:look(i,0)),sum=new Float32Array(m*n),from=new Uint8Array(m*n)
  for(let i=0;i<m;i++){
   // Nobody has to look further where nothing is in the way for some strides.
   let near=false;for(let j=max(0,i-14);j<=min(m-1,i+14)&&!near;j++)near=alone[j]>.05
   for(let k=0;k<n;k++){
    const [away,up,lead]=K[k];sum[i*n+k]=past.nearer*(past.away[0]-away)+past.higher*abs(up)+past.ahead*abs(lead)+(k?near?all?all[i*n+k]:look(i,k):0:alone[i])
    if(!i)continue
    let least=1e9;for(let o=0;o<n;o++){const v=sum[(i-1)*n+o]+step[o][k];if(v<least){least=v;from[i*n+k]=o}}
    sum[i*n+k]+=least
   }
  }
  let k=0;for(let q=1;q<n;q++)if(sum[(m-1)*n+q]<sum[(m-1)*n+k])k=q
  const raw=new Uint8Array(m);for(let i=m-1;i>=0;i--){raw[i]=k;k=from[i*n+k]}
  // It is there before the thing begins and stays until it has ended, and the slope without corners lies outside.
  const drawn=(which:0|1|2)=>{
   const own=K[0][which],held=Float32Array.from(raw,(_,i)=>{let v=K[raw[i]][which];for(let j=-past.holds;j<=past.holds;j++){const q=K[raw[max(0,min(m-1,i+j))]][which];if(abs(q-own)>abs(v-own))v=q}return v})
   return Float32Array.from(raw,(_,i)=>{let v=0,w=0;for(let j=-S;j<=S;j++){const e=1+cos(PI*j/(S+1));v+=e*held[max(0,min(m-1,i+j))];w+=e}return v/w})
  }
  way.away.push(drawn(0));way.up.push(drawn(1));way.lead.push(drawn(2))
 })
 walked={of:c.route,map:built.map,way};return way
}
// Where he is on that line, and what the lens does there.
function strolls(){
 const near=new Spring(),high=new Spring(),far=new Spring();let last=-1,index=0,of:Way|undefined
 return (c:Course,s:Float32Array,which:0|1,cut:boolean)=>{
  const way=wayPast(c),time=s[0]/120,dt=time-last,fresh=cut||dt<0||dt>.55||way!==of;last=time;of=way
  if(!way)return {away:flank.away,up:0,lead:0}
  const n=way.x.length,x=s[1],z=-s[2],gap=(i:number)=>(way.x[i]-x)**2+(way.z[i]-z)**2
  // The line crosses itself. He goes on along it and never leaps to the other branch.
  let best=min(index,n-1);if(!fresh)for(let i=max(0,index-8);i<min(n,index+20);i++)if(gap(i)<gap(best))best=i
  if(fresh||gap(best)>past.off[1]**2){const on=(i:number)=>{const j=min(n-1,i+1),k=max(0,j-1);return (way.x[j]-way.x[k])*sin(s[3])-(way.z[j]-way.z[k])*cos(s[3])>.3?0:30};for(let i=0;i<n;i++)if(gap(i)+on(i)<gap(best)+on(best))best=i}
  index=best
  // The springs come so much later, so it looks ahead by that.
  const e=max(0,min(n-1,best+((x-way.x[best])*sin(s[3])-(z-way.z[best])*cos(s[3])+1.7*s[4]/past.weight))),i=Math.floor(e),j=min(n-1,i+1),f=e-i,[a,b]=past.off,on=1-smooth((Math.sqrt(gap(best))-a)/(b-a)),step=fresh?0:dt,at=(v:Float32Array)=>v[i]*(1-f)+v[j]*f
  return {away:flank.away+near.track(on*(at(way.away[which])-past.away[0]),step,past.weight),up:high.track(on*at(way.up[which]),step,past.weight),lead:far.track(on*at(way.lead[which]),step,past.weight)}
 }
}
// --- The way of the lens ----------------------------------------------------------
// Radians to the right of his heading at which it stands, metres up and metres ahead.
export type Beside={round:number,lift:number,lead:number,away:number}
export function besideHim(strays=true){
 const goes=strays?strolls():undefined,swing=new Spring(),high=new Spring(),far=new Spring();let last=-1,yaw=0,way=0
 return (c:Course,s:Float32Array,cut:boolean,which:0|1=0):Beside=>{
  const {stands,turns}=planOf(c),time=s[0]/120,dt=time-last,fresh=cut||dt<0||dt>.55;last=time
  // The fence before him and the one behind him. Where he is says how much each of them counts.
  let lift=0,lead=0,sum=0,next:Stand|undefined,turning=0,close=false
  const count=c.g.length,at=min(count,max(0,s[24]))
  let past=at-1;while(past>=0&&!stands[past])past--
  let i=at;while(i<count&&!stands[i])i++
  // In a combination the one behind it counts already.
  for(let k=max(0,at-2);k<min(count,i+2);k++){const q=stands[k];if(!q)continue
   const g=c.g[k],[along,off]=across(g,s[1],s[2]),d=along<0?hypot(along,off):along-g.l,[a,b]=flank.before,[e,f]=flank.after,w=along<0?smooth((a-d)/(a-b)):(1-smooth((d-e)/(f-e)))*(1-smooth((abs(off)-3)/4))
   sum+=w;lift+=w*q.lift;lead+=w*q.lead
   if(k===past&&along<g.l+f*.6&&abs(off)<4)close=true
  }
  if(sum>1){lift/=sum;lead/=sum}
  next=close?stands[past]:stands[i]??stands[past];turning=close?0:turns[i]??0
  const goal=(next?.side??1)*PI/2
  if(fresh){way=goal;yaw=s[3]}
  // He turns and the lens stays where it was. What is still missing when he goes straight again it makes good slowly.
  const turned=abs(angle(s[3]-yaw));yaw=s[3]
  const lack=angle(goal-way)
  if(abs(lack)>1e-6){
   // To the left he comes round before the lens and to the right towards it, so it stands still in the ring.
   const to=abs(lack)>.8*PI&&turning?-Math.sign(turning)*abs(lack):lack
   way+=Math.sign(to)*min(abs(to),turned*PI/max(1.2,abs(turning))+flank.rest*(fresh?0:dt))
  }
  const step=fresh?0:dt,extra=goes?.(c,s,which,cut);return {round:swing.track(way,step,flank.swing),lift:high.track(lift,step,flank.soft)+(extra?.up??0),lead:far.track(lead,step,flank.soft)+(extra?.lead??0),away:extra?.away??flank.away}
 }
}
