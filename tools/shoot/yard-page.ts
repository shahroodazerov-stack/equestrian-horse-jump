// The part of yard.mjs that runs in the page.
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
import {stage} from '../../web/yard/barn/stage'
import {fixed} from './yard-views'
export async function open(W:number,H:number,low:boolean,frames:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s
 const set=await stage(r,{full:body.scene,light:light.scene},still,{low,rich:!low,software:false})
 const views=await fixed(set)
 return async(name:string,fields:[string,string][],strip:number,span:number)=>{
  const f=Object.fromEntries(fields) as Record<string,string>,look={...horseOf(undefined,Number(f.mount??1))} as unknown as Record<string,unknown>
  for(const k of ['coat','mane','tail','face','clip'])if(f[k])look[k]=f[k]
  // Nobody stands plaited in a box.
  if(!f.mane)look.mane='long'
  if(f.legs)look.legs=f.legs.split('/')
  const view=views[name as keyof typeof views];if(!view)throw Error('No view '+name)
  const t0=performance.now(),show=await view(look as never,f),out:string[]=[],t=Number(f.t??4)
  for(let i=0;i<strip;i++){
   const at=t+(strip>1?span*i/(strip-1):0)
   for(let k=0;k<frames;k++){const lens=show(at,k===0);
    if(f.from)lens.from=new T.Vector3(...f.from.split(',').map(Number));if(f.to)lens.to=new T.Vector3(...f.to.split(',').map(Number));if(f.fov)lens.fov=+f.fov
    set.draw(lens,W,H,k===0)}
   out.push(canvas.toDataURL('image/png').split(',')[1])
  }
  return {shots:out,ms:Math.round(performance.now()-t0),triangles:r.info.render.triangles,calls:r.info.render.calls,programs:r.info.programs!.length}
 }
}
