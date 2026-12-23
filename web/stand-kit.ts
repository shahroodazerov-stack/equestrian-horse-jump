// Temporary grandstands of a show ground: a steel frame dressed in scrim, a
// deck along the top, and over it a cantilever roof or a row of white pagoda
// tents. Local z runs outwards from the rail as a negative number.
import * as T from 'three'
import {V,box,group,rand,rod} from './mesh'
import type {Patron} from './terrace'
import {lamp} from './bulbs'
import {stops} from '../content/circuit'
import {roofed} from './arena/places'
import {settle,shelter,type Finish,type Open} from './arena/surfaces'

const crest=6.96,steel=0x9aa1a4,pale=0xe9e8e2
const made:Record<number,Finish>={0x8b8171:'timber',[steel]:'zinc',0x7d8386:'zinc',0xd5d8d7:'sheet',0xc3c7c6:'sheet',0x33261d:'timber',0x5a4330:'timber',0x45474a:'stone',0xf6f5f0:'canvas',0xdedacf:'canvas',0x3b4a50:'glass',0x9fb3b6:'glass',0x6b4f38:'timber'}
export type Roof='canopy'|'canvas'|'timber'|undefined
// Where the flagpoles of the back row stand.
export const footing=(roof:Roof)=>roof==='canopy'?{y:12.94,z:-17.2}:roof==='timber'?{y:11.5,z:-19.7}:{y:crest,z:roof?-15.72:-15.62}

// The light that is left under each roof.
export function cover(roof:Roof,half:number):Open|undefined{
 const [a,b]=roof==='canopy'?[[10.65,-3.1],[12.6,-18.9]]:roof==='timber'?[[10,-6.2],[12.2,-20.4]]:[];if(!a||!b)return
 return shelter(a,[1.6,-3.3],b[1],half,(_,z)=>a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+(roof==='canopy'?.5:0))
}
function membrane(points:number[][],faces:number[][],paint:number,rough=.8){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(faces.flat())
 const flat=g.toNonIndexed();flat.computeVertexNormals()
 const m=new T.Mesh(flat,new T.MeshStandardMaterial({color:paint,roughness:rough,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true
 return m
}
export function tribune(sc:T.Object3D,at:T.Object3D,w:number,roof:Roof,trim:number,gold:number,low:boolean,site:number,guests?:Patron[]){
 // A place may bring a roof of its own over the same rows.
 const side=((Math.round(at.rotation.y/(Math.PI/2))%4)+4)%4,own=roofed[stops[site].place??'']?.[side]
 if(own){own.build({sc,at,w,side,low,night:false,trim,gold,seat:stops[site].seat,site,guests});return}
 const root=group(sc,at.position.x,at.position.y,at.position.z);root.rotation.copy(at.rotation);root.name='Grandstand frame'
 const frame=group(root),r=rand(631+site*17+Math.round(w)),half=Math.floor(w/5.25)*5.25,deck=roof==='canvas'?-22.2:-18.4,scrim=new T.Color(trim).multiplyScalar(.62).getHex()
 // The deck, its beams and the scrim that hides the frame below it.
 box(frame,0x8b8171,0,crest-.09,(deck-15.3)/2,2*half,.18,-deck-15.3);box(frame,0x4b5054,0,crest-.34,deck+.1,2*half,.34,.16)
 for(let i=0,n=Math.round(2*half/5.25);i<n;i++){
  const x=-half+(i+.5)*2*half/n,b=2*half/n
  box(frame,i%4===1?gold:scrim,x,(crest-.4)/2,deck-.02,b-.09,crest-.55,.05)
  rod(frame,steel,V(x-b/2,0,deck+.06),V(x-b/2,crest,deck+.06),.05,.05,6)
 }
 // Each end follows the rake of the seats.
 for(const s of [-1,1]){
  const p=[[s*half,.05,-3.3],[s*half,1.9,-3.3],[s*half,crest+.95,-15.3],[s*half,crest+.95,deck],[s*half,.05,deck]]
  root.add(membrane(p,[[0,1,2],[0,2,3],[0,3,4]],scrim,.9))
  for(let k=0;k<6;k++){const z=-3.6-k*2.35,y=1.9+(-z-3.3)/12*(crest-.95);rod(frame,steel,V(s*(half+.06),0,z),V(s*(half+.06),y+.15,z),.04,.04,6);if(k)rod(frame,steel,V(s*(half+.06),.2,z),V(s*(half+.06),y-1,z+2.35),.025,.025,5)}
  rod(frame,pale,V(s*(half+.02),2.05,-3.3),V(s*(half+.02),crest+1.1,-15.3),.04,.04,6)
  // Stairs up to the deck at the back.
  if(!low)for(let k=0;k<18;k++)box(frame,0x7d8386,s*(half+1.1),.2+k*crest/18,deck+.6+k*.29-2.2,1.7,.07,.31)
  if(!low)for(const q of [.3,1.95])for(const h of [0,1])rod(frame,steel,V(s*(half+q),.3+h,deck-1.6),V(s*(half+q),crest+h,deck+3.5),.026,.026,5)
 }
 for(const h of [.55,1.06])rod(frame,pale,V(-half,crest+h,deck+.05),V(half,crest+h,deck+.05),.024,.024,5)
 if(roof==='canopy'){
  // A thin deck on tapered steel, tied down behind the top row.
  const back=[12.75,deck-.5],front=[10.75,-3.1],m=8,rise=.55,line=(t:number,o=0)=>[front[0]+(back[0]-front[0])*t+rise*Math.sin(Math.PI*t)+o,front[1]+(back[1]-front[1])*t]
  const sheet=(o:number,paint:number)=>{const p:number[][]=[],f:number[][]=[];for(let i=0;i<=m;i++){const [y,z]=line(i/m,o);p.push([-half-.8,y,z],[half+.8,y,z]);if(i){const a=2*i;f.push([a-2,a-1,a+1],[a-2,a+1,a])}}root.add(membrane(p,f,paint,.6))}
  sheet(.17,0xd5d8d7);sheet(-.06,0xc3c7c6)
  box(frame,trim,0,front[0]+.03,front[1]+.03,2*half+1.7,.52,.1);box(frame,gold,0,front[0]-.2,front[1]+.05,2*half+1.7,.06,.1)
  for(const s of [-1,1])for(let i=0;i<m;i++){const [y,z]=line((i+.5)/m,.05),q=line(i/m),q2=line((i+1)/m);const b=box(frame,pale,s*(half+.8),y,z,.08,.34,Math.hypot(q2[0]-q[0],q2[1]-q[1])+.02);b.rotation.x=Math.atan2(q2[0]-q[0],-(q2[1]-q[1]))}
  const bents=Math.round(2*half/10.5)
  for(let i=0;i<=bents;i++){
   const x=-half+i*2*half/bents
   rod(frame,pale,V(x,crest,-16.2),V(x,line(.86)[0]-.1,-16.2),.13,.11,10);rod(frame,pale,V(x,0,deck+.05),V(x,line(1)[0]-.1,deck+.05),.11,.11,10)
   for(let k=0;k<m;k++){const a=line(k/m,-.12),b=line((k+1)/m,-.12),d=(t:number)=>.16+.8*Math.sin(Math.min(1,t*1.15)*Math.PI/2);rod(frame,pale,V(x,a[0],a[1]),V(x,b[0],b[1]),.045,.045,6);const e=V(x,a[0]-d(k/m),a[1]),f=V(x,b[0]-d((k+1)/m),b[1]);rod(frame,pale,e,f,.045,.045,6);rod(frame,pale,e,V(x,b[0],b[1]),.026,.026,5);rod(frame,pale,f,V(x,b[0],b[1]),.026,.026,5)}
  }
  if(!low)for(let k=1;k<m;k++){const [y,z]=line(k/m,-.1);box(frame,0xaeb3b3,0,y,z,2*half+1.4,.09,.07)}
  // Speakers and floodlights under the front edge.
  for(let i=0;i<bents;i++){const x=-half+(i+.5)*2*half/bents;box(frame,0x2a2d30,x,front[0]-.42,front[1]-.5,.42,.62,.44);for(const t of [.3,.72]){const [y,z]=line(t,-.24);lamp(frame,x,y,z,1.6,.06,.16)}}
 }
 if(roof==='timber'){
  // Posts, braces and boards under slate, falling from the brick wall behind.
  const bark=0x33261d,back=[12.3,-20.4],front=[10.1,-6.2],pitch=(t:number,o=0)=>[front[0]+(back[0]-front[0])*t+o,front[1]+(back[1]-front[1])*t],run=Math.hypot(back[0]-front[0],back[1]-front[1]),tilt=Math.atan2(back[0]-front[0],-(back[1]-front[1])),bents=Math.round(2*half/5.25)
  const slab=(t:number,o:number,t1:number,thick:number,paint:number)=>{const [y,z]=pitch((t+t1)/2,o),b=box(frame,paint,0,y,z,2*half+1.6,thick,(t1-t)*run);b.rotation.x=tilt}
  slab(-.03,.2,1.02,.09,0x45474a);slab(-.02,.11,1,.06,0x5a4330);box(frame,bark,0,front[0]+.06,front[1]+.3,2*half+1.7,.34,.09)
  for(const t of [.02,.34,.67,.97]){const [y,z]=pitch(t,-.12);box(frame,bark,0,y,z,2*half+1.2,.22,.18)}
  for(let i=0;i<=bents;i++){
   const x=-half+i*2*half/bents;const [y,z]=pitch(.5,-.02),b=box(frame,bark,x,y,z,.14,.22,run);b.rotation.x=tilt
   if(i<bents)for(const t of [.2,.72]){const l=pitch(t,-.3);lamp(frame,x+half/bents,l[0],l[1],.34,.14,.34)}
   if(i%2===0){const q=pitch(.34,-.2),p=1.9+(-q[1]-3.3)/12*(crest-.95);box(frame,bark,x,(q[0]+p)/2-.2,q[1],.2,q[0]-p+.6,.2);for(const s of [-1,1])rod(frame,bark,V(x,q[0]-1.35,q[1]),V(x+s*1.25,q[0]-.05,q[1]),.07,.07,6);rod(frame,bark,V(x,q[0]-1.35,q[1]),V(x,pitch(.10,-.12)[0],pitch(.10,-.12)[1]),.07,.07,6)}
  }
 }
 if(roof==='canvas'){
  // Pagoda tents with a swept peak, a valance and clear fronts.
  const n=Math.round(2*half/5.25),b=2*half/n,zc=-19,e=2.62,p:number[][]=[],f:number[][]=[],K=low?5:8,trimmed:number[][]=[],tf:number[][]=[]
  for(let i=0;i<n;i++){
   const x=-half+(i+.5)*b,h=b/2-.06
   for(let s=0;s<4;s++){
    const [ux,uz]=[[1,0],[0,1],[-1,0],[0,-1]][s],[vx,vz]=[-uz,ux]
    for(let k=0;k<K;k++)for(let j=0;j<2;j++){
     const q=(t:number,side:number)=>{const c=1-t,y=crest+e+2.75*Math.pow(t,1.75)-(t<.001?0:.05*Math.sin(Math.PI*t)),l=h*c+.03;return [x+ux*l+vx*l*side,y,zc+uz*l+vz*l*side]},o=p.length
     p.push(q(k/K,j-1),q(k/K,j),q((k+1)/K,j),q((k+1)/K,j-1));f.push([o,o+2,o+1],[o,o+3,o+2])
    }
    // Scalloped valance.
    const teeth=low?5:9;for(let k=0;k<teeth;k++){const a=-1+2*k/teeth,c=-1+2*(k+1)/teeth,m=(a+c)/2,t=trimmed.length,v=(side:number,y:number)=>[x+ux*(h+.02)+vx*h*side,crest+e+y,zc+uz*(h+.02)+vz*h*side];trimmed.push(v(a,.02),v(c,.02),v(c,-.22),v(m,-.34),v(a,-.22));tf.push([t,t+1,t+2],[t,t+2,t+3],[t,t+3,t+4])}
   }
   rod(frame,gold,V(x,crest+e+2.7,zc),V(x,crest+e+3.15,zc),.035,.012,6)
   for(const a of [-1,1])for(const c of [-1,1])rod(frame,pale,V(x+a*h,crest,zc+c*h),V(x+a*h,crest+e,zc+c*h),.05,.05,6)
   // Back wall with a window, a bar or flowers, and a lamp.
   box(frame,0xdedacf,x,crest+1.3,zc-h+.03,b-.2,2.5,.04)
   if(i%3!==1)box(frame,0x3b4a50,x,crest+1.55,zc-h+.06,b*.6,1.2,.03)
   box(frame,i%2?0xf1efe9:0x6b4f38,x+(r()-.5),crest+.52,zc-.8-r(),1.7,1.04,.7)
   if(!low){for(let k=0;k<2;k++){const tx=x+(k-.5)*2.2,tz=zc+1.1+.4*r();rod(frame,0xf0eee8,V(tx,crest,tz),V(tx,crest+1.06,tz),.22,.34,10);rod(frame,0xf7f5ef,V(tx,crest+1.06,tz),V(tx,crest+1.09,tz),.38,.38,12);if(r()<.6)rod(frame,[0xb8324a,0xf3f0e6,0xd98aa0,0x7f3b8c][Math.floor(r()*4)],V(tx,crest+1.12,tz),V(tx,crest+1.34,tz),.1,.17,7)}}
  }
  const cloth=membrane(p,f,0xf6f5f0,.75);root.add(cloth,membrane(trimmed,tf,trim,.85))
  // After dusk the canvas glows from the lamps below it.
  if(sc.userData.dusk){const lit=cloth.material as T.MeshStandardMaterial;lit.emissive=new T.Color(1,.60,.28).multiplyScalar(.24)}
  for(let i=0;i<n;i++)for(const s of [-1,1])lamp(frame,-half+(i+.5)*b+s*b*.24,crest+e-.12,zc+.2,.16,.16,.16)
  // Glass balustrade behind the last row of seats.
  box(frame,pale,0,crest+1.1,-15.55,2*half,.05,.07);box(frame,0x9fb3b6,0,crest+.55,-15.55,2*half,.95,.02)
  if(guests)for(let i=0,k=low?n:3*n;i<k;i++){
   const x=(r()-.5)*(2*half-2),z=-16.1-Math.pow(r(),1.7)*3.4,y=at.rotation.y,s=Math.sin(y),c=Math.cos(y)
   guests.push({x:at.position.x+c*x+s*z,y:at.position.y+crest,z:at.position.z-s*x+c*z,yaw:y+(r()-.5)*1.5+(r()<.2?Math.PI*.8:0),size:.93+.13*r(),width:.86+.2*r(),kind:Math.floor(r()*8),shirt:Math.floor(r()*3),phase:r()*6.283,lean:0,shade:1.02-.2*r(),row:0})
  }
 }
 for(const o of [...root.children])if(o instanceof T.Mesh&&!(o.material as T.MeshStandardMaterial).emissive.getHex())frame.add(o)
 settle(frame,{cell:110,made:{...made,[scrim]:'canvas',[trim]:roof==='canvas'?'canvas':'steel',[gold]:'steel'},open:cover(roof,half)})
 return root
}
