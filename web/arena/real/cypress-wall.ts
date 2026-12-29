// The wind hedge of a Spanish ring (Vejer, photographs 0174, 0182, 0206, 0232): cypresses that were planted two strides apart thirty years
// ago and have grown into one. From below it is a cliff of hanging boughs with black holes between them, along the top nearly level, because
// a tractor with a saw goes by every few winters, and what has grown since stands out of it as soft tips. The wall itself is a mesh in the shape
// of its boughs, with a picture on it that is laid from forty thousand scanned sprays (tools/assets/cypress-wall.py); before it and over its
// edge hang real ones, which move, cover each other as one rides by and break the outline.
import * as T from 'three'
import type {P3} from '../fences-craft'
import {picture} from '../../view/textures'
import {depth,high,wide} from './cypress-wall-form'
import {lot} from '../lived'
import {air,breeze} from '../planters-leaves'
import {Sprays} from './thuja'

const {sin,cos,PI,hypot,min,max,round,floor}=Math
export type Row={line:readonly (readonly [number,number])[],h:number,
 // Half its depth, how far apart its boughs lie, and on which side of the way along it one looks at it: 1 on the left.
 deep?:number,gap?:number,side:1|-1,
 // How much the top goes up and down, and where one died and a young one took its place: how far along, how high.
 wave?:number,young?:readonly (readonly [number,number])[],seed:number}
const looks=new Map<number,T.MeshStandardMaterial>()
function surface(lit:number){
 let m=looks.get(lit);if(m)return m
 looks.set(lit,m=new T.MeshStandardMaterial({name:'Cypress wall',color:new T.Color(.030,.045,.018).multiplyScalar(lit),roughness:.86,metalness:0,side:T.DoubleSide}));m.userData.kept=true;const own=m
 // Boughs of that length are never still: the wind goes along the row in slow waves, and what hangs far out swings after it.
 m.onBeforeCompile=s=>{s.uniforms.air=air;s.vertexShader='uniform vec4 air;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float t=air.x,s_=dot(position.xz,vec2(.31,.37)),high_=clamp(position.y*.22,0.,1.4),gust=.5+.5*sin(t*.55-s_*.6);
   transformed.xz+=vec2(cos(air.z),sin(air.z))*high_*(.020+.055*gust)*(.6+.4*sin(t*1.45-s_*2.2));
   transformed+=normal*high_*.035*sin(t*1.9+s_*5.+position.y*2.3)*gust;transformed.y-=high_*.02*gust*sin(t*1.7+s_*3.);}`)}
 m.customProgramCacheKey=()=>'cypress wall'
 if(typeof Image!=='undefined')void Promise.all([picture('arena/cypress-wall',{srgb:true,anisotropy:8}),picture('arena/cypress-wall-n',{anisotropy:4})]).then(([a,b])=>{for(const t of [a,b])t.wrapS=t.wrapT=T.RepeatWrapping;own.map=a;own.normalMap=b;own.normalScale.setScalar(.9);own.color.setRGB(.92*lit,.97*lit,.80*lit);own.needsUpdate=true}).catch(e=>console.warn('cypress wall: '+e))
 return m
}
let form:Uint8Array|undefined
const deep=()=>form??=Uint8Array.from(atob(depth),c=>c.charCodeAt(0))
const M=9,tall=4.5   // metres to one picture along the wall, and up
// How far a bough stands out of the wall there, 0 in the fold between two trees to 1.
const bough=(s:number,y:number)=>{const d=deep(),u=((s/M)%1+1)%1*wide,v=(((1-y/tall)%1+1)%1)*high,i=floor(u),j=floor(v),f=u-i,g=v-j,q=(a:number,b:number)=>d[(b%high)*wide+a%wide];return ((q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g)/255}
export function cypressWall(root:T.Object3D,rows:readonly Row[],low:boolean,name='Cypress hedge',lit=1,bare=false){   // `lit`: how much of the lamps of a night class reaches it
 const l=new Sprays(),pos:number[]=[],uv:number[]=[],idx:number[]=[]
 for(const q of rows){
  const {line,h,side,seed}=q,D=q.deep??1.35,gap=(q.gap??1)*(low?1.9:1),S=[0];for(let i=1;i<line.length;i++)S.push(S[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const L=S[S.length-1],at=(s:number)=>{let i=1;while(i<line.length-1&&S[i]<s)i++;const f=(s-S[i-1])/(S[i]-S[i-1]),a=line[i-1],b=line[i],l_=S[i]-S[i-1];return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,ox:side*(b[1]-a[1])/l_,oz:-side*(b[0]-a[0])/l_,ux:(b[0]-a[0])/l_,uz:(b[1]-a[1])/l_}}
  const top=(s:number)=>{let y=h+(q.wave??.35)*(.6*sin(s*.17+seed)+.4*sin(s*.61+seed*2)+.35*sin(s*1.9+seed*3));for(const [a,b] of q.young??[]){const d=(s-a)/1.5;y-=(y-b)*Math.exp(-(d**4))}const e=min(s,L-s);return y*(e<1.4?.80+.20*sin(PI/2*e/1.4):1)}
  // How far the skin stands out at a height v of 1: hollow at the foot, full at the middle, drawn in under the top. Every tree pushes its own
  // boughs forward, and between two of them there is a fold down to the ground.
  const tree=(s:number)=>{const k=s/1.75+.35*sin(s*.8+seed),f=k-floor(k);return [floor(k),f] as const}
  const fold=(s:number,v:number)=>.62*(bough(s+seed*3.1,v*top(s))-.62)+.12*sin(s*1.3+v*4.1+seed)*sin(v*8.3-s*.5)
  const out=(s:number,v:number)=>D*(v<.12?.72+.28*v/.12:v<.72?1:Math.sqrt(max(0,1-((v-.72)/.28)**2.6))*.92+.08)+fold(s,v)*(v>.9?.4:1)
  const P=(s:number,v:number):P3=>{const a=at(s),o=out(s,v);return [a.x+a.ox*o,top(s)*v,a.z+a.oz*o]}
  // The wall: a point for every hand and a half, so that each bough throws its shadow on the next, and down the far side a plain sheet.
  const nu=round(L/(low?1.5:.34*gap)),nv=low?6:round(18/gap),base=pos.length/3,m=nv+3
  for(let i=0;i<=nu;i++){const s=L*i/nu,a=at(s),y=top(s);for(let j=0;j<=nv;j++){const p=P(s,j/nv*.985);pos.push(p[0]-a.ox*.10,p[1],p[2]-a.oz*.10);uv.push((s+seed*3.1)/M,p[1]/tall)}pos.push(a.x-a.ox*D*.8,y*.80,a.z-a.oz*D*.8,a.x-a.ox*D,0,a.z-a.oz*D);uv.push((s+seed*3.1)/M,y*.8/tall,(s+seed*3.1)/M,0)
   if(i)for(let j=1;j<m;j++){const b=base+i*m+j,c=b-m;side>0?idx.push(c-1,c,b-1,c,b,b-1):idx.push(c-1,b-1,c,c,b-1,b)}}
  // Only the dark behind real trees.
  if(bare)continue
  // The boughs. Each is a branch as long as an arm and a half that comes out of the dark, lifts itself and lets its end hang; its sprays lie on it like scales.
  const du=.92*gap,dv=.84*gap,n=round(L/du);let c=0
  for(let i=0;i<n;i++){const s0=(i+.5)*du,H=top(min(L-.1,s0)),k=max(2,round((H+D*.9)/dv));for(let j=0;j<k;j++){c++
   const r=(e:number)=>lot([seed*13+i,j,e]),s=max(.15,min(L-.15,s0+(r(1)-.5)*du*1.1+(j%2)*du*.5)),y_=(j+.5+.7*(r(2)-.5))/k,over=y_*(H+D*.9)/H,crown=over>1
   // What reaches past the shoulder lies on the top, behind the edge.
   const v=crown?.985:over*.97,a=at(s),p=P(s,v),back=crown?(over-1)*H/(D*.9)*D*1.25*r(3):0,[id,f]=tree(s),own=lot([id,seed,5]),near=min(f,1-f),dark=near<.13?.62:1
   if(crown){p[0]-=a.ox*back;p[2]-=a.oz*back}
   const lift=crown?1.15:.30+.75*max(0,v-.55)-.28*(v<.2?1:0)+.35*(r(4)-.5),way=(r(5)-.5)*.9,long=(.62+.55*r(6))*(gap>1?1.25:1),dir=new T.Vector3(a.ox*.85+a.ux*way,lift,a.oz*.85+a.uz*way).normalize(),sunny=(.74+.52*r(7))*dark*(.86+.28*own)*(.80+.24*v)*lit
   const N:P3=[a.ox*(crown?.35:.9)+a.ux*way*.4,crown?.95:.42,a.oz*(crown?.35:.9)+a.uz*way*.4],q_=low?1:crown?16:10,stand=bough(s+seed*3.1,v*H);if(!crown&&stand<.20&&!low)continue
   // Each bough is a feather: shoots to both sides of it, the longest below, and its last one goes on. Blue green where it is old, yellow at the ends of this
   // spring, and one tree is never quite the colour of the next.
   const n_=low?3:crown?22:19,yellow=.10*own+.16*r(9);for(let e=0;e<n_;e++){const t=low?(e+.5)/n_:(e+.8*r(10+e))/n_,to=e%2?1:-1,wide=(.10+.85*r(20+e))*to*(1.05-.75*t),L=(low?.95:.20+.26*r(50+e)*(1.15-.6*t))*(gap>1?1.35:1),sink=-.22*t*t*(crown?.3:1),lit_=(.62+.62*r(90+e))*(.62+.50*t)*sunny,x=p[0]+dir.x*long*(t-.55)-a.ox*.05,y=p[1]+dir.y*long*(t-.55)+sink-.12,z=p[2]+dir.z*long*(t-.55)-a.oz*.05
    const turn=(r(60+e)-.5)*1.7,cs=cos(turn),sn=sin(turn),d:P3=[dir.x*.8+a.ux*wide,dir.y*.8+(crown?.75:.62-.35*t)+(r(30+e)-.5)*.3,dir.z*.8+a.uz*wide],B=.96+.16*r(40+e)
    l.add(x,max(.02,y),z,d,[a.ux*cs+a.ox*sn,.15*wide,a.uz*cs+a.oz*sn],L,L*(low?.36:.25),N,r(80+e),.40*lit_,1.0*lit_*(1+.30*yellow),[(.56+1.0*yellow)*B,.70+.6*yellow,(.92-.8*yellow)*B],crown?1.6:1)}
   // Tips that have grown since the saw.
   if(crown&&r(8)<.62){const g=.40+.85*r(9)**2,u=(r(70)-.5)*.3;for(let e=0;e<(low?2:7);e++){const t=e/(low?2:7),c=(e%2?1:-1)*(1-t)*.55;l.add(p[0]+u*a.ux,p[1]-.10+g*t,p[2]+u*a.uz,[c*a.ux+(r(76+e)-.5)*.3,1,c*a.uz+(r(79+e)-.5)*.3],[a.ux+a.ox*(r(73+e)-.5),0,a.uz+a.oz*(r(73+e)-.5)],(low?.8:.30)+.20*r(82+e),low?.24:.10,[a.ox*.5,.8,a.oz*.5],r(85+e),.52*sunny,1.05*sunny,[.74,.84,.84],2.2)}}
  }}
  // Along its edge the saw has left a brush: short shoots, upright, in front of the sky and behind it.
  for(let i=0,m=round(L/(low?.6:.10*gap));i<m;i++){const r=(e:number)=>lot([seed*17+i,e,1823]),s=max(.05,min(L-.05,L*(i+r(1))/m)),a=at(s),back=(r(2)-.25)*D*1.1,Q=P(s,.985),h_=(.20+.30*r(3)**1.6)*(low?2:1)*(gap>1?1.3:1),c=(r(4)-.5)*.8,u=.62+.6*r(5)
   l.add(Q[0]-a.ox*back,Q[1]-.10+.05*r(6),Q[2]-a.oz*back,[a.ux*c+a.ox*(.35-back*.3),1,a.uz*c+a.oz*(.35-back*.3)],[a.ux+a.ox*(r(7)-.5)*1.4,0,a.uz+a.oz*(r(7)-.5)*1.4],h_,h_*(low?.4:.26),[a.ox*.55,.75,a.oz*.55],r(8),.42*u*lit,.98*u*lit,[.58+.3*r(9),.70+.2*r(9),.84],1.5)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 const core=new T.Mesh(g,surface(lit));core.name=name+', inside';core.castShadow=core.receiveShadow=true;core.onBeforeRender=()=>breeze();root.add(core)
 if(!bare)l.build(root,name)
}
