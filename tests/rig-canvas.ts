// Studies of pose and structure run on the CPU with the models that ship.
// Texture paint calls can be inert, but a few painters also read and modify
// an RGBA buffer. Pictures report their real size and are never decoded.
import {readFileSync} from 'node:fs'
const noop=()=>{}
const gradient=()=>({addColorStop:noop})
const paint=new Proxy({
 canvas:{width:300,height:150,dataset:{} as Record<string,string>},
 createLinearGradient:gradient,createRadialGradient:gradient,createPattern:gradient,
 measureText:(s:string)=>({width:s.length*10}),
 getImageData:(_x:number,_y:number,width:number,height:number)=>({
  width,height,data:new Uint8ClampedArray(width*height*4)
 }),
 createImageData:(width:number,height:number)=>({width,height,data:new Uint8ClampedArray(width*height*4)})
},{get:(ctx,k)=>Reflect.get(ctx,k)??noop})
const canvas=()=>({width:300,height:150,style:{},getContext:()=>paint})
const onDisk=(url:string)=>readFileSync(new URL('../public/'+url.replace(/^(\.?\/)+/,''),import.meta.url))
// The size stands in the first bytes of each of the three kinds of WebP.
export function webpSize(b:Buffer){
 const kind=b.toString('latin1',12,16)
 if(kind==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]
 if(kind==='VP8L'){const n=b.readUInt32LE(21);return [1+(n&16383),1+(n>>>14&16383)]}
 return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]
}
class Picture{
 naturalWidth=0;naturalHeight=0;width=0;height=0;complete=false
 onload?:()=>void;onerror?:(e:unknown)=>void
 private listeners:Record<string,((e?:unknown)=>void)[]>={}
 private source=''
 get src(){return this.source}
 set src(url:string){
  this.source=url
  queueMicrotask(()=>{
   try{
    [this.width,this.height]=[this.naturalWidth,this.naturalHeight]=webpSize(onDisk(url)) as [number,number]
    this.complete=true;this.onload?.();this.listeners.load?.forEach(f=>f.call(this))
   }catch(e){this.onerror?.(e);this.listeners.error?.forEach(f=>f.call(this,e))}
  })
 }
 async decode(){onDisk(this.source)}
 addEventListener(name:string,f:()=>void){(this.listeners[name]??=[]).push(f)}
 removeEventListener=noop
}
const element=(name:string)=>name==='img'?new Picture():canvas()
Object.assign(globalThis,{
 document:{createElement:element,createElementNS:(_:string,name:string)=>element(name)},
 Path2D:class{},Image:Picture,self:globalThis,ProgressEvent:class{},
 Request:class{constructor(public url:string){}},
 fetch:async(r:string|{url:string})=>new Response(new Uint8Array(onDisk(typeof r==='string'?r:r.url)))
})
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
const [{loadTack},{loadHair},{loadHide},{loadRiders},{loadCloth},{loadWear}]=await Promise.all([
 import('../web/tack'),import('../web/hair'),import('../web/hide'),import('../web/rider'),import('../web/cloth'),import('../web/wear')])
await Promise.all([loadTack(),loadHair(),loadHide(),loadRiders(),loadCloth(),loadWear()])
export const mare=async(low=true)=>(await new GLTFLoader().loadAsync('./horse/body'+(low?'-lite':'')+'.glb')).scene
// Everything that stands around the arena.
export async function backlot(){
 const all=await Promise.all([import('../web/crowd'),import('../web/forest'),import('../web/flora'),import('../web/country-fence'),import('../web/ground-scan'),import('../web/lawn')])
 await Promise.all([all[0].loadCrowd(),all[1].loadForest(),all[2].loadFlora(),all[3].loadCountry(),all[4].loadGround(),all[5].loadBlades()])
}
