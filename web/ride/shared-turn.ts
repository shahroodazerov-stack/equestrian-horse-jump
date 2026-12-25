// Two hands on one rein. As long as the line is lent to somebody the horse finds the way by himself,
// and whoever is never asked never learns that he may steer. So in every turn the horse waits a
// moment for his rider. A key to the right side is enough: then the turn is his, and the hand
// underneath only sees to it that it comes out at the fence. Who does nothing is carried round a
// little later and a little wider. With every turn of his own the hand underneath gives way.
import type {P} from '../../content/courses'
import {bendsOf,metres,type Bend} from './bends'
const clip=(x:number)=>Math.max(0,Math.min(1,x))
export const shared={hold:.8,least:.5,less:.05,waits:.5,takes:.4,idle:.35,early:9,mine:.35,patience:.6,frees:1.2}
// In the first lesson he waits longer: there is time, and nothing behind the turn but one low fence.
export const lesson={...shared,hold:.65,waits:.9,idle:.1}
// Less than this is how a line comes straight to a fence, and no turn that anybody is asked for: 25 degrees.
const turns=.44
export class SharedTurn{
 own=0                      // turns that he has ridden
 last=-9                    // seconds since the start at which the last of them was done
 private far:number[];private bends:Bend[];private t=0
 private bend?:Bend;private steered=0;private passed=0;private against=0;private free=0
 constructor(path:readonly P[],private readonly how=shared){this.far=metres(path);this.bends=bendsOf(path,this.far).filter(b=>b.by>=turns)}
 // He has just come out of a turn of his own.
 get just(){return this.t-this.last<1.8}
 // The bend he is in or comes to next, and how many metres are left to it.
 ahead(j:number){const at=this.far[j]??0,bend=this.bends.find(b=>b.to>at+2.5);return bend&&{way:bend.way,left:bend.at-at}}
 // The side to which he is asked to turn, from a good second before the turn until he
 // does it, or the horse has gone round with him.
 asks(j:number,speed:number):-1|0|1{const a=this.ahead(j);return a&&speed>1&&a.left<Math.max(4,speed*1.4)&&!this.steered&&this.passed<this.how.waits+1.5?a.way:0}
 // How much of the turn he is in was his, from 0 to 1.
 get share(){return this.passed?this.steered/this.passed:0}
 // One step on the ground: `look` is where he steers and `way` where the line goes, from -1 to 1.
 hand(look:number,way:number,j:number,dt=1/120):number{
  this.t+=dt
  const at=this.far[j]??0,bend=this.bends.find(b=>b.to>at+2.5)
  if(bend!==this.bend){
   if(this.bend&&this.share>this.how.mine){this.own++;this.last=this.t}
   this.bend=bend;this.steered=this.passed=0
  }
  const near=!!bend&&at>bend.at-this.how.early,inside=!!bend&&at>bend.at-3,steers=Math.abs(look)>=.05,right=steers&&near&&look*bend!.way>0
  if(inside)this.passed+=dt
  if(right)this.steered+=dt
  // Plainly elsewhere for more than half a second is a decision.
  this.against=steers&&!right&&Math.abs(way-look)>.6?this.against+dt:Math.max(0,this.against-2*dt)
  if(this.against>this.how.patience)this.free=this.how.frees
  this.free=Math.max(0,this.free-dt)
  if(steers)return this.free?look:look+Math.max(this.how.least,this.how.hold-this.how.less*this.own)*(way-look)
  if(!inside||this.steered)return way
  return way*(this.how.idle+(1-this.how.idle)*clip((this.passed-this.how.waits)/this.how.takes))
 }
}
