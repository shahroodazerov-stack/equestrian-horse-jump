// The part of yard-snow.mjs that runs in the page.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {horseOf} from '../../content/wardrobe'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {firstSnow,type FirstSnow} from '../../web/yard/barn/firstsnow'
import type {Grazer} from '../../web/yard/barn/out'
export async function open(W:number,H:number,low:boolean){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject();r.info.autoReset=false
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair()])
 let play:FirstSnow|undefined,key='',clock=0,held=false
 // coat=, n= how many, clip=, trust=, hold=0 leaves the gate shut, t= seconds since the page opened,
 // from=x,y,z and to= are another lens in metres of the field, near=x,y,z:aim=x,y,z one beside your horse, call=1 calls as soon as one may.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  const n=(k:string,d:number)=>Number(f[k]??d),t0=performance.now(),k=[f.coat,f.n,f.clip,f.trust,f.hold,f.week,f.run].join()
  if(k!==key){
   key=k;play?.dispose();clock=0;held=false;const coats=[f.coat??'bright','dapple','chestnut'],look=(i:number)=>({...horseOf(undefined,i),coat:coats[i],face:i===1?'none':'star',clip:i?'none':f.clip??'none'}) as Grazer['look']
   play=await firstSnow(r,{full:body.scene,light:light.scene},{low,rich:!low,software:false},{herd:Array.from({length:n('n',3)},(_,i)=>({id:i+1,look:look(i),who:{seed:3+i*4,lively:.5},trust:n('trust',.8)})),week:n('week',3),seed:5,say:q=>console.log('says',clock.toFixed(1),q)});await play.ready().catch(()=>{})
  }
  const shots:string[]=[],p=play!,to=(t:number)=>{while(clock<t-1e-4){const d=Math.min(1/30,t-clock);clock+=d;held=f.hold!=='0'&&clock>1&&p.live.phase==='gate';p.step(d,{x:0,y:0,on:true,down:held},W,H);if(f.call&&p.live.phase==='may'&&p.live.may>.5)p.call()}},until=n('t',.2);let calls=0,triangles=0
  for(let i=0;i<strip;i++){
   to(until+(strip>1?span*i/(strip-1):0));const c=p.place.camera,l=p.lens,was={focus:l.focus}
   if(f.from||f.near){
    const q=(s:string)=>new T.Vector3(...s.split(',').map(Number) as [number,number,number]),a=p.herd[n('who',0)],h=a.here,b=a.run.state.heading,beside=(v:T.Vector3)=>new T.Vector3(h.x+v.x*Math.cos(b)+v.z*Math.sin(b),h.y+v.y,h.z-v.x*Math.sin(b)+v.z*Math.cos(b))
    c.position.copy(f.from?q(f.from):beside(q(f.near)));const at=f.from?q(f.to):beside(q(f.aim??'0,1,0'));c.fov=n('fov',34);c.lookAt(at);l.focus=c.position.distanceTo(at)}
   for(let j=0;j<frames;j++){r.info.reset();p.draw()}calls=r.info.render.calls;triangles=r.info.render.triangles;l.focus=was.focus
   shots.push(canvas.toDataURL('image/png').split(',')[1])
  }
  return {shots,ms:Math.round(performance.now()-t0),calls,triangles,state:JSON.stringify(p.state,(_,v)=>typeof v==='number'?+v.toFixed(2):v)}
 }
}
