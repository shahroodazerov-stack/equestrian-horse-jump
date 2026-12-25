// Geneva, the final under a roof, at its true size: a ring of 50 by 90 metres and a steel
// bowl round it, black above, light only on the sand. At the far end lies the lake.
//   geneva-form    every size of the hall     geneva-stands  the rows and who sits there
//   geneva-rig     roof, trusses and halo     geneva-light   bars of light, doors, signs
//   geneva-lake    water, mountains, fountain
import * as T from 'three'
import type {Making} from '../tribunes'
import {attend,cast} from '../crowd'
import {canvasTexture,group} from '../mesh'
import {Body,type P3} from './body'
import {crane,floorThings} from './geneva-crew'
import {halo} from './geneva-form'
import {lakeSet} from './geneva-lake'
import {Glow} from './geneva-light'
import {haloAt,rig} from './geneva-rig'
import {bowlStands} from './geneva-stands'
import type {Setting} from './places'
import {settle} from './surfaces'

const {abs,floor,PI}=Math
type C=CanvasRenderingContext2D
const tent=(x:number)=>abs(x-floor(x)-.5)*2
// Red for the halo, with white crosses and the line of the mountains.
function ribbon(c:C,w:number,h:number){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e0242b');g.addColorStop(1,'#a80f1d');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.93)';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=2){const u=x/w;c.lineTo(x,h*(.98-.5*(tent(u*8)*.6+tent(u*20)*.28+tent(u*48)*.12)))}c.lineTo(w,h);c.fill()
 for(let i=0;i<8;i++){const x=(i+.5)*w/8,y=h*.27,a=h*.052,b=h*.17;c.fillRect(x-a,y-b,2*a,2*b);c.fillRect(x-b,y-a,2*b,2*a)}
}
// Rows of diodes: a fine grid close to, a clean picture from the ring.
function screen(map:T.Texture,gain:number,cells:[number,number]){
 const m=new T.MeshBasicMaterial({map,toneMapped:false});m.color.setScalar(gain);m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 q=vMapUv*vec2(${cells[0].toFixed(1)},${cells[1].toFixed(1)}),f=abs(fract(q)-.5);float px=length(fwidth(q)),dot_=smoothstep(.5,.28,max(f.x,f.y));diffuseColor.rgb*=mix(.35+.95*dot_,1.,smoothstep(.25,.7,px));}`)};m.customProgramCacheKey=()=>'diodes'+cells;return m
}
// The screens of the halo, outside and in, and a line of light under each of them.
function haloLight(root:T.Group,glow:Glow,low:boolean){
 const n=low?40:104,p:number[]=[],uv:number[]=[],ix:number[]=[]
 for(const [k,s] of [[.62,1],[-.62,-1]]){const o=p.length/3;for(let i=0;i<=n;i++){for(const [h,v] of [[-1,0],[1.15,1]]){p.push(...haloAt(i/n,k,h));uv.push(s*4*i/n,v)}if(i){const a=o+2*i;s>0?ix.push(a-2,a,a+1,a-2,a+1,a-1):ix.push(a-2,a+1,a,a-2,a-1,a+1)
  const l=2*PI*(halo.rx+halo.rz)/2/n;glow.bar(haloAt((i-1)/n,k,-1.09),haloAt(i/n,k,-1.09),.15,700+(i-1)*l,700+i*l,.8)}}}
 const map=canvasTexture(low?1024:2048,low?64:128,c=>ribbon(c,low?1024:2048,low?64:128));map.wrapS=T.RepeatWrapping
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 const o=new T.Mesh(g,screen(map,.92,[330,18]));o.name='Halo';o.userData.noShadow=true;root.add(o)
}
function build(m:Making){
 const {low}=m,glow=new Glow(),show=group(m.sc),b=new Body();show.name='Final lights'
 // Whoever works up there or at the edge wears black.
 const crew=(p:P3,yaw:number,k=0)=>attend(m.sc,new T.Vector3(...p),yaw,{who:cast.crew[k%2],stand:true,phase:(p[0]*1.7+p[2]*.9+20)%6.3,shade:.55})
 const root=bowlStands(m,glow)
 rig(m,b,glow,crew);floorThings(m,b,crew);crane(m,b,crew);lakeSet(m,b);haloLight(show,glow,low);glow.into(show)
 const steel=group(m.sc);b.into(steel);settle(steel,{cast:false,open:(_x,y,z)=>y>10?.16+.20*Math.max(0,1-(y-10)/11)+(z<-38?.05:0):.5});steel.name='Rig of the show'
 return root
}
export const geneva:Setting={build}
