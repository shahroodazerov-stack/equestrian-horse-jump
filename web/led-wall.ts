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
const hex=(n:number,k=1)=>'#'+new T.Color(n).multiplyScalar(k).getHexString()
// The clock is set from its figures on the card. Painted into the wall it cost the whole wall anew ten
// times a second, two megabytes each time, and every one of those pictures came late.
const figures='0123456789.:',cell=148,tall=176,above=150,edge=12,slots=8
const clockSize=178,clockFont=`900 ${clockSize}px 'Saira Variable','Barlow Condensed',Arial,sans-serif`
type Clock={map:T.CanvasTexture,ready:boolean}
let sheet:Clock|undefined
const typeThere=()=>{try{return document.fonts.check("900 40px 'Saira Variable'")}catch{return true}}
function clockSheet(){
 const ready=typeThere();if(sheet&&(sheet.ready||!ready))return sheet
 const map=sheet?.map??canvasTexture(cell*figures.length,tall,()=>{}),x=(map.image as HTMLCanvasElement).getContext('2d')!
 x.fillStyle='#000';x.fillRect(0,0,cell*figures.length,tall);x.fillStyle='#fff';x.font=clockFont;x.fontStretch='semi-expanded';x.textAlign='left'
 ;[...figures].forEach((f,i)=>x.fillText(f,i*cell+edge,above))
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.needsUpdate=true
 return sheet={map,ready}
}
export function ledWall(c:Course){
 const w=1280,h=436,stop=stops[c.circuit?.site??0]
 const map=canvasTexture(w,h,()=>{}),ctx=(map.image as HTMLCanvasElement).getContext('2d')!
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 // Live pictures beside the clock, once the first frame has been made.
 const live={feed:{value:null as T.Texture|null},on:{value:0},crop:{value:new T.Vector4(0,0,1,1)},gain:{value:1},clock:{value:null as T.Texture|null},slots:{value:Array.from({length:slots},()=>new T.Vector3())},squeeze:{value:1}}
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,live)
  shader.fragmentShader=`uniform sampler2D feed,clock;uniform float on,gain,squeeze;uniform vec4 crop;uniform vec3 slots[${slots}];
   // Where the figure begins, where its sheet has it, and how wide it is.
   vec3 withClock(vec3 c,vec2 uv,vec2 dx,vec2 dy){
    vec2 p=vec2(uv.x*1280.,436.*(1.-uv.y)-${280-above}.);if(p.y<0.||p.y>${tall}.)return c;
    for(int i=0;i<${slots};i++){vec3 s=slots[i];float x=p.x-s.x;if(x>=0.&&x<s.z){vec2 k=vec2(${1/(cell*figures.length)}/squeeze,${1/tall});return mix(c,vec3(1.),textureGrad(clock,vec2(s.y+x*k.x,1.-p.y*k.y),dx*vec2(1280.,436.)*k,dy*vec2(1280.,436.)*k).r);}}
    return c;
   }
`+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 lamps=vMapUv*vec2(1280.,436.)*.5,cell=fract(lamps)-.5;
   vec3 lit=texture2D(map,(floor(lamps)+.5)/(vec2(1280.,436.)*.5)).rgb,all_=texture2D(map,vMapUv).rgb;
   vec2 across=dFdx(vMapUv),up_=dFdy(vMapUv);all_=withClock(all_,vMapUv,across,up_);lit=withClock(lit,(floor(lamps)+.5)/(vec2(1280.,436.)*.5),vec2(0.),vec2(0.));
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
 let last='',but='',named=''
 // Puts the figures where fillText would, to the left of `right` and no wider than `most`. False: there is something else than figures.
 const setClock=(time:string,right:number,most:number)=>{
  const own=live.slots.value;for(const s of own)s.set(0,0,0)
  if(!time)return true
  if(time.length>slots||[...time].some(f=>!figures.includes(f)))return false
  live.clock.value=clockSheet().map
  ctx.font=clockFont;ctx.fontStretch='semi-expanded';ctx.textAlign='left'
  const full=ctx.measureText(time).width,k=live.squeeze.value=Math.min(1,most/full);let from=0
  ;[...time].forEach((f,i)=>{const to=ctx.measureText(time.slice(0,i+1)).width;own[i].set(right-(full-from)*k,(figures.indexOf(f)*cell+edge)/(cell*figures.length),(to-from)*k);from=to})
  return true
 }
 // The colour is that of the rider on the page, or in a prize-giving of the one who is called.
 const draw=(time:string,fault:string,name:string,number:string,worn?:string)=>{
  const own=typeof document==='undefined'?undefined:document.documentElement.style,colour=worn??(own?.getPropertyValue('--team')||hex(stop.trim)),key=[time,fault,name,number,live.on.value,colour].join('|')
  if(last===key)return
  const [team,bib,rider,horse]=name.split(/\s{2,}/),entry=/^[A-Z]{3}$/.test(team),final=time==='FINAL'
  const set=setClock(entry&&!final?time:'',w-30,660),rest=[fault,name,number,live.on.value,colour,set?'':time].join('|')
  last=key;if(rest===but){ctx.canvas.dataset.clock=time;return}
  but=rest;named=name;Object.assign(ctx.canvas.dataset,{clock:time,faults:fault})
  const left=560,dark='#0a0c12',letters=onColour(colour)
  const box=(x:number,y:number,W:number,H:number,fill:string)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,W,H)}
  const text=(s:string,x:number,y:number,size:number,fill:string,align:CanvasTextAlign='left',max=1200,weight=900,stretch:CanvasFontStretch='expanded')=>{
   ctx.font=`${weight} ${size}px 'Saira Variable','Barlow Condensed',Arial,sans-serif`;ctx.fontStretch=stretch;ctx.textAlign=align;ctx.fillStyle=fill;ctx.fillText(s,x,y,max)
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
  else{if(!set)text(time,w-30,280,clockSize,'#fff','right',660,900,'semi-expanded');box(left,h-112,180,112,faulty?'#d61f2c':'#fff');text(fault,left+90,h-24,fault.length>3?62:92,faulty?'#fff':dark,'center',164)}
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
