// What stands close beside the way between two fences and rushes past: boulders, a silver trunk with its roots, stumps,
// and single old pines whose shadow lies across the ride. Speed is only felt by what is near. The scans are those of
// props.ts, so all of it goes to the card in the one call of the props.
import type * as T from 'three'
import {rand} from '../mesh'
import {riverOf} from '../../content/country'
import type {Relief} from '../wild-relief'
import {wayOf} from './progress'
import {breadthOf,placeProp} from './props'
import {perchesOn} from './gneiss'
import {erratic} from './erratics'
import {grownOf} from './rooms'

type Thing='boulder'|'fallen'|'stump'|'pine'
// Metres along the course, metres from its middle (to the right of the rider when above zero), kind, size, turn, how
// deep it sits (share of its height). Chosen by riding past; the first five fences of Montana.
const seen:Partial<Record<string,readonly (readonly [number,number,Thing,number,number,number])[]>>={
 alps:[
  [20,5.6,'boulder',.9,.4,.22],[23,7.0,'boulder',.45,2.1,.25],[40,-5.4,'boulder',1.25,1.9,.20],[43,-6.9,'boulder',.5,.3,.3],[56,6.3,'pine',19,0,0],
  [122,-5.2,'fallen',1.2,.35,.10],[136,5.4,'boulder',1.5,2.7,.18],[139,6.9,'boulder',.62,.9,.25],[150,7.2,'pine',22,0,0],[163,-5.8,'stump',1.35,.8,.06],
  [232,5.0,'boulder',1.05,.2,.22],[238,6.4,'pine',21,0,0],[247,5.3,'stump',1.2,2.2,.06],[254,4.9,'fallen',1.05,-.30,.10],[266,5.4,'boulder',1.7,1.2,.20],[269,7.4,'boulder',.7,2.4,.25],[277,6.8,'pine',18,0,0],
  [338,5.4,'boulder',1.3,.9,.20],[345,-5.0,'fallen',1.25,2.85,.10],[352,6.6,'pine',22,0,0],[361,5.2,'stump',1.3,1.4,.06],[366,-5.3,'boulder',1.55,.5,.20],[368,-7.1,'boulder',.6,1.7,.28],[376,6.2,'boulder',.8,2.0,.25],
  [450,6.6,'pine',20,0,0],[458,5.0,'boulder',1.35,2.2,.20],[466,-5.2,'boulder',.95,.7,.24],[474,5.5,'fallen',1.1,.25,.10],[528,5.6,'boulder',1.6,1.1,.2],[540,-5.6,'stump',1.3,.3,.06],[552,-6.4,'pine',21,0,0]
 ]
}
// Where a hawk sits until he is too near: on which of them, counted in the list above.
const perched:Partial<Record<string,readonly number[]>>={alps:[6,21]}
// `more`: those who sit near by and leave with the first.
export type Perch={x:number,v:number,y:number,more?:readonly {x:number,v:number,y:number}[]}
export type Pine={kind:'pine',x:number,v:number,h:number,name:string}
export function wayside(root:T.Object3D,r:Relief,low:boolean):{pines:Pine[],perches:Perch[]}{
 const pines:Pine[]=[],perches:Perch[]=[],own_=perchesOn(r,low?4:8);if(own_.length)perches.push({...own_[0],more:own_.slice(1)})
 const own=seen[r.c.land!],{f,r:river,l}=riverOf(r.c)!;if(!own||l.strand!==undefined)return {pines,perches}
 const way=wayOf(r),p:[number,number,number]=[0,0,0],whole=way.metres[way.metres.length-1],jumps=r.c.g.filter(g=>g.k),q=rand(l.seed*3571)
 const list=[...own]
 // The rest of the course by the same measure, every thirty to sixty metres.
 for(let m=600;m<whole-60;m+=26+34*q()){const side=q()<.5?-1:1,k=q(),kind:Thing=k<.52?'boulder':k<.68?'fallen':k<.82?'stump':'pine';list.push([m,side*(5.1+2.2*q()),kind,kind==='pine'?17+6*q():kind==='boulder'?.6+1.1*q():1+.35*q(),q()*6.283,kind==='boulder'?.22:.08]);if(kind==='boulder'&&q()<.6)list.push([m+2+2*q(),side*(6.4+1.4*q()),'boulder',.35+.35*q(),q()*6,.28])}
 const near=grownOf(r)?.reach??[]
 list.forEach(([m,off,kind,size,turn,deep],i)=>{
  way.point(m,off,p);const [x,v,a]=p,[s,t]=f.local(x,v),room=kind==='pine'?1:breadthOf(kind)*size
  // Clear of the line he rides, of the fences and of the water.
  if(r.near(x,v)<Math.max(4.1,2.9+room*(kind==='fallen'?.55:1))||Math.abs(t-river.centre(s))<river.wide(s)+3||jumps.some(g=>{const e=x-g.p[0],o=v-g.p[1],before=-(e*g.d[0]+o*g.d[1]);return Math.hypot(e,o)<13||before>0&&before<30&&Math.abs(e*g.d[1]-o*g.d[0])<6.5})||near.some(t=>Math.hypot(t.x-x,t.z+v)<(kind==='pine'?6:kind==='fallen'?3.2:1.7)))return
  if(kind==='pine'){pines.push({kind,x,v,h:size,name:i%3===1?'spruce2':'pine1'});return}
  if(low&&size<.7)return
  // The scanned trunk is bent and stands on a stump of a bough with both ends in the air. Rolled by 120 degrees it lies
  // on the ground for two thirds of its length and lifts the end where the roots were. The lowest ground under it decides.
  const lies=kind==='fallen',c=Math.cos(a+turn),n=Math.sin(a+turn),y=lies?Math.min(...[-1.2,0,1.2].map(e=>r.height(x+e*size*c,v+e*size*n)))+(.71-deep)*size:r.height(x,v)-deep*size*(kind==='boulder'?1:.9)
  if(kind==='boulder'){const top=erratic(r,low,x,v,Math.min(size*1.42,(r.near(x,v)-4.78)/.62),q);if(perched[r.c.land!]?.includes(i))perches.push({x,v,y:top-.02});return}
  placeProp(root,kind,x,y,-v,a+turn,{size,tip:lies?-2.094:0,dye:lies?[1.12,1.18,1.22]:[1,1,1]})
  if(perched[r.c.land!]?.includes(i))perches.push({x:x+(.05*c+.47*n)*size,v:v+(.05*n-.47*c)*size,y:y+.985*size})
 })
 return {pines,perches}
}
