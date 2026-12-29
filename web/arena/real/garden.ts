// The gardener of a place that builds itself: whatever ring-props.ts, planters.ts and the leaves know,
// set out in metres of the world and put up as two meshes for each part of the ground.
//
//   const g=garden(s,31);g.put(palms([0,0,4.2]),-20,12);g.bed([-9,3],[4,3],{leaf:'fern',h:.5});g.end()
import * as T from 'three'
import {Craft} from '../fences-craft'
import {identity} from '../identity'
import {dyes} from '../../flora'
import {finish,type G} from '../planters'
import {Leaves,type Sprig} from '../planters-leaves'
import type {Prop} from '../ring-props'
import type {Stage} from './stage'

const {hypot,atan2,max,min,round,sin,cos,PI}=Math
const round_=new Set<Sprig>(['hydrangeas','rhodos','marigolds','geraniums','roses'])
export const lot=(a:number,b:number,c=0)=>{const s=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-Math.floor(s)}
export type Growth={leaf:Sprig,h:number,wide?:number,thick?:number,flower?:Sprig,dye?:number[],every?:number,tint?:number,gain?:number,y?:number,cards?:number,to?:1|-1}
export function garden(s:Stage,seed:number,fine=s.low?.25:.5){
 const {low,site}=s,id=identity(site),beds:{x:number,z:number,k:Craft,l:Leaves}[]=[],to=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 // One pair of meshes for each square of forty metres, so that what is behind the lens is not drawn.
 const plot=(x:number,z:number)=>{const X=round(x/40),Z=round(z/40);let p=beds.find(b=>b.x===X&&b.z===Z);if(!p)beds.push(p={x:X,z:Z,k:new Craft(low,seed*13+beds.length,fine),l:new Leaves(low,seed*17+beds.length,fine)});return p}
 const put=(prop:Prop,x:number,z:number,yaw=0,size=1,y=0)=>{
  const p=plot(x,z),k=new Craft(low,round(x*7+z*3+seed*50),fine),l=new Leaves(low,round(x*5+z*11+seed*70),fine)
  prop({k,l,size:'bed',site,paint:id.paint,d:id.dyes.map(d=>[...dyes(d)]),r:k.r} satisfies G)
  to.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,yaw),new T.Vector3(size,size,size));p.k.take(k,to);p.l.take(l,to)
 }
 // Growing stuff along a line, as thick as it is planted: clumps that differ in height, colour and turn.
 const row=(a:readonly [number,number],c:readonly [number,number],o:Growth)=>{
  const long=hypot(c[0]-a[0],c[1]-a[1]),wide=o.wide??.6,n=max(1,round(long*(low?1.6:o.thick??5))),yaw=atan2(c[0]-a[0],c[1]-a[1]),tone=new T.Color()
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,w=(lot(i,seed,a[0])-.5)*wide,x=a[0]+(c[0]-a[0])*t+w*cos(yaw),z=a[1]+(c[1]-a[1])*t-w*sin(yaw),{l}=plot(x,z),e=lot(i,seed,a[1]),h=o.h*(.72+.5*e),v=.82+.36*lot(i,3,seed)
   tone.set(o.tint??0xffffff).multiplyScalar(v*(o.gain??1))
   if(o.leaf==='fern')for(let j=0,m=low?3:o.cards??6;j<m;j++)l.frond('fern',x,(o.y??0)+.04,z,h*(.9+.4*lot(i,j)),h*.52,j*2*PI/m+e*3,1.15-.42*lot(j,i),1.45,{ao:.6+.35*lot(i,j,2),tint:tone,sway:.35})
   else l.tuft(o.leaf,x,o.y??0,z,h*1.15,h,o.cards??4,{tint:tone,ao:.7+.3*e})
   // Round heads sit on their leaves and look to whoever walks past. `to` is the side of the row they look to.
   if(o.flower&&round_.has(o.flower)&&i%(o.every??3)===0){const d=o.dye??[0xffffff],m=low?2:4;for(let j=0;j<m;j++){const u=lot(i,j,seed)-.5,v=lot(j,i,seed+3),to=o.to??1,rr=(.085+.055*lot(i,j,5))*max(.8,min(1.3,h/.6)),X=x+u*.42*sin(yaw)+to*(.06+.20*v)*cos(yaw),Z=z+u*.42*cos(yaw)-to*(.06+.20*v)*sin(yaw)
    l.knob(o.flower,X,(o.y??0)+h*(1.06-.62*v),Z,rr,[to*cos(yaw)*(.25+.7*v),.75-.4*v,-to*sin(yaw)*(.25+.7*v)],{tint:tone.set(d[Math.floor(lot(i,j,9)*97)%d.length]).multiplyScalar(.82+.32*lot(i,8,j)),ao:.95-.25*v,sway:.25})}}
   else if(o.flower&&i%(o.every??3)===0){const d=o.dye??[0xffffff];l.tuft(o.flower,x,(o.y??0)+h*.34,z,h*.75,h*.62,low?2:3,{bloom:true,tint:tone.set(d[Math.floor(e*97)%d.length]).multiplyScalar(.85+.3*lot(i,8)),sway:.3})}
  }
 }
 return {put,row,end(){const root=new T.Group();root.name='Flower border';s.root.add(root);for(const b of beds)for(const m of finish(root,site,b.k,b.l,low,false))if(low)m.castShadow=false;return root}}
}
