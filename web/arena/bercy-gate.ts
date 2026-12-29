// The gate of Bercy is a frame of light. While nobody rides, its head carries the name of the class. Once a pair is
// called, it carries the name, the country and the number, and both feet show the face, as the show in Paris does it.
// The face is the one the cameras kept of whoever rides (scene.userData.kept): until there is one they show the flag.
import * as T from 'three'
import {canvasTexture} from '../mesh'
import {flag} from '../flags'
import {mark,say} from './bercy-signs'

type P2=readonly [number,number]
// The head is 6.6 m by 74 cm and each foot 74 cm by 3.57. A foot lies on its side under the head in the picture.
const W=1408,head=158,tall=762,H=320,night='#101116',red='#e23122'
export function gateBoard(q:{x0:number,x1:number,z:number,h:number,foot:number,gain:number}){
 const map=canvasTexture(W,H,()=>{}),c=(map.image as HTMLCanvasElement).getContext('2d')!,has={value:0},who={value:null as T.Texture|null},near={value:new T.Vector4(0,0,1,1)}
 map.anisotropy=8
 const box=(x:number,y:number,w:number,h:number,fill:string|CanvasGradient)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
 const ground=()=>{
  const g=c.createLinearGradient(0,0,W,head*2);g.addColorStop(0,'#b81a26');g.addColorStop(.35,'#d92c33');g.addColorStop(.75,'#cf242e');g.addColorStop(1,'#a81520');box(0,0,W,head,g)
  // Two slanting panes of a lighter red, and a hair line between them.
  c.fillStyle='rgba(255,120,110,.16)';c.beginPath();c.moveTo(760,0);c.lineTo(1170,0);c.lineTo(1170,151);c.lineTo(690,151);c.fill();c.fillStyle='rgba(255,220,210,.5)';c.beginPath();c.moveTo(760,0);c.lineTo(763,0);c.lineTo(693,151);c.lineTo(690,151);c.fill()
  box(0,151,W,7,'#f3f1ec');mark(c,66,27,104);mark(c,W-140,27,104)
 }
 // A foot, upright: 158 wide and 762 high.
 const feet=(paint:()=>void)=>{c.save();c.setTransform(0,-1,1,0,0,H-2);paint();c.restore()}
 const idle=()=>{
  ground();say(c,'GRAND PRIX',228,57,38,{weight:600,max:370});say(c,'PARIS',228,131,80,{weight:800,max:370});say(c,'1,60 m',W-206,104,54,{weight:800,align:'right',max:260})
  feet(()=>{box(0,0,158,tall,red);box(10,14,138,tall-28,night);mark(c,38,300,88)})
 }
 const entering=(team:string,name:string,number:string)=>{
  const [first,...more]=name.split(' '),family=more.join(' '),top=(family||first).toUpperCase()
  ground();say(c,'NOW IN THE ARENA',228,50,30,{weight:500,max:420})
  // The first name thin, the other one heavy, and both on one line whatever they are called.
  let x=228;if(family){say(c,first.toUpperCase(),x,128,62,{weight:250,stretch:'normal',max:300});x+=Math.min(300,c.measureText(first.toUpperCase()).width)+18}
  say(c,top,x,128,66,{weight:850,stretch:'normal',max:1010-x})
  c.fillStyle='#fff';c.beginPath();c.roundRect(1064,18,130,42,6);c.fill();say(c,team,1129,53,36,{weight:800,colour:'#c61f2c',align:'center'});if(number)say(c,'#'+number,1129,130,62,{weight:800,align:'center',max:190})
  feet(()=>{const g=c.createLinearGradient(0,0,158,tall);g.addColorStop(0,'#d42a30');g.addColorStop(.6,'#a31621');g.addColorStop(1,'#5d0b14');box(0,0,158,tall,g);box(0,506,158,tall-506,night);box(0,500,158,6,'#f3f1ec');mark(c,41,560,84)
   // As long as nobody has filmed the face, the colours of the country stand in its place.
   c.fillStyle='#f3f1ec';c.fillRect(16,190,126,86);c.save();c.translate(19,193);c.scale(2,2);flag(c,team);c.restore()})
 }
 idle()
 let last=''
 const draw=(time:string,_fault:string,name:string)=>{
  const [team,bib,rider]=name.split(/\s{2,}/),entry=/^[A-Z]{3}$/.test(team??'')&&time!=='FINAL',key=entry?name:'';if(key===last)return
  last=key;if(entry)entering(team,(rider??bib).trim(),rider?bib.replace(/^#/,''):'');else idle();map.needsUpdate=true
 }
 // ---- the mesh: the head, and a foot on each side
 const p:number[]=[],uv:number[]=[],leg:number[]=[],index:number[]=[]
 const face=(xa:number,xb:number,y0:number,y1:number,at:(u:number,v:number)=>P2,foot:boolean)=>{
  const k=p.length/3;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){p.push(xa+(xb-xa)*u,y0+(y1-y0)*v,q.z);uv.push(...at(u,v));leg.push(u,foot?v:-1)}index.push(k,k+1,k+2,k,k+2,k+3)}
 // The rider comes out of it towards the ring, so one reads it from the ring, looking along +z: left is at the greater x.
 face(q.x1,q.x0,q.h-.74,q.h,(u,v)=>[u,1-(1-v)*head/H],false)
 for(const [a,b] of [[q.x1,q.x1-q.foot],[q.x0+q.foot,q.x0]])face(a,b,.02,q.h-.78,(u,v)=>[(1-v)*tall/W,1-(H-2-u*158)/H],true)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('leg',new T.Float32BufferAttribute(leg,2));g.setIndex(index)
 const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,fog:false});m.userData.emitter=true
 m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{has_:has,who_:who,near_:near})
  sh.vertexShader='attribute vec2 leg;varying vec2 leg_;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n leg_=leg;')
  sh.fragmentShader='uniform sampler2D who_;uniform vec4 near_;uniform float has_;varying vec2 leg_;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
   vec3 all_=texture2D(map,vMapUv).rgb;
   // The face stands in the upper two thirds, printed in red and white as on a poster.
   float up_=(leg_.y-.345)/.655;if(has_>.5&&leg_.y>=0.&&up_>0.){vec3 f_=texture2D(who_,near_.xy+vec2(leg_.x,up_)*near_.zw).rgb;float l_=smoothstep(.04,.80,pow(dot(f_,vec3(.3,.6,.1)),.8));all_=mix(vec3(.16,.006,.012),mix(vec3(.62,.035,.05),vec3(.95,.90,.88),smoothstep(.35,.95,l_)),smoothstep(0.,.45,l_));}
   vec2 size_=leg_.y<0.?vec2(1690.,190.):vec2(190.,915.),on_=leg_.y<0.?vec2(leg_.x,(vMapUv.y-${(1-head/H).toFixed(5)})/${(head/H).toFixed(5)}):leg_,cell_=fract(on_*size_)-.5;
   float close_=1.-smoothstep(.20,.55,max(fwidth(on_.x*size_.x),fwidth(on_.y*size_.y)));vec2 panel_=abs(fract(on_*(leg_.y<0.?vec2(13.2,1.48):vec2(1.48,7.14)))-.5);
   diffuseColor.rgb=all_*mix(1.,1.7*smoothstep(.47,.25,length(cell_)),close_)*(1.-.12*smoothstep(.485,.498,max(panel_.x,panel_.y)))*${q.gain.toFixed(3)}+vec3(.0035);`)
 }
 m.customProgramCacheKey=()=>'bercy-gate'
 const mesh=new T.Mesh(g,m);mesh.name='The gate of light'
 mesh.onBeforeRender=(_r,scene)=>{
  const kept=scene.userData.kept as {who:string,map:T.Texture}|undefined;has.value=last&&kept&&last.includes(kept.who)?1:0;if(!has.value)return
  who.value=kept!.map;const {width,height}=kept!.map.image as {width:number,height:number},is=width/height,want=.74/2.34,w=Math.min(1,want/is),h=Math.min(1,is/want);near.value.set(.5-w/2,.5-h/2,w,h)
 }
 return {mesh,draw}
}
