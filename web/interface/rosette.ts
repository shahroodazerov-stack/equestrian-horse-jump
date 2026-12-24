// A rosette of satin: a pleated ring in the colour of the place, a second one
// before it, three tails, and a card in the middle with the number on it. It hangs
// from a pin, and the air of the barn moves it a little.
import * as T from 'three'
import {rand} from '../mesh'
import {ribbons} from './rosette-won'
type P=[number,number,number]
// The low sun is strong. Satin that is to look red in it has to be dyed darker.
const deep=.5,cream=new T.Color('#e9dfc6').multiplyScalar(deep),gold=new T.Color('#b98326').multiplyScalar(deep*1.1)
function sheet(rows:number,cols:number,at:(u:number,v:number)=>P,colour:(u:number,v:number)=>T.Color,hang:(u:number,v:number)=>number){
 const g=new T.PlaneGeometry(1,1,cols,rows),p=g.getAttribute('position'),n=p.count,c=new Float32Array(3*n),h=new Float32Array(n)
 for(let i=0;i<n;i++){const u=(i%(cols+1))/cols,v=Math.floor(i/(cols+1))/rows;p.setXYZ(i,...at(u,v));colour(u,v).toArray(c,3*i);h[i]=hang(u,v)}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('hang',new T.BufferAttribute(h,1));g.deleteAttribute('uv');g.computeVertexNormals();return g
}
// Pleats lie on each other like the slats of a blind, each one a little over the next.
function ring(inner:number,outer:number,pleats:number,z:number,colour:T.Color,seed:number){
 const r=rand(seed),wild=Array.from({length:pleats},()=>.75+.5*r()),dark=colour.clone().multiplyScalar(.42)
 return sheet(4,pleats*6,(u,v)=>{
  const a=u*pleats,k=Math.floor(a)%pleats,f=a-Math.floor(a),fold=f<.72?f/.72:1-(f-.72)/.28,R=inner+(outer-inner)*v+.0011*Math.sin(Math.PI*f)*v,t=(Math.floor(a)+(f<.72?f*1.16:.835+(f-.72)*.59))/pleats*2*Math.PI
  return [R*Math.sin(t),R*Math.cos(t),z+(.0010+.0052*v)*fold*wild[k]-.0040*v*v]
 },(u,v)=>{const f=u*pleats%1;return dark.clone().lerp(colour,Math.min(1,.25+.9*(f<.72?f/.72:.2))*(.45+.55*v))},()=>0)
}
function tail(width:number,long:number,lean:number,z:number,colour:T.Color,seed:number){
 const r=rand(seed),curl=.004+.006*r(),turn=1.2*r()
 return sheet(22,6,(u,v)=>{
  // The end is cut to a swallow's tail.
  const x=(u-.5)*width*(1+.12*v),y=-.012-v*(long-.012*(1-Math.abs(2*u-1))*v**6),wave=curl*Math.sin(v*5.2+turn)*v+.0018*Math.cos(Math.PI*2*(u-.5))
  return [x*Math.cos(lean)-y*Math.sin(lean),x*Math.sin(lean)+y*Math.cos(lean),z+wave]
 },(u,v)=>colour.clone().multiplyScalar(.62+.38*Math.min(1,v*4)-.10*Math.abs(2*u-1)**6),(_u,v)=>v)
}
function merge(all:T.BufferGeometry[]){
 const parts=all.map(g=>{const q=g.index?g.toNonIndexed():g;if(q!==g)g.dispose();return q}),n=parts.reduce((s,g)=>s+g.getAttribute('position').count,0),out=new T.BufferGeometry()
 for(const [k,size] of [['position',3],['normal',3],['color',3],['hang',1]] as const){const a=new Float32Array(size*n);let at=0;for(const g of parts){const b=g.getAttribute(k);if(b)a.set(b.array,at);at+=size*g.getAttribute('position').count}out.setAttribute(k,new T.BufferAttribute(a,size))}
 for(const g of parts)g.dispose()
 return out
}
function card(place:number){
 const c=document.createElement('canvas');c.width=c.height=192;const x=c.getContext('2d')!
 x.fillStyle='#b9ae95';x.fillRect(0,0,192,192);x.strokeStyle='#6d4710';x.lineWidth=3;x.beginPath();x.arc(96,96,80,0,7);x.stroke()
 x.fillStyle='#4a2c08';x.textAlign='center';x.textBaseline='alphabetic';x.font='600 118px "Besley Variable",Besley,Georgia,serif';x.fillText(String(place),96,137)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
// Three of them, one below the other on the post of the door, the newest on top.
// Fractions of a metre in the frame of the box.
export const nails:readonly {at:P,turn:number,size:number}[]=[{at:[.684,1.485,.062],turn:.05,size:1.08},{at:[.672,1.285,.062],turn:-.07,size:1},{at:[.690,1.100,.062],turn:.03,size:.96}]
export function rosettes(places:readonly number[],world:T.Object3D){
 const root=new T.Group(),own:{dispose():void}[]=[],tick={value:0},swing:T.Group[]=[]
 const cloth=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.44,sheen:.3,sheenRoughness:.38,sheenColor:new T.Color(.5,.46,.40)});own.push(cloth)
 // The tails give way at their ends.
 cloth.onBeforeCompile=s=>{s.uniforms.tick=tick;s.vertexShader='attribute float hang;uniform float tick;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float k=hang*hang;transformed.z+=k*(.0045+.0045*sin(tick*1.1+modelMatrix[3].y*31.+position.x*22.));transformed.x+=k*.0036*sin(tick*.73+modelMatrix[3].y*17.);}`)}
 cloth.customProgramCacheKey=()=>'rosette'
 places.slice(0,nails.length).forEach((place,i)=>{
  const c=new T.Color(ribbons[place-1].cloth).multiplyScalar(deep),second=place===1?gold:cream,nail=nails[i],seed=91+17*i+place,g=new T.Group(),plain=(g:T.BufferGeometry)=>{const n=g.getAttribute('position').count,a=new Float32Array(3*n);for(let k=0;k<n;k++)gold.toArray(a,3*k);g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('hang',new T.BufferAttribute(new Float32Array(n),1));g.deleteAttribute('uv');return g}
  const shape=merge([tail(.023,.150,.17,.004,c,seed+1),tail(.023,.142,-.15,.006,c,seed+2),tail(.020,.166,.015,.009,second,seed+3),ring(.016,.058,26,.012,c,seed+4),ring(.014,.040,22,.017,second,seed+5),plain(new T.TorusGeometry(.0218,.0018,8,40).translate(0,0,.0225))]);own.push(shape)
  const map=card(place),face=new T.MeshStandardMaterial({map,roughness:.5}),disc=new T.CircleGeometry(.0215,36);own.push(map,face,disc)
  const button=new T.Mesh(disc,face);button.position.z=.0228;const body=new T.Mesh(shape,cloth);body.castShadow=body.receiveShadow=button.receiveShadow=true
  g.position.set(...nail.at);g.scale.setScalar(nail.size);g.add(body,button);swing.push(g);root.add(g)
 })
 root.name='Rosettes';world.add(root)
 return {
  root,
  step(t:number){tick.value=t;swing.forEach((g,i)=>{g.rotation.set(-.05+.008*Math.sin(t*.9+i*2),.03*Math.sin(t*.37+i),nails[i].turn+.022*Math.sin(t*.81+1.7*i)*(.6+.4*Math.sin(t*.13+i)))})},
  dispose(){root.removeFromParent();for(const o of own)o.dispose()}
 }
}
