// The big screen beside the ring: a wall of full-colour LED cabinets fed
// by the same graphics desk as the television picture.
import {showName} from './arena/show-name'
import * as T from 'three'
import type {Course} from '../content/courses'
import {tr} from '../content/text'
import {identity} from './arena/identity'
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
const wide=1280,high=436
// The wall shows what the display of the ride shows, large enough to be read from the gate: a dark board in
// the paint of the show, and across it one pole with a stripe for every fence. It begins as bare wood.
// `rails`, one letter for each fence: b not jumped yet, p clear, n the rail is down and leaves a gap.
export type Wall={time:string,fault:string,name:string,number:string,rails?:string,live?:boolean}
const bright=(n:number)=>{const c=new T.Color(n);return .21*c.r+.72*c.g+.07*c.b}
export function paintWall(ctx:CanvasRenderingContext2D,site:number,{time,fault,name,number,rails='',live}:Wall){
 const {paint}=identity(site),dark=[paint[0],paint[2],paint[1]].find(n=>bright(n)<.3&&bright(n)>.012)??paint[0],board=hex(dark,Math.min(1,.03/bright(dark))),w=wide,h=high,rail=334,thick=30
 const box=(x:number,y:number,a:number,b:number,colour:string)=>{ctx.fillStyle=colour;ctx.fillRect(x,y,a,b)}
 const text=(s:string,x:number,y:number,size:number,align:CanvasTextAlign='left',max=1200,colour='#fff',weight=700)=>{
  ctx.font=weight+' '+size+'px '+face;ctx.textAlign=align;ctx.fillStyle=colour;ctx.fillText(s,x,y,max)
  return Math.min(max,ctx.measureText(s).width)
 }
 box(0,0,w,h,board);for(const y of [112,224])box(0,y,w,3,'#0003')
 const [team,bib,rider,horse]=name.split(/\s{2,}/),entry=/^[A-Z]{3}$/.test(team),place=time==='FINAL',show=showName(site),line=number.replace(/\s+/g,' ')
 // The pole, with its light above and its shade below. Where a rail is down it is dark.
 const pole=()=>{
  const all=rails||'p'.repeat(13),at=(i:number)=>Math.round(i*w/all.length)
  box(0,rail+thick,w,5,'#0004');box(0,rail,w,thick,'#c39b63')
  for(const [i,q] of [...all].entries())if(q!=='b')box(at(i),rail,at(i+1)-at(i),thick,q==='n'?board:hex(paint[i%2]))
  box(0,rail,w,7,'#ffffff38');box(0,rail+19,w,11,'#0000003c')
  for(const [i,q] of [...all].entries())if(q==='n'){box(at(i),rail,at(i+1)-at(i),thick,board);box(at(i),rail,at(i+1)-at(i),thick,'#0000008c')}
 }
 // Figures of one width from the right, so that the clock stands still while it runs.
 const clock=(s:string,x:number,y:number,size:number)=>{
  ctx.font='700 '+size+'px '+face;ctx.textAlign='center';ctx.fillStyle='#fff';const cell=ctx.measureText('0').width,dot=ctx.measureText('.').width
  for(const q of [...s].reverse()){const a=/\d/.test(q)?cell:dot;ctx.fillText(q,x-a/2,y);x-=a}
 }
 if(!entry){text(name.replace(/\s+/g,' '),w/2,226,150,'center',1180);pole();text([show.place,show.show].filter(Boolean).join('   '),44,418,46,'left',760);text(line,w-44,418,46,'right',420);return}
 const who=rider??bib,flat=(x:number,y:number,k:number)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);flag(ctx,team);ctx.restore()}
 if(live)box(0,0,626,rail,'#000')
 else{flat(44,46,1.86);text(team+(rider?'  '+bib:''),176,110,76);text(who,44,226,104,'left',560);if(horse)text(horse,44,300,62,'left',560,'#ffffffb8',600)}
 // The time is what the stand looks at, and under it what the round has cost.
 const lost=!place&&!fault.includes('%')&&parseFloat(fault)>0
 if(place)text(fault,w-60,286,300,'right',560)
 else{
  clock(time,w-44,166,time.length>5?168:184)
  ctx.font='700 120px '+face;const x=680,much=ctx.measureText(fault).width
  if(lost)box(x-16,204,much+32,112,hex(paint.find(n=>bright(n)>.5)??0xffffff))
  text(fault,x,303,120,'left',380,lost?board:'#fff')
  if(!fault.includes('%'))text(tr`faults`,x+much+(lost?38:22),303,60,'left',240,'#ffffffb8',600)
 }
 pole()
 if(!live)text([show.place,show.show].filter(Boolean).join('   '),44,421,46,'left',760)
 else{
  flat(44,381,.92);const name_=text(who,118,421,50,'left',horse?440:700);if(horse)text(horse,118+name_+24,421,44,'left',300,'#ffffffb8',600)
 }
 text(line,w-44,421,48,'right',380)
}
export function ledWall(c:Course){
 const map=canvasTexture(wide,high,()=>{}),ctx=(map.image as HTMLCanvasElement).getContext('2d')!
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 // Live pictures beside the clock, once the first frame has been made.
 const live={feed:{value:null as T.Texture|null},on:{value:0},crop:{value:new T.Vector2(1,1)},gain:{value:1}}
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,live)
  shader.fragmentShader='uniform sampler2D feed;uniform float on,gain;uniform vec2 crop;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 lamps=vMapUv*vec2(1280.,436.)*.5,cell=fract(lamps)-.5;
   vec3 lit=texture2D(map,(floor(lamps)+.5)/(vec2(1280.,436.)*.5)).rgb,all_=texture2D(map,vMapUv).rgb;
   vec2 shot=(vMapUv-vec2(.0,.2339))/vec2(.489,.7661);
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
 const draw=(time:string,fault:string,name:string,number:string,rails='')=>{
  const key=[time,fault,name,number,rails,live.on.value].join('|')
  if(last===key)return
  const rest=[fault,name,number,rails,live.on.value].join('|'),now=performance.now()
  if(time!==shown){shown=time;moved=now}
  if(rest===but&&now-moved<50&&now-at<100)return
  last=key;but=rest;at=now;Object.assign(ctx.canvas.dataset,{clock:time,faults:fault})
  paintWall(ctx,c.circuit?.site??0,{time,fault,name,number,rails,live:!!live.on.value});map.needsUpdate=true
 }
 // Called on the mesh that carries the wall.
 const tune=(o:T.Object3D)=>{o.onBeforeRender=(_r,scene)=>{
  const t=scene.userData.feed as T.Texture|undefined;if(!t)return
  const a=(t.image as {width:number,height:number}).width/(t.image as {width:number,height:number}).height/(626/334);live.feed.value=t;live.on.value=1;live.crop.value.set(Math.min(1,1/a),Math.min(1,a));live.gain.value=(scene.userData.exposure as number|undefined)??1
 }}
 return {mat,draw,tune}
}
