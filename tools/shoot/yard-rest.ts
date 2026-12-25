// The part of yard-rest.mjs that runs in the page.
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
import {stage,type Stage} from '../../web/yard/barn/stage'
import {loadOwnHands} from '../../web/people/hand-own'
import {loadThings} from '../../web/yard/barn/things'
import {daylight} from '../../web/yard/barn/hour'
import {rest,type Rest} from '../../web/yard/barn/rest'
import {flat,lay} from '../../web/yard/barn/lying'
export async function open(W:number,H:number,low:boolean){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadThings(),loadOwnHands()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s,models={full:body.scene,light:light.scene}
 const set:Stage=await stage(r,models,still,{low,rich:!low,software:false});let scene:Rest|undefined,key=''
 // t= seconds, m= which of the six, coat, find=lies|dozes|watches, trust, x= y= the hand, hold=1.
 // from=, to= another lens in metres of the box, fov=, bright=. on= only the bare light of a studio.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  const n=(k:string,d:number)=>Number(f[k]??d),t0=performance.now(),k=[f.coat,f.m,f.find,f.trust,f.mane,f.seed].join()
  if(f.lay)Object.assign(lay,JSON.parse(f.lay.replace(/;/g,',').replace(/~/g,':')))
  if(f.neck)flat.neck=f.neck.split(',').map(Number)
  if(k!==key){
   key=k;scene?.dispose();const m=n('m',1),look=lookOf(m)
   scene=rest(set,light.scene,{look:{...look.horse,mane:'long',bonnet:'none',marks:'none',...(f.coat?{coat:f.coat}:{})} as never,who:{seed:n('seed',3),lively:n('lively',.4)},body:builds[m],trust:n('trust',90),finds:(f.find??'lies') as never,few:low});await set.ready().catch(()=>{})
  }
  // bare=1: by day and without the box, to look at the body from everywhere.
  if(f.bare){set.shine(daylight({at:13,wet:.6},20));scene!.torch.intensity=0;for(const q of scene!.box.root.children)q.visible=q===scene!.bed.root}
  const shots:string[]=[],hand={x:n('x',.1),y:n('y',-.55),on:!!(f.x||f.y),down:f.hold==='1'}
  if(f.t0)scene!.to(n('t0',0))
  if(f.rise)scene!.state.rise=n('rise',0);if(f.out)scene!.state.t=0
  for(let i=0;i<strip;i++){
   const until=n('t',5)+(strip>1?span*i/(strip-1):0);while(scene!.state.t<until-1e-3)scene!.step(1/30,hand,W,H,false)
   const l=scene!.lens;if(f.eval)console.log(String((0,eval)('(s,set,T)=>{'+f.eval.replace(/~/g,'=').replace(/;;/g,':')+'}')(scene,set,T)))
   const own={from:l.from.clone(),to:l.to.clone(),fov:l.fov,bright:l.bright,focus:l.focus,open:l.open}
   if(f.from){l.from.copy(scene!.box.at(...f.from.split(',').map(Number) as [number,number,number]));l.to.copy(scene!.box.at(...(f.to??'0,.5,-1.8').split(',').map(Number) as [number,number,number]));l.focus=undefined}
   if(f.bare){scene!.torch.intensity=scene!.back.intensity=0;scene!.bed.root.visible=f.bare!=='2'}
   l.fov=n('fov',l.fov);l.bright=n('bright',l.bright??1)
   for(let k=0;k<frames;k++)scene!.draw(W,H,k===0)
   Object.assign(l,own);shots.push(canvas.toDataURL('image/png').split(',')[1])
  }
  return {shots,ms:Math.round(performance.now()-t0),calls:r.info.render.calls,state:JSON.stringify(scene!.state)}
 }
}
