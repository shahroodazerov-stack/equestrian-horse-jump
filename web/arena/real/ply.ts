// What the fences of a big show are made of: boards of plywood cut to an outline and printed, on feet that are screwed on
// from behind, with a lath to hold them up. The prints of a place lie on its own sheet (fences-paint.ts).
import * as T from 'three'
import {M,painted,type Craft,type Mat,type P2} from '../fences-craft'
import {pic} from '../fences-paint'
import {max,min,PI} from '../fences-parts'
export const board=painted(0xe4e1d8,{wear:.6}),ply=M('wood',0xb79c74,{rough:.85,wear:.4}),rubber=M('rust',0x1b1a19,{rough:.95,wear:.2})
// A wing on the left is the right one turned round. What has letters or signs on it is turned back.
const lettered:Record<number,readonly string[]>={0:['dial','post','name','class'],24:['luck','slice','pillarL','dial','navy'],26:['disc','badge','shield'],27:['title','medal']}
export const picture=(k:Craft,site:number,name:string)=>{const [a,b,c,d]=pic(site,name);return k.m.determinant()<0&&lettered[site]?.includes(name)?[c,b,a,d]:[a,b,c,d]}
// A printed sheet cut to an outline, with the board behind it. `W` and `H` are what the picture covers,
// its lower left corner at x0, y0.
export const printed=(site:number)=>(k:Craft,name:string,o:readonly P2[],x0:number,y0:number,W:number,H:number,z:number,body:Mat=board,holes:readonly (readonly P2[])[]=[],t=.022)=>{
 k.cut(body,o,z-t/2-.0012,t,{b:.002,holes});const [a,b,c,d]=picture(k,site,name),v=(p:readonly P2[])=>p.map(q=>new T.Vector2(...q)),all=[...o,...holes.flat()]
 const idx=T.ShapeUtils.triangulateShape(v(o),holes.map(v)).flatMap(([i,j,l])=>{const [p,q,r]=[all[i],all[j],all[l]];return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])>0?[i,j,l]:[i,l,j]})
 k.raw({...M('paint',0xffffff,{rough:.46,wear:.35}),art:[Math.min(a,c),b,Math.max(a,c),d]},all.flatMap(([x,y])=>[x,y,z]),all.flatMap(()=>[0,0,1]),idx,all.flatMap(([x,y])=>[a+(c-a)*min(1,max(0,(x-x0)/W)),b+(d-b)*min(1,max(0,(y-y0)/H))]))
}
// The foot of a board: a runner across, sawn off at a slant.
export const foot=(k:Craft,m:Mat,x:number,r=.30,h=.075,w=.07,z=0)=>k.in(x,0,z,()=>{k.cut(m,[[-r,.012],[r,.012],[r,h*.5],[r-.07,h],[.07-r,h],[-r,h*.5]],0,w,{b:.005});for(const e of [-1,1])k.box(rubber,e*(r-.05),.007,0,.07,.014,w*.96,{b:0})},{ry:PI/2})
export const brace=(k:Craft,x:number,y:number,z=-.03)=>{k.in(x,0,0,()=>k.beam(ply,[.30,.05],[-z,y],0,.045,.030),{ry:PI/2})}
export const box=(x0:number,x1:number,y0:number,y1:number):P2[]=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
// A tray of blue sheet between two rolls, as it lies under a pole instead of water.
export const tray=(k:Craft,w:number,z0:number,z1:number,c=0x1f6fd0)=>{const m=painted(c,{rough:.30,wear:.35});k.box(m,0,.010,(z0+z1)/2,2*w,.018,z0-z1,{b:0});for(const z of [z0,z1])k.rod(m,[-w,.028,z],[w,.028,z],.026,.026,8);for(const e of [-1,1])k.rod(m,[e*w,.028,z0],[e*w,.028,z1],.026,.026,8);k.box(M('glaze',0x2f86e0,{rough:.06,wear:.1}),0,.024,(z0+z1)/2,2*w-.06,.006,z0-z1-.06,{b:0})}
