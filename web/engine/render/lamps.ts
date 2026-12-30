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
import {setLampRing,shareLamps,type Layout} from './lamp-shader'
import {syncUberUbo} from '../../view/shader-uber'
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
const glowOut0=new Float64Array(3),glowOut1=new Float64Array(3),kelvinScratch=new Float64Array(3)
function glowInto(k:number,out:Float64Array){
 const t=1000/Math.min(25000,Math.max(1667,k)),x=k<4000?((-.2661239*t-.2343589)*t+.8776956)*t+.17991:((-3.0258469*t+2.1070379)*t+.2226347)*t+.24039
 const y=k<2222?((-1.1063814*x-1.3481102)*x+2.18555832)*x-.20219683:k<4000?((-.9549476*x-1.37418593)*x+2.09137015)*x-.16748867:((3.081758*x-5.8733867)*x+3.75112997)*x-.37001483
 const X=x/y,Z=(1-x-y)/y
 out[0]=Math.max(0,3.2404542*X-1.5371385-.4985314*Z)
 out[1]=Math.max(0,-.969266*X+1.8760108+.041556*Z)
 out[2]=Math.max(0,.0556434*X-.2040259+1.0572252*Z)
}
function kelvinInto(k:number,white:number,out:Float64Array){
 glowInto(k,glowOut0);glowInto(white,glowOut1)
 const c0=glowOut0[0]/glowOut1[0],c1=glowOut0[1]/glowOut1[1],c2=glowOut0[2]/glowOut1[2]
 const lum=.2126*c0+.7152*c1+.0722*c2
 out[0]=c0/lum;out[1]=c1/lum;out[2]=c2/lum
}
export function kelvinColour(k:number,white=5600):[number,number,number]{
 kelvinInto(k,white,kelvinScratch)
 return [kelvinScratch[0],kelvinScratch[1],kelvinScratch[2]]
}
const degHalf=Math.PI/360
function write(to:Float32Array,k:number,l:LampOf,white:number,scale:number){
 const o=k*numbers,at=l.at,aim=l.aim,tint=l.tint,tube=l.tube
 to[o]=at[0];to[o+1]=at[1];to[o+2]=at[2]
 if(aim){to[o+3]=aim[0]-at[0];to[o+4]=aim[1]-at[1];to[o+5]=aim[2]-at[2]}
 else{to[o+3]=0;to[o+4]=-1;to[o+5]=0}
 const p=(l.power??1000)*scale
 if(tint){to[o+6]=tint[0]*p;to[o+7]=tint[1]*p;to[o+8]=tint[2]*p}
 else{kelvinInto(l.kelvin??5600,white,kelvinScratch);to[o+6]=kelvinScratch[0]*p;to[o+7]=kelvinScratch[1]*p;to[o+8]=kelvinScratch[2]*p}
 if(aim){
  const beam=l.beam??40,field=l.field??beam*1.7
  const end=Math.cos(Math.min(178,Math.max(field,beam*1.15))*degHalf),half=Math.cos(beam*degHalf)
  to[o+9]=end+(half-end)/Math.SQRT1_2;to[o+10]=end
 }else{to[o+9]=1;to[o+10]=-1}
 to[o+11]=l.spill??.02;to[o+12]=l.reach??120;to[o+13]=.5*(l.size??.4)
 if(tube){to[o+14]=tube[0];to[o+15]=tube[1];to[o+16]=tube[2]}
 else{to[o+14]=0;to[o+15]=0;to[o+16]=0}
 to[o+17]=l.soft?1:0;to[o+18]=0
}
const syncLampRing=(h:number,n:number,s:number)=>{setLampRing(h,n,s)}
// The buffers belong to the context, and so does the choice between the wide block and the small one.
type Card={gl:WebGL2RenderingContext,small:boolean,layout:Layout,none:WebGLBuffer,bound:WebGLBuffer}
let card:Card|undefined
const layoutOf=(e:Render,small:boolean):Layout=>{const w=words(e,e.render_lamps_layout(small?1:0),14);return {lamps:w[0],perCell:w[1],movers:w[2],cells:[w[3],w[4],w[5]],corners:[w[6],w[7],w[8]],lampAt:w[9],cornerAt:w[10],cellAt:w[11],rows:w[12],numbers:w[13]}}
// Once, with the renderer.
export function readyLamps(gl:WebGL2RenderingContext){
 const e=engine();if(!e||card?.gl===gl)return
 const small=gl.getParameter(gl.MAX_UNIFORM_BLOCK_SIZE)<65536,layout=layoutOf(e,small),none=gl.createBuffer()!
 // A shader with the block may be drawn when its place has gone already: then it reads a block that says there is no lamp.
 gl.bindBuffer(gl.UNIFORM_BUFFER,none);gl.bufferData(gl.UNIFORM_BUFFER,layout.rows*16,gl.STATIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,none)
 card={gl,small,layout,none,bound:none};shareLamps(layout)
}
export class LampRig extends T.RectAreaLight{
 private place=0
 private buffer?:WebGLBuffer
 private from=0
 private to=0
 private base=1
 private level_=1
 private uploadedScale=NaN
 private hasRing=false
 private readonly given:Float32Array
 private readonly room:readonly number[]
 private readonly moverCache:Float32Array
 private readonly moverScratch=new Float32Array(numbers)
 private moverMask=0
 private rowsPtr=0
 private rowsMem?:ArrayBufferLike
 private rowsView?:Float32Array
 open=1 // share of the light that nothing stands in the way of
 readonly report:{lamps:number,alone:number,soft:number,most:number,mean:number}
 constructor(lamps:readonly LampOf[],private o:RigOptions={}){
  super(0,0,0,0)
  this.name='Lamps of the place'
  const e=engine();if(!e||!card)throw Error('The lamps come before the renderer')
  const white=o.white??5600,[lo,hi]=o.box??[[-48,0,-66],[48,16,66]],at=e.render_lamps_room(Math.max(1,lamps.length)),room=floats(e,at,numbers*Math.max(1,lamps.length))
  for(let i=0;i<lamps.length;i++)write(room,i,lamps[i],white,1)
  this.given=room.slice(0,numbers*lamps.length);this.room=[...lo,...hi]
  this.moverCache=new Float32Array(card.layout.movers*numbers)
  this.place=e.render_lamps_build(lamps.length,card.small?1:0,...lo as [number,number,number],...hi as [number,number,number])
  if(!this.place)throw Error('Four places have lamps already: dispose of one')
  this.rowsPtr=e.render_lamps_rows(this.place)
  const r=e.render_lamps_report(),n=words(e,r,4),mean=floats(e,r+16,1)[0];this.report={lamps:n[0],alone:n[1],soft:n[2],most:n[3],mean}
  if(o.ground!==undefined&&lamps.length)this.base=o.ground/Math.max(1e-6,this.onGround(o.ring))
  this.level=1;this.touch(0,card.layout.rows)
 }
 private rowsOf(e:Render){
  const mem=e.memory.buffer
  if(this.rowsView&&this.rowsMem===mem)return this.rowsView
  this.rowsMem=mem
  return this.rowsView=floats(e,this.rowsPtr,card!.layout.rows*4)
 }
 private touch(from:number,to:number){if(this.from===this.to){this.from=from;this.to=to}else{this.from=Math.min(this.from,from);this.to=Math.max(this.to,to)}}
 // Everything of the place stands now: what of it is in the way of the lamps? The answer comes some seconds later. The
 // light that was asked for on the ground stays what it was, for it was measured in the hall and not worked out.
 shade(root:T.Object3D){
  if(!this.given.length)return
  shadeLamps({lamps:this.given,small:card!.small,box:this.room,things:thingsOf(root)},(rows,open)=>{
   const e=engine();if(!e||!this.place)return
   const l=card!.layout,own=this.rowsOf(e),moving=4*(l.lampAt+4*(l.lamps-l.movers))
   // What moves, and whether it is lit, stays as it is now.
   const kept=own.slice(8,12),lamps=own.slice(moving,4*l.cornerAt);own.set(rows);own.set(kept,8);own.set(lamps,moving);this.open=open
   if(this.o.ground!==undefined){e.render_lamps_dim(this.place,1);const mean=this.onGround(this.o.ring);if(mean>1e-6)this.base=Math.min(this.base*2,this.o.ground/mean)}
   this.uploadedScale=NaN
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
 set level(v:number){
  this.level_=v;if(!this.place)return
  const scale=v*this.base
  if(Math.abs(scale-this.uploadedScale)<1e-6)return
  this.uploadedScale=scale
  engine()!.render_lamps_dim(this.place,scale);this.touch(1,2)
 }
 // A lamp that moves: a follow spot, a swinging lantern. Four of them, 0 to 3, each asked at every point of the picture. Its power is as three.js counts it.
 move(slot:number,lamp?:LampOf){
  if(!this.place)return
  const e=engine()!,l=card!.layout;if(slot>=l.movers)throw Error('Only '+l.movers+' lamps can move')
  const bit=1<<slot,wasOn=(this.moverMask&bit)!==0
  if(!lamp){
   if(!wasOn)return
   this.moverMask&=~bit
   e.render_lamps_move(this.place,slot,0)
   this.touch(0,3);return
  }
  write(this.moverScratch,0,lamp,this.o.white??5600,1)
  const off=slot*numbers
  let changed=!wasOn
  if(!changed)for(let i=0;i<numbers;i++)if(Math.abs(this.moverScratch[i]-this.moverCache[off+i])>1e-4){changed=true;break}
  if(!changed)return
  this.moverMask|=bit
  this.moverCache.set(this.moverScratch,off)
  floats(e,e.render_lamps_room(1),numbers).set(this.moverScratch)
  e.render_lamps_move(this.place,slot,1)
  this.touch(0,3);const at=l.lampAt+4*(l.lamps-l.movers+slot);this.touch(at,at+4)
 }
 // The directional lights of the place end at the edge of this part: half its width, how far it goes to the far
 // end and how far to the gate, in metres from the middle. For a show in a hall, where the stands are dark.
 within(half:number,north:number,south:number){this.color.setRGB(half,north,south);this.intensity=1;this.hasRing=true;syncLampRing(half,north,south)}
 // Before each picture of its scene.
 bind(gl:WebGL2RenderingContext){
  if(!this.place||gl!==card?.gl)return
  if(this.from!==this.to||!this.buffer){
   const e=engine()!,rows=this.rowsOf(e)
   if(!this.buffer){this.buffer=gl.createBuffer()!;gl.bindBuffer(gl.UNIFORM_BUFFER,this.buffer);gl.bufferData(gl.UNIFORM_BUFFER,rows,gl.DYNAMIC_DRAW)}
   else{gl.bindBuffer(gl.UNIFORM_BUFFER,this.buffer);gl.bufferSubData(gl.UNIFORM_BUFFER,16*this.from,rows,4*this.from,4*(this.to-this.from))}
   this.from=this.to=0
  }
  if(card.bound!==this.buffer){gl.bindBufferBase(gl.UNIFORM_BUFFER,0,this.buffer);card.bound=this.buffer}
 }
 dispose(){
  if(this.hasRing){this.hasRing=false;syncLampRing(0,0,0)}
  if(this.place)engine()?.render_lamps_free(this.place);this.place=0
  if(this.buffer&&card){
   card.gl.bindBufferBase(card.gl.UNIFORM_BUFFER,0,card.none);card.bound=card.none
   card.gl.deleteBuffer(this.buffer)
  }
  this.buffer=undefined;this.rowsView=undefined;this.rowsMem=undefined
 }
}
export function lampRig(scene:T.Scene,lamps:readonly LampOf[],o?:RigOptions){
 if(!engine()||!card)return // a page without the engine keeps the light it had
 if(scene.userData.lampRig)throw Error('This place has its lamps already')
 let rig:LampRig
 // Somebody forgot to put out the lamps of the places before. Then this one stands in its plain light, for no lamp is worth the end of a ride.
 try{rig=new LampRig(lamps,o)}catch(e){console.error(e);return}
 const before=scene.onBeforeRender
 scene.add(rig);scene.userData.lampRig=rig
 scene.onBeforeRender=function(...all){syncUberUbo(all[0]);rig.bind(all[0].getContext() as WebGL2RenderingContext);before.apply(this,all)}
 return rig
}
