// The part of yard-habit.mjs that runs in the page.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadCloth} from '../../web/cloth'
import {builds} from '../../web/horse/build'
import {lookOf} from '../../web/wardrobe'
import {stage,type Stage,type Lens} from '../../web/yard/barn/stage'
import {loadOwnHands} from '../../web/people/hand-own'
import {loadThings} from '../../web/yard/barn/things'
import {box,doorLens,type Box} from '../../web/yard/barn/door'
import {daylight} from '../../web/yard/barn/hour'
import {metered} from '../../web/yard/barn/key'
import {meeting} from '../../web/yard/barn/meet'
import {catching} from '../../web/yard/barn/catching'
import {rest} from '../../web/yard/barn/rest'
import {trodden} from '../../web/yard/homecoming/trodden'
import {habitArg} from './yard-habit-arg'
type Scene={step(dt:number,hand:{x:number,y:number,on:boolean,down:boolean}):void,lens:()=>Lens,says:()=>string,dispose:()=>void}
export async function open(W:number,H:number,low:boolean){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadThings(),loadOwnHands()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s
 const set:Stage=await stage(r,{full:body.scene,light:light.scene},still,{low,rich:!low,software:false});let scene:Scene|undefined,key=''
 // place=door|loose|box, habit=pace:.8,turn:-.5, m= which of the six, coat, seed, lively, door=comes|looks|waits|turns, trust.
 // t= seconds, x= y= the hand from from_= on, walk=1 goes up to him (loose). from=, to= another lens in metres of the box, fov=.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  const n=(k:string,d:number)=>Number(f[k]??d),t0=performance.now(),k=JSON.stringify([f.place,f.habit,f.coat,f.m,f.seed,f.door,f.trust,f.new]),place=f.place??'door',out:string[]=[]
  let clock=0,stall:Box|undefined
  if(k!==key||place){
   key=k;scene?.dispose();const m=n('m',0),l_=lookOf(m),look={...l_.horse,mane:'long',bonnet:'none',marks:'none',...(f.coat?{coat:f.coat}:{})} as never,who={seed:n('seed',3),lively:n('lively',.5)},habit=habitArg(f.habit),manner={itch:'withers',tickle:'belly',door:f.door??'comes',lively:who.lively,greed:.6,pull:.5,ease:.5,startles:[],seat:0} as never
   if(place==='box'){const s=rest(set,light.scene,{look,who,body:builds[m%6],trust:n('trust',70),finds:(f.find??'dozes') as never,few:low,habit});stall=s.box;scene={step(dt,h){s.step(dt,h,W,H,false)},lens:()=>s.lens,says:()=>'',dispose(){s.dispose()}}}
   else{
    const l=set.add(look,who,undefined,0,builds[m%6]);set.shine(daylight({at:n('hour',10.5),wet:0},20))
    if(place==='loose'){const s=catching(set,l,{who,trust:n('trust',70),habit});stall=s.box;scene={step(dt,h){s.step(dt,h,W,H)},lens:()=>s.lens,says:()=>JSON.stringify([s.state.doing,s.state.times,+s.state.nerve.toFixed(2),+s.state.near.toFixed(2)]),dispose(){s.dispose();set.remove(l)}}}
    else{
     const b=stall=box(set),lens=doorLens(b);trodden(b.root);b.shade(l);b.open(0);lens.bright=metered((f.coat??l_.horse.coat) as never).lens??lens.bright;const meet=meeting(b,l,manner,who,.1,0,habit),ray=new T.Raycaster();let was=[9,9],speed=0
     scene={step(dt,h){const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=W/H;c.lookAt(lens.to);c.updateProjectionMatrix();c.updateMatrixWorld();ray.setFromCamera(new T.Vector2(h.x,h.y),c);speed+=(Math.hypot(h.x-was[0],h.y-was[1])/dt*Number(was[0]<9)-speed)*Math.min(1,dt*9);was=h.on?[h.x,h.y]:[9,9];set.ground(l,meet.step(dt,lens.from,{ray:ray.ray,on:h.on,speed}))},lens:()=>lens,says:()=>JSON.stringify({off:+meet.state.off.toFixed(2),near:+meet.state.near.toFixed(2),contact:meet.state.contact,flinched:+meet.state.flinched.toFixed(2)}),dispose(){b.dispose();set.remove(l)}}
    }
   }
   await set.ready().catch(()=>{})
  }
  const says:string[]=[]
  for(let i=0;i<strip;i++){
   const until=n('t',5)+(strip>1?span*i/(strip-1):0)
   while(clock<until-1e-4){const on=!!(f.x||f.y||f.walk)&&clock>=n('from_',0);scene!.step(1/30,{x:n('x',0),y:n('y',0),on,down:on&&f.walk==='1'&&clock<n('stop',99)});clock+=1/30}
   if(f.eval)says.push(String((0,eval)('(s,set,T,l,b)=>{'+f.eval.replace(/~/g,'=').replace(/;;/g,':')+'}')(scene,set,T,set.horses[0],stall)))
   const l=scene!.lens(),own={...l,from:l.from.clone(),to:l.to.clone()};if(f.from){const a=f.from.split(',').map(Number),c=f.to.split(',').map(Number);own.from=stall!.at(a[0],a[1],a[2]);own.to=stall!.at(c[0],c[1],c[2]);own.focus=undefined}
   own.fov=n('fov',own.fov);own.bright=n('bright',1)*(own.bright??1)
   for(let j=0;j<frames;j++)set.draw(own,W,H,j===0);says.push(scene!.says());out.push(canvas.toDataURL('image/png').split(',')[1])
  }
  return {shots:out,ms:Math.round(performance.now()-t0),calls:r.info.render.calls,tris:r.info.render.triangles,says:says.filter(Boolean).join(' ')}
 }
}
