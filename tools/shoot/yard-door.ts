// The part of yard-door.mjs that runs in the page.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {firstView} from '../../web/present'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadCloth} from '../../web/cloth'
import {loadThings} from '../../web/yard/barn/things'
import {loadOwnHands} from '../../web/people/hand-own'
import {yard} from '../../web/yard/pages/play'
import * as s from '../../web/yard/pages/stalls'
export async function open(W:number,H:number,low:boolean){
 const {r}=await renderer(document.querySelector('canvas')!);r.setPixelRatio(1);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadThings(),loadOwnHands()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),idle=new Run(wasm,schooling,0,1).s.slice()
 const y=await yard(r,{full:body.scene,light:light.scene} as never,idle,{low,rich:!low,software:false},()=>[W,H]),worn:Record<number,ReturnType<typeof s.dressed>>={}
 return async(look:number,at:number,wet:number,sec:number,eye?:string,try_?:string)=>{
  const all=s.stalls(undefined),one=all.list[look],life=structuredClone(s.lifeIn(one,all.at));worn[look]??=s.dressed(one.horse)
  y.show({look:worn[look],mood:s.moodOf(life,all.at),slate:{name:one.horse.name,about:'',blood:'',rows:[],found:[],standing:'',trust:''},dirt:0,shine:50,weight:50,body:s.bodyIn(one,false),beside:s.besides(all,look,(q:typeof one)=>s.dressed(q.horse)),week:12,hour:{at,wet}} as never,'in')
  for(let i=0;i<sec*30;i++)y.step(1/30,{x:0,y:0,on:false,down:false},false)
  if(eye){const b=y.prizes.root.parent!,l=y.lens,q=eye.split(',').map(Number),v=l.from.clone();Object.assign(l,{from:b.localToWorld(v.clone().set(q[0],q[1],q[2])),to:b.localToWorld(v.clone().set(q[3],q[4],q[5])),fov:q[6],open:.006,focus:undefined})}
  if(try_)(0,eval)('(y)=>{'+try_+'}')(y)
  await y.set.ready();for(let i=0;i<4;i++){y.draw();const w=firstView(r);while(w.poll()==='pending')await new Promise(f=>setTimeout(f,8));w.dispose()}
  const i=r.info;i.autoReset=false;i.reset();y.draw();const cost=[i.render.calls,i.render.triangles];i.autoReset=true
  return {png:r.domElement.toDataURL('image/png').split(',')[1],cost}
 }
}
