// The rider of sim/world/rider.h on their own, for the bench and the tests. The ride
// carries the same body inside.
export type Want={ahead:number,side:number,up:number,grip:number}
export type Move={ax:number,ay:number,az:number,pitch:number,lean:number}
export const names=['ahead','side','up','vx','vy','vz','press','hang','thump','loose'] as const
export type Seat=Record<typeof names[number],number>
type Out={memory:WebAssembly.Memory,rider_at():number,rider_want():number,rider_move():number,rider_set(mass:number):void,rider_step():void}
export class Seated{
 private o:Out;private f:Float32Array
 constructor(module:WebAssembly.Module,mass=72){this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out;this.f=new Float32Array(this.o.memory.buffer);this.o.rider_set(mass)}
 step(w:Want,m:Move):Seat{
  this.f.set([w.ahead,w.side,w.up,w.grip],this.o.rider_want()/4);this.f.set([m.ax,m.ay,m.az,m.pitch,m.lean],this.o.rider_move()/4);this.o.rider_step()
  const a=this.o.rider_at()/4;return Object.fromEntries(names.map((n,i)=>[n,this.f[a+i]])) as Seat
 }
}
const {cos,min,sin,PI}=Math
// A fence as the saddle feels it: a canter, both hind feet push from second 0, then the
// air, then the forelegs. `rise` is the speed upwards at the take-off in m/s.
export const phases=(rise:number)=>({push:.26,air:.26+2*rise/9.81,down:.46+2*rise/9.81})
export function jump(t:number,rise:number):Move{
 const p=phases(rise),nose=.12*rise,u=t*3.4*PI
 if(t<0||t>p.down)return {ax:0,ay:0,az:3.5*sin(u),pitch:.05*cos(u),lean:0}
 if(t<p.push)return {ax:t<.09?-3:.45*rise/p.push,ay:0,az:rise/p.push,pitch:nose*t/p.push,lean:0}
 if(t<p.air){const pitch=nose*(1-2*(t-p.push)/(p.air-p.push));return {ax:-9.81*sin(pitch),ay:0,az:-9.81*cos(pitch),pitch,lean:0}}
 return {ax:-2,ay:0,az:rise/.2,pitch:-nose*(1-min(1,(t-p.air)/.2)),lean:0}
}
