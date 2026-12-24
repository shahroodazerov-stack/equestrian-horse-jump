// The upright at home that somebody puts up a hole after a clear jump. The wings are high
// enough for the whole evening, old planks stand under it, and poles and cups go to where
// the course says the fence is now. The height hangs on the wing in chalk, on the side
// where the trainer stands.
import * as T from 'three'
import type {Gate} from '../../content/courses'
import {risingPoles} from '../../content/home'
import {Craft,M,iron,painted} from '../arena/fences-craft'
import {canvasTexture,rand} from '../mesh'
import {pole} from '../poles'
import {faded,wing} from './gear'
import type {Hung} from './fences'
const strap=iron(0x2b2825,{rough:.55,wear:.8}),most=4,tall=1.93
// From the top down: a red and white one that is seen from the far end, then what lay about.
const paints=[[0x9a3c30,0xd3ccba],[0x4e6680,0xc4bca8],[0xa58543,0xc9c1ae],[0x5f7258,0xbfb7a4]] as const
export function risingFence(local:T.Group,g:Gate,i:number,low:boolean,material:T.Material,finish:T.Material){
 const order:Hung[]=[],w=g.w/2,q=rand(911+i),fence=new Craft(low,140+i),at=new T.Matrix4(),room=risingPoles(g.h).room
 const piece=(make:(k:Craft)=>void)=>{const k=new Craft(low,240+i);make(k);fence.take(k,at)}
 for(const s of [-1,1])piece(k=>k.in(s*(w+.10),0,0,()=>wing(k,0,faded[s>0?1:0],tall+.02*s,s<0),{ry:.012*s}))
 // Planks nailed to two posts, and a pole on the ground that says where to leave it.
 piece(k=>{const n=2,each=(room-.03)/n;for(let j=0;j<n;j++)k.box(M('wood',[0x776a57,0x857661][j],{wear:.85}),(q()-.5)*.06,.02+each*(j+.5),-.02,g.w-.30-.06*j,each-.014,.028,{rz:(q()-.5)*.006});for(const x of [-1.3,.05,1.25])k.box(M('oak',0x5f5142,{wear:.8}),x,room/2,-.052,.07,room-.02,.05)})
 piece(k=>{const m=9,l=(g.w-.2)/m;for(let j=0;j<m;j++)k.rod(painted(j%2?0xc4bca8:faded[4],{wear:.95,rough:.6}),[-(g.w-.2)/2+l*j,.05,.42],[-(g.w-.2)/2+l*(j+1),.05,.42],.05,.05,low?8:14)})
 const cups:T.Object3D[]=[]
 for(let b=0;b<most;b++){
  const z=.045*b,rail=new T.Group(),k=new Craft(low,340+b);rail.position.set(0,0,z);local.add(rail)
  pole(rail,g.w+.162,0,0,b?b+1:0,low,a=>paints[b][a%2?1:0],finish,q())
  for(const s of [-1,1]){const x=s*(w+.045);k.box(strap,x,-.060,z+.012,.066,.014,.115);k.box(strap,x,-.038,z+.066,.066,.050,.010);k.box(strap,s*(w+.085),-.055,z*.5+.02,.016,.085,.055)}
  const cup=k.build(material);cup.name='Cups of home';cup.userData.jumpingPole=true;local.add(cup);cups.push(cup);order.push({rail,j:0,b,level:g.h-.305*b})
 }
 const o=fence.build(material);o.name='Fence of home';local.add(o)
 // --- the slate
 let ctx:CanvasRenderingContext2D|undefined
 const write=(cm:number)=>{
  if(!ctx)return;const c=ctx,r=rand(cm);c.fillStyle='#2a2d2f';c.fillRect(0,0,256,160)
  for(let n=0;n<14;n++){c.fillStyle=`rgba(208,212,210,${.02+.04*r()})`;c.beginPath();c.ellipse(256*r(),160*r(),40+60*r(),10+18*r(),r()-.5,0,7);c.fill()}
  c.save();c.translate(128,86);c.rotate((r()-.5)*.05);c.textAlign='center';c.textBaseline='middle';c.font="600 104px 'Archivo Variable',Arial,sans-serif";c.fillStyle='rgba(232,232,224,.94)';c.fillText((cm/100).toFixed(2),0,0);c.restore()
  // Chalk has holes where the slate is smooth.
  for(let n=0;n<110;n++){c.fillStyle='rgba(42,45,47,.45)';c.fillRect(256*r(),160*r(),1+5*r(),1+r())}
 }
 const map=canvasTexture(256,160,c=>{ctx=c;write(Math.round(g.h*100))}),slate=new T.Group()
 const face=new T.Mesh(new T.PlaneGeometry(.42,.262),new T.MeshStandardMaterial({map,roughness:.9,metalness:0})),frame=new Craft(low,77)
 for(const s of [-1,1]){frame.box(M('oak',0x8a7455,{wear:.7}),0,s*.142,0,.47,.026,.024);frame.box(M('oak',0x7f6a4e,{wear:.7}),s*.223,0,0,.026,.30,.024)}
 frame.box(M('oak',0x5d4e3e,{wear:.6}),0,0,-.010,.44,.28,.008)
 const wood=frame.build(material);wood.name='Slate';face.position.z=.004;face.name='Height';slate.add(wood,face);slate.position.set(w+.42,1.23,.075);slate.rotation.z=-.03;local.add(slate)
 let now=0
 const update=()=>{
  if(g.h===now)return
  const n=risingPoles(g.h).front;now=g.h
  // What is not in use lies under the sand: the ring draws its poles in one go and asks nobody
  // whether one of them is visible.
  order.forEach((q,b)=>{q.level=b<n?g.h-.305*b:-3;q.rail.userData.level=q.rail.position.y=cups[b].position.y=q.level})
  write(Math.round(g.h*100));map.needsUpdate=true
 }
 update()
 return {parts:[order[0].rail],order,update}
}
