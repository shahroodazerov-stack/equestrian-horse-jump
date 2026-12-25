// The part of yard-clip.mjs that runs in the page.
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
import {clipping,type Clipping} from '../../web/yard/barn/clipping'
import {catching,type Catching} from '../../web/yard/barn/catching'
import {daylight} from '../../web/yard/barn/hour'
import type {Loose} from '../../web/yard/loose'
export async function open(W:number,H:number,low:boolean){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadThings(),loadOwnHands()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s,models={full:body.scene,light:light.scene}
 const set:Stage=await stage(r,models,still,{low,rich:!low,software:false});let scene:Clipping|undefined,loose:Catching|undefined,horse:Loose|undefined,key=''
 // m= which of the six, coat, style=1..3, afraid=1, path=x,y;x,y;... a stroke of the hand on the
 // screen, | lifts it, each point one step= of a second. finish=1. then t= seconds.
 // loose=1 is the horse in the aisle: trust=, clip=, go=x,seconds;x,seconds a walk with the hand at x,
 // x of 9 stands still. at=x,z,doing puts you there.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  const n=(k:string,d:number)=>Number(f[k]??d),t0=performance.now(),k=[f.coat,f.m,f.style,f.afraid,f.loose,f.trust,f.clip].join()
  if(f.loose){
   if(k!==key){key=k;scene?.dispose();loose?.dispose();scene=undefined;if(horse)set.remove(horse);const m=n('m',0),look=lookOf(m);horse=set.add({...look.horse,mane:'long',bonnet:'none',marks:'none',clip:f.clip??'none',...(f.coat?{coat:f.coat}:{})} as never,{seed:3,lively:.4},undefined,0,builds[m]);set.shine(daylight({at:n('hour',8.2),wet:0},6));loose=catching(set,horse,{who:{seed:3,lively:.4},trust:n('trust',60),say:q=>console.log('says',q)});await set.ready().catch(()=>{})}
   const l=loose!,shots:string[]=[],h={x:0,y:0,on:false,down:false};if(f.at){const [x,z]=f.at.split(',').map(Number);l.you.set(x,0,z)}
   if(f.go)for(const part of f.go.split(';')){const [x,sec]=part.split(',').map(Number);h.on=h.down=x<9;h.x=x<9?x:0;for(let q=0;q<sec;q+=1/30)l.step(1/30,h,W,H)}
   for(let i=0;i<strip;i++){for(let q=0;q<(i?span/(strip-1):n('t',.05));q+=1/30)l.step(1/30,f.hold?h:{...h,down:false},W,H);const e=l.lens,own={from:e.from.clone(),to:e.to.clone(),fov:e.fov,focus:e.focus};if(f.from){e.from.copy(l.box.at(...f.from.split(',').map(Number) as [number,number,number]));e.to.copy(l.box.at(...(f.to??'0,1.2,0').split(',').map(Number) as [number,number,number]));e.focus=undefined;e.fov=n('fov',e.fov)}for(let k=0;k<frames;k++)l.draw(W,H,k===0);Object.assign(e,own);shots.push(canvas.toDataURL('image/png').split(',')[1])}
   return {shots,ms:Math.round(performance.now()-t0),calls:r.info.render.calls,state:JSON.stringify({...l.state,you:l.you},(_,v)=>typeof v==='number'?+v.toFixed(2):v)}
  }
  if(k!==key){
   key=k;scene?.dispose();if(horse)set.remove(horse);const m=n('m',0),look=lookOf(m)
   horse=set.add({...look.horse,mane:'long',bonnet:'none',marks:'none',...(f.coat?{coat:f.coat}:{})} as never,{seed:3,lively:.4},undefined,0,builds[m])
   scene=clipping(set,horse,light.scene,{itch:'belly',tickle:'croup',door:'comes',lively:.4,greed:.5,pull:.5,ease:.6,startles:[]},{style:n('style',2),afraid:f.afraid==='1',seed:3,coat:f.coat??look.horse.coat});await set.ready().catch(()=>{})
  }
  const s=scene!,shots:string[]=[],hand={x:0,y:0,on:false,down:false},go=(sec:number)=>{for(let q=sec;q>1e-4;q-=1/60)s.step(1/60,hand,W,H)}
  go(.3);if(f.along||f.bent)s.stand(n('along',.3),n('bent',0))
  if(f.path)for(const line of f.path.split('|')){
   const pts=line.split(';').map(q=>q.split(',').map(Number));hand.on=true;hand.down=false;[hand.x,hand.y]=pts[0];go(.15);hand.down=true
   for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],long=n('step',.6);for(let q=0;q<long;q+=1/60){const u=Math.min(1,(q+1/60)/long);hand.x=x0+(x1-x0)*u;hand.y=y0+(y1-y0)*u;s.step(1/60,hand,W,H)}}
   if(!f.keep)hand.down=false
  }
  if(f.finish)s.finish();if(f.off){hand.on=false}
  for(let i=0;i<strip;i++){
   go(i?span/(strip-1):n('t',.05));const l=s.lens;if(f.eval)console.log(String((0,eval)('(s,set,T)=>{'+f.eval.replace(/~/g,'=').replace(/;;/g,':')+'}')(s,set,T)))
   const own={from:l.from.clone(),to:l.to.clone(),fov:l.fov,bright:l.bright,focus:l.focus,open:l.open}
   if(f.from){l.from.set(...f.from.split(',').map(Number) as [number,number,number]).applyMatrix4(horse!.root.matrix);l.to.set(...(f.to??'0,1.2,0').split(',').map(Number) as [number,number,number]).applyMatrix4(horse!.root.matrix);l.focus=undefined}
   l.fov=n('fov',l.fov);l.bright=n('bright',l.bright??1)
   for(let k=0;k<frames;k++)s.draw(W,H,k===0)
   Object.assign(l,own);shots.push(canvas.toDataURL('image/png').split(',')[1])
  }
  return {shots,ms:Math.round(performance.now()-t0),calls:r.info.render.calls,state:JSON.stringify(s.state,(_,v)=>typeof v==='number'?+v.toFixed(3):v)}
 }
}
