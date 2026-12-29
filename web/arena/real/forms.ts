// What the wings of a show look like that are no flat panels: towers, columns, trunks, arches. Every show draws its
// own; here is what all of them need for it.
import {M,painted,type Craft,type Mat,type P2} from '../fences-craft'
import type {Course} from '../../../content/courses'
import {pic} from '../fences-paint'
import type {Disc} from '../ring-plan'
import type {Leaves} from '../planters-leaves'

const {PI}=Math
// One wing: `side` 1 is on the right of the rider, w is where the poles end, H how high the uprights are, `back` says
// that it carries the second plane of a spread and has another one before it.
export type Wing={k:Craft,l:Leaves,side:number,w:number,z:number,H:number,site:number,low:boolean,back:boolean}
export type Forms={
 wings:Record<string,(o:Wing)=>void>
 // Between the poles, up to F above the ground, w to each side.
 fills:Record<string,(k:Craft,site:number,w:number,F:number,l:Leaves)=>void>
 // What stands in the ring by itself, and how much room each needs around its middle.
 set:Record<string,(k:Craft,l:Leaves,site:number,low:boolean)=>void>,room:Record<string,number>
 // How far each of these may step aside from its place, 3.5 m if nothing is said, and what has taken its place in this class before them.
 roam?:number,taken?:(c:Course)=>readonly Disc[]
 // At the foot of a wing: where, how much of it (1 to 3), which way is outwards, and what the wing is.
 foot?:(k:Craft,l:Leaves,x:number,z:number,n:number,side:number,seed:number,form?:string)=>void
 // One end of the start or of the finish, `x` out from its middle.
 line?:(k:Craft,l:Leaves,x:number,side:number,end:boolean,site:number)=>void
}
export const print=(site:number,name:string,part?:readonly [number,number,number,number]):Mat=>M('paint',undefined,{art:pic(site,name,part),rough:.46,wear:0})
// A picture on a board of any outline, looking to +z or away from the rider. It reads the right way from both.
export function plate(k:Craft,m:Mat,given:readonly P2[],z:number,back:boolean){
 // Anticlockwise from the front, whichever way it was drawn.
 let turn=0;for(let i=0;i<given.length;i++){const a=given[i],b=given[(i+1)%given.length];turn+=a[0]*b[1]-b[0]*a[1]}const o=turn<0?[...given].reverse():given
 const xs=o.map(p=>p[0]),ys=o.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),[a,b,c,d]=m.art!,idx:number[]=[]
 for(let i=1;i<o.length-1;i++)back?idx.push(0,i+1,i):idx.push(0,i,i+1)
 k.raw(m,o.flatMap(([x,y])=>[x,y,z]),o.flatMap(()=>[0,0,back?-1:1]),idx,o.flatMap(([x,y])=>{const t=(x-x0)/(x1-x0);return [a+(c-a)*(back?1-t:t),b+(d-b)*(y-y0)/(y1-y0)]}))
}
const steel=painted(0x1b1c1e,{rough:.55,wear:.05})
// A pennant of stiff cloth on a black wire: red to the right, white to the left, each turned a little its own way.
export function pins({k,side,w,z,back}:Wing,H:number){
 if(back)return
 const f=M('canvas',side>0?0xd0201c:0xeae7df,{rough:.85,wear:0}),x=side*(w+.05),own=Math.sin(z*7.3+w*19+side);k.rod(steel,[x,H-.02,z],[x,H+.245,z],.004,.004,5)
 k.in(x,H+.235,z,()=>k.cut(f,[[0,0],[side*.185,-.062],[0,-.115]],0,.0035,{b:0}),{ry:.30*own+.12*side,rz:.10*own})
}
