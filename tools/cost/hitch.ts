// The part of tools/cost-hitches.mjs that runs in the page. It opens a venue as
// the game does, counts the first picture as the loading screen, and then
// listens for everything that a card has to compile or fetch during the ride.
import './origin'
import * as T from 'three'
import {open as openShoot,type Ask,type Way} from '../shoot/page'
import {named} from './page'
declare const meter:any,keeper:any
export async function open(){
 const {shoot,view}=await openShoot(keeper.canvas),r=view.r as T.WebGLRenderer
 return async(ask:Ask,way:Way,moments:[string,Partial<Ask>][])=>{
  // Whatever the first draw brings is behind the loading screen.
  const real=view.draw,out:{at:string,shaders:number,names:string[],made:ReturnType<typeof named>,again:ReturnType<typeof named>,targets:number}[]=[]
  const seen=new Set<unknown>(),take=(at:string)=>{
   const h=meter.heard(),names:string[]=[]
   for(const p of r.info.programs!)if(!seen.has(p)){
    seen.add(p);const who=new Set<string>()
    view.scene.traverse((o:any)=>{for(const m of [o.material,o.customDepthMaterial].flat())if(m&&(r.properties.get(m) as any).programs&&[...(r.properties.get(m) as any).programs.values()].includes(p))who.add(o.name||o.parent?.name||m.name||m.type)})
    names.push(((p as any).name||'')+(who.size?[...who].slice(0,3).join(', '):'no mesh of the venue: '+Object.keys((p as any).getUniforms().map).slice(0,9).join(' ')))
   }
   out.push({at,shaders:h.shaders,names,made:named(r,h.made),again:named(r,h.again),targets:h.targets})
  }
  let first=true
  meter.heard()
  view.draw=(...a:any[])=>{if(first){take('building');first=false;real(...a as Parameters<typeof real>);take('first picture')}else real(...a as Parameters<typeof real>)}
  try{await shoot(ask,way);take('second picture');for(const [at,more] of moments){await shoot({...ask,...more},way);take(at)}}finally{view.draw=real}
  return out
 }
}
