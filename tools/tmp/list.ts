// lists what stands in the scene (not committed)
import type * as T from 'three'
export function demo(_root:T.Group,{scene}:{scene:T.Scene}){
 const out:string[]=[]
 for(const o of scene.children){let t=0,m=0;const names=new Set<string>();o.traverse(q=>{const g=(q as T.Mesh).geometry;if(!(q as T.Mesh).isMesh||!g)return;m++;t+=((g.index?.count??g.attributes.position?.count??0)/3)*((q as T.InstancedMesh).isInstancedMesh?(q as T.InstancedMesh).count:1);if(q!==o&&q.name)names.add(q.name)})
  if(m)out.push(`${Math.round(t)}\t${m}\t${o.visible?'':'hidden '}${o.type} "${o.name}" ${[...names].slice(0,6).join(' | ')}`)}
 console.warn('LIST\n'+out.sort((a,b)=>parseInt(b)-parseInt(a)).join('\n'))
}
