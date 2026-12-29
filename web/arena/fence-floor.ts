// What stands and lies on the ground at a fence, as a hoof meets it: how deep and how high the
// filling is where it does not give way, and the poles that are laid down in front of it or
// crossed there. The picture (fences.ts, venue/fence.ts) and the physics (physics/over.ts) take
// both from here. Leaves, twigs and flowers above the box they grow in stop nobody.
import type {Course,Gate} from '../../content/courses'
import {asBuilt,design,type Design} from './fence-style'
import type {P3} from './fences-craft'
import {lorries} from './real/lorries'
// Half of a pole. One that lies on the ground has its middle this high.
const R=.051
export type Floor={z:number,deep:number,hard:number,lines:[P3,P3][]}
export const seedOf=(d:Design)=>d.make+(d.num??0)+(d.part??0)
// Metres about the middle of the front plane, z towards him who comes. Of a pole that hangs
// in a hook the upper end comes first.
export function floorOf(d:Design,width:number,spread=0):Floor{
 const w=width/2-.012,F=d.room,seed=seedOf(d),e=seed%2?1:-1,site=d.site
 const none={z:0,deep:0,hard:0},lines:[P3,P3][]=[],line=(a:number,za:number,b:number,zb:number)=>lines.push([[-w+a,R,za],[w-b,R,zb]])
 let body=none
 const piece=d.own===undefined?undefined:lorries[site]?.[d.own]
 if(piece)return {...F>0?{z:d.kind==='flowers'?.18:0,deep:piece.deep??.10,hard:d.kind==='flowers'?.18:F}:none,lines}
 if(d.kind==='open')line(.10,.300+.02*e,.06,.325-.02*e)
 if(d.kind==='poles'&&d.rails<=3&&seed%2===0)line(.16,.215,.10,.235)
 if(d.kind==='planks'&&seed%3===0)line(.09,.260,.13,.245)
 if(d.kind==='sign'&&(d.rails>1&&(d.num??1)%3!==1||seed%4===0))line(.14,.245,.08,.265)
 // A pair of poles crossed in the front of a spread, each with one end in a hook.
 if(d.kind==='cross'){
  const y=d.level-.20,x=width/2
  lines.push([[-e*(x+.05),y,.080],[e*(x-.13),R+.006,.100]],[[e*(x+.05),y-.03,.187],[-e*(x-.17),R+.006,.210]])
  if(seed%2)line(.13,.345,.22,.325)
 }
 if(F>0){
  if(d.kind==='box')body={z:.02,deep:.24,hard:F*(.52+.12*(seed%2))}
  else if(d.kind==='flowers')body={z:.195,deep:.40,hard:.135+.02*(seed%2)}
  else if(d.kind==='brush')body={z:.03,deep:.28,hard:Math.min(.30,F*.40)+.04*(seed%2)+.03}
  else if(d.kind==='casks')body=casked(site,F)?{z:.34-F/2,deep:F*.86,hard:F}:{z:.04,deep:.26,hard:F*.9}
  else body={z:-.02,deep:.17,hard:F}
 }
 // A tray of water: what falls there lies on its rim, and a hoof stands on it.
 if(d.kind==='water'){const [front,back,high]=trayOf(site,spread);body={z:(front+back)/2,deep:front-back,hard:high}}
 // Two boards with their feet out, light enough to be moved and too heavy to be kicked away.
 if(d.kind==='gate'&&seed%2===0)body={z:.235,deep:.07,hard:.115}
 return {...body,lines}
}
// What the place has for its water: p a tray of boards with a painted bottom, l black liner over a plank, t a puddle between two
// old timbers, and the colour of the bottom. Dark, all of them: a horse looks at a dark tray, and water has no blue of its own.
// Then where its front and its back lie and how high its rim is.
export const trays='p1f3550 p1a2b45 t4a3d2a p22364a t43392a p20262d p17304a p1c3d4c l15191a p1b2f45 t3f3c2a l1a1d1c t493c2b p27455a l14181a p1d3350 t3f3a24 p16283c l181c1c p23404f p2f5560 l161a1d p1f3a52 p1a3346 l12181a l171b1a p28435a t57452f p2a4c5c p1c3348 t4d4029 p1b3a4a'.split(' ')
export const trayOf=(site:number,spread:number)=>[.33,-Math.max(.55,spread-.12),trays[site][0]==='p'?.052:.066] as const
// Casks, or drums where there is no wine. In the woods it is what was felled.
export const casked=(site:number,F:number)=>![2,3,10,16,18].includes(site)&&F>=.45
// As a ride keeps it and the physics takes it: z the way of the jump. Middle, depth and
// height of what stands there, then six numbers for each pole, at most three of them.
export const floorRow=(f:Floor)=>[f.z?-f.z:0,f.deep,f.hard,...f.lines.slice(0,3).flatMap(([a,b])=>[a[0],a[1],-a[2],b[0],b[1],-b[2]])]
export const linesIn=(row:readonly number[]):[P3,P3][]=>Array.from({length:(row.length-3)/6},(_,i)=>{const [a,b,c,d,e,f]=row.slice(3+6*i);return [[a,b,-c],[d,e,-f]]})
// What a ride says of its own day goes before what the builders of today put there.
const stood=new WeakMap<Gate,readonly number[]>()
export function floorAt(c:Course,g:Gate):readonly number[]{
 const row=stood.get(g);if(row)return row
 const d=design(c,g);return d?floorRow(floorOf(d,g.w,g.l)):[0,0,0]
}
// The course as a ride found it, with the poles that hung there (fence-style.ts) and all that
// lay under them. Rides before 30 say nothing of the ground.
export function asRidden(c:Course,built?:readonly (readonly number[])[],floor?:readonly (readonly number[])[]):Course{
 const q=asBuilt(c,built);if(!floor||q.g.every((g,i)=>g.k!==1||floor[i].join()===floorAt(q,g).join()))return q
 const then=q===c?{...c,g:c.g.map(g=>({...g}))}:q
 then.g.forEach((g,i)=>{if(g.k===1)stood.set(g,floor[i])});return then
}
// Whether a place lies over the water of a tray at fence i: x to the right from the middle of its front, z the way of the jump.
const trays_=new WeakMap<Course,number[]>()
export function inTray(c:Course,i:number,x:number,z:number){
 let n=trays_.get(c);if(!n)trays_.set(c,n=c.g.map(g=>c.mode!==2&&g.k===1&&design(c,g)?.kind==='water'?-trayOf(c.circuit?.site??0,g.l)[1]-.03:0))
 return n[i]>0&&z>-.30&&z<n[i]&&Math.abs(x)<c.g[i].w/2
}
