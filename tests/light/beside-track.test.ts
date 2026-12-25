// Whoever rides off the track across country: the lens stays with him. It stands a few metres above the land that is
// drawn, on a hill and in a hollow, never under it, and it does not climb because the riding does not know the hill.
// On the track itself nothing of this is felt.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {groundAt} from '../../content/courses'
import {heightOn} from '../../web/wild-relief'
import {cameraman,type Take} from '../../web/view/cameras'
const names={0:'Follow',3:'Trackside',5:'Portrait',7:'Grandstand'} as Record<number,string>
const actor={root:new T.Object3D(),face:{position:new T.Vector3(.1,2.43,0)},way:{}} as any
for(const c of trails){
 const worst:Record<number,{high:number,low:number,at:string}>={},s=new Float32Array(200);let jump=0;s[19]=-1;s[20]=-1;s[21]=99;s[4]=9
 for(const cam of [0,3,5,7]){
  const lens=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(lens,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),w=worst[cam]={high:-9,low:99,at:''}
  for(let i=0;i<c.route.length-6;i+=90)for(const off of [-260,-120,-70,-40,-22,-12,0,12,22,40,70,120,260])for(const turn of [0,2.1,4.2])for(const stands of [false,true]){
   const [x,v]=c.route[i],e=c.route[i+6],l=Math.hypot(e[0]-x,e[1]-v);s[1]=x+(e[1]-v)/l*off;s[2]=v-(e[0]-x)/l*off;s[3]=Math.atan2(e[0]-x,e[1]-v)+turn;s[0]+=600
   // As the riding tells it, and as a picture that already carries him over the hills would.
   s[33]=stands?heightOn(c,s[1],s[2]):groundAt(c,s[1],s[2])
   crew.reset()
   const {pos,target}=crew.frame(c,actor,{s,dt:1/120,time:s[0]/120,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:9,hindLens:false,turn:0,look:{head:0,eye:0}} as Take)
   const here=heightOn(c,pos.x,-pos.z),his=heightOn(c,s[1],s[2]),high=pos.y-Math.max(here,his,s[33]),low=pos.y-here
   assert(Number.isFinite(pos.y+target.y))
   if(high>w.high){w.high=high;w.at=`${off} m beside the track at ${i}`}w.low=Math.min(w.low,low)
  }
 }
 // And while he gallops away over the hills it goes up and down with the land, but never in one jump.
 {const lens=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(lens,()=>({blur:1,shake:0,speed:0,depth:1,side:0}))
  for(const i of [400,1170,2200])for(const side of [-1,1]){
   const [x,v]=c.route[i%(c.route.length-6)],e=c.route[i%(c.route.length-6)+6],l=Math.hypot(e[0]-x,e[1]-v);let last=0,was=0;crew.reset();s[3]=Math.atan2(side*(e[1]-v),-side*(e[0]-x))
   for(let k=0;k<1800;k++){s[0]++;const far=k/12;s[1]=x+Math.sin(s[3])*far;s[2]=v+Math.cos(s[3])*far;s[33]=groundAt(c,s[1],s[2]);const {pos}=crew.frame(c,actor,{s,dt:1/120,time:s[0]/120,cam:0,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:9,hindLens:false,turn:0,look:{head:0,eye:0}} as Take),step=pos.y-last;if(k>1)jump=Math.max(jump,Math.abs(step-was));was=step;last=pos.y}
  }}
 console.log(String(c.land).padEnd(10),Object.entries(worst).map(([k,w])=>`${names[+k]} ${w.low.toFixed(1)} to ${w.high.toFixed(1)} m`).join(', '),'| highest',worst[0].at,'| hardest push',(jump*120*120/9.81).toFixed(1),'g')
 for(const [k,w] of Object.entries(worst)){assert(w.low>.5,`${c.name}, ${names[+k]}: the lens is under the ground or in it: ${w.low.toFixed(2)}`);assert(w.high<6.5,`${c.name}, ${names[+k]}: the lens climbs away from him: ${w.high.toFixed(1)} m, ${w.at}`)}
}
console.log('beside the track: ok,',trails.length,'lands')
