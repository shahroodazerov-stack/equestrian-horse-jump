// The page's side of blocks-worker.ts: a picture from its file, or the file itself if it is one for every card.
import * as T from 'three'
import type {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import type {Blocks} from './blocks'
import type {Asked,Got} from './blocks-worker'
type Hand={worker:Worker,open:number}
let hands:Hand[]=[],number=0,rest=0 as unknown as ReturnType<typeof setTimeout>
const waits=new Map<number,{hand:Hand,go(b:Got):void,no(e:Error):void}>()
const many=()=>Math.max(1,Math.min(3,(globalThis.navigator?.hardwareConcurrency??2)-2))
// Their memory is the size of the largest picture. They leave when nothing was asked for a while.
const leave=()=>{for(const h of hands)h.worker.terminate();hands=[]}
function hand(){
 const idle=hands.find(h=>!h.open);if(idle)return idle
 if(hands.length>=many())return hands.reduce((a,b)=>b.open<a.open?b:a)
 const h:Hand={worker:new Worker(new URL('./blocks-worker.ts',import.meta.url),{type:'module',name:'pictures '+(hands.length+1)}),open:0}
 h.worker.onmessage=({data}:MessageEvent<Got>)=>{const w=waits.get(data.id);if(!w)return;waits.delete(data.id);h.open--;if(!waits.size){clearTimeout(rest);rest=setTimeout(leave,20000)};data.failed?w.no(Error(data.failed)):w.go(data)}
 h.worker.onerror=e=>{e.preventDefault();h.worker.terminate();hands=hands.filter(o=>o!==h);for(const [id,w] of waits)if(w.hand===h){waits.delete(id);w.no(Error(e.message||'The reader of pictures did not start'))}}
 hands.push(h);return h
}
const ask=(name:string)=>new Promise<Got>((go,no)=>{clearTimeout(rest);const h=hand(),id=++number;h.open++;waits.set(id,{hand:h,go,no});h.worker.postMessage({id,name,at:location.href} satisfies Asked)})
export function textureOf({width,height,layers,srgb,levels}:Blocks){
 const list=levels as unknown as T.CompressedTextureMipmap[]
 const t=layers>1?new T.CompressedArrayTexture(list,width,height,layers,T.RGBA_BPTC_Format,T.UnsignedByteType):new T.CompressedTexture(list,width,height,T.RGBA_BPTC_Format,T.UnsignedByteType)
 t.minFilter=levels.length===1?T.LinearFilter:T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false
 t.colorSpace=srgb?T.SRGBColorSpace:T.LinearSRGBColorSpace;t.needsUpdate=true;return t as T.CompressedTexture
}
// All files of a build are of one kind, and the first one says which.
let every:Promise<boolean>|undefined
type Reader=Pick<KTX2Loader,'loadAsync'|'parse'>
export async function fromFile(name:string,reader:()=>Promise<Reader>):Promise<T.CompressedTexture>{
 if(every&&await every)return await (await reader()).loadAsync('./'+name+'.ktx2') as T.CompressedTexture
 const got=ask(name);const mine=every??=got.then(g=>!!g.file,()=>{every=undefined;return false})
 const {blocks,file}=await got;void mine
 if(blocks)return textureOf(blocks)
 const r=await reader();return new Promise((go,no)=>r.parse(file!,go,no))
}
