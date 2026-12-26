// WHAT A COURSE BUILDER PLANTS AT THE FOOT OF A FENCE. In every photograph of a great course the fence does not stand on the
// lawn, it stands in something: a young spruce cut that week and driven in beside each flag, as tall as the rail or a head
// taller, two of them where the fence is broad, and at their feet what grows in that land. In Rio it is palm and ginger, at a
// house in Karuizawa azalea, on the dunes marram. The spruces lead the eye of the horse between the flags, and they hide where
// timber and turf meet. Here is what each land has and where it stands; the shapes are those of the company beside the way.
import * as T from 'three'
import type {Gate} from '../../content/courses'
import {rand} from '../mesh'
import type {Relief} from '../wild-relief'
import {Pieces,type Form} from './batch'
import {breadth} from './ground-steps'
import {greatOf} from './landmarks'
import {dry} from './ashore'
import {skin} from './company'
import {dissolve} from './edges'
import {kinds,shape} from './company-shapes'

// Kind, share, size from and to. `tall` stands at the flag, `low` before it and between.
type Row=readonly (readonly [kind:string,share:number,from:number,to:number])[]
const sets:Record<string,{tall:Row,low:Row}>={
 alps:{tall:[['spruceling',1,.72,1.15]],low:[['beargrass',.4,.5,.7],['lupin',.6,.55,.8]]},
 jungle:{tall:[['treefern',.5,.55,.8],['heliconia',.5,.62,.85]],low:[['lady',.7,.6,.85],['window',.3,.5,.7]]},
 shore:{tall:[['pineling',.35,.6,.85],['oleander',.65,.62,.85]],low:[['marram',.8,.55,.85],['limonium',.2,.7,1]]},
 autumn:{tall:[['spruceling',1,.75,1.15]],low:[['bracken',.35,.42,.6],['seedgrass',.65,.5,.75]]},
 blossom:{tall:[['spruceling',.45,.62,.95],['azalea',.55,.66,.95]],low:[['sasa',1,.45,.7]]},
 lavender:{tall:[['cypressling',.6,.75,1.15],['oleander',.4,.62,.85]],low:[['broom',.35,.42,.6],['seedgrass',.65,.5,.72]]},
 heather:{tall:[['spruceling',1,.68,1.10]],low:[['heath',.75,.5,.8],['bracken',.25,.4,.55]]},
 bluegrass:{tall:[['spruceling',1,.72,1.12]],low:[['seedgrass',.6,.45,.65],['bracken',.4,.42,.58]]}
}
export type Foot={kind:string,no:number,x:number,v:number,yaw:number,s:number,tone:number,lean:number,g:Gate}
const pick=(row:Row,u:number)=>{for(const k of row)if((u-=k[1])<=0)return k;return row[0]}
const made=new WeakMap<Relief,Foot[]>()
export function feetOf(r:Relief):readonly Foot[]{
 const had=made.get(r);if(had)return had
 const {c}=r,own=sets[c.land??''],out:Foot[]=[];if(!own)return out
 made.set(r,out)
 for(const g of c.g){
  if(!g.num||g.k<3||g.k===7||g===c.g.at(-1))continue
  const q=rand(g.num*6551+(g.part||0)*389+g.alt*97+c.land!.length*7),turn=Math.atan2(-g.d[0],g.d[1]),cs=Math.cos(turn),sn=Math.sin(turn),wet=c.fords?.includes(g.num),great=greatOf(c,g)
  const add=(kind:string,x:number,z:number,s:number,lean=0)=>{
   const X=g.p[0]+x*cs+z*sn,v=g.p[1]+x*sn-z*cs,wide=kinds[kind].wide*s
   // The plate with the number stands on the right, a third of a metre beside the flag (web/venue/fence.ts), and is read from sixty metres.
   if(x>0&&z>-.10-wide*.5&&Math.abs(x-g.w/2-.64)<.26+wide*.5)return false
   // Never in the line of any fence, of this one or its neighbour, and never in water.
   if(r.near(X,v)<g.w/2+.22+wide*.35||!dry(r,X,v,.25)||c.g.some(o=>o!==g&&o.k&&Math.abs((X-o.p[0])*o.d[1]-(v-o.p[1])*o.d[0])<o.w/2+wide*.6&&Math.abs((X-o.p[0])*o.d[0]+(v-o.p[1])*o.d[1])<9))return false
   out.push({kind,no:Math.floor(q()*3),x:X,v,yaw:q()*6.283,s,tone:.84+.30*q(),lean,g});return true}
  for(const side of [-1,1]){
   if(great&&side<0)continue
   const edge=Math.max(g.w/2+.30,breadth(c,g)),[kind,,a,b]=pick(own.tall,q()),tall=(a+(b-a)*q())*Math.min(1.12,Math.max(.72,g.h/1.08)),w=kinds[kind].wide*tall
   // The one that hides the end of the timber, and on a deep or broad fence a second one, half a head lower, at its back corner.
   // Where another way runs past the flag it goes a step farther out.
   for(let i=0;i<5&&!add(kind,side*(edge+.10+w*.62+.5*i),(side>0?-.22-w*.52:-g.l*.15)+.10*(q()-.5),tall,.05*(q()-.5));i++);
   if(!wet&&(g.l>.75||g.w>5.2)&&q()<.72)add(kind,side*(edge+.22+w*.70+.2*q()),-g.l-.25-.3*q(),tall*(.68+.2*q()),.06*(q()-.5))
   if(!wet&&q()<.34)add(kind,side*(edge+1.0+w*1.1+.3*q()),.25-.6*q(),tall*(.58+.24*q()),.07*(q()-.5))
   for(let i=0,n=2+Math.floor(q()*3);i<n;i++){const [k,,l,h]=pick(own.low,q()),s=l+(h-l)*q();add(k,side*(edge+.15+1.25*q()),.30+.5*q()-(i%2)*(g.l+.9),s)}
  }
 }
 return out
}
export function raiseFeet(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean){
 const list=feetOf(r);if(!list.length)return
 const mat=skin(r,clock,true),pieces=new Pieces('At the feet of the fences',mat),ids=new Map<string,number>(),e=new T.Euler(),turn=new T.Quaternion()
 const form=(f:Foot,fine:0|1|2,to:number):Form=>({g:shape(f.kind,r.c.land!+'-feet',fine,f.no),to})
 for(const f of list){
  const key=f.kind+f.no;let id=ids.get(key);if(id===undefined){const w=kinds[f.kind].wide,h=kinds[f.kind].tall,shade=kinds[f.kind].firm?[.12,.36,.62].map((u,i)=>new T.Matrix4().makeScale(w*[1.05,.72,.36][i],h*.30,w*[1.05,.72,.36][i]).setPosition(0,h*(u+.10),0)):[]
   ids.set(key,id=pieces.shape(low?[form(f,1,9),form(f,0,90)]:[form(f,2,14),form(f,1,40),form(f,0,170)],shade))}
  turn.setFromEuler(e.set(f.lean,f.yaw,f.lean*.7))
  pieces.put(id,new T.Matrix4().compose(new T.Vector3(f.x,r.height(f.x,f.v)-.03,-f.v),turn,new T.Vector3(f.s,f.s,f.s)),new T.Color().setRGB(f.tone*.98,f.tone,f.tone*.96))
 }
 const o=pieces.raise(root,low);if(o)dissolve(o,mat)
}
