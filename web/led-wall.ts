// The big screen beside the ring: a wall of full-colour LED cabinets fed
// by the same graphics desk as the television picture. At the left it has what nobody sees from the saddle, the
// face of the rider (show/wall.ts), and beside it the name, the time and the faults.
import {showName} from './arena/show-name'
import * as T from 'three'
import type {Course} from '../content/courses'
import {stops} from '../content/circuit'
import {canvasTexture} from './mesh'
import {flag} from './flags'
import {onColour} from './interface/team'

export const face="'Barlow Condensed','Arial Narrow',Arial,sans-serif"
// Canvas text falls back in silence, so ask for the type before drawing.
// Besley is on the painted boards of the arenas alone, so no style sheet brings it.
let painted=false
const letters=["600 40px 'Barlow Condensed'","700 40px 'Barlow Condensed'",'600 40px Besley',"800 40px 'Archivo Variable'","900 40px 'Saira Variable'"]
export const loadType=()=>{
 if(typeof document==='undefined'||!document.fonts)return Promise.resolve()
 if(!painted){painted=true;document.fonts.add(new FontFace('Besley',`url(${new URL('./arena/besley.woff2',import.meta.url).href})`,{weight:'400 900'}))}
 return Promise.all(letters.map(f=>document.fonts.load(f,'Aa0').catch(()=>[]))).then(()=>{},()=>{})
}
// The running clock is not painted: its numerals stand side by side in a picture of their own that goes to the card once, and
// the screen looks up which of them is where. Sending the whole wall for a tenth of a second took as long as the horse.
const NUMERALS='0123456789:.',CLOCK={size:178,right:1250,base:280,most:660,above:150,below:40,cell:150,pad:10,places:8},DARK='#0a0c12'
const typed=(ctx:CanvasRenderingContext2D,size:number,weight=900,stretch:CanvasFontStretch='expanded')=>{ctx.font=`${weight} ${size}px 'Saira Variable','Barlow Condensed',Arial,sans-serif`;ctx.fontStretch=stretch}
export function numerals(){
 const {size,above,below,cell,pad,places}=CLOCK,w=cell*NUMERALS.length,h=above+below,map=canvasTexture(w,h,()=>{}),ctx=(map.image as HTMLCanvasElement).getContext('2d')!
 const at=Array.from({length:places},()=>new T.Vector3()),count={value:0},squeeze={value:1};let ready=false,painted=false
 // Once, and once more when the letters have come.
 const paint=()=>{
  if(ready)return;ready=typeof document==='undefined'||!document.fonts||document.fonts.check(`900 ${size}px 'Saira Variable'`)
  if(painted&&!ready)return;painted=true;typed(ctx,size,900,'semi-expanded')
  ctx.fillStyle=DARK;ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff';ctx.textAlign='left';[...NUMERALS].forEach((n,i)=>ctx.fillText(n,i*cell+pad,above));map.needsUpdate=true
 }
 // Where each of them starts, how wide it is and which it is. False when this is no time.
 const show=(time:string)=>{
  count.value=0;if(!time||time.length>places||[...time].some(n=>!NUMERALS.includes(n)))return false
  paint();typed(ctx,size,900,'semi-expanded')
  const wide=(t:string)=>ctx.measureText(t).width,whole=wide(time),k=Math.min(1,CLOCK.most/(whole||1)),left=CLOCK.right-whole*k;squeeze.value=k;count.value=time.length
  ;[...time].forEach((n,i)=>{const own=wide(n);at[i].set(left+(wide(time.slice(0,i+1))-own)*k,own,NUMERALS.indexOf(n))});return true
 }
 const glsl=`uniform sampler2D numerals;uniform vec3 numeral[${places}];uniform int numeralCount;uniform float squeeze;
vec3 wall(sampler2D map,vec2 uv,vec2 gx,vec2 gy){
 vec2 p=vec2(uv.x*1280.,(1.-uv.y)*436.);
 if(p.y>${CLOCK.base-above}.&&p.y<${CLOCK.base+below}.&&p.x<${CLOCK.right}.)for(int i=0;i<numeralCount;i++){
  float x=(p.x-numeral[i].x)/squeeze;
  if(x>=0.&&x<numeral[i].y){vec2 k=vec2(1280./squeeze/${w}.,436./${h}.);return textureGrad(numerals,vec2((numeral[i].z*${cell}.+${pad}.+x)/${w}.,1.-(p.y-${CLOCK.base-above}.)/${h}.),gx*k,gy*k).rgb;}
 }
 return textureGrad(map,uv,gx,gy).rgb;
}
`
 return {uniforms:{numerals:{value:map},numeral:{value:at},numeralCount:count,squeeze},glsl,show,set:()=>ready}
}
const hex=(n:number,k=1)=>'#'+new T.Color(n).multiplyScalar(k).getHexString()
export function ledWall(c:Course){
 const w=1280,h=436,stop=stops[c.circuit?.site??0]
 const map=canvasTexture(w,h,()=>{}),ctx=(map.image as HTMLCanvasElement).getContext('2d')!
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide}),clock=numerals()
 // Live pictures beside the clock, once the first frame has been made.
 const live={feed:{value:null as T.Texture|null},on:{value:0},crop:{value:new T.Vector4(0,0,1,1)},gain:{value:1}}
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,live,clock.uniforms)
  shader.fragmentShader='uniform sampler2D feed;uniform float on,gain;uniform vec4 crop;\n'+clock.glsl+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 lamps=vMapUv*vec2(1280.,436.)*.5,cell=fract(lamps)-.5;
   vec3 lit=wall(map,(floor(lamps)+.5)/(vec2(1280.,436.)*.5),vec2(0.),vec2(0.)),all_=wall(map,vMapUv,dFdx(vMapUv),dFdy(vMapUv));
   vec2 shot=vMapUv/vec2(.4375,1.);
   if(on>.5&&shot.x<1.){vec3 v=max(vec3(0.),texture2D(feed,crop.xy+shot*crop.zw).rgb);v=on>1.5?pow(v,vec3(2.2)):v*gain*(1.+v*gain*.12)/(v*gain+.62);all_=clamp(mix(vec3(dot(v,vec3(.3,.6,.1))),v,1.16),0.,1.);lit=all_;}
   // Separate diodes close to the wall. From the rail they run together.
   float near_=1.-smoothstep(.22,.6,max(fwidth(lamps.x),fwidth(lamps.y)));
   float diode=smoothstep(.46,.30,length(cell))*1.55;
   vec2 tile=abs(fract(vMapUv*vec2(16.,5.5))-.5);
   float seam=1.-.10*smoothstep(.493,.499,max(tile.x,tile.y));
   // The black face still returns a little of the day.
   diffuseColor.rgb*=mix(all_,lit*diode,near_)*seam*.94+.018;`)
 }
 mat.customProgramCacheKey=()=>'led-wall'
 // Painting the wall and sending it to the card takes as long as the whole horse, so that is done when a name, a fault or
 // the picture beside it changes. The clock runs by itself.
 let last='',but='',named=''
 // The colour is that of the rider on the page, or in a prize-giving of the one who is called.
 const draw=(time:string,fault:string,name:string,number:string,worn?:string)=>{
  const own=typeof document==='undefined'?undefined:document.documentElement.style,colour=worn??(own?.getPropertyValue('--team')||hex(stop.trim)),key=[time,fault,name,number,live.on.value,colour].join('|')
  if(last===key)return
  const rest=[fault,name,number,live.on.value,colour].join('|'),[team,bib,rider,horse]=name.split(/\s{2,}/),entry=/^[A-Z]{3}$/.test(team),runs=clock.show(entry?time:'')
  last=key;named=name;Object.assign(ctx.canvas.dataset,{clock:time,faults:fault})
  // What was painted before the letters had come is painted again with them.
  const what=rest+clock.set();if(runs&&what===but)return
  but=runs?what:''
  const final=time==='FINAL'
  const left=560,dark=DARK,letters=onColour(colour)
  const box=(x:number,y:number,W:number,H:number,fill:string)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,W,H)}
  const text=(s:string,x:number,y:number,size:number,fill:string,align:CanvasTextAlign='left',max=1200,weight=900,stretch:CanvasFontStretch='expanded')=>{
   typed(ctx,size,weight,stretch);ctx.textAlign=align;ctx.fillStyle=fill;ctx.fillText(s,x,y,max)
  }
  box(0,0,w,h,dark)
  const note=number.replace(/\s+/g,' ').toUpperCase()
  if(!entry){text(name.replace(/\s+/g,' ').toUpperCase(),w/2,250,140,'#fff','center',1180);text(note,w/2,390,60,'#fff','center',1180,700,'normal');map.needsUpdate=true;return}
  const who=rider??bib,family=who.split(' ').slice(1).join(' ')||who
  // Until the first picture has been made the number on the saddle cloth has its place.
  if(!live.on.value){box(0,0,left,h,'#fff');text(rider?bib:fault,left/2,300,rider?210:300,dark,'center',480)}
  box(left,0,w-left,112,colour)
  ctx.save();ctx.translate(left+32,28);ctx.scale(.95,.95);flag(ctx,team);ctx.restore()
  text(family.toUpperCase(),left+138,81,66,letters,'left',w-left-170)
  const faulty=!final&&parseFloat(fault)>0&&!fault.includes('%')
  // At a prize-giving there is no clock: the place is the large thing.
  if(final)text(fault.toUpperCase(),left+32,280,190,'#fff','left',660)
  else{if(!runs)text(time,CLOCK.right,CLOCK.base,CLOCK.size,'#fff','right',CLOCK.most,900,'semi-expanded');box(left,h-112,180,112,faulty?'#d61f2c':'#fff');text(fault,left+90,h-24,fault.length>3?62:92,faulty?'#fff':dark,'center',164)}
  box(left+(final?0:180),h-112,w-left-(final?0:180),112,'#171b24');text(note,w-32,h-36,58,'#fff','right',480,700,'normal')
  map.needsUpdate=true
 }
 // Called on the mesh that carries the wall.
 const tune=(o:T.Object3D)=>{o.onBeforeRender=(_r,scene)=>{
  // The face belongs to the name beside it, and it comes as it was on television. Of whoever has none yet the
  // wall shows what is filmed, the middle of it.
  const kept=scene.userData.kept as {who:string,map:T.Texture}|undefined,face=kept&&named.includes(kept.who)?kept:undefined
  const t=face?.map??scene.userData.feed as T.Texture|undefined;if(!t)return
  const {width,height}=t.image as {width:number,height:number},part=(560/436)/(width/height),H=face?1:Math.min(1,1/part),W=face?1:H*part
  live.feed.value=t;live.on.value=face?2:1;live.crop.value.set(.5-W/2,.5-H/2,W,H);live.gain.value=(scene.userData.exposure as number|undefined)??1
 }}
 return {mat,draw,tune}
}
