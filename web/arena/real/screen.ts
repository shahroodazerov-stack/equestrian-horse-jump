// A wall of diodes as it is hired for a week: a frame dressed in cloth of the colours of the show, on trusses with
// a block of concrete behind it. Returns the place of the picture, for the `screens` of a stage.
import {Face} from '../joinery'
import {paint} from '../surfaces'
import type {Works} from './works'

export type Wall={x:number,z:number,yaw:number,w:number,h:number,y:number,
 // Cloth round the picture: how wide at the sides, over and under it, and its colours.
 side?:number,over?:number,under?:number,cloth?:number,foot?:number,
 // Something printed on the cloth: [u from, u to, v from, v to, picture].
 signs?:readonly (readonly [number,number,number,number,number[]])[]}
export function screen(k:Works,p:Wall){
 const {b,low}=k,q=new Face(b,p.x,0,p.z,p.yaw),K=paint('steel',0x1c1e20),Z=paint('zinc',0x9ca2a4),w=p.w/2,h=p.h/2,s=p.side??.12,o=p.over??.12,u=p.under??.12,C=paint('canvas',p.cloth??0x1c1e20),y=p.y
 q.box(K,-w-.05,w+.05,y-h-.05,y+h+.05,-.6,-.02,'')
 if(p.cloth!==undefined){q.box(C,-w-s,-w,y-h-u,y+h+o,-.5,.05,'');q.box(C,w,w+s,y-h-u,y+h+o,-.5,.05,'');q.box(C,-w,w,y+h,y+h+o,-.5,.05,'lr');q.box(p.foot===undefined?C:paint('canvas',p.foot),-w,w,y-h-u,y-h,-.5,.05,'lr')}
 for(const [a,c,v,t,pic] of p.signs??[])k.print.quad(q.at(a,v,.065),q.at(c,v,.065),q.at(c,t,.065),q.at(a,t,.065),pic)
 for(const e of [-w+.4,w-.4]){for(const [a,c] of [[-.56,-.7],[0,-.7],[-.56,-1.4],[0,-1.4]] as const)b.pipe(Z,[q.at(e+a*Math.sign(e),0,c),q.at(e+a*Math.sign(e),y+h+.3,c)],.03,low?4:6)
  for(let v=.2,i=0;v<y+h-.4;v+=low?1.6:.8,i++)b.pipe(Z,[q.at(e-(i%2?0:.56)*Math.sign(e),v,-.7),q.at(e-(i%2?.56:0)*Math.sign(e),v+(low?1.6:.8),-.7)],.014,4)}
 q.box(paint('concrete',0x9b978d),-w-.2,w+.2,0,.6,-2.4,-1.4,'b')
 const at=q.at(0,y,0);return {x:at[0],y,z:at[2],yaw:p.yaw,w:p.w,h:p.h}
}
