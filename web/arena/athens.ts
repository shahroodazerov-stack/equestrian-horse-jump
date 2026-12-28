// Athens: the main ring of the equestrian centre at Markopoulo, half an hour east of the city, built in fields of olives and vines for
// the summer of 2004 and used every July since the show came back. Grass in a hollow, one great stand bent round its right side, dry
// banks on the left. Every measure comes from an aerial picture and four photographs (arenas/real/athens/venue.md).
import {group} from '../mesh'
import {grounds} from './athens-bank'
import {Signs} from './athens-signs'
import {stand} from './athens-stand'
import {yard} from './athens-yard'
import type {Setting} from './places'
import {atWork} from './real/at-work'
import type {Built,Stage} from './real/stage'

function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const q=new Signs();grounds(s);yield
 stand(s);yield
 const screen=yard(s,q);q.print.into(group(s.sc),'Boards and cloths');yield
 return {screens:[screen],things:atWork(s)}
}
// Stables under red tiles, offices and houses in pale render, as they stand between the olive groves of the Mesogeia.
const render=2,clay=7,sheet=6,gravel=9
// Evergreen shrubs that nobody has clipped since they were planted: a wall of them between the judges' house and the screen, and a
// second lot at the far corner of it.
const wild=(seed:number)=>{const q=Math.sin(seed*91.7)*43758.5453;return q-Math.floor(q)}
const thicket=(x0:number,x1:number,z:number,tall:number)=>Array.from({length:Math.round((x1-x0)/1.05)*2},(_,i)=>{const a=wild(i+x0),b=wild(i*3.1+x1),h=tall*(.80+.34*a)*(i%2?1.06:.88);return {kind:'scrub' as const,name:'hazel0',x:x0+.525*i+.5*b,z:z+(i%2?1.15:0)+.3*a,h,w:h*(.62+.22*b),yaw:6.283*b,tint:.50+.16*a}})
export const athens:Setting={fair:null,whole,land:{
 plants:[...thicket(-16,-5.4,64.5,4.1),...thicket(-37,-31,63.8,3.9)],
 house:{kind:1,walls:[[render,0xeee7d6],[render,0xe2d3b4],[render,0xf1eee4]],roofs:[[clay,0xb0603c],[gravel,0xcfc8b8],[clay,0xa2563a]],trim:[0xf4f1e6],storey:3,pitch:.34},
 office:{kind:0,walls:[[render,0xe9e6dc]],roofs:[[sheet,0xc6c8c4]],trim:[0xf1efe8],storey:3.8,pitch:.1}
}}
