// The ridden body of sim/world/horse.h on its own, for the bench and the tests. In the
// game the ride carries the same body inside.
import {worldModule} from './module'
export type Aids={hand:[number,number],rein:number,leg:[number,number],behind:[number,number],ahead:number,side:number,up:number,look:number,drive?:[number,number],lift?:number}
export type Soil={grip:number,slope:number,deep:number,water?:number}
export type Kind={power:number,stride:number,forward:number,supple:number,crooked:number,school:number}
export const still=():Aids=>({hand:[0,0],rein:0,leg:[0,0],behind:[0,0],ahead:0,side:0,up:.1,look:0})
export const names=['speed','drift','yaw','turn','x','v','lean','phase','rate','length','lead','gait','run','lofty','leans','round','quiet','crossed','work','wish','spring','underL','underR','rear','out','neck','bend','hold','nod','rib','pullL','pullR','askL','askR','yieldL','yieldR','wide','beat','gone','poise','wild','push'] as const
export type Body=Record<typeof names[number],number>&{feet:{at:number,load:number,used:number,down:boolean}[]}
type Out={memory:WebAssembly.Memory,horse_at():number,horse_aids():number,horse_ground():number,horse_traits():number,horse_set(speed:number,lead:number):void,horse_step():void,horse_size():number}
export class Ridden{
 private o:Out;private f:Float32Array;private n:Int32Array
 constructor(speed=6,lead=1,kind?:Partial<Kind>,module=worldModule()){
  if(!module)throw Error('world.wasm is not loaded')
  this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out;this.f=new Float32Array(this.o.memory.buffer);this.n=new Int32Array(this.o.memory.buffer)
  const k={power:1,stride:1,forward:1,supple:1,crooked:0,school:0,...kind};this.f.set([k.power,k.stride,k.forward,k.supple,k.crooked,k.school],this.o.horse_traits()/4);this.o.horse_set(speed,lead)
 }
 step(a:Aids,soil:Soil={grip:1,slope:0,deep:0}){
  this.f.set([...a.hand,a.rein,...a.leg,...a.behind,a.ahead,a.side,a.up,a.look,...a.drive??[0,0],a.lift??0],this.o.horse_aids()/4);this.f.set([soil.grip,soil.slope,soil.deep,soil.water??0],this.o.horse_ground()/4);this.o.horse_step()
 }
 get body():Body{
  const a=this.o.horse_at()/4,b={} as Body;names.forEach((n,i)=>b[n]=n==='lead'||n==='gait'?this.n[a+i]:this.f[a+i])
  const at=a+names.length+2;b.feet=[0,1,2,3].map(i=>({at:this.f[at+4*i],load:this.f[at+4*i+1],used:this.f[at+4*i+2],down:!!this.n[at+4*i+3]}));return b
 }
 save(){return this.f.slice(this.o.horse_at()/4,(this.o.horse_at()+this.o.horse_size())/4)}
 restore(k:Float32Array){this.n.set(new Int32Array(k.buffer,k.byteOffset,k.length),this.o.horse_at()/4)}
}
// How far a leg of the rider is from the moment at which the hind foot of that side can
// answer, in strides: 0 is right on it.
const lands=(b:Body,hind:0|1)=>b.gait<3?.5*hind:(hind===1)===(b.lead<0)?0:.21-.04*b.run
export const stays=(b:Body)=>b.gait<2?.62:b.gait===2?Math.min(.5,Math.max(.36,.52-.02*b.speed)):Math.min(.44,Math.max(.215,.47-.020*b.speed))
export function late(b:Body,hind:0|1){const d=b.phase-lands(b,hind)-stays(b)-.03;return d-Math.round(d)}
