import * as T from 'three'
import {xc,terrain,suggested} from '../content/courses'
import {singles,linked} from '../content/field'
import {audience,ropeOffset} from './banks'
import {rand} from './mesh'
import {forest} from './forest'
const {sin,cos,PI}=Math

export type Species='olive'|'cypress'|'pine'|'scrub'|'palm'
export type Plant={kind:Species,x:number,y:number,z:number,w:number,h:number,yaw:number,tint:number,fade?:number,name?:string,lean?:number,away?:number,dye?:readonly [number,number,number],grown?:boolean,open?:boolean}
// `away`: how many times further off it is than it is drawn, for the air in between. `dye`: the colour of its leaves against others of its kind.
// `open`: stands in a row that has the light from one side, so its neighbours take none from it.
// `grown`: a shrub that was let grow into a tree, as old yews are.
// `lean`: whole turns that tell the shaders how far it leans and to where (turnsOf in nature/boughs.ts).
// `name` asks for one specimen. Without it the country chooses one of its own for the species.
// Plant in the common world frame. A short school's straight run-in can cut
// the inside of a bend. Reserve it even in the full event and vice versa.
export function planting(){
 const r=rand(320042),sites:Plant[]=[]
 const reserved=new Map<number,[number,number,number][]>()
 function block(x:number,z:number,d:number){
  const k=Math.floor(x/20)*1000+Math.floor(z/20)
  let a=reserved.get(k)
  if(!a)reserved.set(k,a=[])
  a.push([x,z,d])
 }
 for(const c of [xc,...singles,...linked]){
  for(const route of [c.route,suggested(c,true)]){
   for(let i=0;i<route.length;i+=3)block(route[i][0],-route[i][1],5.8)
   block(route.at(-1)![0],-route.at(-1)![1],5.8)
  }
  for(let i=0;i<=20;i++)block(c.spawn[0]+i*sin(c.yaw),-c.spawn[1]-i*cos(c.yaw),5.8)
 }
 for(const g of xc.g.filter(g=>g.k&&!g.alt)){
  const margin=ropeOffset(xc,g)
  for(let f=-20;f<=24;f+=2)for(const side of [-1,1]){
   block(g.p[0]+f*g.d[0]+side*margin*g.d[1],-g.p[1]-f*g.d[1]+side*margin*g.d[0],2.9)
  }
  block(g.p[0],-g.p[1],margin+.4)
  if(margin>8||[2,18,30,35].includes(g.num)){
   const a=margin>12?-11.4:12.7
   block(g.p[0]+11*g.d[0]+a*g.d[1],-g.p[1]-11*g.d[1]+a*g.d[0],4)
  }
 }
 for(const v of audience(xc))block(v.x,v.z,1.2)
 function place(kind:Species,x:number,z:number,scale=1){
  const c=kind==='cypress',p=kind==='pine',b=kind==='scrub'
  const w=(c?.73+r()*.48:p?3.3+r()*1.35:b?.59+r()*.66:2.05+r()*1.48)*scale
  const h=(c?6+r()*5:p?6+r()*3.9:b?.51+r()*.76:3.46+r()*2.53)*scale
  const k=Math.floor(x/20)*1000+Math.floor(z/20)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const bucket=reserved.get(k+1000*i+j)
   if(bucket)for(const [u,v,d] of bucket)if((u-x)**2+(v-z)**2<(d+w)**2)return
  }
  sites.push({kind,x,z,y:terrain(x,-z),w,h,yaw:r()*PI*2,tint:.77+r()*.42})
  block(x,z,b?w*.41:w*.72)
 }
 // High, dark verticals around the first crossing. Umbrella pines frame
 // the second. Leave the open meadow substantially clearer on the skyline.
 for(const g of xc.g.filter(g=>g.k&&!g.alt)){
  const at=(kind:Species,f:number,a:number,s=1)=>place(kind,g.p[0]+g.d[0]*f+g.d[1]*a,-g.p[1]-g.d[1]*f+g.d[0]*a,s)
  if(g.num===11)for(let i=0;i<6;i++)at('cypress',28+i*3.7,19.4+i*1.07,1.11)
  if(g.num===26)for(let i=0;i<6;i++)at('pine',26+i*7,-17-i*1.63,1.14)
  for(const side of [-1,1]){
   const open=g.num>=13&&g.num<=16
   const k=g.num>=29&&g.num<=32?'olive':r()<.32?'pine':'olive'
   const a=side*(open?60:16+r()*14)
   for(let i=0;i<(open?4:15);i++)at(i%8===7?'cypress':k,r()*127-72,a+side*(r()*17-5))
   for(let i=0;i<21;i++)at('scrub',r()*148-75,side*(7+r()*13))
  }
 }
 for(let i=0;i<1850;i++){
  const x=r()*1810-1030,z=r()*1510-1200
  place(r()<.29?'pine':r()<.23?'cypress':'olive',x,z)
 }
 return sites
}

let layout:Plant[]|undefined
export function fieldTrees():readonly Plant[]{return layout??=planting()}
export function groves(sc:T.Scene,_low:boolean){
 const wave=forest(sc,fieldTrees(),0,true,{name:'Attica'})
 return (s:Float32Array)=>wave(s[0])
}
