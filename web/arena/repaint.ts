// The shadow of a fence and the shade at its feet are painted once, when the course is set up.
// The crew carries some fences out for the prize-giving. Then whoever painted something paints it
// again, and once more when they are back.
import type {Scene} from 'three'
const painters=new WeakMap<Scene,Map<string,()=>void>>()
export function paints(sc:Scene,what:string,again:()=>void){
 const all=painters.get(sc)??new Map<string,()=>void>();all.set(what,again);painters.set(sc,all)
}
export function repaint(sc:Scene){for(const again of painters.get(sc)?.values()??[])again()}
