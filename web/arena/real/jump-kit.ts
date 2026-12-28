// The bench on which the fences of a real show are made: how its prints are laid on front and back, the feet, the laths,
// and how a row of looks is written down. Used by jumps.ts and by the files of the single shows.
import {M,painted,type Craft,type Mat,type P2} from '../fences-craft'
import {arc,PI,type Job} from '../fences-parts'
import {pic} from '../fences-paint'
import type {Design} from '../fence-style'
export type R4=readonly [number,number,number,number]
export const whole:R4=[0,0,1,1]
export const print=(site:number,name:string,mir:boolean,part:R4=whole,rough=.42):Mat=>{const [a,b,c,d]=pic(site,name,part);return M('paint',0xffffff,{art:mir?[c,b,a,d]:[a,b,c,d],rough,wear:.12})}
// The same picture on the front and on the back of a board `d` thick.
export const faces=(k:Craft,m:Mat,x:number,y:number,w:number,h:number,d:number)=>{k.face(m,x,y,d/2+.0015,w,h);k.in(0,0,0,()=>k.face(m,-x,y,d/2+.0015,w,h),{ry:PI})}
export const white=painted(0xf4f4f0,{wear:.35,rough:.38}),rubber=M('rust',0x1b1a19,{rough:.95,wear:.2}),plate=M('zinc',0xa9afb2,{rough:.45,metal:.6,wear:.45})
// Flat steel under a board, with the bolt heads that hold it.
export const sole=(k:Craft,x0:number,x1:number,m:Mat=white)=>{for(const x of [x0+.10,x1-.10]){k.box(m,x,.030,0,.075,.055,.74,{b:.010});for(const e of [-1,1]){k.box(rubber,x,.006,e*.31,.09,.012,.10,{b:0});k.box(plate,x,.10,e*.075,.055,.12,.006,{b:0})}}}
export const rounded=(x0:number,x1:number,y0:number,y1:number,r:number,corners=[true,true,true,true]):P2[]=>[...(corners[0]?arc(x0+r,y0+r,r,r,PI,PI*1.5,5):[[x0,y0] as P2]),...(corners[1]?arc(x1-r,y0+r,r,r,PI*1.5,PI*2,5):[[x1,y0] as P2]),...(corners[2]?arc(x1-r,y1-r,r,r,0,PI/2,5):[[x1,y1] as P2]),...(corners[3]?arc(x0+r,y1-r,r,r,PI/2,PI,5):[[x0,y1] as P2])]

export type Wing=(j:Job,mir:boolean,site:number)=>void
export type Fill=(j:Job,d:Design)=>void
// A closed curve through a list of points, for what is sawn after a drawing.
export const curve=(p:readonly P2[],n=5):P2[]=>p.flatMap((_,i)=>{const q=(j:number)=>p[(i+j+p.length)%p.length],[a,b,c,d]=[q(-1),q(0),q(1),q(2)];return Array.from({length:n},(_v,j)=>{const t=j/n,f=(x:0|1)=>.5*(2*b[x]+(c[x]-a[x])*t+(2*a[x]-5*b[x]+4*c[x]-d[x])*t*t+(3*b[x]-a[x]-3*c[x]+d[x])*t**3);return [f(0),f(1)] as P2})})
// Laths across laths in a field of its own, cut off at its edges. `top` bends the upper edge.
export const net=(k:Craft,m:Mat,x0:number,x1:number,y0:number,y1:number,z:number,pitch:number,w:number,top?:(x:number)=>number)=>{
 const p=k.low?pitch*1.6:pitch,d=w*(k.low?1.5:1),W=x1-x0,L=y1-y0;for(const s of [-1,1])for(let c=-W+p*.5;c<L;c+=p){let u0=Math.max(0,-c),u1=Math.min(W,L-c);const X=(u:number)=>s>0?x0+u:x1-u;if(top)for(let i=0;i<5&&u1>u0;i++)u1=Math.min(u1,top(X(u1))-y0-c);if(u1-u0>.03)k.beam(m,[X(u0),y0+c+u0],[X(u1),y0+c+u1],z+s*.004,d,.008,0)}
}
// `band` gives the nine fields of a pole from end to end.
export type Look={wing:Wing,band:readonly number[],tones:readonly [number,number,number],fill?:Fill}
export const W=0xf6f5f0,N=0x18284a,B=0x1f4fa3,R=0xc9241c,O=0xd9412a,Y=0xf0b51d,G=0x4fae3a,V=0xb01e6b,K=0x3a2a20,Z=0xb99a62
export const look=(wing:Wing,band:string,tones:Look['tones'],fill?:Fill):Look=>({wing,fill,band:[...band].map(c=>({w:W,n:N,b:B,r:R,o:O,y:Y,g:G,v:V,k:K,z:Z,t:0x2f9fd0,m:0xe8792a,a:0x9fd3b4,q:0x9aa2a9,s:0xc3c8cb,c:0x141519,e:0x1f4a34} as Record<string,number>)[c]),tones})
