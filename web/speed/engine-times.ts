// What our own engine worked on, on average over many pictures. All its threads together.
import {engine} from '../engine/engine'
export class EngineTimes{
 private sums=new Map<string,number>()
 private pictures=0
 begin(){this.sums.clear();this.pictures=0;engine()?.measure(true);engine()?.nextPicture()}
 // After every picture that was drawn.
 picture(){
  const e=engine();if(!e)return
  e.nextPicture();this.pictures++;for(const [name,,,own] of e.report().time)this.sums.set(name,(this.sums.get(name)??0)+own)
 }
 // The most expensive first, milliseconds in one picture.
 parts(){return [...this.sums].map(([k,v]):[string,number]=>[k,v/this.pictures]).sort((a,b)=>b[1]-a[1])}
 end(){engine()?.measure(false);return this.parts()}
}
export const engineIs=()=>{const e=engine();return e?e.workers?`on, ${e.workers} threads beside the game's own`:'on, one core':'off'}
export const engineMegabytes=()=>(engine()?.bytes??0)/2**20
