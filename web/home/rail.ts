// The fence line of the ring: split oak that has stood in the rain for thirty years.
// Some rails are younger than the others, one is held by baler twine, and the gate
// has to be lifted a little before it shuts.
import * as T from 'three'
import {Craft,M,iron,type Mat} from '../arena/fences-craft'
import {V,clip,rand} from '../mesh'
import {beam,type Wood} from '../yard/barn/meadow-fence'
import {ring} from './plan'
const {hypot,round}=Math
export const bars=[.47,.83,1.19] as const
type Ground=(x:number,z:number)=>number
export function rails(root:T.Object3D,k:Craft,ground:Ground,timber:T.Material,low:boolean){
 const q=rand(2203),out:Wood={p:[],n:[],u:[],c:[],i:[]},twine:Mat=M('canvas',0x3f6f8c,{wear:.5})
 const y=(x:number,z:number)=>Math.max(-.02,ground(x+Math.sign(x)*.2*Number(Math.abs(x)>44.9),z+Math.sign(z)*.2*Number(Math.abs(z)>59.9)))
 let count=0
 const all:T.Vector3[]=[],run=(ax:number,az:number,bx:number,bz:number)=>{
  const l=hypot(bx-ax,bz-az),n=round(l/2.72),posts:T.Vector3[]=[]
  // Whoever set them paced it out.
  for(let i=0;i<=n;i++){const t=(i+(i&&i<n?(q()-.5)*.22:0))/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;posts.push(V(x,y(x,z),z))}
  all.push(...posts)
  posts.forEach((p,i)=>{
   const thick=.115+.035*q(),tall=1.31+.10*q(),old=.50+.24*q();count++
   beam(out,p.clone().add(V(0,-.25,0)),p.clone().add(V((q()-.5)*.085,tall,(q()-.5)*.085)),thick,thick*(.86+.2*q()),old,q,low?1:2)
   const next=posts[i+1];if(!next)return
   const loose=count===37||count===91
   bars.forEach((h,j)=>{
    const fresh=q()<.055,tone=fresh?.98+.12*q():.50+.30*q(),a=p.clone().add(V(0,h+(q()-.5)*.05,0)),b=next.clone().add(V(0,h+(q()-.5)*.05,0))
    if(loose&&j===1){b.y-=.17;k.in(b.x,b.y+.10,b.z,()=>{for(let e=0;e<4;e++)k.turn(twine,[[.083,-.02],[.090,-.014],[.090,-.004],[.083,.002]],0,(e-1.5)*.030,0,{n:10,rx:.2*(e%2?1:-1)});k.rod(twine,[.09,-.04,.03],[.13,-.26,.05],.004,.003,5);k.rod(twine,[.09,-.03,.02],[.07,-.21,.07],.004,.003,5)})}
    // The ends lie beside each other at the post, one a little further in.
    const side=(j+i)%2?.012:-.012,d=b.clone().sub(a).normalize(),n_=V(-d.z,0,d.x).multiplyScalar(-.052-side);a.add(n_).addScaledVector(d,-.10-.08*q());b.add(n_).addScaledVector(d,.10+.08*q())
    beam(out,a,b,.040+.014*q(),.105+.028*q(),tone,q,low?1:3)
   })
   // Old boards at the foot keep the sand where it is.
   const s=p.clone(),e=next.clone(),d=e.clone().sub(s).normalize(),n_=V(-d.z,0,d.x).multiplyScalar(-.075);beam(out,s.add(n_).setY(.055+.03*q()),e.add(n_).setY(.055+.03*q()),.034,.20,.36+.16*q(),q,1)
  })
 }
 const {x,z,gate,wide}=ring
 run(gate+wide,z,x,z);run(-x,z,gate-wide,z);run(x,z,x,-z);run(x,-z,-x,-z);run(-x,-z,-x,z)
 for(const s of [-1,1])beam(out,V(gate+s*wide,-.3,z),V(gate+s*wide+.02*s,1.56,z+.01),.20,.19,.52,q,2)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(out.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(out.u,2));g.setAttribute('color',new T.Float32BufferAttribute(out.c,3));g.setIndex(out.i)
 const o=new T.Mesh(g,timber);o.name='Rail of the ring';o.castShadow=o.receiveShadow=true;root.add(o)
 // Where the posts stand, for whoever wants to hang something on one.
 return all
}
// The gate hangs on the left post and opens outwards, off the way of the horse.
export function gateAtHome(sc:T.Object3D,material:T.Material,low:boolean,stays:()=>boolean){
 const {gate,wide,z}=ring,p=new T.Group(),k=new Craft(low,61,low?.5:.8),q=rand(77),l=2*wide-.16,oak=()=>M('oak',[0x6b5b49,0x5d4f40,0x776653][Math.floor(q()*3)],{wear:.75}),strap=iron(0x2a2624,{rough:.62,wear:.9})
 for(const [y,t] of [[.26,.10],[.50,.10],[.76,.10],[1.03,.10],[1.27,.12]] as const)k.box(oak(),l/2,y+(q()-.5)*.012,0,l,t,.034,{rz:(q()-.5)*.006})
 for(const [x,w] of [[.05,.11],[l*.5,.09],[l-.05,.10]] as const)k.box(oak(),x,.765,.032,w,1.15,.036)
 k.beam(oak(),[.10,1.22],[l-.10,.30],-.032,.09,.030)
 for(const y of [.30,1.22]){k.box(strap,.24,y,.054,.46,.045,.008);k.rod(strap,[-.03,y-.06,.03],[-.03,y+.06,.03],.018)}
 // The latch has worn a groove, so there is a chain as well.
 k.rod(strap,[l-.22,1.10,.055],[l+.06,1.10,.055],.010);for(let i=0;i<9;i++)k.ball(M('zinc',0x8d8f8c,{rough:.45,metal:.7}),l-.03+.006*Math.sin(i*2),.98-.032*i,.06+.004*Math.cos(i*3),[.007,.016,.010],6)
 const o=k.build(material);o.name='Gate at home';p.add(o);p.position.set(gate-wide+.08,-.015,z);p.rotation.z=-.013;p.userData.courtCaster=true;sc.add(p)
 return (s:Float32Array)=>{const t=stays()?0:clip((s[2]+72)/7.4),open=t*t*(3-2*t);p.rotation.y=-open*1.66}
}
