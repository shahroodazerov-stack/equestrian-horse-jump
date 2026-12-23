// The fixed viewpoints of the yard. They never move, so that two pictures
// taken on different days can be laid side by side.
import * as T from 'three'
import type {Stage,Lens} from '../../web/yard/barn/stage'
import type {Loose} from '../../web/yard/loose'
import type {Horse} from '../../content/wardrobe'
import {box,doorLens,greeting,type Box} from '../../web/yard/barn/door'
import {thing,loadThings} from '../../web/yard/barn/things'
import type {Manner} from '../../web/yard/hands'
type Fields=Record<string,string>
type Show=(t:number,cut:boolean)=>Lens
export async function fixed(set:Stage){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),h=set.heading
 // From the frame of the horse into the barn.
 const world=(p:T.Vector3)=>p.applyAxisAngle(V(0,1,0),h)
 let horse:Loose|undefined,stall:Box|undefined
 await loadThings()
 const manner=(f:Fields):Manner=>({itch:'withers',tickle:'belly',door:(f.door??'comes') as Manner['door'],lively:Number(f.lively??.5),greed:.6,pull:.5,ease:.5,startles:[],...(f.itch?{itch:f.itch as Manner['itch']}:{}),...(f.tickle?{tickle:f.tickle as Manner['tickle']}:{})})
 const bring=(look:Horse,f:Fields)=>{
  if(horse){set.world.remove(horse.root);set.horses.length=0}
  stall?.dispose();stall=undefined
  horse=set.add(look,{seed:Number(f.seed??3),lively:Number(f.lively??.5)})
  if(f.bare!=='1')horse.head.add(thing('collar',f.leather??'oak'))
  return horse
 }
 const orbit=(at:T.Vector3,turn:number,rise:number,far:number)=>{const a=turn*Math.PI/180,b=rise*Math.PI/180;return at.clone().add(V(far*Math.cos(b)*Math.cos(a),far*Math.sin(b),far*Math.cos(b)*Math.sin(a)))}
 return {
  async door(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f),b=stall=box(set),m=manner(f),lens=doorLens(b);b.shade(l);b.open(Number(f.open??0))
   return t=>{set.ground(l,l.pose(t,greeting(b,m,lens.from,Number(f.since??t))));return {...lens,from:lens.from.clone(),to:lens.to.clone()}}
  },
  async pair(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f)
   return t=>{
    const to=V(.16,1.22,0),lens={from:world(orbit(to,Number(f.turn??58),Number(f.rise??2.5),Number(f.far??6.1))),to:world(to),fov:31,open:.030}
    const eye=f.look==='me'?lens.from.clone():undefined
    set.ground(l,l.pose(t,{heading:h,look:eye,heed:eye?Number(f.heed??1):0,level:Number(f.level??0),doze:Number(f.doze??0)}))
    return lens
   }
  },
  async head(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f)
   return t=>{
    const w={heading:h,level:Number(f.level??0),lip:Number(f.lip??0),chew:Number(f.chew??0),stretch:Number(f.stretch??0),pin:Number(f.pin??0),doze:Number(f.doze??0)},c=l.pose(t,w);set.ground(l,c)
    const to=V(1.20,1.80,0).applyMatrix4(c.face)
    return {from:world(orbit(to,Number(f.turn??52),Number(f.rise??2),Number(f.far??2.25))),to:world(to),fov:30,open:.018}
   }
  },
  async low(look:Horse,f:Fields):Promise<Show>{
   const l=bring(look,f)
   return t=>{
    const to=V(.35,.85,0),point=world(V(Number(f.x??1.25),Number(f.y??.02),Number(f.z??0)))
    set.ground(l,l.pose(t,{heading:h,reach:point,near:Number(f.near??1),chew:Number(f.chew??0)}))
    return {from:world(orbit(to,Number(f.turn??70),Number(f.rise??4),Number(f.far??5.4))),to:world(to),fov:31,open:.02}
   }
  }
 }
}
