// The rail round the ring. What it is made of says rail-table.ts, how it is joined
// rail-kinds.ts; here it goes round the four sides and stops at the gate. One mesh, and the
// clipped green goes to the hedges of the place. Athens keeps the tubes of perimeter.ts.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {rand} from '../mesh'
import {Craft,craftMaterial} from './fences-craft'
import {artwork,hasArt} from './fences-paint'
import {gateLeaf,laneOn,postReach,slender} from './gate-posts'
import {strips} from './glance'
import {makeRail} from './rail-kinds'
import {railOut} from './rail-lane'
import type {Run} from './rail-parts'
import {railOf,type Kind} from './rail-table'
import {traces} from './rail-traces'
import {ageOf,comeTo} from './wear'

const {PI,sin,cos,hypot,min,max}=Math
// How far from the gate every joint is worked out; less where there are very many of them.
const reachOf:Partial<Record<Kind,number>>={hoops:4.4,baluster:6.5,fret:3.9,bamboo:5.4,lattice:7,troughs:9,pales:9,planks:9,quay:8,deck:8,cane:8,brick:8,blocks:8.5,roundpole:9,gates:10}
export function ringRail(sc:T.Object3D,site:number,entry:number,runs:{side:number,start:number,finish:number}[],low:boolean,night=false){
 comeTo(site)
 const row=railOf(site),k=new Craft(low,site+907),r=rand(site*3571+97),green:number[][]=[],reach=postReach(site)-2.8,fine=reachOf[row.kind]??11.5,open=slender(site),plain=low?.3:.5
 for(const {side,start,finish} of runs){
  const turn=side*PI/2,c=cos(turn),s=sin(turn),d=side%2?45:60,end=side%2?60:45,world=(x:number,z:number)=>[c*x+s*z-d*s,-s*x+c*z-d*c]
  // The two long sides end at the posts of the short ones, and all of them at the gate.
  const cut=(x:number)=>Math.abs(x)>end-.01?side%2?0:.19:-reach
  const run:Run={k,row,site,side,low,age:ageOf(site),r,a:start-cut(start),b:finish+cut(finish),shutA:!!(side%2)||Math.abs(start)<end-.01&&!open,shutB:!!(side%2)||Math.abs(finish)<end-.01&&!open,
   at:x=>{const [u,v]=world(x,0),near=!low&&hypot(u-entry,v-60)<fine;k.fine=near?1:plain;return near},
   green:(x0,x1,z,y,h,w)=>green.push([...world(x0,z),...world(x1,z),y,h,w])}
  k.in(-d*s,0,-d*c,()=>{if(row.kind!=='tube')makeRail(row.kind,run);traces(run)},{ry:turn})
 }
 k.fine=low?.3:.55;k.in(entry,0,60,()=>{laneOn(k,site,low);railOut(k,site,low,(postReach(site)-2.72)/2-.02,open,r,(x0,z0,x1,z1,y,h,w)=>green.push([entry+x0,60+z0,entry+x1,60+z1,y,h,w]))})
 // Whatever leans or sags, nothing of it hangs over the line of the ring.
 for(let i=0;i<k.pos.length;i+=3){const u=k.pos[i],v=k.pos[i+2],x=Math.abs(u)-45,z=Math.abs(v)-60;if(max(x,z)<.056&&max(x,z)>-.2)if(x>z)k.pos[i]=Math.sign(u)*45.056;else k.pos[i+2]=Math.sign(v)*60.056}
 // Little light comes down to the foot.
 for(let i=0;i<k.pos.length;i+=3){const y=k.pos[i+1];if(y<.30){const f=.66+.34*min(1,max(0,y)/.30);k.col[i]*=f;k.col[i+1]*=f;k.col[i+2]*=f}}
 if(k.idx.length){
  const m=k.build(craftMaterial(site,low,!!stops[site]?.sand,hasArt(site)?()=>artwork(site,low):undefined),false);m.name='Ring rail';if(low&&!night)m.castShadow=false;sc.add(strips(m))
 }
 return green
}
// The leaf that opens turns on the left post.
export const gateLane=(_lane:T.Object3D,door:T.Object3D,site:number,low=false)=>gateLeaf(door,site,low)
