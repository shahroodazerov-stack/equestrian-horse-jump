// The others. Two more doors stand across the way. Whoever is behind them is at
// the hay, hears you come, puts a head out to see who it is, and after a while
// goes back to what matters. If something startles your horse, they know too.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import type {Horse} from '../../../content/wardrobe'
import type {Manner} from '../hands'
import type {Build} from '../../horse/build'
import {chance,ease,type Loose,type Wish} from '../loose'
import type {Box} from './door'
import {atDoor,shownOf,type Habits,type Shown} from '../habits'
import type {Stage} from './stage'
import {settle} from './settle'
import {indoors,thing} from './things'

// The middle of each door in the frame of your own box, and which way it opens.
const faces=-.927,doors=[[4.85,-2.0],[7.31,1.28]] as const
const wide=[1.2,1.95]                                         // wider pictures than this show the first, and the second
export type Neighbour={look:Horse,body?:Readonly<Build>,mood:{manner:Manner,seed:number,lively:number},habit?:Partial<Habits>}
type Seat={who:Neighbour,horse:Loose,calm:ReturnType<typeof settle>,t:number,up:number,until:number,out:boolean,wait:number,plane:{value:T.Vector4},beside:{value:T.Vector4},n:number,call?:number}
// So much of it as his head is out. Numb is not among them, that is how seldom he comes.
const over=(s:Shown,k:number):Shown=>({stirs:s.stirs*k,waits:s.waits*k,starts:s.starts*k,deaf:0,heavy:s.heavy*k,light:s.light*k,falls:.5*s.falls*k})
export type Row=ReturnType<typeof row>
export function row(set:Stage){
 const root=new T.Group(),shell=new T.MeshBasicMaterial({color:new T.Color(.0095,.0070,.0050),side:T.BackSide}),inside=new T.BoxGeometry(3.96,2.42,2.1).translate(0,1.23,-1.12)
 const places=doors.map(([x,z])=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=faces;g.add(thing('front'),thing('door'),new T.Mesh(inside,shell));root.add(g);return g})
 root.name='row';root.traverse(o=>{o.castShadow=false})
 const seats:(Seat|undefined)[]=[],you=V(),look=V(),hay=V(),nose=V();let home:Box|undefined,wants:Neighbour[]=[],clock=0,shown=true,pending=false,turn=0,up=false,called=0,alone=false
 const at=(k:number,x:number,y:number,z:number)=>places[k].localToWorld(V(x,y,z))
 const drop=(k:number)=>{const s=seats[k];if(s)set.remove(s.horse);seats[k]=undefined}
 // Head down at the hay, behind a door of its own and in a dark of its own.
 function settleIn(k:number,s:Seat){
  const o=at(k,0,0,0),out=at(k,0,0,1).sub(o),side=at(k,1,0,0).sub(o);s.plane.value.set(-out.x,0,-out.z,-out.dot(o));s.beside.value.set(side.x,0,side.z,side.dot(o))
  Object.assign(s,{up:0,out:false,wait:0,calm:settle(9,9),until:.5+1.5*chance(s.who.mood.seed,2)+.9*k-.5*s.who.mood.lively,...(up?{out:true,until:9+6*chance(s.who.mood.seed,5),up:.35}:{}),call:alone&&k===0?-1.5:undefined})
 }
 function seat(k:number,who:Neighbour){
  const horse=set.beside(who.look,{seed:who.mood.seed,lively:who.mood.lively},who.body),s={who,horse,t:7*chance(who.mood.seed,k),plane:{value:new T.Vector4()},beside:{value:new T.Vector4()},n:0} as Seat
  indoors(horse.root,s.plane,s.beside);settleIn(k,s);seats[k]=s;pose(k,s,1e-3)
  // It is shown when the graphics card knows it, and until then its door is empty.
  void set.ready().catch(()=>{}).then(()=>{if(s.horse===horse&&seats.includes(s))horse.root.visible=shown})
 }
 function pose(k:number,s:Seat,dt:number){
  // Whoever is alone calls over to you as soon as he sees somebody: the nose goes out and up, and the whole head shakes with it.
  if(s.call!==undefined){s.call+=dt;if(s.call>=0&&s.call<dt)called++}const cry=s.call===undefined?0:ease(s.call/.22)*(1-ease((s.call-.9)/.5))
  const {mood}=s.who,shy=mood.manner.door==='turns'||mood.manner.door==='waits';s.t+=dt;s.until-=dt
  if(s.until<0){
   s.out=!s.out;s.n++;const r=chance(mood.seed+s.n,9.1)
   s.until=s.out?mix(3.2,7.5,r)*(shy?.6:1):mix(9,24,r)*mix(1.2,.7,mood.lively)*(1+1.2*(shownOf(s.who.habit)?.deaf??0))
  }
  // He has his habits over there too. A numb one does not come so soon and does not stay, and what the others do at the door they do when
  // the head is out: half-way it would go through the boards.
  const own=shownOf(s.who.habit)
  s.up=clip(s.up+(s.out?dt/mix(1.7,1.0,mood.lively):-dt/2.2));const u=ease(s.up),place=at(k,.04,0,-mix(1.62,shy?1.18:.96,u))
  hay.copy(at(k,.22,.42,-.42));look.copy(hay).lerp(you,u);// Up inside first, and only then out over the door. Never through it.
  const out=ease((u-.42)/.58);nose.copy(at(k,mix(.22,-.10,out)+.03*u*Math.sin(s.t*.6),mix(.42,1.56,ease(u/.62))-.05*out+.03*u*Math.sin(s.t*.8),mix(-.42,.90,out)))
  const w:Wish={place,heading:faces-Math.PI/2+home!.root.rotation.y,look,heed:.62*u,level:mix(-.85,mix(-.02,.25,mood.lively),u),reach:nose,near:shy?.96*(1-u):mix(.96,.84,u),hark:u>.3?[you,you]:[u>.05?you:undefined,undefined],...(cry?{open:.42*cry,flare:cry,bend:[.10*cry,0,0,.24*cry+.045*cry*Math.sin(s.t*31)]}:{}),chew:cry?0:u<.3?.9:s.t%9<3?.55:0}
  const there=cry?0:ease((u-.90)/.10);s.horse.pose(s.t,s.calm(dt,own&&there>0?atDoor(w,over(own,there),{t:s.t,seed:mood.seed,you}):w))
 }
 return {
  root,
  // Your own box has been built again, and the others stand opposite it.
  face(b:Box){home=b;b.root.add(root);root.updateMatrixWorld(true)},
  // Who is there today. The same horse stays the same horse. When the lorry has
  // brought somebody home with a new rosette they are up already and look over.
  sit(all:Neighbour[],awake=false,nobody=false){
   up=awake;alone=nobody;wants=all.slice(0,doors.length);const had=seats.splice(0).filter(s=>!!s)
   wants.forEach((w,k)=>{const i=had.findIndex(s=>s.who.look===w.look);if(i>=0){const s=had.splice(i,1)[0];settleIn(k,s);seats[k]=s}})
   for(const s of had)set.remove(s.horse)
   clock=0;pending=true
  },
  show(on:boolean){shown=on;for(const s of seats)if(s)s.horse.root.visible=on},
  // Something happened over there.
  // How often one of them has called.
  get calls(){return called},
  startle(){for(const s of seats)if(s&&!s.out&&s.up<.1){s.out=true;s.until=4+2*chance(s.who.mood.seed,s.n)}},
  step(dt:number,eye:T.Vector3,aspect:number,moving:boolean){
   if(!home)return
   clock+=dt;you.copy(eye);turn++
   // One at a time, and none before the first picture has been seen.
   if(pending){const k=wants.findIndex((w,k)=>w&&!seats[k]&&aspect>wide[k]);if(k<0)pending=false;else if(clock>.12+.4*k)seat(k,wants[k])}
   seats.forEach((s,k)=>{
    if(!s||!s.horse.root.visible)return
    // Far away, thirty pictures a second are as good as sixty. At the hay ten will do.
    s.wait+=dt;const busy=s.out||s.up>0;if(!busy&&turn%5!==k||busy&&!moving&&turn%2!==k%2)return
    pose(k,s,Math.min(s.wait,.2));s.wait=0
   })
  },
  // The head that is out over its door just now, if there is one.
  get nose(){const k=seats.findIndex(s=>s&&s.up>.6&&s.horse.root.visible);return k<0||!home?undefined:at(k,0,1.75,.5)},
  get heads(){return seats.map(s=>s&&{up:s.up,out:s.out,seen:s.horse.root.visible,name:s.who.look.name})},
  dispose(){seats.forEach((_,k)=>drop(k));root.removeFromParent();shell.dispose();inside.dispose()}
 }
}
