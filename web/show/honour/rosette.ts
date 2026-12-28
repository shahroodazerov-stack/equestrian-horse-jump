// The rosette on the bridle: three rows of pleated satin, a button in the middle
// and two tails. All of it is geometry, about 1,100 triangles in two draws. It is
// fixed to the head at the end of the browband. The tails are bands of satin that hang
// from it by their own weight and stream in the wind of the lap (engine/soft/cord.h).
// Without the engine they are one piece that swings after the head.
import * as T from 'three'
import type {pair} from '../../pair'
import {clip} from '../../mesh'
import {ribbons} from '../../interface/rosette-won'
import {engineCord,type EngineCord} from '../../engine/cord'
const {sin,cos,PI,abs}=Math
type Tones=[outer:number,inner:number,button:number]
// The colours are those of the stable door, where it hangs in the evening. The row in
// the middle is white and the button gold.
const hex=(c:string)=>parseInt(c.slice(1),16)
export const tonesOf=(place:number):Tones=>[hex(ribbons[Math.min(ribbons.length,Math.max(1,place))-1].cloth),0xf3efe6,0xd9a521]
type Out={p:number[],c:number[],i:number[]}
// One row of box pleats: the edge runs in and out, and the folds overlap.
function ruffle(o:Out,r0:number,r1:number,z:number,lift:number,folds:number,tone:T.Color){
 const n=folds*4,base=o.p.length/3
 for(let i=0;i<=n;i++)for(let k=0;k<2;k++){
  // Along a fold the ribbon goes forward, lies flat and tucks back under.
  const f=i%4,a=(i/4+[-.02,.10,.30,.12][f])/folds*2*PI,up=[0,.0022,.0022,-.0008][f],r=k?r1:r0
  o.p.push(cos(a)*r,sin(a)*r,z+(k?lift:0)+up*(k?1:.4));const s=(k?1.06:.66)*(f===0||f===3?.62:1);o.c.push(tone.r*s,tone.g*s,tone.b*s)
  if(i<n&&!k){const q=base+2*i;o.i.push(q,q+1,q+3,q,q+3,q+2)}
 }
}
function button(o:Out,r:number,z:number,tone:T.Color){
 const base=o.p.length/3,n=20,rows=3;o.p.push(0,0,z+.0055);o.c.push(tone.r,tone.g,tone.b)
 for(let j=1;j<=rows;j++)for(let i=0;i<n;i++){const a=i/n*2*PI,t=j/rows;o.p.push(cos(a)*r*t,sin(a)*r*t,z+.0055*(1-t**2.6));o.c.push(tone.r,tone.g,tone.b);const q=base+1+(j-1)*n+i,s=base+1+(j-1)*n+(i+1)%n;if(j<rows)o.i.push(q,q+n,s+n,q,s+n,s);if(j===1)o.i.push(base,q,s)}
}
const built=(o:Out)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.setIndex(o.i);g.computeVertexNormals();return g}
// A ribbon of satin with a swallow's tail. It hangs along −y, with a soft wave in it.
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
export function rosette(actor:ReturnType<typeof pair>,place:number){
 const head=actor.horse.skeleton.getBoneByName('Poll')!,[a,b,c]=tonesOf(place).map(h=>new T.Color(h)),big=place===1?1.1:1
 const disc:Out={p:[],c:[],i:[]},tails:Out={p:[],c:[],i:[]}
 ruffle(disc,.018,.060*big,.000,-.003,26,a);ruffle(disc,.016,.046*big,.0045,-.001,22,b);ruffle(disc,.012,.033*big,.0085,0,18,a);button(disc,.0205*big,.0095,c)
 const bands=[[.205*big,.17,-.0015],[.180*big,-.15,-.0045]] as const;bands.forEach(([long,turn,z],i)=>ribbon(tails,long,.030,turn,z,i?b:a))
 const root=new T.Group(),hang=new T.Group(),cloth=satin(),{at,facing}=pinned(actor.horse,actor.root.children.filter(o=>o.name==='Tack'));root.name='Rosette'
 const front=new T.Mesh(built(disc),cloth),ribbons=new T.Mesh(built(tails),cloth);hang.add(ribbons);root.add(hang,front)
 for(const o of [front,ribbons]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}
 // z of the rosette is away from the cheek and y goes up along it.
 const z=facing,y=new T.Vector3(0,1,0).addScaledVector(z,-z.y).normalize(),x=new T.Vector3().crossVectors(y,z)
 root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));root.position.copy(at);head.add(root)
 // The tails: a pendulum in the plane of the cheek, and a little away from it.
 let swing=0,speed=0,was:number|undefined
 const down=new T.Vector3(),q=new T.Quaternion(),pin=new T.Vector3(),last=new T.Vector3(NaN)
 const pendulum=(dt:number)=>{
  root.getWorldQuaternion(q).invert()
  down.set(0,-1,0);if(dt>0&&!Number.isNaN(last.x)){last.sub(pin).multiplyScalar(1/dt);if(last.length()<14)down.addScaledVector(last.setY(0),.055)}
  down.applyQuaternion(q);const want=Math.atan2(down.x,-down.y);if(was===undefined||!(dt>0)){swing=want;speed=0}
  else for(let left=dt;left>0;left-=1/120){const h=Math.min(left,1/120);speed+=(95*(want-swing)-9*speed)*h;swing+=speed*h}
  was=want;swing=clip(swing,-1.25,1.25);hang.rotation.z=swing;hang.rotation.x=-.05-.10*clip(abs(speed)*.2)
 }
 // As satin: each band a cord of as many places as it has rows, hung up behind the button. The disc and the cheek are a plane that it stays before.
 const satin_={weight:.0052,stiff:4e-6,thick:.004,rub:.2,clings:.15,inner:1.5,broad:.03,slips:.10},spots=ribbons.geometry.getAttribute('position') as T.BufferAttribute,sewn=(spots.array as Float32Array).slice()
 let cords:EngineCord[]|undefined,tried=false,flies=false
 const p=new T.Vector3(),o=new T.Vector3(),w=new T.Vector3(),up=new T.Vector3(),back=new T.Matrix4(),goes=new T.Vector3(),world=(v:T.Vector3)=>v.applyMatrix4(root.matrixWorld).sub(pin)
 // Where the cords lie, as bands with two edges and a middle that stands a little higher.
 const draw=()=>{
  back.copy(root.matrixWorld).invert();const P=spots.array as Float32Array
  cords!.forEach((c,k)=>{for(let j=0;j<=steps;j++){
   const a=3*Math.max(0,j-1),b=3*Math.min(steps,j+1),l=3*j,at=c.at;w.set(at[b]-at[a],at[b+1]-at[a+1],at[b+2]-at[a+2]).normalize();o.fromArray(c.out,l);if(o.dot(up)<0)o.negate();down.crossVectors(w,o).normalize()
   for(let i=0;i<3;i++){p.fromArray(at,l).addScaledVector(down,(i-1)*.015*(1+.14*j/steps)).addScaledVector(o,i===1?.0016:0).addScaledVector(w,j<steps?0:i===1?.012:-.010).add(pin).applyMatrix4(back).toArray(P,3*(3*(k*(steps+1)+j)+i))}
  }});spots.needsUpdate=true;ribbons.geometry.computeVertexNormals()
 }
 let clock=-9
 return {root,
  // After every pose of the horse: for `hangs` in pair.ts. t: the second of the show. wind: over the ring, along x and z, metres a second.
  hang(t:number,wind:readonly [number,number]){
   const dt=t-clock,runs=dt>=0&&dt<.12;clock=t;if(dt===0)return
   head.updateWorldMatrix(true,false);root.updateWorldMatrix(false,false);if(!runs)last.set(NaN,NaN,NaN)
   if(!tried){tried=true;const two=bands.map(()=>engineCord(steps+1));if(two.every(Boolean))cords=two as EngineCord[]}
   if(!cords||!runs||Number.isNaN(last.x)){
    // The first picture, and a leap in time: as they were sewn, under the pin.
    if(flies){spots.array.set(sewn);spots.needsUpdate=true;ribbons.geometry.computeVertexNormals();flies=false}
    root.getWorldPosition(pin);pendulum(runs?dt:0);last.copy(pin);return
   }
   // Counted from the pin of the last picture during the step, and from that of this one afterwards.
   p.copy(last);last.setFromMatrixPosition(root.matrixWorld);goes.subVectors(last,p).multiplyScalar(1/dt);pin.copy(last);up.set(0,0,1).transformDirection(root.matrixWorld)
   const move=[last.x-p.x,last.y-p.y,last.z-p.z] as const,gone=[goes.x,goes.y,goes.z] as const
   // Behind the head the air is torn, and the rosette itself stands in it.
   const air=[.5*goes.x+.5*wind[0],.5*goes.y,.5*goes.z+.5*wind[1]] as const,rel=Math.hypot(goes.x-air[0],goes.z-air[2]),torn={clock:t+3,whirl:.55*rel/Math.max(.3,Math.hypot(...air)),size:.30}
   cords.forEach((c,k)=>{
    const [,,z]=bands[k]
    if(!flies){
     // From where the swinging piece has them.
     hang.updateWorldMatrix(false,false);const at:number[]=[];for(let j=0;j<=steps;j++)at.push(...p.fromArray(sewn,3*(3*(k*(steps+1)+j)+1)).applyMatrix4(hang.matrixWorld).sub(pin).toArray());c.begin(at,satin_,gone);return
    }
    world(p.set((k?-1:1)*.004,-.004,z));const d=.0015-.003*k
    c.step(dt,{ends:[[p.x+move[0],p.y+move[1],p.z+move[2]],undefined],goes:gone,wind:air,torn:{...torn,clock:torn.clock+7*k},plane:{up:[up.x,up.y,up.z],at:up.dot(p)-.006+d+up.dot(goes)*dt},shift:move})
   })
   if(!flies){flies=true;hang.rotation.set(0,0,0)}
   draw()
  },
  drop(){head.remove(root);front.geometry.dispose();ribbons.geometry.dispose();cloth.dispose()}}
}
