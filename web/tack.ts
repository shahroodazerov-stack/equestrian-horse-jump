// Tack fitted to the horse in tools/assets/horse/tack.py. Every part shares
// the joints of the body, so leather and cloth travel with the skin.
import {flag} from './flags'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {canvasTexture} from './mesh'
import {pick,withLite} from './lite'
import {hanging} from './costume/cheek'
import {weave} from './cloth'
import {dress,sewn} from './costume/leather'
import {bootColours,countryBoot,legBoot} from './costume/leg-boot'
import {hides} from './keeper'
import type {Horse} from '../content/wardrobe'
import {capOn} from './horse/cap-fit'
import {dyed} from './costume/dye'
import {EDGE,closed} from './costume/bonnet'
import {swell} from './horse/flex'
import {count as bendCount,overFolds} from './horse/creases'
import {haunchPars} from './horse/haunch'
import {onBreast} from './horse/strap-skin'
import {filmOf,workOf} from './hide'
import {dirty} from './horse/soil'
import {askew,worked,wornPars} from './horse/worn'

export {dress,sewn}
type Part='leather'|'metal'|'cloth'|'rope'|'fleece'|'boot'|'knit'|'braid'|'gem'|'wrap'
const parts=new Map<Part,{geometry:T.BufferGeometry,base:number}>()
let pending:Promise<void>|undefined
export function loadTack(){
 return pending??=new GLTFLoader().loadAsync('./horse/tack.glb').then(withLite).then(({scene})=>{
  scene.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const {part,base}=o.geometry.userData as {part:Part,base:number}
   parts.set(part,{geometry:part==='leather'?askew(o.geometry):part==='knit'?closed(o.geometry):o.geometry,base})
  })
 })
}
const zeroBend=new Float32Array(bendCount),zeroHind=new Float32Array(12),zeroHindSize=new T.Vector2(0,0)
// Breastplate, martingale and their buckles ride on the muscles of shoulder and breast.
// rim: a little air, how far the front edge of the saddle cloth lies above the shoulder that swings back under it, in metres. Further ahead
// everything lies close again. Unified into one -skin shader permutation via uniform tackSkin_.
function onSkin(m:T.Material,work:Float32Array|undefined,built:boolean,rim=0,bend?:Float32Array,flesh?:{hind:Float32Array,hindSize:T.Vector2}){
 if(!work)return m
 const old=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()+'-skin'
 const tackSkin={value:new T.Vector4(built?1:0,rim,bend?1:0,flesh?1:0)}
 m.onBeforeCompile=(shader,r)=>{
  old(shader,r)
  Object.assign(shader.uniforms,{muscleWork:{value:work},bend_:{value:bend??zeroBend},hindNow:{value:flesh?.hind??zeroHind},hindSize:{value:flesh?.hindSize??zeroHindSize},tackSkin_:tackSkin})
  shader.vertexShader='attribute vec3 rest;\nuniform vec4 tackSkin_;\n'+swell+overFolds+haunchPars+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec3 skP_=mix(position,rest,tackSkin_.x);
    swell(skP_,vec3(0.));transformed+=flexMove;
    if(tackSkin_.w>.5)transformed+=hindMove(hindShare(skP_));
    if(tackSkin_.z>.5)transformed+=carried_(skP_)*normalize(vec3(.7*smoothstep(.66,.84,skP_.x),0.,(skP_.z<0.?-1.:1.)*(1.-.6*smoothstep(.72,.86,skP_.x))));
    if(tackSkin_.y>0.){float rim_=tackSkin_.y*smoothstep(.33,.44,skP_.x)*(1.-smoothstep(.50,.64,skP_.x))*smoothstep(1.02,1.14,skP_.y);transformed+=vec3(.45*rim_,.25*rim_,(skP_.z<0.?-1.:1.)*rim_*smoothstep(.0,.06,abs(skP_.z)));}}`)
 }
 m.customProgramCacheKey=()=>key
 return m
}
// On a bent body the place on the standing horse comes with the geometry.
function withRest(m:T.Material){
 const old=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()+'-rest'
 m.onBeforeCompile=(shader,r)=>{old(shader,r);shader.vertexShader='attribute vec3 rest;\n'+shader.vertexShader};m.customProgramCacheKey=()=>key
 return m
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
// worn: whether a number and a flag are sewn on.
function quilt(map:T.Texture,trim:T.Color,pattern:string,worn:readonly [number:boolean,flag:boolean]){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.88,specularIntensity:.3,sheen:.35,sheenRoughness:.55,sheenColor:new T.Color(.5,.5,.52)})
 m.addEventListener('dispose',()=>map.dispose())
 return dress(m,'quilt',{sewnAs:{value:stitched[pattern]??0},twill:{value:weave('twill')},art:{value:map},binding:{value:trim},worn:{value:new T.Vector2(+worn[0],+worn[1])}},`
  uniform sampler2D twill,art;uniform vec3 binding;uniform vec2 worn;uniform float sewnAs;vec3 tw;float close_=1.; // 0 from where a crease is thinner than a dot of the picture
  // How far a place lies from the nearest seam: 0 on it, .5 in the middle between two.
  float puff(vec2 p){
   if(sewnAs>1.5)return 1.;
   if(sewnAs>.5)return .5-abs(fract((p.x+.16*abs(p.y))/.041)-.5);
   vec2 q=vec2(p.x+p.y,p.x-p.y)/.052;vec2 f=abs(fract(q)-.5);return min(.5-f.x,.5-f.y);}
  float qh(vec2 p){p=fract(p*vec2(127.31,311.73));p+=dot(p,p.yx+19.19);return fract(p.x*p.y);}
  float qn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+vec2(1,1)),f.x),f.y);}
  // Number and flag are patches of their own, sewn on top where padArt() draws them. How far a point lies outside of them.
  float patched(vec2 p){
   vec2 a=abs(vec2(p.x+.222,abs(p.y)-.440))-vec2(.0535,.0315),b=abs(vec2(p.x+.222,abs(p.y)-.344))-vec2(.0295,.0195);
   return min(worn.x>.5?length(max(a,0.))+min(max(a.x,a.y),0.)-.0085:1.,worn.y>.5?length(max(b,0.))+min(max(b.x,b.y),0.)-.0005:1.);}
  // One field between the seams is a small pillow, round from every side and highest in its middle: 0 at the seam, 1 there.
  float pillow(vec2 p){
   if(sewnAs>1.5)return 1.;
   if(sewnAs>.5)return sqrt(max(0.,sin(3.14159*fract((p.x+.16*abs(p.y))/.041))));
   vec2 f=sin(3.14159*fract(vec2(p.x+p.y,p.x-p.y)/.052));return pow(max(0.,f.x*f.y),.62);}
  // The thread draws the cloth in: short creases that leave the nearest seam at a right angle and die away toward the middle.
  float drawn(vec2 p){
   if(sewnAs>1.5)return 0.;
   if(sewnAs>.5)return (qn(vec2(floor((p.x+.16*abs(p.y))/.041+.5)*7.,p.y*210.))-.5)*exp(-puff(p)*5.);
   vec2 q=vec2(p.x+p.y,p.x-p.y)/.052,f=abs(fract(q)-.5);
   float a=(qn(vec2(floor(q.x+.5)*7.,q.y*9.5))-.5)*exp(-(.5-f.x)*6.),b=(qn(vec2(floor(q.y+.5)*7.+40.,q.x*9.5))-.5)*exp(-(.5-f.y)*6.);return a+b;}
  // It hangs from the saddle over ribs that breathe, and a leg works on it all day. Long soft folds run down and back from the
  // place under the flap, deeper toward the free corner behind, and not the same on both sides.
  float slack(vec2 p){
   float side=step(p.y,0.)*3.7,down=abs(p.y);vec2 r=vec2(p.x*.86-down*.51,p.x*.51+down*.86);
   float free=smoothstep(.10,-.22,p.x)*smoothstep(.16,.42,down);
   return (qn(vec2(r.x*17.+side,r.y*4.6+side))-.5)*(.004+.010*free)+(qn(vec2(r.x*34.-side,r.y*9.))-.5)*.0032;}
  // Height in metres. The filling stands up between the seams, and the thread gathers the cloth into small
  // creases beside each of them. Along the rim it is pressed flat and bound with a round tape.
  float stuffed(vec2 p,float edge){
   float up=pillow(p),in_=smoothstep(.0145,.030,edge),r=clamp(edge/.0145,0.,1.)*2.-1.,off_=patched(p),on_=smoothstep(.0006,-.0006,off_);
   // A patch lies over the seams, and only a little of the filling shows through it.
   float rim_=smoothstep(.0,-.0011,off_)*smoothstep(-.0042,-.0030,off_); // the border of a patch is worked over with thread and stands up
   return slack(p)+on_*(.0052+.0021*up*smoothstep(-.001,-.008,off_)+.0011*rim_)+(1.-on_)*in_*(.0068*up*(.82+.36*qn(p*31.))+(close_>0.?close_*(.0021*drawn(p)+.0008*(qn(p*58.+7.)-.5)):0.))+(1.-smoothstep(.0135,.0147,edge))*.0032*sqrt(max(0.,1.-r*r));}
 `,`
  tw=texture2D(twill,at*vec2(11.)).rgb;float edge=trim.r*.1,px_=max(length(fwidth(at)),1e-5);close_=1.-smoothstep(.0015,.0045,px_);
  // The upper half of the sheet is the off side, the lower half the near side.
  float along=(at.x+.40)/1.0,down=clamp(abs(at.y)/.7,.03,.97);
  vec3 paint=mix(texture2D(art,vec2(1.-along,.5-.5*down)).rgb,texture2D(art,vec2(along,1.-.5*down)).rgb,step(at.y,0.));
  float bind_=smoothstep(.0145,.0135,edge);
  float off_=patched(at),cut_=max(.0006,px_),on_=smoothstep(cut_,-cut_,off_);
  // The thread lies in the seams, and a row of it holds the tape.
  float q=puff(at),w_=max(fwidth(q),1e-4),line_=(1.-on_)*smoothstep(.10,.0,q)*(1.-bind_)*smoothstep(.0145,.020,edge),row_=(1.-on_)*smoothstep(.016+w_,.004,q)*min(1.,.030/w_)*(1.-bind_)*smoothstep(.0150,.0165,edge);
  float dash_=smoothstep(.42,.30,abs(fract((abs(fract((at.x+at.y)/.052)-.5)>abs(fract((at.x-at.y)/.052)-.5)?at.x-at.y:at.x+at.y)/.0062)-.5)),far_=smoothstep(.0008,.0022,px_);
  float tape_=smoothstep(.0006+px_,.0001,abs(edge-.0122))*min(1.,.0009/px_);
  diffuseColor.rgb=mix(paint,binding,bind_)*(1.+.34*(tw.b-.5))*(1.-.42*line_*line_)*(1.-.35*row_*(1.-mix(dash_,.5,far_)));diffuseColor.rgb*=1.-.28*tape_;
  diffuseColor.rgb*=1.-.45*smoothstep(.0026+px_,.0,off_)*(1.-on_)-.30*on_*smoothstep(.0007+px_,.0002,abs(off_+.0030))*min(1.,.0010/px_);
  // The flag is embroidered: rows of thread that lie side by side across each colour, each row in a light of its own, and a
  // border worked over the edge. The number is printed on oilcloth that has been in and out of the washing machine.
  float flag_=on_*step(abs(at.y),.392),plate_=on_-flag_,hem_=on_*smoothstep(-.0036-px_,-.0030,off_);
  float row2_=floor(at.x/.0042),lay_=qh(vec2(row2_,3.)),thread_=mix(.5+.5*sin(at.y*7400.+lay_*6.),.5,smoothstep(.00025,.0007,px_));
  diffuseColor.rgb*=mix(1.,(.80+.13*lay_)*(.78+.32*thread_),flag_)*mix(1.,.93-.10*qn(at*34.)-.05*qn(at*160.),plate_);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.80,hem_*.7);
  // The tape is woven in ribs from edge to edge. White tape is never white for long, least of all where it hangs beside the belly.
  float rib_=mix(.5+.5*sin((at.x+at.y*.7)*5200.),.5,smoothstep(.0003,.0008,px_)),grey_=qn(at*vec2(26.,19.)+9.)*.55+qn(at*vec2(120.,90.))*.45;
  diffuseColor.rgb*=mix(1.,(.90+.12*rib_)*(1.-.24*grey_*smoothstep(.12,.52,abs(at.y)))*.93,bind_);
  // A cloth that has been under a saddle: the lower rim holds a little dust.
  float dust_=smoothstep(.40,.60,abs(at.y))*qn(at*90.)*qn(at*14.+3.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.28,.215),.16*dust_);
 `,'roughnessFactor-=.16*bind_+.22*flag_+.20*plate_;',`
  float e_=trim.r*.1,g_=max(.0008,.7*length(fwidth(at)));vec2 ge_=vec2(dFdx(e_),dFdy(e_)),ax_=dFdx(at),ay_=dFdy(at);float det_=ax_.x*ay_.y-ax_.y*ay_.x;
  vec2 rise_=abs(det_)>1e-14?vec2(ay_.y*ge_.x-ax_.y*ge_.y,ax_.x*ge_.y-ay_.x*ge_.x)/det_:vec2(0.);rise_/=max(1.,length(rise_));
  vec2 slope_=vec2(stuffed(at+vec2(g_,0.),e_+rise_.x*g_)-stuffed(at-vec2(g_,0.),e_-rise_.x*g_),stuffed(at+vec2(0.,g_),e_+rise_.y*g_)-stuffed(at-vec2(0.,g_),e_-rise_.y*g_))/(2.*g_);
  normal=bend(normal,-vViewPosition,at,(tw.xy*2.-1.)*.42-clamp(slope_*.85,-1.,1.));
 `,`
  float shut_=.55*exp(-puff(at)*9.)*step(.0145,trim.r*.1)*step(0.,patched(at));reflectedLight.indirectDiffuse*=1.-shut_;reflectedLight.indirectSpecular*=1.-shut_;reflectedLight.directDiffuse*=1.-.4*shut_;`)
}
function twisted(tone:T.Color,second:T.Color){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.62})
 return dress(m,'rope',{a0:{value:tone},a1:{value:second}},'uniform vec3 a0,a1;float tw_;',`
  tw_=fract(at.x/.0085+at.y/.0176);diffuseColor.rgb=mix(a0,a1,step(.5,tw_))*(.62+.38*sin(3.14159*fract(tw_*2.)));
 `,'',`normal=bend(normal,-vViewPosition,at,vec2(.55*cos(3.14159*fract(tw_*2.)),0.));`)
}
// Sheepskin: a short curled pile. The skin stands there eight times, each time a little
// higher (saddle.py), and of every layer only the locks remain that are long enough.
function fleece(tone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:1,specularIntensity:.25,sheen:.7,sheenRoughness:.8,sheenColor:new T.Color(.42,.41,.38)})
 return dress(m,'fleece',{plush:{value:weave('plush')},tone0:{value:tone}},`uniform sampler2D plush;uniform vec3 tone0;vec3 pl,pm;vec2 lock_;
  vec2 wh(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
 `,`
  pl=texture2D(plush,at*5.).rgb;pm=texture2D(plush,at*13.+.3).rgb;lock_=vec2(0.);float up_=trim.g>.5?trim.a:0.,deep_=1.;
  if(trim.g>.5){
   // Curls wind while they rise. Two sizes: locks of a grain of maize, and hairs within them.
   vec2 q=at+.0016*up_*vec2(sin(at.y*900.+up_*4.),cos(at.x*760.-up_*3.));float best=9.;vec2 id=vec2(0.),to=vec2(0.);vec2 g=q/.0044,b=floor(g);
   for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 c=b+vec2(float(x),float(y)),d=g-c-.15-.7*wh(c);float l=dot(d,d);if(l<best){best=l;id=c;to=d;}}
   float tall=.55+.45*wh(id+7.).x,hair_=texture2D(plush,q*46.).b;
   if(sqrt(best)*(.86+.7*(1.-hair_))>.92*sqrt(max(0.,1.-up_/tall)))discard;
   lock_=to*1.5;deep_=mix(.50,1.12,up_/tall);
  }else deep_=mix(1.,.62,smoothstep(.0,.02,trim.r*.1));
  diffuseColor.rgb=tone0*clamp(.86+.5*(pl.b-.5)+.35*(pm.b-.5),.35,1.15)*deep_;
 `,'',`normal=trim.g>.5?bend(normal,-vViewPosition,at,lock_*.9+(pm.xy*2.-1.)*.5):bend(normal,-vViewPosition,at,(pl.xy*2.-1.)*1.2+(pm.xy*2.-1.)*.9);`)
}
function crochet(tone:T.Color,trimTone:T.Color,jewelled:boolean){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.9,specularIntensity:.35,sheen:.14,sheenRoughness:.6,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.12),side:T.DoubleSide})
 return dress(m,'knit',{knitTile:{value:weave('knit')},tone0:{value:tone},tone1:{value:trimTone},jewels:{value:Number(jewelled)}},'uniform sampler2D knitTile;uniform vec3 tone0,tone1;uniform float jewels;vec3 kn;vec4 stone_;',`
  float out_=(trim.r-.5)*${EDGE.toFixed(2)};if(out_<0.)discard;
  // The cap is crocheted, the ears are a fine jersey that is sewn together along the inner rim (tools/assets/horse/earcap.py).
  float ear_=step(.25,trim.g),seam_=ear_*exp(-pow((trim.g-.5)*.02/.0008,2.)),size_=mix(13.,37.,ear_);kn=texture2D(knitTile,at*size_).rgb;
  // Where one looks along the yarn, and where its loops are smaller than the picture can show, it is plain.
  {vec3 px_=dFdx(vViewPosition),py_=dFdy(vViewPosition);float facing_=abs(dot(normalize(cross(px_,py_)),normalize(vViewPosition))),fine_=max(length(dFdx(at)),length(dFdy(at)))*size_;
   kn=mix(vec3(.5),kn,smoothstep(.05,.40,facing_)*smoothstep(.10,.03,fine_)*mix(1.,.55,ear_));}
  float cord=smoothstep(.0055,.0045,out_)*(1.-smoothstep(.03,.08,trim.g));
  float tw=fract((at.x-at.y)/.009);
  diffuseColor.rgb=mix(tone0*(.55+.9*kn.b)*(1.-.35*seam_),mix(tone1,tone1*.55,smoothstep(.35,.0,abs(tw-.5)-.15)),cord);
  // Cut stones sit side by side just inside the cord.
  stone_=vec4(0.);
  if(jewels>.5&&trim.g<.05){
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
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.95,specularIntensity:.25,sheen:.7,sheenRoughness:.6,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.4)})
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
 // As high as wide times 1.4, and a multiple of four, so that the card can keep it in blocks.
 const tall=k.low?716:1432
 return canvasTexture(k.low?512:1024,tall,c=>{
  c.scale((k.low?512:1024)/1000,tall/1400)
  c.fillStyle='#'+cloth.getHexString();c.fillRect(0,0,1000,1400)
  // Number and flag behind the flap, upright on both sides. At home nobody wears a number.
  for(const [x,y] of [[178,440],[822,1140]]){
   c.save();c.translate(x,y)
   if(k.number>0){
    c.fillStyle='#e6e4dc';c.beginPath();c.roundRect(-62,-40,124,80,9);c.fill();c.lineWidth=2.5;c.strokeStyle='rgba(20,24,34,.85)';c.stroke()
    c.fillStyle='#14171f';c.font='bold 58px "Helvetica Neue",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(k.number),0,4,98)
   }
   if(k.team){c.translate(-30,-116);flag(c,k.team)}
   c.restore()
  }
 })
}
export function saddlery(horse:T.SkinnedMesh,k:Kit){
 const root=new T.Group();root.name='Tack'
 const o=k.turnout,dress=k.mode===1,xc=k.mode===2,boots=xc&&o.boots!=='none'?'closed':o.boots,black=new T.Color().setRGB(...hides.black.tone)
 // White under the saddle for dressage, edged in the colour of the yard.
 const cloth=dyed(new T.Color(dress?'#f4f3ee':o.pad)),binding=dyed(new T.Color(dress?o.pad:o.binding)),cord=new T.Color(o.cord),cap=dyed(new T.Color(dress?'#f4f3ee':o.cap)),guards=new T.Color(o.guard)
 const {tone,seam}=hides[k.leather]
 const make:Record<Part,()=>T.Material>={
  leather:()=>sewn(new T.Color().setRGB(...tone),new T.Color().setRGB(...seam)),
  metal:()=>steel(o.metal==='brass'),
  // Across country the number is on the bib of the rider.
  cloth:()=>quilt(padArt(xc?{...k,number:0}:k,cloth),binding,o.quilt,[k.number>0&&!xc,!!k.team]),
  rope:()=>twisted(cord,binding),
  fleece:()=>fleece(dress?new T.Color().setRGB(.74,.73,.70):new T.Color().setRGB(.70,.665,.60)),
  boot:()=>{const {shell,stripe}=bootColours(guards,cloth,binding);return xc?countryBoot(shell,stripe):legBoot(shell,stripe,boots==='open')},
  knit:()=>crochet(cap,new T.Color(o.edge),o.bonnet==='silver'),
  braid:()=>plaitedBand(new T.Color(o.braid)),gem:stones,wrap:()=>wound(guards)
 }
 const worn=['','cheek','halter',...k.low?[]:['wool'],...o.noseband==='flash'?['cavesson','flash']:[o.noseband],...dress||o.breast==='none'?[]:[o.breast==='martingale'?'martingale':'breast'],...dress?[]:[boots],o.browband]
 // How well powder clings to each.
 // What lies on the muscles moves with them. The cloth did not, and at the take-off the shoulder came through its white edge in dashes.
 const lies=new Set<Part>(['leather','metal','cloth','rope','fleece'])
 const fleshy=new Set<Part>(['leather','metal','cloth','rope'])
 const clings:Partial<Record<Part,number>>={leather:.35,metal:.15,cloth:1,fleece:.8,boot:.5,wrap:1,rope:.8}
 for(const [part,{geometry}] of parts){
  if(part==='knit'&&o.bonnet==='none')continue
  const own=pick(geometry,worn),g=own&&part==='knit'?capOn(own,horse.geometry):own
  if(!g)continue
  if(part==='leather'||part==='metal')g.userData.hangs=hanging(geometry)
  if(fleshy.has(part))g.userData.breast=onBreast(geometry)
  const skin=horse.material as T.Material,film=filmOf(skin),built=!!horse.geometry.attributes.rest,plain=make[part](),stuff=film&&clings[part]!==undefined?dirty(plain as T.MeshStandardMaterial,film.dirt,built?'rest':'position',clings[part]!,!k.low&&worked[part]?{pars:wornPars,body:worked[part]!,uniforms:{wornHair:{value:film.hair},wornWork:{value:film.motion}}}:undefined):plain,m=new T.SkinnedMesh(g,lies.has(part)?onSkin(stuff,workOf(skin),built,part==='leather'||part==='metal'?.007:part==='fleece'?0:.007,film?.bend,fleshy.has(part)?film:undefined):built?withRest(stuff):stuff)
  m.name='Tack '+part;m.bind(horse.skeleton,new T.Matrix4());m.frustumCulled=false
  m.castShadow=m.receiveShadow=true
  root.add(m)
 }
 return root
}
