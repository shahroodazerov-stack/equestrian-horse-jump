import {ropeOffset} from './banks'
import {sow,potted} from './flora'
import * as T from 'three'
import {fordsOf,suggested,type Course,type Gate} from '../content/courses'
import {heightOn} from './wild-relief'
import {waterLine} from './nature/water-line'
import {biomes} from './wild-lands'
import {V,mesh,box,rod,group,bake} from './mesh'
import {roping} from './nature/roping'
import type {P} from './wild-houses'

const drifts=[...potted,['yellow','white'],['violet','lilac']] as const
// All village details live in fence coordinates. +X is to the right of
// the direction of travel. Keep enough space for a run-out on either line.
export function fieldMargin(local:T.Group,c:Course,g:Gate,low=false){
 if(!g.k||g.alt)return
 const split=c.g.some(f=>f.num===g.num&&f.alt)
 const at=(x:number,z:number)=>heightOn(c,g.p[0]+x*g.d[1]-z*g.d[0],g.p[1]-x*g.d[0]-z*g.d[1])-local.position.y
 // Posts and tents keep to dry ground, and off the longer way of the fence behind this one.
 const lane=c.land?suggested(c,true).filter(p=>Math.hypot(p[0]-g.p[0],p[1]-g.p[1])<42):[]
 const dry=(x:number,z:number)=>{if(!c.land)return true;const a=g.p[0]+x*g.d[1]-z*g.d[0],b=g.p[1]-x*g.d[0]-z*g.d[1];return !lane.some(p=>Math.hypot(p[0]-a,p[1]-b)<4.2)&&heightOn(c,a,b)>(waterLine(c,a,b)??-99)+.12}
 const ink=c.land?biomes[c.land].canvas:0x0d52a0,linen=c.land?0xf3ecdc:0xfffcef
 const furniture=group(local),runs:P[][]=[]
 for(const side of [-1,1]){
  const offset=side*ropeOffset(c,g)
  // Rope hangs from the post caps and follows each slope.
  for(let k=-5;k<=4;k++){
   const z=k*4.8,x=offset,y=at(x,z)
   // In a landscape the wings of the fence take the place of the rope, and the stakes are cut in the wood (web/nature/roping.ts).
   if(c.land){
    if(k===-5||!dry(x,z)||k===0&&!fordsOf(c).includes(g.num))runs.push([])
    if(dry(x,z)&&!(k===0&&!fordsOf(c).includes(g.num)))runs[runs.length-1].push([x,y,z])
    continue
   }
   box(furniture,linen,x,y+.412,z,.062,.89,.062)
   box(furniture,ink,x,y+.76,z,.067,.082,.067)
   if(k<4){
    const end=at(x,z+4.8),mid=V(x,(y+end)/2+.59,z+2.4)
    rod(furniture,linen,V(x,y+.8,z),mid,.018,.018,4)
    rod(furniture,linen,mid,V(x,end+.8,z+4.8),.018,.018,4)
    if((k+5)%4===0)for(let j=0;j<3;j++){
     let pennant=mesh(furniture,new T.ConeGeometry(.15,.26,4),j===1?0xe4af4b:ink,x,(y+end)/2+.495,z+2.4+(j-1)*.37)
     pennant.rotation.z=Math.PI;pennant.scale.x=.08
    }
   }
  }
 }
 if(c.land)roping(local,c.land,ink,runs,low)
 // A shaded officials' station at the route decisions. In a landscape every course has a stall of its own instead (web/nature/stalls.ts).
 if(!c.land&&(split||[2,11,18,26,30,35].includes(g.num))){
  const x=split?-11.4:12.7,z=-11,y=at(x,z)
  for(let a of [-1,1])for(let b of [-1,1]){
   const u=x+a*2.33,v=z+b*2.33
   rod(furniture,linen,V(u,at(u,v)-.14,v),V(u,y+2.56,v),.064,.064,6)
  }
  const roof=mesh(furniture,new T.CylinderGeometry(.32,3.88,1.68,4),linen,x,y+3.43,z)
  roof.rotation.y=Math.PI/4
  box(furniture,ink,x,y+2.5,z,5.42,.26,5.42)
  box(furniture,linen,x,y+2.63,z,5.5,.072,5.5)
  box(furniture,0x133563,x,y+.407,z+.8,2.77,.81,.8)
  box(furniture,linen,x,y+.825,z+.8,2.86,.072,.85)
  box(furniture,ink,x,y+.95,z+.72,.56,.28,.15)
  for(const side of [-1,1]){
   let px=x+side*3.18,pz=z+2.05
   rod(furniture,linen,V(px,at(px,pz),pz),V(px,y+5.2,pz),.038,.038,7)
   for(let i=0;i<5;i++)box(furniture,i===4?0xf4bc4c:ink,px+.36,y+4.75-i*.61,pz+.069*Math.sin(i),.71,.66,.06)
  }
 }
 bake(furniture,true)
 // A drift of flowers held by field stones at the foot of either flag.
 for(const side of [-1,1]){
  const x=side*(g.w/2+.72),z=-g.l*.51
  // No gardener plants them in a pond.
  if(c.land){const u=g.p[0]+x*g.d[1]-z*g.d[0],v=g.p[1]-x*g.d[0]-z*g.d[1];if(heightOn(c,u,v)<(waterLine(c,u,v)??-99)+.06)continue}
  if(g.k!==7)sow(local,'patch',V(x,at(x,z),z),1.7*g.num+side,.86+.1*Math.sin(g.num*3+side),drifts[(g.num+(side>0?2:0))%drifts.length])
 }
}
