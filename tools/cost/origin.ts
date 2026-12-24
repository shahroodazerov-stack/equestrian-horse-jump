// Remember which file asked for each mesh. This has to be imported before the
// game, because it listens to the constructors of three.
import * as T from 'three'
const made=new WeakMap<object,Error>()
;(Error as any).stackTraceLimit=40
for(const [type,flag] of [[T.Mesh,'isMesh'],[T.Line,'isLine'],[T.Points,'isPoints'],[T.Sprite,'isSprite']] as const)
 Object.defineProperty(type.prototype,flag,{configurable:true,get(){return undefined},set(v){
  Object.defineProperty(this,flag,{value:v,writable:true,enumerable:true,configurable:true})
  made.set(this,new Error())
 }})
// The same for pictures. The list is only for looking up what lies on the card.
const pictures=new Set<WeakRef<T.Texture>>()
Object.defineProperty(T.Texture.prototype,'isTexture',{configurable:true,get(){return undefined},set(v){
 Object.defineProperty(this,'isTexture',{value:v,writable:true,enumerable:true,configurable:true})
 made.set(this,new Error());pictures.add(new WeakRef(this))
}})
export function*everyPicture(){for(const w of pictures){const t=w.deref();if(t)yield t;else pictures.delete(w)}}
// The files on the way to the constructor, nearest first: web/crowd.ts, web/venue.ts ...
export function origin(o:object){
 const files:string[]=[]
 for(const [,f] of (made.get(o)?.stack??'').matchAll(/\/((?:web|content)\/[\w./-]+?\.ts)/g))if(files.at(-1)!==f)files.push(f)
 return files
}
