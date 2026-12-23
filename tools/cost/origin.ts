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
// The files on the way to the constructor, nearest first: web/crowd.ts, web/venue.ts ...
export function origin(o:object){
 const files:string[]=[]
 for(const [,f] of (made.get(o)?.stack??'').matchAll(/\/((?:web|content)\/[\w./-]+?\.ts)/g))if(files.at(-1)!==f)files.push(f)
 return files
}
