// LAMPS FOR A PLACE, as many as hang there. For halls, for masts at night and for lit fronts:
//
//   const rig=lampRig(scene,[
//    ...trusses.map(([x,z])=>({at:[x,15,z],aim:[x*.8,0,z],power:900,beam:46,kelvin:5600})),
//    {at:[0,4,-60],tube:[12,0,0],power:60,kelvin:3000},      // a row of light under a balcony, 24 m long
//   ],{ground:3.4})                                          // so much light on the sand, in the middle
//
// Every lit material of the place gets them by itself: ground, fences, stands, horse, rider and public. A hundred or a thousand
// make no difference to the time of a picture: each point works out the few that matter there and takes the
// others as one soft light (engine/render/lamps.h). A balcony, a roof or the cube over the ring shades what lies behind it, softly
// and without an edge: that is worked out on a second core once the place stands. A fence or a horse throws no shadow in them. The one or two banks whose shadow one sees stay
// directional lights with a map, as in web/light/nightfall.ts, and what they give is taken off here.
//
// Set the rig up while the place is built, before its first picture. One for each scene. The engine has room for four of them, so whoever
// takes a scene down calls dispose(), as web/scene.ts does.
import * as T from 'three'
import {engine,floats,words,type Render} from './module'
import {shareLamps,type Layout} from './lamp-shader'
import {shadeLamps} from './pieces'
import {thingsOf} from './things'
type P=readonly [number,number,number]
export type LampOf={
 at:P                 // metres, y up
 aim?:P               // the point it looks at. Without one it shines all round
 power?:number        // candela in the middle of the beam against the others, when `ground` is given. Else as three.js counts them
 beam?:number         // degrees from edge to edge of the beam where half of the light is left. 40
 field?:number        // degrees where the light ends. 1.7 times the beam
 spill?:number        // share that leaves it outside of the beam. .02
 kelvin?:number       // colour of the light. 5600 is white, as for television
 tint?:P              // a coloured lamp: linear red, green and blue
 size?:number         // metres across the glass. .4
 tube?:P              // from its middle to its end, for a row or a tube of light
 reach?:number        // metres after which it is gone. 120
 soft?:boolean        // never worked out by itself. For hundreds of small lamps along a balcony
}
export type RigOptions={
 ground?:number       // the light on level ground, as a mean over the ring. A sun of three.js of this strength straight above gives the same
 ring?:readonly [number,number] // half its width and length for that mean. 30 by 45
 box?:readonly [P,P]  // the part of the place where lamps are told apart. The ring and the first rows
 white?:number        // the kelvin that looks white. 5600
}
const numbers=19
// Linear red, green and blue of a glowing body, as bright as white: Kim and others, 2002, for the curve, and what the camera takes for white.
const glow=(k:number)=>{
 const t=1000/Math.min(25000,Math.max(1667,k)),x=k<4000?((-.2661239*t-.2343589)*t+.8776956)*t+.17991:((-3.0258469*t+2.1070379)*t+.2226347)*t+.24039
 const y=k<2222?((-1.1063814*x-1.3481102)*x+2.18555832)*x-.20219683:k<4000?((-.9549476*x-1.37418593)*x+2.09137015)*x-.16748867:((3.081758*x-5.8733867)*x+3.75112997)*x-.37001483
 const X=x/y,Z=(1-x-y)/y
 return [3.2404542*X-1.5371385-.4985314*Z,-.969266*X+1.8760108+.041556*Z,.0556434*X-.2040259+1.0572252*Z].map(v=>Math.max(0,v))
}
export function kelvinColour(k:number,white=5600):[number,number,number]{
 const a=glow(k),b=glow(white),c=a.map((v,i)=>v/b[i]),y=.2126*c[0]+.7152*c[1]+.0722*c[2]
 return c.map(v=>v/y) as [number,number,number]
}
// Half a beam in degrees to the cosine where the light, which falls with the square, is down to nothing or still whole.
function edges(beam:number,field:number){
 const r=Math.PI/360,end=Math.cos(Math.min(178,Math.max(field,beam*1.15))*r),half=Math.cos(beam*r)
 return [end+(half-end)/Math.SQRT1_2,end] as const
}
function write(to:Float32Array,k:number,l:LampOf,white:number,scale:number){
 const d=l.aim?l.aim.map((v,i)=>v-l.at[i]):[0,-1,0],colour=l.tint??kelvinColour(l.kelvin??5600,white),beam=l.beam??40,[inner,outer]=l.aim?edges(beam,l.field??beam*1.7):[1,-1]
 to.set([...l.at,...d,...colour.map(c=>c*(l.power??1000)*scale),inner,outer,l.spill??.02,l.reach??120,.5*(l.size??.4),...l.tube??[0,0,0],l.soft?1:0,0],k*numbers)
}
// The buffers belong to the context, and so does the choice between the wide block and the small one.
type Card={gl:WebGL2RenderingContext,small:boolean,layout:Layout,none:WebGLBuffer}
let card:Card|undefined
const layoutOf=(e:Render,small:boolean):Layout=>{const w=words(e,e.render_lamps_layout(small?1:0),14);return {lamps:w[0],perCell:w[1],movers:w[2],cells:[w[3],w[4],w[5]],corners:[w[6],w[7],w[8]],lampAt:w[9],cornerAt:w[10],cellAt:w[11],rows:w[12],numbers:w[13]}}
// Once, with the renderer.
export function readyLamps(gl:WebGL2RenderingContext){
 const e=engine();if(!e||card?.gl===gl)return
 const small=gl.getParameter(gl.MAX_UNIFORM_BLOCK_SIZE)<65536,layout=layoutOf(e,small),none=gl.createBuffer()!
 // A shader with the block may be drawn when its place has gone already: then it reads a block that says there is no lamp.
 gl.bindBuffer(gl.UNIFORM_BUFFER,none);gl.bufferData(gl.UNIFORM_BUFFER,layout.rows*16,gl.STATIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,none)
 card={gl,small,layout,none};shareLamps(layout)
}
export class LampRig extends T.RectAreaLight{
 private place=0
 private buffer?:WebGLBuffer
 private from=0
 private to=0
 private base=1
 private level_=1
 private readonly given:Float32Array
 private readonly room:readonly number[]
 open=1 // share of the light that nothing stands in the way of
 readonly report:{lamps:number,alone:number,soft:number,most:number,mean:number}
 constructor(lamps:readonly LampOf[],private o:RigOptions={}){
  super(0,0,0,0)
  this.name='Lamps of the place'
  const e=engine();if(!e||!card)throw Error('The lamps come before the renderer')
  const white=o.white??5600,[lo,hi]=o.box??[[-48,0,-66],[48,16,66]],at=e.render_lamps_room(Math.max(1,lamps.length)),room=floats(e,at,numbers*Math.max(1,lamps.length))
  lamps.forEach((l,i)=>write(room,i,l,white,1))
  this.given=room.slice(0,numbers*lamps.length);this.room=[...lo,...hi]
  this.place=e.render_lamps_build(lamps.length,card.small?1:0,...lo as [number,number,number],...hi as [number,number,number])
  if(!this.place)throw Error('Four places have lamps already: dispose of one')
  const r=e.render_lamps_report(),n=words(e,r,4),mean=floats(e,r+16,1)[0];this.report={lamps:n[0],alone:n[1],soft:n[2],most:n[3],mean}
  if(o.ground!==undefined&&lamps.length)this.base=o.ground/Math.max(1e-6,this.onGround(o.ring))
  this.level=1;this.touch(0,card.layout.rows)
 }
 private touch(from:number,to:number){if(this.from===this.to){this.from=from;this.to=to}else{this.from=Math.min(this.from,from);this.to=Math.max(this.to,to)}}
 // Everything of the place stands now: what of it is in the way of the lamps? The answer comes some seconds later. The
 // light that was asked for on the ground stays what it was, for it was measured in the hall and not worked out.
 shade(root:T.Object3D){
  if(!this.given.length)return
  shadeLamps({lamps:this.given,small:card!.small,box:this.room,things:thingsOf(root)},(rows,open)=>{
   const e=engine();if(!e||!this.place)return
   const l=card!.layout,own=floats(e,e.render_lamps_rows(this.place),l.rows*4),moving=4*(l.lampAt+4*(l.lamps-l.movers))
   // What moves, and whether it is lit, stays as it is now.
   const kept=own.slice(8,12),lamps=own.slice(moving,4*l.cornerAt);own.set(rows);own.set(kept,8);own.set(lamps,moving);this.open=open
   if(this.o.ground!==undefined){e.render_lamps_dim(this.place,1);const mean=this.onGround(this.o.ring);if(mean>1e-6)this.base=Math.min(this.base*2,this.o.ground/mean)}
   this.level=this.level_;this.touch(0,l.rows)
  })
 }
 // What the rig was made of, for whoever else has to know where the light of a place comes from.
 get source(){return {lamps:this.given.slice(),small:card!.small,box:this.room,share:this.base*this.level_}}
 // The mean light on level ground now.
 onGround(ring:readonly [number,number]=[30,45]){let sum=0;const n=16;for(let i=0;i<n;i++)for(let j=0;j<n;j++)sum+=this.at([ring[0]*(2*(i+.5)/n-1),0,ring[1]*(2*(j+.5)/n-1)],[0,1,0]);return sum/n/n}
 // How much light a surface gets at a point, without anything in the way.
 // After its place has gone a rig may still be asked and turned down by whoever holds it: then nothing happens. In the engine its number belongs to the next place.
 at(p:P,n:P){if(!this.place)return 0;const e=engine()!,v=floats(e,e.render_lamps_irradiance(this.place,...p as [number,number,number],...n as [number,number,number]),6);return .2126*(v[0]+v[3])+.7152*(v[1]+v[4])+.0722*(v[2]+v[5])}
 // 1 is as built. House lights that go down, and up again.
 get level(){return this.level_}
 set level(v:number){this.level_=v;if(!this.place)return;engine()!.render_lamps_dim(this.place,v*this.base);this.touch(1,2)}
 // A lamp that moves: a follow spot, a swinging lantern. Four of them, 0 to 3, each asked at every point of the picture. Its power is as three.js counts it.
 move(slot:number,lamp?:LampOf){
  if(!this.place)return
  const e=engine()!,l=card!.layout;if(slot>=l.movers)throw Error('Only '+l.movers+' lamps can move')
  if(lamp)write(floats(e,e.render_lamps_room(1),numbers),0,lamp,this.o.white??5600,1)
  e.render_lamps_move(this.place,slot,lamp?1:0)
  this.touch(0,3);if(lamp){const at=l.lampAt+4*(l.lamps-l.movers+slot);this.touch(at,at+4)}
 }
 // The directional lights of the place end at the edge of this part: half its width, how far it goes to the far
 // end and how far to the gate, in metres from the middle. For a show in a hall, where the stands are dark.
 within(half:number,north:number,south:number){this.color.setRGB(half,north,south);this.intensity=1}
 // Before each picture of its scene.
 bind(gl:WebGL2RenderingContext){
  if(!this.place||gl!==card?.gl)return
  if(this.from!==this.to||!this.buffer){
   const e=engine()!,rows=floats(e,e.render_lamps_rows(this.place),card.layout.rows*4)
   if(!this.buffer){this.buffer=gl.createBuffer()!;gl.bindBuffer(gl.UNIFORM_BUFFER,this.buffer);gl.bufferData(gl.UNIFORM_BUFFER,rows,gl.DYNAMIC_DRAW)}
   else{gl.bindBuffer(gl.UNIFORM_BUFFER,this.buffer);gl.bufferSubData(gl.UNIFORM_BUFFER,16*this.from,rows,4*this.from,4*(this.to-this.from))}
   this.from=this.to=0
  }
  gl.bindBufferBase(gl.UNIFORM_BUFFER,0,this.buffer)
 }
 dispose(){if(this.place)engine()?.render_lamps_free(this.place);this.place=0;if(this.buffer&&card){card.gl.bindBufferBase(card.gl.UNIFORM_BUFFER,0,card.none);card.gl.deleteBuffer(this.buffer)}this.buffer=undefined}
}
export function lampRig(scene:T.Scene,lamps:readonly LampOf[],o?:RigOptions){
 if(!engine()||!card)return // a page without the engine keeps the light it had
 if(scene.userData.lampRig)throw Error('This place has its lamps already')
 let rig:LampRig
 // Somebody forgot to put out the lamps of the places before. Then this one stands in its plain light, for no lamp is worth the end of a ride.
 try{rig=new LampRig(lamps,o)}catch(e){console.error(e);return}
 const before=scene.onBeforeRender
 scene.add(rig);scene.userData.lampRig=rig
 scene.onBeforeRender=function(...all){rig.bind(all[0].getContext() as WebGL2RenderingContext);before.apply(this,all)}
 return rig
}
