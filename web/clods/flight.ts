// What a hoof tears out of the ground, piece by piece: how it flies, hops, rolls and where it stays.
// The physics of the print (sim/world/ground.h) says how many litres came loose as the hoof left, which way
// and how fast. Here that is shared out among lumps. No picture in here, and nothing that depends on when
// it is asked: a lump follows from its print alone, so a replay finds each one lying where it was.
import type {Print} from '../physics/ground'
import {rand} from '../mesh'

export const crumb=0,sod=1,cake=2 // earth, a piece of turf with its grass, sand that held together
// Place and speed in the world of the picture: x to the right, y up, z towards the entrance. Seconds and metres.
export type Lump={kind:0|1|2,tick:number,x:number,y:number,z:number,vx:number,vy:number,vz:number,size:number,seed:number
 falls:number  // until it meets the ground
 rolls:number  // from there until it lies still
 hop:number    // how high it jumps once more
 rx:number,ry:number,rz:number // where it lies
 gone:boolean} // it fell into water
export const drag=.28,g=9.81
export type Under={height:(x:number,v:number)=>number,wet:(x:number,v:number)=>boolean,lift:number}
const {exp,floor,hypot,max,min,sin}=Math
// Half the size of a piece of so many cubic centimetres. A sod is a flat one, a third as thick as it is wide.
const ball=(cc:number)=>.01*(cc*.239)**(1/3),flat=(cc:number)=>.01*(cc*.42)**(1/3)
export const litresOf=(l:Lump)=>1000*l.size**3/(l.kind===sod?.42:.239)
// The print counts what the sole itself has cut. With it breaks out the wedge behind the toe, down to the depth of
// the roots or the firm bed: on photographs of take-offs a cupped hand full, 100 to 300 cubic centimetres. Roots tear turf off as a sheet, wider than the toe that did it. A judgement.
export const wedge=(surface:string)=>surface==='turf'?7:4
// Not all of it leaves backwards. A part sits in the cup of the shoe for a moment and is flung off when the hoof is
// already on its way up and forward: that hangs in the air behind him, as high as his hocks and now and then his croup,
// and comes down where he has just been. As shares of the pieces.
const carried:Record<string,number>={turf:.42,mud:.45,track:.30,gravel:.12,sand:.30,strand:.36,fibre:.34,water:0}
// How much of what came loose holds together. The rest is grains and dust, see web/thrown.ts.
const firm:Record<string,number>={turf:.80,track:.42,mud:.92,gravel:.75,sand:.24,strand:.55,fibre:.42,water:0}
export function lumpsOf(p:Print,under:Under,wet=0,most=1):Lump[]{
 const out:Lump[]=[];if(!p.to||p.litres<=0||p.surface==='water')return out
 const r=rand(Math.imul(p.from*13+p.limb*7+11,2654435761));r()
 const fast=hypot(p.tx,p.tv);if(fast<.05)return out
 const turf=p.surface==='turf',sand=p.surface==='sand'||p.surface==='fibre'||p.surface==='strand'
 const ax=p.tx/fast,av=p.tv/fast,cc=1000*wedge(p.surface)*p.litres*min(1,firm[p.surface]*(1+.5*wet))
 // Behind the hoof, where the toe went out.
 const x0=p.x-.05*p.ax,v0=p.v-.05*p.av
 const put=(kind:0|1|2,size:number,on:number,out_:number,up:number)=>{
  // Small ones are held back by the air and torn off faster, big ones go with the hoof.
  const u=fast*on,w=fast*out_,vx=ax*u+av*w,vv=av*u-ax*w,x=x0+(r()-.5)*.07,v=v0+(r()-.5)*.07,y=under.height(x,v)+.01
  const vy=min(4.8,max(.35,p.ty*up));let falls=2*vy/g,rx=x,rv=v,ground=y
  // Where it comes down the ground may lie higher or lower than here.
  for(let i=0;i<4;i++){
   const e=(1-exp(-drag*falls))/drag;rx=x+vx*e;rv=v+vv*e;ground=under.height(rx,rv)
   const h=y+vy*e-g*(falls-e)/drag-ground,down=(vy+g/drag)*exp(-drag*falls)-g/drag;falls=max(.06,falls-h/min(-.5,down))
  }
  const e=(1-exp(-drag*falls))/drag,k=exp(-drag*falls),sx=vx*k,sv=vv*k,down=g*e-vy*k;rx=x+vx*e;rv=v+vv*e
  const gone=under.wet(rx,rv)
  // Sand and wet earth stay where they fall. A dry crumb on short grass rolls on for a hand or two.
  const lively=sand?.10:(1-.75*wet)*(kind===sod?.45:1),hop=min(.09,(.27*lively*down)**2/(2*g)),pace=hypot(sx,sv)*(.25+.55*lively),far=min(.8,pace*pace/(2*g*.75)),rolls=max(.05,2*far/max(.2,pace))
  const l=hypot(sx,sv)||1,bend=(r()-.5)*.5;rx+=far*(sx-bend*sv)/l;rv+=far*(sv+bend*sx)/l
  const lies=under.height(rx,rv)+(sand||p.surface==='track'?.25:.45)*size*(kind===sod?.6:1)+(turf?under.lift:0)
  out.push({kind,tick:p.to+2.5*r(),x,y,z:-v,vx,vy,vz:-vv,size,seed:r(),falls,rolls:gone?0:rolls,hop:gone?0:hop,rx,ry:gone?ground:lies,rz:-rv,gone})
 }
 let left=cc
 const cup=(on:number,up:number):[number,number]=>r()<carried[p.surface]?[-.15-.75*r(),1.25+.85*r()**1.3]:[on,up]
 if(turf){
  // Roots hold the turf until it gives way as a whole. So most strides leave a few crumbs, and now and then a
  // sod as long as a finger or a hand flies: as often as the litres of all strides together allow.
  const usual=1+.6*min(1,cc/240),big=(70+330*r()**2)*usual,chance=min(.9,.72*cc/(180*usual))
  if(r()<chance){// The toe flips it up as it leaves: as high as his hocks, seldom to his belly.
   const [on,up]=cup(.72+.5*r(),.85+.95*r()**1.4);put(sod,flat(big),on,(r()-.5)*.5,up);left*=.5}
 }
 // The sods take seven tenths of what all strides together tore loose. This is the rest, with a little left in the hole.
 left*=turf?.40:1
 const count=min(floor((turf||p.surface==='track'?10:11)*most+r()),40)
 // Sizes as when something breaks: many small ones, few large ones. Together they are what the print lost.
 const parts=Array.from({length:count},()=>.03+r()**(turf?7:4.5)),all=parts.reduce((n,q)=>n+q,0)||1
 for(const q of parts){
  const each=left*q/all,size=min(sand?.030:.040,ball(each)*(most<1?most**(-1/3):1)*(1+.35*wet))
  if(size<.0026)continue
  const light=1-min(1,size/.02),on=.30+.95*r()+.25*light*r(),side=(r()+r()-1)*(.55+.35*light)
  const [back,up]=cup(on,.35+.85*r()**1.2+.25*light*r());put(sand?cake:crumb,size,back,side,up)
 }
 return out
}
// Where a lump is `t` seconds after it left, and how far it has turned, 0 to 1 of its whole way. The shader does the same.
export function at(l:Lump,t:number){
 if(t<=l.falls){const e=(1-exp(-drag*t))/drag;return {x:l.x+l.vx*e,y:l.y+l.vy*e-g*(t-e)/drag,z:l.z+l.vz*e}}
 const e=(1-exp(-drag*l.falls))/drag,u=l.rolls>0?min(1,(t-l.falls)/l.rolls):1,s=1-(1-u)**2,x=l.x+l.vx*e,y=l.y+l.vy*e-g*(l.falls-e)/drag,z=l.z+l.vz*e
 return {x:x+(l.rx-x)*s,y:y+(l.ry-y)*s+4*l.hop*u*(1-u),z:z+(l.rz-z)*s}
}
export const turned=(l:Lump,t:number)=>sin(min(1,t/(l.falls+l.rolls))*Math.PI/2)
