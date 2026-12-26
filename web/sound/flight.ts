// Birds that rest beside the way across the country and fly up when he comes. web/flush.ts
// knows where they sit and on which tick they leave, here they get their wings and what
// they call as they go. Plain numbers like air.ts, nature.ts plays them.
import {mix} from './takes'
export type Flock={x:number,v:number,n:number,left:number,mesh:{name:string}}
// `db` is the loudness of one take when they are 20 m away. A hoof has −28.
type Voice={wings:readonly [sound:string,take:number,db:number],calls:readonly (readonly [seconds:number,sound:string,db:number])[]}
export const flights:Readonly<Record<string,Voice>>={
 goose:{wings:['rise',0,-35],calls:[[.15,'goose',-31],[2.1,'goose',-35]]},
 mallard:{wings:['rise',2,-34],calls:[[.05,'duck',-33],[1.7,'duck',-39]]},
 raven:{wings:['rise',3,-37],calls:[[.35,'raven',-33],[2.6,'raven',-37],[5.6,'raven',-43]]},
 // It goes up under his nose, and says nothing before it has gone.
 grouse:{wings:['whirr',0,-30],calls:[]},
 parakeet:{wings:['rise',1,-40],calls:[[.1,'parakeet',-33],[1.2,'parakeet',-36],[2.9,'parakeet',-42]]},
 starling:{wings:['starling',0,-34],calls:[]},
 // Twenty small ones off the edge of the water: all one hears over the waves is the rush of their wings.
 sanderling:{wings:['starling',1,-37],calls:[]},
 rook:{wings:['rise',0,-37],calls:[[.3,'rook',-34],[2.8,'rook',-39]]},
 gull:{wings:['rise',1,-40],calls:[[.2,'gull',-35],[2.4,'gull',-41]]},
 egret:{wings:['rise',2,-38],calls:[[.5,'egret',-37]]},
 hawk:{wings:['rise',3,-38],calls:[[.7,'hawk',-37],[3.1,'hawk',-42]]}
}
export type Rising={at:number,sound:string,take:number,db:number,pan:number,near:number}
// What is heard of one flock that leaves now, from where he is. Fewer wings are softer. `k` is
// which flock it is, so that two of a kind are not twice the same.
export function rising(f:Flock,k:number,s:ArrayLike<number>):Rising[]{
 const v=flights[f.mesh.name.split(' ').at(-1)!];if(!v)return []
 const x=f.x-s[1],z=f.v-s[2],far=Math.hypot(x,z),pan=.75*(x*Math.cos(s[3])-z*Math.sin(s[3]))/Math.max(9,far)
 const less=20*Math.log10(Math.max(.7,far/20)),many=10*Math.log10(Math.min(1.3,.35+f.n/11)),h=mix(k*977+f.n)
 const near=Math.max(.35,.95-far/70)
 // Each bird needs a moment to notice, and so the wings come a quarter of a second after the first of them.
 return [{at:.2,sound:v.wings[0],take:v.wings[1]+(v.wings[0]==='rise'?0:h%2),db:v.wings[2]-less+many,pan,near},
  ...v.calls.map(([at,sound,db],i)=>({at:at+.05*(h>>>4&7),sound,take:(h>>>8&15)+i,db:db-less,pan,near:near*(1-.15*i)}))]
}
