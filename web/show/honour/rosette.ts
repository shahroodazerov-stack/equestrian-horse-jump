// The rosette on the bridle: three rows of pleated satin, a button in the middle
// and two tails. All of it is geometry, about 1,100 triangles in two draws. It is
// fixed to the head at the end of the browband. The tails hang from it, so they
// swing after the head and point to the ground and not along the cheek.
import * as T from 'three'
import type {pair} from '../../pair'
import {clip} from '../../mesh'
const {sin,cos,PI,abs}=Math
type Tones=[outer:number,inner:number,button:number]
// Which colour is the first prize depends on the country, as riders know well.
// Where none is named: gold, white and red.
const gold=0xd9a521,white=0xf3efe6,red=0xb3121c,blue=0x1d3f9c,yellow=0xf0c62e,silver=0xc3c7cc,green=0x14663a
const usual:Tones[]=[[gold,white,gold],[silver,white,silver],[red,white,gold]]
const own:Record<string,Tones[]>={
 USA:[[blue,white,gold],[red,white,gold],[yellow,white,gold]],
 AUS:[[blue,white,gold],[red,white,gold],[white,blue,gold]],
 CAN:[[red,white,gold],[blue,white,gold],[white,red,gold]],
 GBR:[[red,white,gold],[blue,white,gold],[yellow,white,gold]],
 IRL:[[red,white,gold],[blue,white,gold],[yellow,green,gold]],
 NZL:[[red,white,gold],[blue,white,gold],[yellow,white,gold]],
 ITA:[[red,white,green],[silver,white,green],[green,white,red]],
 MEX:[[red,white,green],[silver,white,green],[green,white,red]]
}
export const tonesOf=(nation:string,place:number):Tones=>(own[nation]??usual)[Math.min(2,Math.max(0,place-1))]
type Out={p:number[],c:number[],i:number[]}
// One row of box pleats: the edge runs in and out, and the folds overlap.
function ruffle(o:Out,r0:number,r1:number,z:number,lift:number,folds:number,tone:T.Color){
 const n=folds*4,base=o.p.length/3
 for(let i=0;i<=n;i++)for(let k=0;k<2;k++){
  // Along a fold the ribbon goes forward, lies flat and tucks back under.
  const f=i%4,a=(i/4+[0,.12,.88,1.0][f]*.0+[-.02,.10,.30,.12][f])/folds*2*PI,up=[0,.0022,.0022,-.0008][f],r=k?r1:r0
  o.p.push(cos(a)*r,sin(a)*r,z+(k?lift:0)+up*(k?1:.4));const s=(k?1.06:.66)*(f===0||f===3?.62:1);o.c.push(tone.r*s,tone.g*s,tone.b*s)
  if(i<n&&!k){const q=base+2*i;o.i.push(q,q+1,q+3,q,q+3,q+2)}
 }
}
function button(o:Out,r:number,z:number,tone:T.Color){
 const base=o.p.length/3,n=20,rows=3;o.p.push(0,0,z+.0055);o.c.push(tone.r,tone.g,tone.b)
 for(let j=1;j<=rows;j++)for(let i=0;i<n;i++){const a=i/n*2*PI,t=j/rows;o.p.push(cos(a)*r*t,sin(a)*r*t,z+.0055*(1-t**2.6));o.c.push(tone.r,tone.g,tone.b);const q=base+1+(j-1)*n+i,s=base+1+(j-1)*n+(i+1)%n;if(j<rows)o.i.push(q,q+n,s+n,q,s+n,s);if(j===1)o.i.push(base,q,s)}
}
const built=(o:Out)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.setIndex(o.i);g.computeVertexNormals();return g}
// A ribbon of satin with a swallow's tail. It hangs along −y and is bent in the shader's stead by hand.
const steps=9
function ribbon(o:Out,long:number,wide:number,turn:number,z:number,tone:T.Color){
 const base=o.p.length/3,c=cos(turn),s=sin(turn)
 for(let j=0;j<=steps;j++)for(let i=0;i<3;i++){
  const t=j/steps,y=-long*t-(j===steps?(i===1?-.012:.010):0),x=(i-1)*wide*.5*(1+.14*t),q=z+.0045*sin(t*5.2+turn*9)+.0016*(i===1?1:0)
  o.p.push(x*c-y*s*-1,x*-s+y*c,q);const k=.82+.22*cos(t*5.2+turn*9);o.c.push(tone.r*k,tone.g*k,tone.b*k)
  if(j<steps&&i<2){const v=base+3*j+i;o.i.push(v,v+3,v+4,v,v+4,v+1)}
 }
}
const satin=()=>new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.44,sheen:.5,sheenRoughness:.4,sheenColor:new T.Color(.5,.5,.5)})
// Where it is pinned: the end of the browband on the left, on the outside of whatever
// lies there on this body, and which way the cheek looks at that place.
const seat={x:1.176,y:1.983}
export function pinned(horse:T.SkinnedMesh,parts:T.Object3D[]=[]){
 let out=0;const near:T.Vector3[]=[],v=new T.Vector3()
 const look=(g:T.BufferGeometry,cheek:boolean)=>{
  const p=g.getAttribute('position')
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);if(v.z>-.05||v.z<-.2||abs(v.x-seat.x)>.05||abs(v.y-seat.y)>.05)continue
   const d=Math.hypot(v.x-seat.x,v.y-seat.y);if(d<.03)out=Math.min(out,v.z);if(cheek&&d<.045)near.push(v.clone())
  }
 }
 look(horse.geometry,true);for(const o of parts)o.traverse(q=>{if(q instanceof T.SkinnedMesh&&/leather|braid|gem/.test(q.name))look(q.geometry,false)})
 // A plane through the skin round the pin: z = a + b x + c y.
 let sx=0,sy=0,sz=0;for(const q of near){sx+=q.x;sy+=q.y;sz+=q.z}
 const n=near.length||1;sx/=n;sy/=n;sz/=n;let xx=0,xy=0,yy=0,xz=0,yz=0
 for(const q of near){const a=q.x-sx,b=q.y-sy,c=q.z-sz;xx+=a*a;xy+=a*b;yy+=b*b;xz+=a*c;yz+=b*c}
 const det=xx*yy-xy*xy,a=abs(det)>1e-12?(xz*yy-yz*xy)/det:0,b=abs(det)>1e-12?(yz*xx-xz*xy)/det:0
 // It is a stiff disc on a strap and never lies quite as flat as the skin.
 return {at:new T.Vector3(seat.x,seat.y,(out||-.115)-.007),facing:new T.Vector3(.75*clip(a,-1.2,1.2),.6*clip(b,-1.2,1.2),-1).normalize()}
}
export function rosette(actor:ReturnType<typeof pair>,nation:string,place:number){
 const head=actor.horse.skeleton.getBoneByName('Poll')!,[a,b,c]=tonesOf(nation,place).map(h=>new T.Color(h)),big=place===1?1.1:1
 const disc:Out={p:[],c:[],i:[]},tails:Out={p:[],c:[],i:[]}
 ruffle(disc,.018,.060*big,.000,-.003,26,a);ruffle(disc,.016,.046*big,.0045,-.001,22,b);ruffle(disc,.012,.033*big,.0085,0,18,a);button(disc,.0205*big,.0095,c)
 ribbon(tails,.205*big,.030,.17,-.0015,a);ribbon(tails,.180*big,.030,-.15,-.0045,b)
 const root=new T.Group(),hang=new T.Group(),cloth=satin(),{at,facing}=pinned(actor.horse,actor.root.children.filter(o=>o.name==='Tack'));root.name='Rosette'
 const front=new T.Mesh(built(disc),cloth),ribbons=new T.Mesh(built(tails),cloth);hang.add(ribbons);root.add(hang,front)
 for(const o of [front,ribbons]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}
 // z of the rosette is away from the cheek and y goes up along it.
 const z=facing,y=new T.Vector3(0,1,0).addScaledVector(z,-z.y).normalize(),x=new T.Vector3().crossVectors(y,z)
 root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));root.position.copy(at);head.add(root)
 // The tails: a pendulum in the plane of the cheek, and a little away from it.
 let swing=0,speed=0,was:number|undefined
 const down=new T.Vector3(),q=new T.Quaternion(),pin=new T.Vector3(),last=new T.Vector3(NaN)
 return {root,
  hang(dt:number){
   head.updateWorldMatrix(true,false);root.updateWorldMatrix(false,false);root.getWorldQuaternion(q).invert();root.getWorldPosition(pin)
   down.set(0,-1,0);if(dt>0&&dt<.2&&!Number.isNaN(last.x)){last.sub(pin).multiplyScalar(1/dt);if(last.length()<14)down.addScaledVector(last.setY(0),.055)}
   last.copy(pin);down.applyQuaternion(q)
   const want=Math.atan2(down.x,-down.y);if(was===undefined||!(dt>0)||dt>.2){swing=want;speed=0}
   else for(let left=dt;left>0;left-=1/120){const h=Math.min(left,1/120);speed+=(95*(want-swing)-9*speed)*h;swing+=speed*h}
   was=want;swing=clip(swing,-1.25,1.25);hang.rotation.z=swing;hang.rotation.x=-.05-.10*clip(abs(speed)*.2)
  },
  drop(){head.remove(root);front.geometry.dispose();ribbons.geometry.dispose();cloth.dispose()}}
}
