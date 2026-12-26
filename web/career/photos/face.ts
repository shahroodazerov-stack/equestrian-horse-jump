// The face of a rival for the page: the shot of the opening, in which they wait in the mouth of the
// lane and look up (web/show/opening/rival.ts), drawn once while a page covers the ring. The pair
// is built for that and gone after it.
import {app} from '../../app/state'
import {invite,RivalShot} from '../../show/opening/rival'
import {Soft} from '../../show/soft'
import type {Leader} from '../../show/opening/leader'
import {lookOf} from '../../wardrobe'
import type {Ride} from '../../vault'
import {gather} from './shoot'

// How high the print is, and half the height of what is on it in metres: the helmet, the face, the collar.
export const mug=320
const tall=.2,up=2.45
// The body of some of them has to come over the network first.
export const comes=(q:Leader)=>invite(q)
export function* facing(ride:Ride,q:Leader):Generator<undefined,[number,number,number]>{
 const view=app.view,own=view.actor.root,shot=new RivalShot(ride.c,q,lookOf(ride.c.entry?.mount??ride.horse).horse.coat,ride.version),soft=new Soft(view.scene)
 try{
  own.visible=false;view.reset();yield
  for(let i=0;i<gather;i++){
   const s=shot.close(i?1/120:up,soft,tall)
   view.draw(s,1/120,s[0]/120,5,true,app.cfg.dist,app.cfg.fov,0,0,Infinity,false,false,1,0,{head:0,eye:0},ride.version)
   if(i<gather-1)yield
  }
  // The face stands beside the middle there, by a seventh of the height, and here in it.
  const {width:w,height:h}=view.r.domElement,side=.84*Math.min(w,h);return [w/2+.15*h-side/2,.49*h-side/2,side]
 }finally{soft.off();shot.drop();own.visible=true}
}
export function print(from:HTMLCanvasElement,[x,y,side]:[number,number,number]):Promise<Blob|null>{
 const c=document.createElement('canvas');c.width=c.height=mug;const g=c.getContext('2d')!;g.imageSmoothingQuality='high';g.drawImage(from,x,y,side,side,0,0,mug,mug)
 return new Promise(r=>c.toBlob(r,'image/jpeg',.86))
}
