// The big screen beside the ring: a wall of full-colour LED cabinets fed
// by the same graphics desk as the television picture.
import {showName} from './arena/show-name'
import * as T from 'three'
import type {Course} from '../content/courses'
import {stops} from '../content/circuit'
import {canvasTexture} from './mesh'
import {flag} from './flags'

export const face="'Barlow Condensed','Arial Narrow',Arial,sans-serif"
// Canvas text falls back in silence, so ask for the type before drawing.
// Besley is on the painted boards of the arenas alone, so no style sheet brings it.
let painted=false
const letters=["600 40px 'Barlow Condensed'","700 40px 'Barlow Condensed'",'600 40px Besley',"800 40px 'Archivo Variable'"]
export const loadType=()=>{
 if(typeof document==='undefined'||!document.fonts)return Promise.resolve()
 if(!painted){painted=true;document.fonts.add(new FontFace('Besley',`url(${new URL('./arena/besley.woff2',import.meta.url).href})`,{weight:'400 900'}))}
 return Promise.all(letters.map(f=>document.fonts.load(f,'Aa0').catch(()=>[]))).then(()=>{},()=>{})
}
const hex=(n:number,k=1)=>'#'+new T.Color(n).multiplyScalar(k).getHexString()
export function ledWall(c:Course){
 const w=1280,h=436,stop=stops[c.circuit?.site??0]
 const map=canvasTexture(w,h,()=>{}),ctx=(map.image as HTMLCanvasElement).getContext('2d')!
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 // Live pictures beside the clock, once the first frame has been made.
 const live={feed:{value:null as T.Texture|null},on:{value:0},crop:{value:new T.Vector2(1,1)},gain:{value:1}}
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,live)
  shader.fragmentShader='uniform sampler2D feed;uniform float on,gain;uniform vec2 crop;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 lamps=vMapUv*vec2(1280.,436.)*.5,cell=fract(lamps)-.5;
   vec3 lit=texture2D(map,(floor(lamps)+.5)/(vec2(1280.,436.)*.5)).rgb,all_=texture2D(map,vMapUv).rgb;
   vec2 shot=(vMapUv-vec2(.0,.1927))/vec2(.489,.8073);
   if(on>.5&&shot.x>0.&&shot.x<1.&&shot.y>0.&&shot.y<1.){vec3 v=max(vec3(0.),texture2D(feed,(shot-.5)*crop+.5).rgb)*gain;v=v*(1.+v*.12)/(v+.62);all_=clamp(mix(vec3(dot(v,vec3(.3,.6,.1))),v,1.16),0.,1.);lit=all_;}
   // Separate diodes close to the wall. From the rail they run together.
   float near_=1.-smoothstep(.22,.6,max(fwidth(lamps.x),fwidth(lamps.y)));
   float diode=smoothstep(.46,.30,length(cell))*1.55;
   vec2 tile=abs(fract(vMapUv*vec2(16.,5.5))-.5);
   float seam=1.-.10*smoothstep(.493,.499,max(tile.x,tile.y));
   // The black face still returns a little of the day.
   diffuseColor.rgb*=mix(all_,lit*diode,near_)*seam*.94+.018;`)
 }
 mat.customProgramCacheKey=()=>'led-wall'
 // Painting the wall and sending it to the card takes as long as the whole horse.
 // While only the clock runs it is painted ten times a second. A clock that
 // stands still is painted at once, so the last time is always the right one.
 let last='',but='',at=0,shown='',moved=0
 const draw=(time:string,fault:string,name:string,number:string)=>{
  const key=[time,fault,name,number,live.on.value].join('|')
  if(last===key)return
  const rest=[fault,name,number,live.on.value].join('|'),now=performance.now()
  if(time!==shown){shown=time;moved=now}
  if(rest===but&&now-moved<50&&now-at<100)return
  last=key;but=rest;at=now;Object.assign(ctx.canvas.dataset,{clock:time,faults:fault})
  const [team,bib,rider,horse]=name.split(/\s{2,}/),entry=/^[A-Z]{3}$/.test(team),final=time==='FINAL'
  const back=ctx.createLinearGradient(0,0,w,h)
  back.addColorStop(0,hex(stop.trim,.16));back.addColorStop(.55,'#05080f');back.addColorStop(1,hex(stop.trim,.34))
  ctx.fillStyle=back;ctx.fillRect(0,0,w,h)
  // One broad slanted band, the way sports graphics carry the house colour.
  ctx.fillStyle=hex(stop.trim,.9);ctx.beginPath();ctx.moveTo(0,358);ctx.lineTo(w,358);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill()
  ctx.fillStyle=hex(stop.gold);ctx.fillRect(0,352,w,6)
  const text=(s:string,x:number,y:number,size:number,colour:string,align:CanvasTextAlign='left',max=1200,weight=700)=>{
   ctx.font=weight+' '+size+'px '+face;ctx.textAlign=align;ctx.fillStyle=colour;ctx.fillText(s,x,y,max)
   return Math.min(max,ctx.measureText(s).width)
  }
  const show=showName(c.circuit?.site??0);text([show.place,show.show].filter(Boolean).join('   '),44,412,48,'#ffffff','left',760)
  text(number.replace(/\s+/g,' ').toUpperCase(),w-44,412,48,'#ffffff','right',420)
  if(!entry){text(name.replace(/\s+/g,' ').toUpperCase(),w/2,220,150,'#ffffff','center',1180);map.needsUpdate=true;return}
  if(live.on.value){
   ctx.fillStyle=hex(stop.trim,.9);ctx.fillRect(0,358,w,h-358);ctx.fillStyle='#000';ctx.fillRect(0,0,626,352)
   const pair=rider??bib;ctx.save();ctx.translate(30,370);ctx.scale(.86,.86);flag(ctx,team);ctx.restore()
   text(team+'  '+pair.toUpperCase(),120,414,52,'#ffffff','left',640);text(number.replace(/\s+/g,' ').toUpperCase(),w-44,412,48,'#ffffff','right',420)
   ctx.fillStyle='#c4161c';ctx.fillRect(654,284,92,44);text('LIVE',700,320,38,'#ffffff','center');if(horse)text(horse.toUpperCase(),764,321,44,'#b9c6d8','left',250,600)
  }else{
  ctx.save();ctx.translate(44,40);ctx.scale(1.86,1.86);flag(ctx,team);ctx.restore()
  const after=176+text(team,176,104,76,'#ffffff')+26;if(rider)text(bib,after,104,76,hex(stop.gold))
  const who=rider??bib
  text(who.toUpperCase(),44,212,104,'#ffffff','left',560)
  if(horse)text(horse.toUpperCase(),44,300,70,'#b9c6d8','left',560,600)
  }
  const faulty=!final&&parseFloat(fault)>0&&!fault.includes('%')
  ctx.fillStyle=faulty?'#c4161c':'#ffffff1c';ctx.fillRect(1046,40,190,272)
  text(final?'PLACE':fault.includes('%')?'SCORE':'FAULTS',1141,92,42,faulty?'#ffffff':'#b9c6d8','center',176)
  text(fault,1141,252,fault.length>3?92:166,'#ffffff','center',176)
  text(final?'RESULT':'TIME',1010,92,42,'#b9c6d8','right')
  text(time,1010,252,final?130:172,'#ffffff','right',fault?370:560)
  map.needsUpdate=true
 }
 // Called on the mesh that carries the wall.
 const tune=(o:T.Object3D)=>{o.onBeforeRender=(_r,scene)=>{
  const t=scene.userData.feed as T.Texture|undefined;if(!t)return
  const a=(t.image as {width:number,height:number}).width/(t.image as {width:number,height:number}).height/(626/352);live.feed.value=t;live.on.value=1;live.crop.value.set(Math.min(1,1/a),Math.min(1,a));live.gain.value=(scene.userData.exposure as number|undefined)??1
 }}
 return {mat,draw,tune}
}
