// Script's side of engine/fall/person.h: a person as fifteen pieces with joints and muscles.
import {ending,engine,type Engine,type Exports,type Looks} from './engine'
export const Part={pelvis:0,chest:1,head:2,arm:[3,5],fore:[4,6],thigh:[7,9],shin:[8,10],hand:[11,12],foot:[13,14]} as const
export const Bend={back:0,neck:1,shoulder:[2,4],elbow:[3,5],hip:[6,8],knee:[7,9],wrist:[10,11],ankle:[12,13]} as const
export const parts=15,size=13 // numbers of one piece: place 3, turn 4, speed 3, spin 3
type Three={x:number,y:number,z:number}
export type Bones={thigh:number,shin:number,upper:number,fore:number,hip:number,shoulder:Three,nape:Three,weight:number}
type Four={x:number,y:number,z:number,w:number}
interface Persons{
 eq_person_make():number,eq_person_free(f:number):void,eq_person_part(f:number,part:number):number,eq_person_build(f:number):void,eq_person_begin(f:number):void,eq_person_step(f:number):number
 eq_person_want(f:number,k:number,x:number,y:number,z:number,w:number,tone:number):void,eq_person_help(f:number,i:number,x:number,y:number,z:number,w:number,most:number):void
 eq_person_bars(f:number,n:number):void,eq_person_struck(f:number):number,eq_person_brace(f:number,most:number):void,eq_person_grips(f:number,n:number):void
}
export type Obstacle={from:readonly number[],to:readonly number[],r:number,goes:readonly number[],half?:readonly number[],turn?:readonly number[],spins?:readonly number[],kg?:number}
// Where he holds on, `Grip` in engine/fall/person.h: a place `on` a piece, from its middle, that belongs at `to` and moves on with `goes`. Newtons a
// metre, a metre a second, and at most. A rope of that length only pulls. lifts: 0 where it holds him up and not down.
export type Grips={part:number,on:readonly number[],to:readonly number[],goes:readonly number[],stiff:number,damp:number,most:number,rope?:number,lifts?:number}
const holds=8,one=15,most=24,each=27,none=[0,0,0],level=[0,0,0,1]
export class Heavy implements Looks{
 part!:Float32Array;blow!:Float32Array;kg!:Float32Array;private ground!:Float32Array;private bar!:Float32Array;private grip!:Float32Array;private kinds!:Int32Array;private x:Exports&Persons
 constructor(private e:Engine,private f:number,b:Bones){
  this.x=e.x as Exports&Persons;e.f32(this.x.eq_person_part(f,0),12).set([b.thigh,b.shin,b.upper,b.fore,b.hip,b.shoulder.x,b.shoulder.y,b.shoulder.z,b.nape.x,b.nape.y,b.nape.z,b.weight]);this.x.eq_person_build(f)
 }
 look(){const at=(i:number,n:number)=>this.e.f32(this.x.eq_person_part(this.f,i),n);this.part=at(1,parts*size);this.blow=at(2,parts);this.ground=at(3,8);this.kg=at(4,parts);this.bar=at(5,most*each);this.grip=at(6,holds*one);this.kinds=new Int32Array(this.grip.buffer as ArrayBuffer,this.grip.byteOffset,holds*one)}
 // Up to 8, to be said again before each step.
 grips(all:readonly Grips[]){
  all=all.slice(0,holds);all.forEach((g,i)=>{this.grip.set([0,...g.on,...g.to,...g.goes,g.stiff,g.damp,g.most,g.rope??0,g.lifts??1],one*i);this.kinds[one*i]=g.part});this.x.eq_person_grips(this.f,all.length)
 }
 // The plane under him, how well cloth holds on it, and how soft it is: 1 is sand.
 on(at:readonly number[],up:readonly number[],rub=.75,soft=1){this.ground.set([...at,...up,rub,soft])}
// Something in his way: a round bar from one end to the other, or with `half` a box about `from`. `goes` and `spins` in metres and
 // radians a second. With `kg` he moves it. Up to 24, to be said again before each step where they do not simply go on.
 bars(all:readonly Obstacle[]){
  all=all.slice(0,most);all.forEach((o,i)=>this.bar.set([...o.from,...o.to,o.r,...o.goes,...o.half??none,...o.turn??level,...o.spins??none,o.kg??0],each*i));this.x.eq_person_bars(this.f,all.length)
 }
 // What he gave one of them in the last step: newton seconds, and where. Nothing if he did not touch it.
 gave(i:number){if(!(this.struck>>>i&1))return;const b=this.bar.subarray(each*i+21,each*i+27);return {push:b.slice(0,3),where:b.slice(3)}}
 // Which of them he touched in the last step, by bits.
 get struck(){return this.x.eq_person_struck(this.f)}
 // What is written in `part` is how he begins.
 begin(){this.x.eq_person_begin(this.f)}
 want(joint:number,q:Four,tone=1){this.x.eq_person_want(this.f,joint,q.x,q.y,q.z,q.w,tone)}
 // Newton metres that turn pelvis (0) or chest (1) towards a direction in the world.
 help(i:0|1,q:Four,most:number){this.x.eq_person_help(this.f,i,q.x,q.y,q.z,q.w,most)}
 // Newtons with which hands and boots hold him where he is.
 brace(most:number){this.x.eq_person_brace(this.f,most)}
 // One tick, 1/120 s. The bits of what is given back say which pieces touch something.
 step(){return this.x.eq_person_step(this.f)}
}
export function heavy(b:Bones){
 const e=engine();if(!e)return
 const f=e.run(x=>(x as Exports&Persons).eq_person_make());return e.keep(new Heavy(e,f,b),ending('eq_person_free',f))
}
