// The part of stable.mjs that runs in the page.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {stableSet,type Part} from '../../web/stable-set'
import {withLite} from '../../web/lite'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {horseOf,riderOf} from '../../content/wardrobe'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadRiders} from '../../web/rider'
import {loadWear} from '../../web/wear'
import {loadCloth} from '../../web/cloth'
export async function open(W:number,H:number,low:boolean,frames:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadRiders(),loadWear(),loadCloth()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s
 const set=await stableSet(r,{full:body.scene,light:light.scene},still,{low,rich:!low,software:false})
 let clock=3
 return (mount:number,part:Part,orbit:number[]|undefined,fields:[string,string][])=>{
  const horse=horseOf(undefined,mount) as unknown as Record<string,unknown>,rider:Record<string,unknown>={};let who=mount%3,mode=0
  for(const [k,v] of fields){
   const value=/^[0-9a-f]{6}$/.test(v)?'#'+v:v
   if(k==='mode')mode=+v
   else if(k==='legs')horse.legs=v.split('/')
   else if(k==='rider')who=horse.rider=+v
   else if(k.startsWith('r.'))rider[k.slice(2)]=k==='r.number'?+v:value
   else horse[k]=value
  }
  const t0=performance.now()
  set.wear({mount,horse:horse as never,who,rider:{...riderOf(undefined,who),...rider}},mode)
  const t1=performance.now()
  set.look(part,true)
  if(orbit){set.turn(orbit[0]*Math.PI/180,orbit[1]*Math.PI/180);if(orbit[2])set.zoom(orbit[2])}
  for(let f=0;f<frames;f++){clock+=1/60;set.draw(clock,1/60,W,H)}
  return {png:canvas.toDataURL('image/png').split(',')[1],build:Math.round(t1-t0),ms:Math.round(performance.now()-t1),programs:r.info.programs!.length,textures:r.info.memory.textures,geometries:r.info.memory.geometries}
 }
}
