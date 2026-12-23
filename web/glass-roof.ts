import * as T from 'three'
import {V,box,clip,mesh} from './mesh'
import {roofShadow,sampleRoof} from './roof-shadow'
import {daylightAxis} from './mast'

// Share the actual roof frame with the sand and the moving subjects.
// When baking the direct light, omit the luminous panes. Their diffuse
// contribution is already part of the hall environment.
// The steel has the pale grey-green of the restored nave. Over the crossing
// the barrel opens into the great dome.
const rib=0x90a694
export const dome={radius:24,spring:36.9,height:17.5}
const open=(x:number)=>Math.abs(x)<dome.radius?Math.sqrt(dome.radius**2-x*x):0
export function barrelFrame(root:T.Group,panes?:T.Group){
 const steps=24,pitch=166/40
 const span=(g:T.Group,col:number,x:number,y:number,u:number,v:number,z:number,t:number,d:number)=>{
  if(Math.hypot((x+u)/2,z)<dome.radius)return
  box(g,col,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.03,t,d).rotation.z=Math.atan2(v-y,u-x)
 }
 const along=(x:number,y:number,w:number,h:number)=>{const gap=open(x);if(gap)for(const s of [-1,1])box(root,rib,x,y,s*(83+gap)/2,w,h,83-gap);else box(root,rib,x,y,0,w,h,166)}
 for(let i=0;i<steps;i++){
  const a=i*Math.PI/steps,b=(i+1)*Math.PI/steps
  const x=68*Math.cos(a),u=68*Math.cos(b),y=18+18*Math.sin(a),v=18+18*Math.sin(b)
  for(let j=0;j<40;j++){
   const z=(j-19.5)*pitch
   if(panes){
    const tone=[0xc7dedd,0xa1ced4,0xa5c4cd,0xbcd4cf,0xd6e7e6][(i*19+j*13+i*j*3)%5]
    span(panes,tone,x,y,u,v,z,.07,pitch-.035)
   }
   if(j)span(root,rib,x,y-.097,u,v-.097,z-pitch/2,.086,.092)
  }
  for(const f of [.33,.67])along(x+(u-x)*f,y+(v-y)*f-.075,.083,.132)
  along(x,y-.18,.24,.38)
  if(i===steps-1)along(u,v-.18,.24,.38)
  for(let j=-10;j<=10;j++){
   const z=j*8.2
   span(root,rib,x,y-.41,u,v-.41,z,.39,.37)
   span(root,rib,x,y-2.08,u,v-2.08,z,.22,.25)
   span(root,rib,x,y-(i%2?.41:2.08),u,v-(i%2?2.08:.41),z,.14,.17)
  }
 }
}

// Twenty-four ribs, nine hoops and a lantern on a drum of glass. The ring
// follows the barrel it stands on.
export function cupola(root:T.Group,panes:T.Group){
 const {radius:R,spring,height}=dome,n=24,rows=9,{PI,sin,cos}=Math
 const strut=(a:T.Vector3,b:T.Vector3,w:number,d:number,col=rib)=>{const o=box(root,col,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,w,d,a.distanceTo(b)+.03);o.lookAt(b.x,b.y,b.z);return o}
 const base=(a:number)=>V(R*cos(a),18+18*sin(Math.acos(R*Math.abs(cos(a))/68)),R*sin(a))
 const at=(a:number,t:number,grow=0)=>{const e=t*1.42;return V((R+grow)*cos(e)*cos(a),spring+(height+grow)*sin(e),(R+grow)*cos(e)*sin(a))}
 const p:number[]=[],rgb:number[]=[],ix:number[]=[],tint=new T.Color()
 const pane=(q:T.Vector3[],i:number)=>{const k=p.length/3;tint.set([0xc7dedd,0xb3d4d8,0xbccfd2,0xd6e7e6][i%4]);for(const v of q){p.push(v.x,v.y,v.z);rgb.push(tint.r,tint.g,tint.b)}ix.push(k,k+1,k+2,k,k+2,k+3)}
 for(let i=0;i<n*2;i++){
  const a=i*PI/n,b=(i+1)*PI/n,main=i%2===0
  strut(base(a),base(b),.75,.95);strut(at(a,0),at(b,0),.5,.55);strut(base(a),at(a,0),main?.4:.12,main?.4:.12)
  pane([base(a),base(b),at(b,0),at(a,0)],i)
  for(let j=0;j<rows;j++){
   const t=j/rows,u=(j+1)/rows
   if(main){strut(at(a,t),at(a,u),.3,.5);strut(at(a,t,-1.5),at(a,u,-1.5),.18,.22);strut(at(a,j%2?t:u),at(a,j%2?u:t,-1.5),.11,.11)}else if(j<7)strut(at(a,t),at(a,u),.09,.14)
   strut(at(a,u),at(b,u),j%3===2?.26:.12,j%3===2?.3:.16)
   pane([at(a,t),at(b,t),at(b,u),at(a,u)],i*5+j*3)
  }
 }
 const top=at(0,1),r=Math.hypot(top.x,top.z)
 for(let i=0;i<12;i++){const a=i*PI/6,b=a+PI/6,q=(a:number,y:number,k=1)=>V(r*k*cos(a),y,r*k*sin(a));strut(q(a,top.y),q(a,top.y+3),.2,.2);strut(q(a,top.y+3),q(b,top.y+3),.3,.3);strut(q(a,top.y+3),V(0,top.y+5.2,0),.16,.16);pane([q(a,top.y),q(b,top.y),q(b,top.y+3),q(a,top.y+3)],i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();g.userData.preserveTint=true
 mesh(panes,g,0xffffff).name='Dome glazing'
}

let light:Float32Array|undefined
export function palaceLight(){
 if(!light){
  const frame=new T.Group()
  barrelFrame(frame)
  light=roofShadow(frame,daylightAxis(5))
 }
 const grid=light
 return (x:number,z:number)=>{
  // At the sides less of the diffuse sky is visible above the gallery.
  const falloff=clip((Math.abs(x)-32)/13)
  return 1-.314*sampleRoof(grid,x,z)-.119*falloff*falloff*(3-2*falloff)
 }
}
