// What water does round a tray and a pool. The sand is darker where it slops over, widest on
// the side where they land. A hose lies where somebody let go of it when the tray was full.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {Craft,iron,M,type P3} from './fences-craft'
import {tube} from './fences-parts'
import {design} from './fence-style'
import {stops} from '../../content/circuit'
import {ringLot} from './planters-lot'
const {sin,PI,atan2,max,round}=Math
const reach=1.15
let sheet:T.MeshStandardMaterial|undefined
// One flat sheet over the ground for all the wet places of a ring. `half` holds the size of
// the water, uv the metres from its middle.
function wetSand(){
 const m=new T.MeshStandardMaterial({name:'Wet sand',color:0x3b2f20,roughness:.62,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,envMapIntensity:.8})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 half_;varying vec3 vHalf;varying vec2 vAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHalf=half_;vAt=uv;')
  s.fragmentShader=`varying vec3 vHalf;varying vec2 vAt;
   float dh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float dn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dh(i),dh(i+vec2(1,0)),f.x),mix(dh(i+vec2(0,1)),dh(i+1.),f.x),f.y);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   {
    vec2 out_=max(abs(vAt)-vHalf.xy,0.);float d=length(out_)-.10*step(0.,vAt.y),a=atan(vAt.y,vAt.x);
    // Splashes throw tongues, and further out there are only spots.
    float grass_=step(50.,vHalf.z),wide=.20+.80*pow(dn(vAt*1.15+vHalf.z),1.5)+.24*dn(vAt*3.7+vHalf.z*2.),soak_=1.-smoothstep(wide*.45,wide,d+.10*(dn(vAt*13.)-.5)+.05*(dn(vAt*31.)-.5));
    // Turf drinks it: only the edge has been trodden bare.
    soak_*=mix(1.,.62*smoothstep(.55,.05,d),grass_);
    vec2 g=vAt*7.+vHalf.z,c=floor(g),o=fract(g)-.5-(vec2(dh(c+.3),dh(c+7.7))-.5)*.5;float spot=step(.72,dh(c+3.1))*(1.-smoothstep(.10,.30*dh(c+9.)+.12,length(o)))*(1.-smoothstep(.55,1.0,d));
    diffuseColor.a=max(soak_*(.66+.18*dn(vAt*5.)),spot*.50*(1.-grass_));diffuseColor.rgb*=.75+.5*dn(vAt*43.);
   }`)
 }
 m.customProgramCacheKey=()=>'wet sand'
 return m
}
export function waterside(sc:T.Scene,c:Course,low:boolean){
 const lot=ringLot(sc),pos:number[]=[],uv:number[]=[],half:number[]=[],idx:number[]=[],site=c.circuit?.site??0,turf=!stops[site]?.sand
 for(const g of c.g){
  const open=g.k===2;if(!open&&(g.k!==1||design(c,g)?.kind!=='water'))continue
  const z0=open?.02:.37,z1=open?-g.l:-max(.55,g.l-.12)-.05,w=g.w/2+(open?.06:-.05),seed=site*7+g.num*3,at=new T.Matrix4().makeRotationY(atan2(-g.d[0],g.d[1])).setPosition(g.p[0],0,-g.p[1])
  const mid=(z0+z1)/2,hz=(z0-z1)/2,n=pos.length/3,p=new T.Vector3()
  for(const [x,z] of [[-1,1],[1,1],[1,-1],[-1,-1]]){p.set(x*(w+reach),.012,mid+z*(hz+reach)).applyMatrix4(at);pos.push(p.x,p.y,p.z);uv.push(x*(w+reach),-z*(hz+reach));half.push(w-.03,hz-.03,seed%23+(turf?64:0))}
  idx.push(n,n+1,n+2,n,n+2,n+3)
  if(!lot||low)continue
  const k=new Craft(low,seed,.6),s=seed%2?1:-1
  if(open){
   // The edge of the liner comes out under the laths and lies in folds on the sand.
   const m=M('glaze',0x1a2229,{rough:.5,wear:.9}),over=(len:number,X:number,Z:number,ry:number,q:number,out:number)=>k.in(X,0,Z,()=>k.skin(m,round(len*8),3,(u,v)=>{const a=(u-.5)*len,f=.6*sin(a*5.3+q)+.4*sin(a*13+q*2.1),i=round(v*3);return [a,[.052,.040+.016*max(0,f),.020+.020*max(0,f),.004][i],[-.02,.03,out*(.55+.14*f),out*(1+.22*f)][i]]},{t:.003,back:false}),{ry})
   over(g.w+.3,0,-g.l-.055,PI,seed,.17);for(const e of [-1,1])over(g.l+.1,e*(g.w/2+.115),-g.l/2,e*PI/2,seed+5+e*2,.11)
  }
  if(seed%3!==1){
   // Flat where it is empty, round where water still stands in it.
   const x0=g.w/2-.03,z=open?.30:.42,m=M('glaze',[0x3f5a35,0x20262b,0x8a5a2e][seed%3],{rough:.55,wear:.8}),way=(t:number):P3=>[s*(x0+(open?.35:.05)+1.55*t),t<.05?.075-.6*t:.016+.004*sin(t*30),z+.62*sin(t*4.2+.4)*t+.20*sin(t*9.5)*(1-t)]
   tube(k,m,way,()=>.0125,46,7);const e=way(1),b=way(.985);k.rod(M('brass',0xb98f4a,{rough:.45,metal:.8,wear:.6}),[e[0],.018,e[2]],[e[0]+(e[0]-b[0])*3,.019,e[2]+(e[2]-b[2])*3],.015,.012,8)
  }
  // The mark to which the tray is filled, chalked on a stake that nobody took away.
  if(!open&&seed%4===0){const x=s*(g.w/2+.30);k.box(M('oak',0xa88a5c,{wear:.8}),x,.10,z1-.22,.035,.20,.016,{rz:.05*s,ry:.4});k.box(iron(0xf2efe6),x,.055,z1-.213,.036,.006,.018,{rz:.05*s,ry:.4})}
  lot.craft.take(k,at)
 }
 if(!idx.length||low)return
 const g=new T.BufferGeometry(),n=pos.length/3;for(const [name,a,q] of [['position',pos,3],['uv',uv,2],['half_',half,3]] as const)g.setAttribute(name,new T.Float32BufferAttribute(a,q))
 g.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:3*n},(_,i)=>+(i%3===1)),3));g.setIndex(idx)
 const o=new T.Mesh(g,sheet??=wetSand());o.name='Wet sand';o.receiveShadow=true;o.renderOrder=1;sc.add(o)
}
