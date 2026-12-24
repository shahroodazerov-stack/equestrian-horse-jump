// The first seconds of a class: the gate swings open and the pair trots in, while the
// card with the name stands there and the voices introduce them. Any aid of the rider
// ends it at once, for then the ride has begun. The loop of the ride asks here for
// the picture, see web/app/loop.ts.
import {PerspectiveCamera} from 'three'
import {app} from '../app/state'
import {coreOf} from '../riding-core'
import {depart,flightFrame,flying,landed} from '../interface/before-scene'
import {through} from './replay/film'
import type {At} from './replay/stock'
import {RideIn,lasts,porch} from './ride-in'
const eye=new PerspectiveCamera(30,1,.04,1800)
let way:RideIn|undefined,lens:At,carry=0
// Somebody is called in with the first picture of it, see web/show/feature.ts.
export const gate:{call?:()=>void}={}
// How long the opening of this ride lasts, in milliseconds. A slow machine keeps the
// still picture that it had: a trot at one picture a second is none.
export function welcome(){
 // From the page before the ride the crane comes down behind him instead.
 if(flying())return depart()
 const c=app.course,r=app.run.rec
 way=undefined;carry=0;gate.call?.();gate.call=undefined
 if(app.view.software&&!trial.always||c.mode!==0&&c.mode!==3||!c.circuit)return 3600
 way=new RideIn(coreOf(r.version),c,app.horse,r.version,r.mount);lens=porch(c)
 return lasts*1000
}
// One picture of it. Nothing for a course on which nobody rides in.
export function entrance(dt:number){
 if(flying())return flightFrame(dt)
 if(!way)return
 const w=way;carry+=Math.min(dt,.1)*120+trial.skip
 for(;carry>=1;carry--)w.tick(e=>{
  if(e.type!==1)return
  const s=w.sample(1),tick=app.run.s[0]
  if(e.v>-58)app.view.land.step(e.u,e.v,s[3],tick,e.limb,e.value,e.impression)
  app.audio.play({...e,tick},app.course,s,app.horse)
 })
 const s=w.sample(carry),to:At=[s[1]+.35*Math.sin(s[3]),1.38,-s[2]-.35*Math.cos(s[3])],away=Math.hypot(to[0]-lens[0],to[1]-lens[1],to[2]-lens[2])
 // Wide while the gate opens, and never so near that the picture loses his head.
 const t=Math.min(1,w.ticks/120/lasts),half=2.35-.55*t*t*(3-2*t),slim=innerWidth<innerHeight?.8:1
 through(eye,{at:lens,to,fov:Math.min(40,2*Math.atan(half/slim/away)*180/Math.PI),open:.02},0)
 app.view.lend(eye,{focus:away,aperture:.02*Number(app.cfg.depth),travel:undefined})
 return {s,run:w.run}
}
export function entered(){if(landed())return;if(way){way=undefined;app.view.lend()}}
// For the pictures of a test, on a machine without a graphics card.
// `skip` ticks more go by from one picture to the next.
export const trial={always:false,skip:0}
