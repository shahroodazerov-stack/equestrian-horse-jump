// Tack fitted to the horse in tools/assets/horse/tack.py. Every part shares
// the joints of the body, so leather and cloth travel with the skin.
import {flag} from './flags'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {canvasTexture} from './mesh'
import {pick,withLite} from './lite'
import {weave,frameOf} from './cloth'
import {hides} from './keeper'
import type {Horse} from '../content/wardrobe'
import {capOn} from './horse/cap-fit'
import {swell} from './horse/flex'
import {filmOf,workOf} from './hide'
import {dirty} from './horse/soil'
import {askew,threaded,worked,wornPars} from './horse/worn'

type Part='leather'|'metal'|'cloth'|'rope'|'fleece'|'boot'|'knit'|'braid'|'gem'|'wrap'
const parts=new Map<Part,{geometry:T.BufferGeometry,base:number}>()
let pending:Promise<void>|undefined
export function loadTack(){
 return pending??=new GLTFLoader().loadAsync('./horse/tack.glb').then(withLite).then(({scene})=>{
  scene.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const {part,base}=o.geometry.userData as {part:Part,base:number}
   parts.set(part,{geometry:part==='leather'?askew(o.geometry):part==='metal'?threaded(o.geometry):o.geometry,base})
  })
 })
}
const head=`
 attribute vec4 color;varying vec4 trim;varying vec2 at;`
export function dress(m:T.MeshStandardMaterial,key:string,uniforms:Record<string,{value:unknown}>,pars:string,colour:string,rough:string,normal:string,after=''){
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=head+"\n"+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n trim=color;at=uv;')
  shader.fragmentShader='varying vec4 trim;varying vec2 at;\n'+pars+frameOf+"\n"+shader.fragmentShader
   .replace('#include <map_fragment>',colour)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;\n'+rough)
   .replace('#include <normal_fragment_maps>',normal)
   .replace('#include <aomap_fragment>',`
    float open_=clamp(trim.b,0.,1.);reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=clamp(open_*open_*1.1,0.,1.);
    reflectedLight.directDiffuse*=.55+.45*open_;
    // The ground beside the horse lies partly in its shadow, so polished
    // leather that looks down reflects less than the sunlit sand.
    float down_=mix(1.,.34,smoothstep(.16,-.28,inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix).y));
    reflectedLight.indirectSpecular*=down_;
    #ifdef USE_CLEARCOAT
     clearcoatSpecularIndirect*=down_*open_;
    #endif${after}`)
 }
 m.customProgramCacheKey=()=>'tack-'+key
 return m
}
// Breastplate, martingale and their buckles ride on the muscles of shoulder and breast.
function onSkin(m:T.Material,work:Float32Array|undefined,built:boolean){
 if(!work)return m
 const old=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()+'-skin'+(built?'-built':''),place=built?'rest':'position'
 m.onBeforeCompile=(shader,r)=>{old(shader,r);shader.uniforms.muscleWork={value:work};shader.vertexShader=(built?'attribute vec3 rest;':'')+swell+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n swell(${place},vec3(0.));transformed+=flexMove;`)}
 m.customProgramCacheKey=()=>key
 return m
}
// On a bent body the place on the standing horse comes with the geometry.
function withRest(m:T.Material){
 const old=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()+'-rest'
 m.onBeforeCompile=(shader,r)=>{old(shader,r);shader.vertexShader='attribute vec3 rest;\n'+shader.vertexShader};m.customProgramCacheKey=()=>key
 return m
}
// Sewn leather. The first colour channel is the distance to the cut edge.
export function sewn(tone:T.Color,thread:T.Color,rough=.42,grain=9){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:rough,specularIntensity:.62,clearcoat:.12,clearcoatRoughness:.34,side:T.DoubleSide})
 return dress(m,'leather',{hideTile:{value:weave('leather')},hideTone:{value:tone},threadTone:{value:thread},tileRate:{value:grain}},`
  uniform sampler2D hideTile;uniform vec3 hideTone,threadTone;uniform float tileRate;float seam_,groove;vec3 tile_;
 `,`
  tile_=texture2D(hideTile,at*tileRate).rgb;float broad=texture2D(hideTile,at*tileRate*.21+.37).b-.5;
  float edge=trim.r*.1,wide=fwidth(edge);
  // Stitches lie in a shallow groove a few millimetres from the edge.
  vec2 g=vec2(dFdx(edge),dFdy(edge));vec2 su=vec2(dFdx(at.x),dFdy(at.x)),sv=vec2(dFdx(at.y),dFdy(at.y));
  float du=dot(su,vec2(-g.y,g.x)),dv=dot(sv,vec2(-g.y,g.x)),dl=max(length(vec2(du,dv)),1e-9);
  float along=dot(at,vec2(du,dv)/dl);
  groove=smoothstep(.0009+wide,.0002,abs(edge-.0042))*trim.g;
  // Ten to the inch and a little slanted, the thread dark from wax, grease and hands.
  float dash=smoothstep(.66,.44,abs(fract((along+.55*(edge-.0042))/.0029)-.5)*2.);
  float far=smoothstep(.0009,.0026,wide);
  seam_=groove*mix(dash,.55,far)*step(.5,trim.g)*(1.-.6*far);
  vec3 tone=hideTone*(.72+.56*trim.a)*(1.+.35*(tile_.b-.5)+.45*broad);
  tone*=1.-.45*smoothstep(.0022,.0,edge)*step(.0001,trim.r);            // burnished edge
  tone=mix(tone,tone*.45,groove*.7);tone=mix(tone,mix(threadTone,hideTone*1.6,clamp(.52+1.1*broad,.25,.85)),seam_);
  diffuseColor.rgb=tone;
 `,`
  roughnessFactor+=.16*(tile_.b-.5)+.12*broad+.25*seam_+.1*groove;roughnessFactor=clamp(roughnessFactor,.2,.9);
 `,`
  vec2 bump_=(tile_.xy*2.-1.)*.55;normal=bend(normal,-vViewPosition,at,bump_);
 `)
}
function steel(brass:boolean){
 const m=new T.MeshStandardMaterial({color:brass?new T.Color().setRGB(.72,.50,.20):new T.Color().setRGB(.60,.59,.565),roughness:brass?.24:.2,metalness:1})
 dress(m,'steel',{},'varying vec2 iron;float wn(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}','',`roughnessFactor+=.12*wn(floor(at*900.));
  // The shoes are forged iron, scoured by sand and never polished. The ends of the nails
  // are filed flat against the horn: a mirror there shows the dark ground and looks like a hole.
  roughnessFactor=mix(roughnessFactor,.52,iron.x);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.25,.237,.223),vec3(.30,.285,.265),iron.y),iron.x);`,'metalnessFactor=mix(metalnessFactor,.42,iron.x);')
 const old=m.onBeforeCompile.bind(m)
 m.onBeforeCompile=(shader,r)=>{old(shader,r);shader.vertexShader='varying vec2 iron;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n iron=vec2(smoothstep(.07,.05,position.y),smoothstep(.018,.024,position.y));')}
 return m
}
const stitched:Record<string,number>={diamond:0,channel:1,plain:2}
function quilt(map:T.Texture,trim:T.Color,pattern:string){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.88,sheen:.35,sheenRoughness:.55,sheenColor:new T.Color(.5,.5,.52)})
 m.addEventListener('dispose',()=>map.dispose())
 return dress(m,'quilt',{sewnAs:{value:stitched[pattern]??0},twill:{value:weave('twill')},art:{value:map},binding:{value:trim}},`
  uniform sampler2D twill,art;uniform vec3 binding;uniform float sewnAs;vec3 tw;
  float puff(vec2 p){
   if(sewnAs>1.5)return 1.;
   if(sewnAs>.5)return .5-abs(fract((p.x+.16*abs(p.y))/.041)-.5);
   vec2 q=vec2(p.x+p.y,p.x-p.y)/.052;vec2 f=abs(fract(q)-.5);return min(.5-f.x,.5-f.y);}
 `,`
  tw=texture2D(twill,at*vec2(11.)).rgb;float edge=trim.r*.1;
  // The upper half of the sheet is the off side, the lower half the near side.
  float along=(at.x+.40)/1.0,down=abs(at.y)/.7;
  vec3 paint=texture2D(art,at.y<0.?vec2(along,1.-.5*down):vec2(1.-along,.5-.5*down)).rgb;
  float bind_=smoothstep(.0145,.0135,edge);
  float q=puff(at);float line_=smoothstep(.055,.0,q)*(1.-bind_);
  diffuseColor.rgb=mix(paint,binding,bind_)*(1.+.28*(tw.b-.5))*(1.-.34*line_);
 `,'',`
  vec2 dq=vec2(puff(at+vec2(.0016,0.))-puff(at-vec2(.0016,0.)),puff(at+vec2(0.,.0016))-puff(at-vec2(0.,.0016)))*1.15*smoothstep(.0135,.02,trim.r*.1)*exp(-puff(at)*3.2);
  normal=bend(normal,-vViewPosition,at,(tw.xy*2.-1.)*.5-dq*1.3);
 `)
}
function twisted(tone:T.Color,second:T.Color){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.62})
 return dress(m,'rope',{a0:{value:tone},a1:{value:second}},'uniform vec3 a0,a1;float tw_;',`
  tw_=fract(at.x/.0085+at.y/.0176);diffuseColor.rgb=mix(a0,a1,step(.5,tw_))*(.62+.38*sin(3.14159*fract(tw_*2.)));
 `,'',`normal=bend(normal,-vViewPosition,at,vec2(.55*cos(3.14159*fract(tw_*2.)),0.));`)
}
function fleece(tone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:1,sheen:1,sheenRoughness:.8,sheenColor:new T.Color(.42,.41,.38)})
 return dress(m,'fleece',{plush:{value:weave('plush')},tone0:{value:tone}},'uniform sampler2D plush;uniform vec3 tone0;vec3 pl,pm;',`
  pl=texture2D(plush,at*5.).rgb;pm=texture2D(plush,at*13.+.3).rgb;
  diffuseColor.rgb=tone0*clamp(.80+.75*(pl.b-.5)+.45*(pm.b-.5),.35,1.15);
 `,'',`normal=bend(normal,-vViewPosition,at,(pl.xy*2.-1.)*2.2+(pm.xy*2.-1.)*1.2);`)
}
function guard(tone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.5,clearcoat:.12,clearcoatRoughness:.4,side:T.DoubleSide})
 return dress(m,'guard',{hideTile:{value:weave('hide')},tone0:{value:tone},soilTone:{value:new T.Color(0x6b553b)}},'uniform sampler2D hideTile;uniform vec3 tone0,soilTone;vec3 tile_;',`
  tile_=texture2D(hideTile,at*8.).rgb;float grime=texture2D(hideTile,at*1.9+.21).b;float edge=trim.r*.1;
  vec3 tone=tone0*(.35+1.05*trim.a)*(1.+.3*(tile_.b-.5));
  float seam=smoothstep(.0012,.0004,abs(edge-.0075))*step(.5,trim.g);tone*=1.-.35*seam;
  float dust=smoothstep(.46,.10,at.y)*smoothstep(.35,.75,grime+.25*tile_.b);
  diffuseColor.rgb=mix(tone,soilTone*.55,.38*dust);
 `,'roughnessFactor+=.2*(tile_.b-.5)+.22*dust;','normal=bend(normal,-vViewPosition,at,(tile_.xy*2.-1.)*.6);')
}
function crochet(tone:T.Color,trimTone:T.Color,jewelled:boolean){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.85,sheen:.5,sheenRoughness:.6,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.35),side:T.DoubleSide})
 return dress(m,'knit',{knitTile:{value:weave('knit')},tone0:{value:tone},tone1:{value:trimTone},jewels:{value:Number(jewelled)}},'uniform sampler2D knitTile;uniform vec3 tone0,tone1;uniform float jewels;vec3 kn;vec4 stone_;',`
  float out_=(trim.r-.5)*.04;if(out_<0.)discard;
  kn=texture2D(knitTile,at*13.).rgb;float cord=smoothstep(.0055,.0045,out_);
  float tw=fract((at.x-at.y)/.009);
  diffuseColor.rgb=mix(tone0*(.55+.9*kn.b),mix(tone1,tone1*.55,smoothstep(.35,.0,abs(tw-.5)-.15)),cord);
  // Cut stones sit side by side just inside the cord.
  stone_=vec4(0.);
  if(jewels>.5){
   vec2 ax=dFdx(at),ay=dFdy(at);float ox=dFdx(out_),oy=dFdy(out_),det=ax.x*ay.y-ax.y*ay.x;
   vec2 rise=vec2(ox*ay.y-oy*ax.y,oy*ax.x-ox*ay.x)/(abs(det)<1e-12?1e-12:det);
   vec2 g=at/.0056;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),off=(g-id-.5)*.0056;
   float mid=out_-dot(rise,off),r=length(off),h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453),a=atan(off.y,off.x);
   float on_=step(abs(mid-.0095),.0034)*smoothstep(.0026,.0022,r),f_=floor(a*1.2732+h*8.);
   stone_=vec4(cos(f_*.7854+h*6.)*step(.0010,r),sin(f_*.7854+h*6.)*step(.0010,r),h,on_);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.52,.56)*(.35+1.4*h),on_);
  }
 `,'roughnessFactor=mix(roughnessFactor,.07,stone_.w);','normal=bend(normal,-vViewPosition,at,mix((kn.xy*2.-1.)*1.5,stone_.xy*.75,stone_.w));')
}
// Polo bandages: brushed fleece wound in turns, each lying on the last.
function wound(tone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.95,sheen:.7,sheenRoughness:.6,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.4)})
 return dress(m,'wrap',{plush:{value:weave('plush')},tone0:{value:tone},soilTone:{value:new T.Color(0x6b553b)}},'uniform sampler2D plush;uniform vec3 tone0,soilTone;vec3 pl;',`
  pl=texture2D(plush,at*14.).rgb;float edge=trim.r*.02,lip=smoothstep(.0016,.0,edge);
  float dust=smoothstep(.36,.12,at.y)*smoothstep(.35,.8,texture2D(plush,at*2.3).b+.2*pl.b);
  diffuseColor.rgb=mix(tone0*clamp(.86+.5*(pl.b-.5),.4,1.2)*(1.-.42*lip),soilTone*.6,.16*dust);
 `,'','normal=bend(normal,-vViewPosition,at,(pl.xy*2.-1.)*.75);')
}
// Two colours of leather plaited over the browband.
function plaitedBand(tone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.42,clearcoat:.2,clearcoatRoughness:.35})
 return dress(m,'braid',{a0:{value:tone},a1:{value:new T.Color(.62,.60,.56)}},'uniform vec3 a0,a1;','diffuseColor.rgb=mix(a0,a1,step(.75,trim.r))*(.8+.2*trim.b);','','')
}
function stones(){
 const m=new T.MeshPhysicalMaterial({color:new T.Color(.50,.52,.56),roughness:.06,metalness:.55,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.5,flatShading:true})
 return dress(m,'gem',{},'','diffuseColor.rgb*=.45+1.1*trim.a;','','')
}
export type Kit={turnout:Horse,leather:string,team:string,number:number,mode:number,low:boolean}

function padArt(k:Kit,cloth:T.Color){
 return canvasTexture(k.low?512:1024,k.low?717:1434,c=>{
  const s=(k.low?512:1024)/1000;c.scale(s,s)
  c.fillStyle='#'+cloth.getHexString();c.fillRect(0,0,1000,1400)
  // Number and flag behind the flap, upright on both sides. At home nobody wears a number.
  for(const [x,y] of [[178,440],[822,1140]]){
   c.save();c.translate(x,y)
   if(k.number>0){
    c.fillStyle='#f7f7f4';c.beginPath();c.roundRect(-62,-40,124,80,9);c.fill();c.lineWidth=2.5;c.strokeStyle='rgba(20,24,34,.85)';c.stroke()
    c.fillStyle='#14171f';c.font='bold 62px "Helvetica Neue",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(k.number),0,4)
   }
   c.translate(-30,-116);flag(c,k.team)
   c.restore()
  }
 })
}
export function saddlery(horse:T.SkinnedMesh,k:Kit){
 const root=new T.Group();root.name='Tack'
 const o=k.turnout,dress=k.mode===1,black=new T.Color().setRGB(...hides.black.tone)
 // White under the saddle for dressage, edged in the colour of the yard.
 const cloth=new T.Color(dress?'#f4f3ee':o.pad),binding=new T.Color(dress?o.pad:o.binding),cord=new T.Color(o.cord),cap=new T.Color(dress?'#f4f3ee':o.cap),guards=new T.Color(o.guard)
 const {tone,seam}=hides[k.leather]
 const make:Record<Part,()=>T.Material>={
  leather:()=>sewn(new T.Color().setRGB(...tone),new T.Color().setRGB(...seam)),
  metal:()=>steel(o.metal==='brass'),
  cloth:()=>quilt(padArt(k,cloth),binding,o.quilt),
  rope:()=>twisted(cord,binding),
  fleece:()=>fleece(dress?new T.Color().setRGB(.74,.73,.70):new T.Color().setRGB(.70,.665,.60)),
  boot:()=>guard(k.mode===2?guards.getHex()===0x151313?cloth.clone().lerp(black,.35):guards:guards.getHex()===0x151313?black.clone().multiplyScalar(1.35):guards),
  knit:()=>crochet(cap,new T.Color(o.edge),o.bonnet==='silver'),
  braid:()=>plaitedBand(new T.Color(o.braid)),gem:stones,wrap:()=>wound(guards)
 }
 const worn=['','halter',...o.noseband==='flash'?['cavesson','flash']:[o.noseband],...dress||o.breast==='none'?[]:[o.breast==='martingale'?'martingale':'breast'],...dress?[]:[o.boots],o.browband]
 // How well powder clings to each.
 const clings:Partial<Record<Part,number>>={leather:.35,metal:.15,cloth:1,fleece:.8,boot:.5,wrap:1,rope:.8}
 for(const [part,{geometry}] of parts){
  if(part==='knit'&&o.bonnet==='none')continue
  const own=pick(geometry,worn),g=own&&part==='knit'?capOn(own,horse.geometry):own
  if(!g)continue
  const skin=horse.material as T.Material,film=filmOf(skin),built=!!horse.geometry.attributes.rest,plain=make[part](),stuff=film&&clings[part]!==undefined?dirty(plain as T.MeshStandardMaterial,film.dirt,built?'rest':'position',clings[part]!,!k.low&&worked[part]?{pars:wornPars,body:worked[part]!,uniforms:{wornHair:{value:film.hair},wornWork:{value:film.motion}}}:undefined):plain,m=new T.SkinnedMesh(g,part==='leather'||part==='metal'?onSkin(stuff,workOf(skin),built):built?withRest(stuff):stuff)
  m.name='Tack '+part;m.bind(horse.skeleton,new T.Matrix4());m.frustumCulled=false
  m.castShadow=m.receiveShadow=true
  root.add(m)
 }
 return root
}
