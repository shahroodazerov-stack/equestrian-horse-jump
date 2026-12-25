// The part of yard-out.mjs that runs in the page.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {horseOf} from '../../content/wardrobe'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadCloth} from '../../web/cloth'
import {loadRiders} from '../../web/rider'
import {builds} from '../../web/horse/build'
import {lookOf} from '../../web/wardrobe'
import {stage,type Stage} from '../../web/yard/barn/stage'
import {loadOwnHands} from '../../web/people/hand-own'
import {loadThings} from '../../web/yard/barn/things'
import {daylight} from '../../web/yard/barn/hour'
import {rideOut,type RideOut} from '../../web/yard/barn/rideout'
export async function open(W:number,H:number,low:boolean){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadRiders(),loadThings(),loadOwnHands()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s,models={full:body.scene,light:light.scene}
 const set:Stage=await stage(r,models,still,{low,rich:!low,software:false})
 let ride:RideOut|undefined,key=''
 // on=girth|out, t= seconds of it, m= which of the six, coat, hour, wet, week, times, how; from=, to=, fov= another lens in metres of the horse.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  const n=(k:string,d:number)=>Number(f[k]??d),t0=performance.now(),k=[f.coat,f.m,f.hour,f.wet,f.week,f.mane,f.leather,f.how,f.times].join()
  if(k!==key){
   key=k;ride?.dispose();const m=n('m',1),look=lookOf(m),hour={at:n('hour',8.4),wet:n('wet',0)};set.shine(daylight(hour,n('week',20)))
   ride=await rideOut(set,models,still,{horse:{look:{...look,horse:{...look.horse,mane:'long',bonnet:'none',...(f.coat?{coat:f.coat}:{}),...(f.leather?{leather:f.leather}:{})} as never},body:builds[m],seed:3},hour,week:n('week',20),times:n('times',0),how:f.how as never,lively:n('lively',.5)} as never);await set.ready().catch(()=>{})
  }
  const shots:string[]=[],where=(f.on??'out') as 'girth'|'out'
  for(let i=0;i<strip;i++){
   const lens=ride!.at(n('t',1)+(strip>1?span*i/(strip-1):0),where,W,H as never)
   if(f.eval)(0,eval)('(ride,set,T)=>{'+f.eval.replace(/~/g,'=').replace(/;;/g,':')+'}')(ride,set,T)
   if(f.from){const m=ride!.actor.root.matrixWorld;lens.from.copy(new T.Vector3(...f.from.split(',').map(Number)).applyMatrix4(m));lens.to.copy(new T.Vector3(...f.to.split(',').map(Number)).applyMatrix4(m));lens.fov=n('fov',40)}
   for(let k=0;k<frames;k++)ride!.draw(W,H,k===0)
   shots.push(canvas.toDataURL('image/png').split(',')[1])
  }
  return {shots,ms:Math.round(performance.now()-t0),programs:r.info.programs!.length}
 }
}
