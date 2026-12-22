// Tack fitted to the horse in tools/assets/horse/tack.py. Every part shares
// the joints of the body, so leather and cloth travel with the skin.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {canvasTexture} from './mesh'
import {withLite} from './lite'
import {weave,frameOf} from './cloth'

type Part='leather'|'metal'|'cloth'|'rope'|'fleece'|'boot'|'knit'
const parts=new Map<Part,{geometry:T.BufferGeometry,base:number}>()
let pending:Promise<void>|undefined
export function loadTack(){
 return pending??=new GLTFLoader().loadAsync('./horse/tack.glb').then(withLite).then(({scene})=>{
  scene.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const {part,base}=o.geometry.userData as {part:Part,base:number}
   parts.set(part,{geometry:o.geometry,base})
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
// Sewn leather. The first colour channel is the distance to the cut edge.
export function sewn(tone:T.Color,thread:T.Color,rough=.42,grain=9){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:rough,clearcoat:.18,clearcoatRoughness:.34,side:T.DoubleSide})
 return dress(m,'leather',{hideTile:{value:weave('leather')},hideTone:{value:tone},threadTone:{value:thread},tileRate:{value:grain}},`
  uniform sampler2D hideTile;uniform vec3 hideTone,threadTone;uniform float tileRate;float seam_,groove;vec3 tile_;
 `,`
  tile_=texture2D(hideTile,at*tileRate).rgb;float broad=texture2D(hideTile,at*tileRate*.21+.37).b-.5;
  float edge=trim.r*.1,wide=fwidth(edge);
  // Stitches lie in a shallow groove a few millimetres from the edge.
  vec2 g=vec2(dFdx(edge),dFdy(edge));vec2 su=vec2(dFdx(at.x),dFdy(at.x)),sv=vec2(dFdx(at.y),dFdy(at.y));
  float du=dot(su,vec2(-g.y,g.x)),dv=dot(sv,vec2(-g.y,g.x)),dl=max(length(vec2(du,dv)),1e-9);
  float along=dot(at,vec2(du,dv)/dl);
  groove=smoothstep(.0011+wide,.0003,abs(edge-.0042))*trim.g;
  float dash=smoothstep(.62,.42,abs(fract(along/.0036)-.5)*2.);
  float far=smoothstep(.0009,.0026,wide);
  seam_=groove*mix(dash,.55,far)*step(.5,trim.g)*(1.-.6*far);
  vec3 tone=hideTone*(.72+.56*trim.a)*(1.+.35*(tile_.b-.5)+.45*broad);
  tone*=1.-.45*smoothstep(.0022,.0,edge)*step(.0001,trim.r);            // burnished edge
  tone=mix(tone,tone*.45,groove*.7);tone=mix(tone,threadTone,seam_);
  diffuseColor.rgb=tone;
 `,`
  roughnessFactor+=.16*(tile_.b-.5)+.12*broad+.25*seam_+.1*groove;roughnessFactor=clamp(roughnessFactor,.2,.9);
 `,`
  vec2 bump_=(tile_.xy*2.-1.)*.55;normal=bend(normal,-vViewPosition,at,bump_);
 `)
}
function steel(){
 const m=new T.MeshStandardMaterial({color:new T.Color().setRGB(.60,.59,.565),roughness:.2,metalness:1})
 return dress(m,'steel',{},'float wn(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}','','roughnessFactor+=.12*wn(floor(at*900.));','')
}
function quilt(map:T.Texture,trim:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.88,sheen:.35,sheenRoughness:.55,sheenColor:new T.Color(.5,.5,.52)})
 return dress(m,'quilt',{twill:{value:weave('twill')},art:{value:map},binding:{value:trim}},`
  uniform sampler2D twill,art;uniform vec3 binding;vec3 tw;
  float puff(vec2 p){vec2 q=vec2(p.x+p.y,p.x-p.y)/.052;vec2 f=abs(fract(q)-.5);return min(.5-f.x,.5-f.y);}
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
function crochet(tone:T.Color,trimTone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.85,sheen:.5,sheenRoughness:.6,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.35),side:T.DoubleSide})
 return dress(m,'knit',{knitTile:{value:weave('knit')},tone0:{value:tone},tone1:{value:trimTone}},'uniform sampler2D knitTile;uniform vec3 tone0,tone1;vec3 kn;',`
  float out_=(trim.r-.5)*.04;if(out_<0.)discard;
  kn=texture2D(knitTile,at*13.).rgb;float cord=smoothstep(.0055,.0045,out_);
  float tw=fract((at.x-at.y)/.009);
  diffuseColor.rgb=mix(tone0*(.55+.9*kn.b),mix(tone1,tone1*.55,smoothstep(.35,.0,abs(tw-.5)-.15)),cord);
 `,'','normal=bend(normal,-vViewPosition,at,(kn.xy*2.-1.)*1.5);')
}
export type Kit={team:string,number:number,cloth:T.Color,binding:T.Color,cord:T.Color,mode:number,mount:number,low:boolean,bonnet:boolean}
// Small embroidered flags, 60 by 40.
export function flag(c:CanvasRenderingContext2D,team:string){
 const r=(k:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 c.save();c.beginPath();c.rect(0,0,60,40);c.clip()
 if(team==='GRE'){
  for(let i=0;i<9;i++)r(i%2?'#ffffff':'#0d5eaf',0,i*40/9,60,4.6)
  r('#0d5eaf',0,0,22.2,22.2);r('#ffffff',8.9,0,4.4,22.2);r('#ffffff',0,8.9,22.2,4.4)
 }else if(team==='GBR'){
  r('#012169',0,0,60,40)
  const line=(k:string,w:number,p:number[])=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.stroke()}
  for(const p of [[0,0,60,40],[60,0,0,40]])line('#ffffff',8,p)
  for(const p of [[0,0,60,40],[60,0,0,40]])line('#c8102e',2.8,p)
  r('#ffffff',23.5,0,13,40);r('#ffffff',0,13.5,60,13);r('#c8102e',26,0,8,40);r('#c8102e',0,16,60,8)
 }else if(team==='ITA'){r('#008c45',0,0,20,40);r('#f4f5f0',20,0,20,40);r('#cd212a',40,0,20,40)}
 c.restore()
}
function padArt(k:Kit){
 return canvasTexture(k.low?512:1024,k.low?717:1434,c=>{
  const s=(k.low?512:1024)/1000;c.scale(s,s)
  c.fillStyle='#'+k.cloth.getHexString();c.fillRect(0,0,1000,1400)
  // Number and flag behind the flap, upright on both sides.
  for(const [x,y] of [[178,440],[822,1140]]){
   c.save();c.translate(x,y)
   c.fillStyle='#f7f7f4';c.beginPath();c.roundRect(-62,-40,124,80,9);c.fill();c.lineWidth=2.5;c.strokeStyle='rgba(20,24,34,.85)';c.stroke()
   c.fillStyle='#14171f';c.font='bold 62px "Helvetica Neue",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(k.number),0,4)
   c.translate(-30,-116);flag(c,k.team)
   c.restore()
  }
 })
}
export function saddlery(horse:T.SkinnedMesh,k:Kit){
 const root=new T.Group();root.name='Tack'
 const havana=new T.Color().setRGB(.040,.0165,.0085),black=new T.Color().setRGB(.0115,.0098,.0092)
 const dark=k.mode===1||k.mount===1||k.mount===3||k.mount===5
 const leather=dark?black:havana
 const make:Record<Part,()=>T.Material>={
  leather:()=>sewn(leather,dark?new T.Color().setRGB(.10,.095,.088):new T.Color().setRGB(.26,.15,.075)),
  metal:steel,
  cloth:()=>quilt(padArt(k),k.binding),
  rope:()=>twisted(k.cord,k.binding),
  fleece:()=>fleece(k.mode===1?new T.Color().setRGB(.74,.73,.70):new T.Color().setRGB(.70,.665,.60)),
  boot:()=>guard(k.mode===2?k.cloth.clone().lerp(black,.35):black.clone().multiplyScalar(k.mount===2?1:1.35)),
  knit:()=>crochet(k.cloth.clone(),k.cord)
 }
 for(const [part,{geometry,base}] of parts){
  if(k.mode===1&&(part==='boot'))continue
  if(part==='knit'&&!k.bonnet)continue
  let g=geometry
  if(k.mode===1&&base<(geometry.index?.count??0)){g=geometry.clone();g.setDrawRange(0,base)}
  const m=new T.SkinnedMesh(g,make[part]())
  m.name='Tack '+part;m.bind(horse.skeleton,new T.Matrix4());m.frustumCulled=false
  m.castShadow=m.receiveShadow=true
  root.add(m)
 }
 return root
}
