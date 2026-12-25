// The page's side of sim/world: fences whose poles have weight. Metres, seconds;
// x to the right of the jump, y up, z the way the horse goes.
import type {Course} from '../../content/courses'
import {putGates} from './over'
import type {FencePlan} from './plan'
type Out={memory:WebAssembly.Memory,world_plan():number,world_set(i:number):void,world_in():number,world_leg(i:number,leg:number):void,world_no_leg(i:number,leg:number):void
 world_hold(i:number,held:number):void,world_open(i:number,e:number,sides:number):void,world_push(i:number,e:number,speed:number):void,world_step(i:number):number,world_resting(i:number,e:number):number
 world_knocks(i:number):number,world_knocked(i:number):number,world_press(i:number):number,world_pose(i:number):number,world_put(i:number,e:number):void,world_wings(i:number):number
 over_gate(i:number):number,over_state():number,over_set(i:number):void,over_near(i:number):number,over_feet(i:number):void}
export type Knock={x:number,z:number,speed:number,mass:number,what:number,with:number}
export const Met={ground:20,cup:21,upright:22,wall:23,leg:30} as const
const mostRails=8,words=16
export class World{
 private o:Out;private f:Float32Array;private n:Int32Array;private input:number
 constructor(module:WebAssembly.Module){
  this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out
  this.f=new Float32Array(this.o.memory.buffer);this.n=new Int32Array(this.o.memory.buffer);this.input=this.o.world_in()/4
 }
 set(i:number,p:FencePlan){
  const {f,n}=this;let a=this.o.world_plan()/4
  f.fill(0,a,a+2+mostRails*words+11);n[a]=p.rails.length;f[a+1]=p.width;a+=2
  p.rails.forEach((r,j)=>{const b=a+j*words;f.set([r.y,r.z,r.half,r.mass,r.cup],b);n[b+5]=r.plane;n[b+6]=r.flat?1:0;f[b+7]=r.tall??0;f[b+8]=r.thick??0;n[b+9]=r.loose??0;if(r.ends)f.set(r.ends.flat(),b+10)})
  f.set([p.top,p.wall,p.wallZ,p.wallDeep,p.depth,p.bounce,p.rub,p.roll,p.bodyZ??0,p.bodyDeep??0,p.hard??0],a+mostRails*words)
  this.o.world_set(i)
 }
 // For rides whose poles decide: the fence and the feet as sim/world/over.h builds them,
 // the same in the ride and here. `gates` once for a course, `look` once a tick.
 gates(c:Course,built?:number[][],floor?:number[][]){putGates(this.o,c,built,floor)}
 build(i:number){this.o.over_set(i)}
 look(s:Float32Array){this.f.set(s.subarray(0,64),this.o.over_state()/4)}
 near(i:number){return !!this.o.over_near(i)}
 feet(i:number){this.o.over_feet(i)}
 leg(i:number,leg:number,foot:readonly number[],up:readonly number[],mass:number){const a=this.input;this.f.set(foot,a);this.f.set(up,a+3);this.f[a+6]=mass;this.o.world_leg(i,leg)}
 noLeg(i:number,leg:number){this.o.world_no_leg(i,leg)}
 // While held, no rail can leave its cups: the ride has not called one down.
 hold(i:number,held:boolean){this.o.world_hold(i,+held)}
 open(i:number,rail:number,sides=3){this.o.world_open(i,rail,sides)}
 // Gives a rail this much more speed the way the horse goes, and it rolls.
 push(i:number,rail:number,speed:number){this.o.world_push(i,rail,speed)}
 step(i:number){return !!this.o.world_step(i)}
 // 2 in both cups, 1 in one of them, 0 out of both.
 resting(i:number,rail:number){return this.o.world_resting(i,rail)}
 knocks(i:number):Knock[]{
  const a=this.o.world_knocks(i)/4
  return Array.from({length:this.o.world_knocked(i)},(_,j)=>{const b=a+6*j,{f,n}=this;return {x:f[b],z:f[b+1],speed:f[b+2],mass:f[b+3],what:n[b+4],with:n[b+5]}})
 }
 press(i:number,rail:number){const a=this.o.world_press(i)/4+3*rail;return [...this.f.subarray(a,a+3)]}
 // How far each wing leans the way the horse goes, radians: left and right of the front, then of the back.
 wings(i:number){const a=this.o.world_wings(i)/4,f=this.f;return [f[a],f[a+2],f[a+4],f[a+6]] as const}
 // Lays every rail where a pose from here says, at rest.
 put(i:number,pose:Float32Array){for(let e=0;7*e<pose.length;e++){this.f.set(pose.subarray(7*e,7*e+7),this.input);this.o.world_put(i,e)}}
 // Seven numbers for each rail: where its middle is and how it is turned.
 pose(i:number,rails:number){const a=this.o.world_pose(i)/4;return this.f.slice(a,a+7*rails)}
}
