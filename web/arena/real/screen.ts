// The screens of a hall: the ring on film, the face of the rider at the side, a name along the foot and the clock in
// a corner. Drawn once for each rider. The clock is six numbers for the card, which takes its figures from a row that
// was painted with the rest, so that nothing is painted and sent while somebody rides.
//
//   return {screens:[{x,y,z,yaw,w,h}],board:hallScreen({look:{...}})}
import {Face} from '../joinery'
import {laced,printed} from './laced'
import {paint} from '../surfaces'
import type {Works} from './works'
import * as T from 'three'
import {canvasTexture} from '../../mesh'
import {flag} from '../../flags'
import {onColour} from '../../interface/team'

const {PI,max,round,sin}=Math

export type Look={
 // The picture on the screen, width by height.
 aspect:number
 // How much of the width the face takes, at the left. 0 leaves it out.
 side:number
 dark:string,colour:string
 // How much brighter it is than what it shows. A wall of light in a dark hall burns out in every photo of it.
 bright?:number
 // What stands in the place of a face while there is none, and under the name of the class: w by h pixels.
 crest:(c:CanvasRenderingContext2D,w:number,h:number)=>void
 title:string
 // The picture is a disc: faults and time in a band across its head, the name in one across its foot.
 round?:boolean
}
const H=576,row=72,glyphs='0123456789.:-'
const face="'Saira Variable','Barlow Condensed',Arial,sans-serif"
export function hallScreen(q:Look){
 const W=Math.round(H*q.aspect),left=Math.round(W*q.side),cell=48
 const map=canvasTexture(W,H+row,()=>{}),ctx=(map.image as HTMLCanvasElement).getContext('2d')!
 const box=(x:number,y:number,w:number,h:number,fill:string)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
 const text=(s:string,x:number,y:number,size:number,o:{fill?:string,align?:CanvasTextAlign,max?:number,weight?:number,stretch?:CanvasFontStretch}={})=>{ctx.font=`${o.weight??700} ${size}px ${face}`;ctx.fontStretch=o.stretch??'normal';ctx.textAlign=o.align??'left';ctx.fillStyle=o.fill??'#fff';ctx.fillText(s,x,y,o.max)}
 // Where the clock stands, in shares of the picture: from its left end, its foot, its width and its height.
 const clock={x:W-244,y:18,w:226,h:74},hand=q.round?[W*.425,H*.835,W*.055,H*.092] as const:[clock.x+86,H-clock.y-clock.h+10,(clock.w-96)/6,clock.h-20] as const
 const u={feed:{value:null as T.Texture|null},who_:{value:null as T.Texture|null},live_:{value:new T.Vector4(0,0,1,1)},near_:{value:new T.Vector4(0,0,1,1)},has_:{value:new T.Vector4(0,0,1,0)},
  time_:{value:new Float32Array(6).fill(-1)},part_:{value:new T.Vector4(left/W,W,H,H/(H+row))},hand_:{value:new T.Vector4(...hand)}}
 const mat=new T.MeshBasicMaterial({map,side:T.FrontSide,fog:false})
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,u)
  sh.fragmentShader='uniform sampler2D feed,who_;uniform vec4 live_,near_,has_,part_,hand_;uniform float time_[6];\nvec3 film_(vec3 v,float g){v=max(v,vec3(0.))*g;v=v*(1.+v*.12)/(v+.62);return clamp(mix(vec3(dot(v,vec3(.3,.6,.1))),v,1.16),0.,1.);}\n'+sh.fragmentShader.replace('#include <map_fragment>',`
   vec2 px_=part_.yz*.5,grid_=vMapUv*px_,cell_=fract(grid_)-.5;float close_=1.-smoothstep(.22,.6,max(fwidth(grid_.x),fwidth(grid_.y)));
   vec2 p_=mix(vMapUv,(floor(grid_)+.5)/px_,step(.01,close_));
   vec4 card_=texture2D(map,vec2(p_.x,1.-(1.-p_.y)*part_.w));vec3 all_=card_.rgb,under_=vec3(.02,.022,.03);
   if(p_.x<part_.x){if(has_.y>.5)under_=pow(texture2D(who_,near_.xy+vec2(p_.x/part_.x,p_.y)*near_.zw).rgb,vec3(2.2));}
   else if(has_.x>.5)under_=film_(texture2D(feed,live_.xy+vec2((p_.x-part_.x)/(1.-part_.x),p_.y)*live_.zw).rgb,has_.z);
   all_=mix(under_,all_/max(card_.a,.004),card_.a);
   // The figures of the clock, from the row under the picture.
   vec2 at_=(p_*part_.yz-hand_.xy)/hand_.zw;
   if(has_.w>.5&&at_.x>0.&&at_.x<6.&&at_.y>.05&&at_.y<.97){
    int i_=int(at_.x);float n_=i_==0?time_[0]:i_==1?time_[1]:i_==2?time_[2]:i_==3?time_[3]:i_==4?time_[4]:time_[5];
    if(n_>=0.){float f_=texture2D(map,vec2((n_+fract(at_.x))*${cell.toFixed(1)}/part_.y,at_.y*(1.-part_.w))).r;all_=mix(all_,vec3(1.),f_);}
   }
   vec2 tile_=abs(fract(p_*part_.yz/72.)-.5);
   diffuseColor.rgb=all_*mix(1.,1.6*smoothstep(.47,.27,length(cell_)),close_)*(1.-.10*smoothstep(.492,.499,max(tile_.x,tile_.y)))+.004;${q.bright?`all_=diffuseColor.rgb*${q.bright.toFixed(2)};diffuseColor.rgb=all_/(1.+.18*dot(all_,vec3(.33)));`:''}`)
 }
 mat.customProgramCacheKey=()=>'hall-screen'+(q.bright??'');mat.userData.emitter=true
 const figures=()=>{box(0,H,W,row,'#000');for(let i=0;i<glyphs.length;i++)text(glyphs[i],(i+.5)*cell,H+row*.80,row*.92,{align:'center',weight:700,stretch:'condensed'})}
 const band=(y:number,h:number)=>{box(0,y,W,h,'#1b468f');box(0,y?y:h-5,W,5,'#4f86d8')}
 const crest=(y0:number,h:number)=>{ctx.save();ctx.beginPath();ctx.rect(0,y0,left,h);ctx.clip();ctx.translate(0,y0);box(0,0,left,h,q.dark);q.crest(ctx,left,h);ctx.restore()}
 let last='',named=''
 // Nobody is in the ring: what is filmed, and the name of the class at the foot.
 const idle=(line:string,note:string)=>{
  ctx.clearRect(0,0,W,H);if(q.round){band(H*.80,H*.20);text(line,W/2,H*.875,40,{align:'center',max:W*.56,weight:700});if(note)text(note,W/2,H*.94,24,{align:'center',max:W*.36,weight:500});figures();map.needsUpdate=true;return}
  if(left)crest(0,H);const x=left+22
  box(x,H-104,W-x-22,76,'rgba(12,12,16,.88)');box(x,H-104,10,76,q.colour);text(line.toUpperCase(),x+28,H-52,42,{max:W-x-300,weight:700});if(note)text(note.toUpperCase(),W-40,H-52,30,{align:'right',max:240,weight:500})
  figures();map.needsUpdate=true
 }
 idle(q.title,'')
 const draw=(time:string,fault:string,name:string,number:string,worn?:string)=>{
  const [team,bib,rider,horse]=name.split(/\s{2,}/),entry=/^[A-Z]{3}$/.test(team),final=time==='FINAL',own=typeof document==='undefined'?undefined:document.documentElement.style,colour=worn??(own?.getPropertyValue('--team')||q.colour)
  const shown=entry&&!final;u.has_.value.w=shown?1:0
  if(shown){const s=time.slice(-6).padStart(6);for(let i=0;i<6;i++)u.time_.value[i]=glyphs.indexOf(s[i])}
  const key=[fault,name,number,colour,final,u.has_.value.y].join('|');if(last===key)return
  last=key;named=name;Object.assign(ctx.canvas.dataset,{clock:time,faults:fault})
  const note=number.replace(/\s+/g,' ')
  if(!entry){idle(name.replace(/\s+/g,' '),note);return}
  ctx.clearRect(0,0,W,H)
  if(q.round){
   if(shown){band(0,H*.19);box(0,0,W*.40,H*.19-5,'#e9ecef');text(fault,W*.375,H*.155,64,{align:'right',max:W*.16,weight:700,fill:parseFloat(fault)>0&&!fault.includes('%')?'#b81f28':'#14161b'})}
   band(H*.80,H*.20);text((rider??bib).trim(),W/2,H*.862,36,{align:'center',max:W*.60,weight:700});text((horse??note),W/2,H*.914,26,{align:'center',max:W*.48,weight:500});ctx.save();ctx.translate(W/2-22,H*.932);ctx.scale(.42,.42);flag(ctx,team);ctx.restore();figures();map.needsUpdate=true;return
  }
  const who=(rider??bib).trim(),[first,...more]=who.split(' '),family=more.join(' ')||first,short=more.length?first[0]+'. '+family:family,x=left+22
  if(left){
   if(!u.has_.value.y)crest(0,H*.62)
   box(0,H*.62,left,H*.115,'#14151c');text(short.toUpperCase(),left/2,H*.70,34,{align:'center',max:left-16,weight:800})
   box(0,H*.735,left,H*.265,colour);text(final?fault.toUpperCase():rider?'#'+bib.replace(/^#/,''):fault,left/2,H*.905,76,{align:'center',max:left-24,weight:800,fill:onColour(colour)})
  }
  box(x,H-104,W-x-22,76,'rgba(12,12,16,.90)');ctx.save();ctx.translate(x+16,H-86);ctx.scale(.62,.62);flag(ctx,team);ctx.restore()
  text(who.toUpperCase(),x+92,H-52,40,{max:W-x-380,weight:800});text((horse??note).toUpperCase(),W-40,H-52,30,{align:'right',max:250,weight:500})
  if(shown){const {x:X,y:Y,w,h}=clock,bad=parseFloat(fault)>0&&!fault.includes('%');box(X,Y,w,h,'rgba(12,12,16,.90)');box(X,Y,78,h,bad?'#d4202a':'rgba(255,255,255,.16)');text(fault,X+39,Y+h*.74,54,{align:'center',max:66,weight:800})}
  figures();map.needsUpdate=true
 }
 // Called on the mesh that carries the screen: the newest film, cut to the field it has.
 const cut=(t:T.Texture,want:number,to:T.Vector4)=>{const {width,height}=t.image as {width:number,height:number},is=width/height,w=Math.min(1,want/is),h=Math.min(1,is/want);to.set(.5-w/2,.5-h/2,w,h)}
 const tune=(o:T.Object3D)=>{o.onBeforeRender=(_r,scene)=>{
  const t=scene.userData.feed as T.Texture|undefined,kept=scene.userData.kept as {who:string,map:T.Texture}|undefined,seen=left&&kept&&named.includes(kept.who)?kept.map:undefined
  u.has_.value.x=t?1:0;u.has_.value.y=seen?1:0;u.has_.value.z=(scene.userData.exposure as number|undefined)??1
  if(t){u.feed.value=t;cut(t,(W-left)/H,u.live_.value)}if(seen){u.who_.value=seen;cut(seen,left/H,u.near_.value)}
 }}
 return {mat,draw,tune}
}
// A wall of diodes as it is hired for a week: a frame dressed in cloth of the colours of the show, on trusses with
// a block of concrete behind it. Returns the place of the picture, for the `screens` of a stage.
export type Wall={x:number,z:number,yaw:number,w:number,h:number,y:number,
 // Cloth round the picture: how wide at the sides, over and under it, and its colours.
 side?:number,over?:number,under?:number,cloth?:number,foot?:number,
 // A name that runs up the cloth on both sides of the picture.
 upright?:number[],
 // What is printed on the cloth under the picture. It goes over the creases with it.
 sill?:number[],
 // Something printed on the cloth: [u from, u to, v from, v to, picture].
 signs?:readonly (readonly [number,number,number,number,number[]])[]}
export function screen(k:Works,p:Wall){
 const {b,low}=k,q=new Face(b,p.x,0,p.z,p.yaw),K=paint('steel',0x1c1e20),Z=paint('zinc',0x9ca2a4),w=p.w/2,h=p.h/2,s=p.side??.12,o=p.over??.12,u=p.under??.12,C=paint('canvas',p.cloth??0x1c1e20),y=p.y,D=p.cloth===undefined||s<.4?.5:1.45
 q.box(K,-w-.05,w+.05,y-h-.05,y+h+.05,-.6,-.02,'')
 if(p.cloth!==undefined){
  const cloth=(f:Face,m:T.Material,u0:number,u1:number,v0:number,v1:number,out:number)=>laced(f,m,u0,u1,v0,v1,out,{low})
  cloth(q,C,-w-s,-w,y-h-u,y+h+o,.05);cloth(q,C,w,w+s,y-h-u,y+h+o,.05);cloth(q,C,-w,w,y+h,y+h+o,.05);cloth(q,p.foot===undefined?C:paint('canvas',p.foot),-w,w,y-h-u,y-h,.05);if(p.sill)printed(k.print,q,-w,w,y-h-u,y-h,.059,p.sill,{low})
  // The sides have a black lining: with the sun beyond them the frame inside stood on the cloth as a shadow with steps.
  const shut=paint('fibre',p.cloth)
  // Round the corner it goes on to the back of the frame. A tube shows along every edge, and the reveal round the picture is black.
  for(const g of [1,-1]){const f=q.turned(g*(w+s),0,.05-D/2,g*PI/2);laced(f,shut,-D/2,D/2,y-h-u,y+h+o,0,{low,slack:1.6});b.pipe(C,[q.at(g*(w+s-.02),y-h-u,.03),q.at(g*(w+s-.02),y+h+o,.03)],.034,low?4:7);q.box(K,g>0?w-.004:-w-.03,g>0?w+.03:-w+.004,y-h,y+h,-.05,.058,'k')}
  b.pipe(C,[q.at(-w-s,y+h+o-.02,.03),q.at(w+s,y+h+o-.02,.03)],.034,low?4:7);q.box(shut,-w-s,w+s,y+h+o-.05,y+h+o,.04-D,.03,'b');q.box(K,-w,w,y+h-.004,y+h+.03,-.05,.058,'k');q.box(K,-w,w,y-h-.03,y-h+.004,-.05,.058,'k')
  if(!low&&D>1){for(let i=0;i<=6;i++)for(const g of [1,-1]){const v=y-h-u+.12+(2*h+u+o-.24)*i/6;q.box(Z,g*(w+s)-.012,g*(w+s)+.012,v-.02,v+.02,-D+.03,-D+.09,'')}}
  // The name is dyed in, so it goes with the creases.
  if(p.upright)for(const g of [1,-1]){printed(k.print,q,g>0?w:-w-s,g>0?w+s:-w,y-h-u,y+h+o,.059,p.upright,{low,up:true})
   // On a deep frame it stands on the sides as well.
   if(D>1)printed(k.print,q.turned(g*(w+s),0,.05-D/2,g*PI/2),-D/2,D/2,y-h-u,y+h+o,.009,p.upright,{low,slack:1.6,up:true,strip:[.5-.42/D,.5+.42/D]})}}
 for(const [a,c,v,t,pic] of p.signs??[])k.print.quad(q.at(a,v,.085),q.at(c,v,.085),q.at(c,t,.085),q.at(a,t,.085),pic)
 for(const e of [-w+.4,w-.4]){for(const [a,c] of [[-.56,-.7],[0,-.7],[-.56,-1.4],[0,-1.4]] as const)b.pipe(Z,[q.at(e+a*Math.sign(e),0,c),q.at(e+a*Math.sign(e),y+h+.3,c)],.03,low?4:6)
  for(let v=.2,i=0;v<y+h-.4;v+=low?1.6:.8,i++)b.pipe(Z,[q.at(e-(i%2?0:.56)*Math.sign(e),v,-.7),q.at(e-(i%2?.56:0)*Math.sign(e),v+(low?1.6:.8),-.7)],.014,4)}
 // What holds it when the wind comes: blocks of concrete with their lifting eyes, in three layers, and two chains.
 for(let i=0,n=low?1:max(3,round(2*w/1.3));i<n;i++){const g=(2*w+.4)/n,a=-w-.2+g*i;for(const v of low?[0]:[0,.31]){q.box(paint('concrete',v?0xa39f94:0x9b978d),a+.03,a+g-.03,v,v+(low?.6:.30),-2.4,-1.4,'b')}if(!low)b.pipe(Z,[q.at(a+g/2-.08,.6,-1.9),q.at(a+g/2-.06,.70,-1.9),q.at(a+g/2+.06,.70,-1.9),q.at(a+g/2+.08,.6,-1.9)],.012,4)}
 if(!low)for(const g of [-1,1])b.pipe(Z,[q.at(g*(w-.3),y+h-.2,-1.4),q.at(g*(w-.1),.62,-2.2)],.014,4)
 const at=q.at(0,y,0);return {x:at[0],y,z:at[2],yaw:p.yaw,w:p.w,h:p.h}
}
