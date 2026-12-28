// Athens: the main ring of the equestrian centre at Markopoulo, half an hour east of the city, built in fields of olives and vines for
// the summer of 2004 and used every July since the show came back. Grass in a hollow, one great stand bent round its right side, dry
// banks on the left. Every measure comes from an aerial picture and four photographs (arenas/real/athens/venue.md).
import {group} from '../mesh'
import {grounds} from './athens-bank'
import {Signs} from './athens-signs'
import {stand} from './athens-stand'
import {yard} from './athens-yard'
import type {Setting} from './places'
import {atWork} from './real/crew'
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
const thicket=(x0:number,x1:number,z:number,tall:number)=>Array.from({length:Math.round((x1-x0)/1.05)*2},(_,i)=>{const a=wild(i+x0),b=wild(i*3.1+x1),h=tall*(.80+.34*a)*(i%2?1.06:.88);return {kind:'scrub' as const,name:'hazel0',x:x0+.525*i+.5*b,z:z+(i%2?1.15:0)+.3*a,h,w:h*(.62+.22*b),yaw:6.283*b,tint:.36+.12*a}})
// The row on the terrace behind the judges' house, one by one from the photograph of 2021: cypresses that nobody clips, open and ragged,
// with bare stems below. The survey had a hundred neat ones there.
const row:readonly (readonly [name:string,x:number,z:number,h:number,w:number])[]=[['cypress5',27.3,87.6,8.8,2.9],['spruce6',28.5,87.3,8.4,2.5],['cypress4',25.5,87.9,7.3,2.5],['spruce5',22.7,87.7,8.6,2.6],['cypress5',20.6,87.0,8.6,4.7],['spruce6',18.8,87.9,6.0,1.9],['spruce6',17.9,87.6,8.9,1.9],['spruce6',15.9,86.9,4.7,1.7],['spruce6',13.5,87.4,5.5,1.3],['spruce5',12.0,88.0,7.7,3.3],['spruce6',11.1,87.1,7.2,1.8],['spruce6',9.1,87.1,5.0,1.8],['spruce6',6.4,87.1,7.2,2.2],['spruce6',5.0,88.1,6.6,1.8],['spruce5',3.5,87.2,6.8,2.5],['spruce6',1.6,88.1,7.0,1.6],['cypress4',-0.2,87.9,8.2,2.3],['spruce6',-1.4,87.3,7.6,2.7],['spruce6',-2.9,87.5,7.0,1.8],['spruce6',-4.9,87.7,9.1,2.9],['spruce5',-6.5,88.0,6.1,1.9],['cypress5',-7.9,88.1,5.3,1.6],['spruce6',-8.8,87.3,4.5,1.4],['spruce6',-11.3,87.4,7.2,2.6],['cypress4',-13.5,87.2,4.1,1.7],['spruce6',-16.3,87.3,7.0,1.9],['spruce6',-17.7,87.6,8.2,2.9],['spruce5',-19.0,87.7,6.3,1.9],['cypress5',-21.3,87.0,8.4,3.6],['spruce6',-24.4,87.9,5.2,2.0],['spruce6',-26.2,87.7,6.9,2.2],['spruce6',-27.8,87.5,7.6,3.0],['spruce6',-30.0,87.0,4.4,2.0],['cypress4',-32.4,88.0,6.1,2.0],['cypress5',-33.9,87.9,6.1,2.0],['spruce5',-35.8,87.6,8.8,4.0],['spruce6',-38.9,87.3,6.7,2.3],['spruce6',-41.0,87.4,8.5,3.1],['cypress4',-43.4,87.6,6.9,2.6],['spruce6',-44.7,87.0,8.8,3.1],['spruce6',-47.7,88.0,7.4,3.1],['cypress5',-48.9,87.3,9.3,6.8],['spruce5',-52.4,88.0,5.5,4.2]]
export const athens:Setting={fair:null,whole,land:{
 keep:(x,z,h)=>!(h===0&&z>84&&z<91&&x>-56&&x<34),
 plants:[...([[15.6,4.4,5],[7.7,4.5,4.3],[.1,4.3,3.9]] as const).map(([x,h,w],i)=>({kind:'scrub' as const,name:'hazel0',x,z:85,at:3,h,w:w*.5,yaw:2*i,tint:.76,dye:[1.10,.97,.95] as [number,number,number]})),
  // Each has two or three leaders of its own height, open against the sky; every fifth has lost its lower branches.
  ...row.flatMap(([name,x,z,h,w],i)=>[0,1,2].slice(0,w>1.7?3:2).map(n=>{const a=wild(i*5+n),b=wild(i*9.7+n*3),bare=i%5===2&&!n,tall=h*(n?.62+.24*a:1.05);return {kind:'cypress' as const,name:bare?name:'cypress3',x:x+(n?(n*2-3)*w*(.20+.14*b):0),z:z+.5*(b-.5),at:4.6,h:tall,w:bare?w:Math.min(w*.62,tall*.27)*(.8+.4*a),yaw:6.283*b,tint:.60+.14*a,dye:bare?[.80,.98,.86] as [number,number,number]:[.86,1.02,.80] as [number,number,number]}})),
  // Low ones between them hide the trunks, as in the photograph.
  ...row.filter((_,i)=>i%3!==1).map(([,x,z,h,w],i)=>({kind:'cypress' as const,name:i%2?'cypress3':'cypress5',x:x+.7-1.4*(i%2),z:z-.7,at:4.65,h:h*(.36+.05*(i%4)),w,yaw:i*1.7,tint:.98+.06*(i%4)})),...thicket(-16,-5.4,64.5,4.1),...thicket(-37,-31,63.8,3.9)],
 house:{kind:1,walls:[[render,0xeee7d6],[render,0xe2d3b4],[render,0xf1eee4]],roofs:[[clay,0xb0603c],[gravel,0xcfc8b8],[clay,0xa2563a]],trim:[0xf4f1e6],storey:3,pitch:.34},
 office:{kind:0,walls:[[render,0xe9e6dc]],roofs:[[sheet,0xc6c8c4]],trim:[0xf1efe8],storey:3.8,pitch:.1}
}}
