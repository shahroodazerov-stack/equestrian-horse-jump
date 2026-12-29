// What a building is made of. Every part of a stand names a finish and a
// colour. All parts of one stand are merged and drawn by one material, which
// reads the finish from the vertex and picks a layer of a small texture array
// (tools/assets/places/finishes.py). The grain is laid on in metres, along the
// part or upright on the wall, so nothing needs texture coordinates.
//
//   box(g,paint('concrete',0xb7b2a6),x,y,z,w,h,d)   or any mesh with that material
//   settle(g,{cell:60,open:shelter(...)})            instead of bake(g,true)
//
// A geometry may bring `lay`, a direction for each vertex: ribs of a roof
// sheet and seams of a canvas run that way. `open` says how much of the sky
// and of the lit ground a point can see, from 0 to 1.
import * as T from 'three'
import {bake,finishing} from '../mesh'
import {picture} from '../view/textures'
import {farDeep} from '../sun-shadow'

const {max,min,hypot,atan2,sin,cos,round,abs,sqrt}=Math
type Look={
 // Metres across one picture, depth of the relief, share of metal.
 tile:number,deep:number,metal:number
 // How the grain lies: along the part, across it (ribs and seams), or upright.
 lie:'along'|'across'|'upright'
 // Dirt left by running water, and by feet and weather on level faces.
 rain:number,tread:number
}
const looks={
 steel:{tile:2,deep:.8,metal:0,lie:'along',rain:.22,tread:.35},
 concrete:{tile:2.5,deep:1.1,metal:0,lie:'upright',rain:.85,tread:.8},
 precast:{tile:1,deep:1,metal:0,lie:'upright',rain:.7,tread:1},
 zinc:{tile:.2,deep:1,metal:.4,lie:'along',rain:.25,tread:.3},
 sheet:{tile:1,deep:1,metal:.12,lie:'across',rain:.35,tread:.35},
 canvas:{tile:3,deep:1,metal:0,lie:'across',rain:.3,tread:.35},
 timber:{tile:1,deep:.8,metal:0,lie:'along',rain:.4,tread:.5},
 brick:{tile:1,deep:1,metal:0,lie:'upright',rain:.55,tread:.5},
 stone:{tile:2,deep:1,metal:0,lie:'upright',rain:.7,tread:.6},
 render:{tile:2,deep:1,metal:0,lie:'upright',rain:.75,tread:.4},
 fibre:{tile:2,deep:1,metal:0,lie:'along',rain:.2,tread:.25},
 glass:{tile:2,deep:1,metal:0,lie:'upright',rain:.3,tread:.2},
 // A roof of clay tiles has no layer of its own: the shader lays it over the grain of the precast.
 tile:{tile:1,deep:.7,metal:0,lie:'upright',rain:.4,tread:.2},
 // Roofing slate has no layer of its own: the shader lays it over the grain of the precast.
 slate:{tile:1,deep:.7,metal:0,lie:'upright',rain:.4,tread:.2},
 // Limestone of a palace, cut in blocks that the builder lays himself: three hundred years of rain, soot and lichen. No layer either.
 ashlar:{tile:1,deep:1.3,metal:0,lie:'upright',rain:.95,tread:.6},
 // Plaster drawn as blocks, as on a Roman house: a course a foot high, joints a finger wide, limewash that the sun has eaten in patches. It takes the grain of the render.
 blocks:{tile:2,deep:1,metal:0,lie:'upright',rain:.8,tread:.4},
 // Large panes with a dark room behind them, over a lawn: each gives back the grass, the stand and the trees across the ring, and the sky above
 // those. Its colour is that of the glass. Without the pictures of the finest level it is plain glass of that colour.
 mirror:{tile:2,deep:0,metal:0,lie:'upright',rain:.12,tread:.1},
 // Slates split from limestone, as on old English roofs: larger, thicker, and pale with three hundred years of lichen. The shader lays them like the others.
 stoneslate:{tile:1,deep:.8,metal:0,lie:'upright',rain:.3,tread:.2}
} as const satisfies Record<string,Look>
export type Finish=keyof typeof looks
const names=Object.keys(looks) as Finish[],rows=names.map(n=>looks[n] as Look),LAYERS=names.length-6

// How a place is lived in. lived.ts sets it when a venue is built: age from 0
// (opened yesterday) to 1, how far old roofs have settled in metres, and how
// often a window has a flower box, washing, a cooler or a dish beside it.
// Seen from the far end of the ring a wall lives by its unevenness, its courses and the shade in its
// windows. body says how much of that a place gets: 1, or 0 in the two halls, which are looked at from near.
export type Habit={body:number,age:number,sag:number,box:number,wash:number,cool:number,dish:number,awn?:number,cloth?:readonly number[],
 // How far, in metres, the wind lifts a roof of cloth. 0: it hangs still.
 airs?:number,
 // How much of the sky over a roof of cloth one still has under it. 0: only the sun comes through.
 thin?:number,low:boolean}
export const habit:Habit={body:1,age:.7,sag:.05,box:.05,wash:0,cool:0,dish:0,low:false}
const worn={value:.7},body={value:1}
// The lawn that large panes look over, as [x0, z0, x1, z1] in the world. Nothing: they stand somewhere in a town.
const facing={value:new T.Vector4()}
export const looksOver=(x0=0,z0=0,x1=0,z1=0)=>{facing.value.set(x0,z0,x1,z1)}
// Seconds of the ride, how far cloth lifts, and where the wind goes to.
const airs={value:new T.Vector4(0,0,.8,.6)},thin={value:0}
export const blowing=(seconds:number)=>{airs.value.x=seconds}
export const ageing=(h:Habit)=>{Object.assign(habit,h);worn.value=h.age;body.value=h.body;airs.value.y=h.airs??0;thin.value=h.thin??0}

// ---------------------------------------------------------------- the array
// Until the pictures are here every layer is flat, as bright as the mean of the pictures.
function layers(flat=128){
 const t=new T.DataArrayTexture(new Uint8Array(4*LAYERS).fill(flat),1,1,LAYERS)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
const tone={value:null as T.DataArrayTexture|null},relief={value:null as T.DataArrayTexture|null}
let waiting:Promise<void>|undefined
export function loadSurfaces(){
 return waiting??=typeof Image==='undefined'?Promise.resolve():Promise.all(['places/finishes','places/finishes-n'].map(n=>picture(n,{layers:LAYERS,repeat:true}) as Promise<T.DataArrayTexture>))
  .then(([a,b])=>{tone.value=a;relief.value=b},e=>{waiting=undefined;throw e})
}

// ---------------------------------------------------------------- the material
const list=(v:number[])=>`float[${v.length}](${v.map(x=>x.toFixed(3)).join(',')})`
const masses=(k:string)=>(['render','brick','stone','concrete','blocks'] as Finish[]).map(n=>k+'=='+names.indexOf(n)).join('||')
function made(low:boolean){
 const m=new T.MeshStandardMaterial({roughness:.6,side:T.FrontSide})
 m.name=low?'Structure, plain':'Structure'
 m.onBeforeCompile=s=>{
  s.uniforms.body_=body;s.uniforms.airs_=airs;s.uniforms.facing_=facing
  if(!low){s.uniforms.old_=worn;s.uniforms.thin_=thin;s.uniforms.finishA=tone;s.uniforms.finishN=relief;tone.value??=layers(180);relief.value??=layers();void loadSurfaces().catch(()=>{})}
  // Only seats carry dim. Read without a buffer it would hold whatever another program left there.
  s.vertexShader=`attribute vec4 ink,lay;
   #ifdef USE_INSTANCING_COLOR
   attribute float dim;
   #else
   #define dim 0.
   #endif
   varying vec3 vInk;varying float vOpen,vUp;
   ${low?'':`uniform vec4 airs_;
   // Cloth over people's heads is never quite still: three waves that do not meet the same way twice, and gusts that cross the ring. A roof lifts
   // off its frame and lies down again; a wall only shows it in the light, for lettering hangs a finger before it.
   vec3 blown_(vec3 p){vec2 d=airs_.zw,e=vec2(-d.y,d.x);float t=airs_.x,s=dot(p.xz,d),c=dot(p.xz,e),gust=.35+.65*smoothstep(-.6,.9,sin(t*.41-s*.05+1.7*sin(t*.093+c*.03)));
    float A=s*.62-t*1.7+c*.23+p.y*.5,B=s*1.35-t*2.9-c*.55+1.3+p.y*.9,C=c*.83+t*1.15+s*.31;
    return vec3(.62*sin(A)+.26*sin(B)+.34*sin(C),(.62*cos(A)*vec2(.62,.23)+.26*cos(B)*vec2(1.35,-.55)+.34*cos(C)*vec2(.31,.83)))*gust;}`}
   ${low?'varying vec3 at_;varying float mass_;':'varying vec3 at_,out_,lay_;flat varying int kind_;'}\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vInk=ink.rgb*ink.rgb;vOpen=lay.w*(1.-dim);vUp=normal.y;
   ${low?`at_=position;{int k=int(ink.w*255.+.5);mass_=abs(normal.y)>.3?k==${names.indexOf('canvas')}?-1.:0.:k==${names.indexOf('ashlar')}?2.:${masses('k')}?1.:0.;}`:`{
    vec3 size_=vec3(1.);
    #ifdef USE_INSTANCING
    size_=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    #endif
    at_=position*size_;out_=normal/size_;lay_=lay.xyz;kind_=int(ink.w*255.+.5);}
    #ifndef USE_INSTANCING
    if(airs_.y>0.&&kind_==${names.indexOf('canvas')}&&abs(normal.y)>.35)transformed.y+=airs_.y*smoothstep(1.9,2.7,position.y)*(blown_(position).x+1.2)*.45;
    #endif`}`).replace('#include <beginnormal_vertex>',low?'#include <beginnormal_vertex>':`#include <beginnormal_vertex>
    #ifndef USE_INSTANCING
    if(airs_.y>0.&&int(ink.w*255.+.5)==${names.indexOf('canvas')}){vec3 b_=blown_(position);vec2 g_=b_.y*airs_.zw+b_.z*vec2(-airs_.w,airs_.z);float high=smoothstep(1.5,2.6,position.y)*airs_.y*3.2;
     // The two faces of one sheet tilt together.
     if(abs(normal.y)>.35)objectNormal=normalize(objectNormal-sign(normal.y)*high*vec3(g_.x,0.,g_.y));else objectNormal=normalize(objectNormal+sign(dot(normal.xz,airs_.zw)+1e-3)*high*.8*vec3(g_.x*.5,b_.x*.6,g_.y*.5));}
    #endif`)
  s.fragmentShader=`varying vec3 vInk;varying float vOpen,vUp;uniform float body_;uniform vec4 facing_;
   float ha_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float va_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha_(i),ha_(i+vec2(1.,0.)),f.x),mix(ha_(i+vec2(0.,1.)),ha_(i+1.),f.x),f.y);}\n`+(low?'varying vec3 at_;varying float mass_;\n':`varying vec3 at_,out_,lay_;flat varying int kind_;uniform highp sampler2DArray finishA,finishN;uniform float old_,thin_;
   // The same noise with its slope: value, then how steep it is each way.
   vec3 vd_(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=ha_(i),b=ha_(i+vec2(1.,0.)),c=ha_(i+vec2(0.,1.)),e=ha_(i+1.),k=a-b-c+e;return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,d*(vec2(b-a,c-a)+k*u.yx));}
   const float tile_[${rows.length}]=${list(rows.map(r=>r.tile))};const float deep_[${rows.length}]=${list(rows.map(r=>r.deep))};const float metal_[${rows.length}]=${list(rows.map(r=>r.metal))};
   const float rain_[${rows.length}]=${list(rows.map(r=>r.rain))};const float tread_[${rows.length}]=${list(rows.map(r=>r.tread))};
   vec2 slope_;float rough_,met_;vec2 gx_,gy_;
   // One layer of the scans as a stain metres wide. Those need no sharpness along the slant, which reads up to eight times.
   float stain_(vec2 p,float l,vec2 gx,vec2 gy){return textureLod(finishA,vec3(p,l),.5*log2(max(max(dot(gx,gx),dot(gy,gy))*float(textureSize(finishA,0).x*textureSize(finishA,0).x),1e-9))).g;}
   mat3 frame_(vec3 P,vec3 N,vec2 a,vec2 b){vec3 q0=dFdx(P),q1=dFdy(P),u=cross(q1,N),v=cross(N,q0),t=u*a.x+v*b.x,w=u*a.y+v*b.y;float d=max(dot(t,t),dot(w,w)),k=d==0.?0.:inversesqrt(d);return mat3(t*k,w*k,N);}\n`)
   +s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=vInk;
   ${low?`if(mass_>.5&&body_>0.){vec2 q=vec2(at_.x+at_.z*.83,at_.y);diffuseColor.rgb*=1.+body_*(.27*(va_(q*vec2(.62,.4))-.5)+.20*(va_(q*vec2(1.9,.8)+7.)-.5));}
   // Cut stone keeps its courses in the plain look too, with the bleached, the ochre and the sooty patches of the full one.
   if(mass_>1.5){vec2 q=vec2(at_.x+at_.z*.83,at_.y*2.8);float w=max(fwidth(q.y),1e-4),row=floor(q.y),x=q.x*.82+.5*mod(row,2.)+.22*ha_(vec2(row,5.)),near_=1.-smoothstep(.45,1.1,w),big=va_(q*vec2(.4,.2)),mid=va_(q*vec2(1.3,.4)+9.);
    diffuseColor.rgb*=(1.+near_*.16*(ha_(vec2(floor(x),row))-.5))*(1.-near_*.5*(1.-smoothstep(.05,.09+w,fract(q.y)))/(1.+w*2.));
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.14,1.13,1.12),smoothstep(.42,.78,big*.6+mid*.4))*mix(vec3(1.),vec3(1.03,.93,.79),smoothstep(.55,.9,mid)*.6);
    diffuseColor.rgb*=1.-.28*smoothstep(.56,.86,va_(vec2(q.x*2.7,q.y*.07)+3.)*.62+mid*.38);}`:`{
    vec3 n=normalize(out_),a=dot(lay_,lay_)>.1?normalize(lay_):vec3(1.,0.,0.),b1=normalize(cross(a,abs(a.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b2=cross(a,b1),U,V;
    float up=n.y,flat_=smoothstep(.55,.8,abs(up));
    if(${rows.map((r,i)=>r.lie==='upright'?'kind_=='+i:'').filter(Boolean).join('||')}){
     if(abs(n.y)>.7){U=abs(a.y)<.5?a:vec3(1.,0.,0.);V=vec3(-U.z,0.,U.x);}
     else{U=abs(n.x)>abs(n.z)?vec3(0.,0.,1.):vec3(1.,0.,0.);V=vec3(0.,1.,0.);}
    }else{
     float n1=abs(dot(n,b1)),n2=abs(dot(n,b2)),na=abs(dot(n,a));
     U=na>max(n1,n2)?b1:a;V=na>max(n1,n2)?b2:n2>n1?b1:b2;
     if(${rows.map((r,i)=>r.lie==='across'?'kind_=='+i:'').filter(Boolean).join('||')}){vec3 t=U;U=V;V=t;}
    }
    float k=1./tile_[kind_],l=kind_==${names.indexOf('blocks')}?${names.indexOf('render')}.:kind_>=${LAYERS}?${names.indexOf('precast')}.:float(kind_);vec3 px=dFdx(at_),py=dFdy(at_);
    vec2 uv=vec2(dot(at_,U),dot(at_,V))*k;gx_=vec2(dot(px,U),dot(px,V))*k;gy_=vec2(dot(py,U),dot(py,V))*k;
    vec3 c=textureGrad(finishA,vec3(uv,l),gx_,gy_).rgb,q=textureGrad(finishN,vec3(uv,l),gx_,gy_).rgb;
    // A square metre of brick is laid again and again over a tower. From afar its light and dark halves stood there as a check: what is
    // broader than a few bricks is taken out of it again, and the long stains below, which never repeat, do that work.
    if(kind_==${names.indexOf('brick')}){float gone_=smoothstep(.004,.022,max(length(px),length(py)));if(gone_>0.){float top_=log2(float(textureSize(finishA,0).x));vec3 w_=vec3(.333);c*=mix(1.,dot(textureLod(finishA,vec3(uv,l),top_).rgb,w_)/max(.1,dot(textureLod(finishA,vec3(uv,l),max(0.,top_-2.6)).rgb,w_)),gone_);}}
    // Three coats of light paint fill the grain of a board: what is left of it is a breath of tone and the ridges a low sun finds. Bare, it was marble.
    float coat_=0.;if(kind_==${names.indexOf('timber')}){float most_=max(vInk.r,max(vInk.g,vInk.b));coat_=smoothstep(.22,.50,dot(vInk,vec3(.3,.6,.1)))*(1.-smoothstep(.22,.45,(most_-min(vInk.r,min(vInk.g,vInk.b)))/max(most_,.01)));c=mix(c,vec3(.707),.76*coat_);}
    diffuseColor.rgb*=2.*c*c;slope_=(q.rg*2.-1.)*deep_[kind_]*(1.-.62*coat_);rough_=mix(q.b,.52,.6*coat_);met_=metal_[kind_];
    // The same wall is never one colour over its whole length.
    vec2 far_=vec2(at_.x+at_.z*.83,at_.y+at_.z*.31);
    vec2 fx=dFdx(far_),fy=dFdy(far_);float wide=stain_(far_*.043,1.,fx*.043,fy*.043),mid=stain_(far_.yx*.17+.3,9.,fx*.17,fy*.17);
    diffuseColor.rgb*=1.+.34*(wide-.707)+.3*(mid-.707);
    // Rain washes dust down the wall. It gathers under ledges, where little light comes.
    float way=abs(n.x)>abs(n.z)?at_.z:at_.x,rain=0.;
    if(flat_<1.){vec2 wx=abs(n.x)>abs(n.z)?px.zy:px.xy,wy=abs(n.x)>abs(n.z)?py.zy:py.xy,k1=vec2(.37,.021),k2=vec2(1.31,.05);float run=stain_(vec2(way,at_.y)*k1+vec2(0.,.4),1.,wx*k1,wy*k1),run2=stain_(vec2(way,at_.y)*k2+vec2(.2,0.),1.,wx*k2,wy*k2);
     rain=(1.-flat_)*rain_[kind_]*(1.-smoothstep(.56,.70,run*.6+run2*.4));}
    // Feet, birds and leaves on the level faces.
    float worn=0.;if(up>.5){float spot=stain_(at_.xz*.31,1.,px.xz*.31,py.xz*.31);worn=(1.-smoothstep(.60,.76,spot*.6+wide*.4))*smoothstep(.5,.9,up)*tread_[kind_];}
    float hem=(1.-flat_)*exp(-max(at_.y,0.)*2.6)*.5*min(1.,rain_[kind_]*1.6);
    float dirt=clamp(rain*(.55+.45*(1.-vOpen))+worn*.75+hem,0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.44,.40,.34)+vec3(.008,.007,.005),dirt*.62);
    rough_=mix(rough_,.92,dirt*.6);met_*=1.-.6*dirt;
    // Navy cloth and navy boards with the low sun behind the eye: every crease and every wiped patch threw a gleam, and they looked like marble. Dark vinyl on a scaffold is dull.
    if(kind_==${names.indexOf('canvas')}||kind_==${names.indexOf('fibre')}){float dark_=1.-smoothstep(.03,.22,dot(vInk,vec3(.2126,.7152,.0722)));rough_=mix(rough_,.92,min(1.,(kind_==${names.indexOf('fibre')}?1.3:.8)*dark_));slope_*=1.-.5*dark_;}
    vec2 seat_=uv*tile_[kind_];float reach_=max(length(px),length(py));
    if(body_>0.&&flat_<.5&&(${masses('kind_')})){
     // Built by hand: no wall is flat over four metres, nor over one. Hollows keep the dust, humps the sun.
     vec3 w1=vd_(seat_*vec2(.24,.31)+3.),w2=vd_(seat_*vec2(.83,.71)+w1.x*1.7),w3=vd_(seat_*2.6);float q3=1.-smoothstep(.06,.24,reach_);
     float rough3=kind_==${names.indexOf('render')}||kind_==${names.indexOf('blocks')}?1.:.62;slope_-=body_*rough3*(.085*w1.yz+.105*w2.yz+.075*q3*w3.yz);
     diffuseColor.rgb*=1.+body_*rough3*(.22*(w1.x-.5)+.23*(w2.x-.5)+.16*q3*(w3.x-.5));
    }
    if(body_>0.&&kind_==${names.indexOf('glass')}&&flat_<.5){
     // Old panes hang a little askew, so each shows another piece of the sky.
     vec3 w=vd_(seat_*vec2(2.1,1.3)+lay_.xy*40.);slope_=body_*((lay_.xz-.5)*vec2(.10,.16)+.016*w.yz);rough_=.07;
     diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.92,1.,1.07),vec3(1.5,1.12,.74),step(.80,lay_.y)),.8*body_);
    }
    if(kind_==${names.indexOf('mirror')}){vec3 w=vd_(seat_*vec2(1.3,.9)+lay_.xy*40.);slope_=(lay_.xz-.5)*vec2(.012,.02)+.004*w.yz;rough_=.05;diffuseColor.rgb=vInk*(.10+.25*va_(at_.xy*1.7+at_.z));}
    float fine_=1.-smoothstep(.25,.9,max(length(px),length(py))*8.),slope_up=smoothstep(.2,.34,up)*(1.-smoothstep(.93,.985,up));
    bool wall_=kind_==${names.indexOf('render')}||kind_==${names.indexOf('brick')}||kind_==${names.indexOf('stone')}||kind_==${names.indexOf('concrete')}||kind_==${names.indexOf('blocks')};
    if(wall_&&flat_<.5&&abs(n.y)<.2){
     // The sun has taken colour out of the upper wall, the ground sends damp and moss up its foot.
     float hi=smoothstep(2.5,11.,at_.y)*(.6+.8*va_(vec2(way*.23,at_.y*.4)));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.86)*1.09,min(1.,hi)*old_*.8);
     float tide=.25+.75*va_(vec2(way*.6,3.7))+.35*va_(vec2(way*2.9,8.1)),damp=smoothstep(tide,tide*.35,at_.y)*step(-.6,at_.y);
     diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.68,.60),damp*.75*old_);
     if(kind_==${names.indexOf('render')}||kind_==${names.indexOf('blocks')}){
      // Where it fell off it was filled and painted again, never in quite the same white. Its rim shows only here and there.
      float p=va_(vec2(way*.42+floor(at_.x*.02)*7.,at_.y*.55))*.62+va_(vec2(way*1.9,at_.y*2.3))*.27+va_(vec2(way*7.,at_.y*7.))*.11,q=smoothstep(.665,.675,p),q2=smoothstep(.31,.30,p);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.90,.895,.875),q*old_)*mix(vec3(1.),vec3(1.05,1.045,1.03),q2*old_);
      float edge=smoothstep(.018,.0,abs(p-.67))*fine_*smoothstep(.42,.78,va_(vec2(way*1.3+3.,at_.y*1.7)));diffuseColor.rgb*=1.-.13*edge*old_;
     }else if(kind_==${names.indexOf('brick')}){
      // Patches laid again with other bricks, and the odd one that was fired too long.
      float row=floor(at_.y*14.),col=floor(way*4.8+.5*mod(row,2.));float p=va_(vec2(col*.14+row*.013,row*.075));float one=ha_(vec2(col,row));
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,1.06,.98),step(.79,p)*old_*.8)*mix(vec3(1.),vec3(.78,.77,.80),step(p,.17)*old_*.7);
      diffuseColor.rgb*=1.-(.34*step(.955,one)-.22*step(one,.03))*fine_*old_;
      // Salt comes out of the joints.
      diffuseColor.rgb=mix(diffuseColor.rgb,min(vec3(.55,.52,.48),diffuseColor.rgb*2.4+.02),smoothstep(.66,.92,va_(vec2(way*.8+5.,at_.y*1.1)))*.17*old_*(.6+.8*va_(vec2(way*5.,at_.y*9.))));
     }else if(kind_==${names.indexOf('stone')}){
      float row=floor(at_.y*2.),col=floor(way+.5*mod(row,2.)),one=ha_(vec2(col,row));float seen_=1.-smoothstep(.18,.5,reach_);diffuseColor.rgb*=1.+old_*((.12+.16*body_*seen_)*(one-.5)+.10*step(.93,one)-.13*step(one,.05));
      // Each block was dressed by another hand and sits a little proud or deep. The joint under it is in shade.
      vec2 in_=fract(vec2(way+.5*mod(row,2.),at_.y*2.)),dw_=max(fwidth(vec2(way,at_.y*2.)),1e-4);slope_+=body_*seen_*(vec2(one,ha_(vec2(row,col+9.)))-.5)*.16;
      diffuseColor.rgb*=1.-body_*seen_*.34*max(1.-smoothstep(.0,.045+dw_.y,in_.y),.8*(1.-smoothstep(.0,.022+dw_.x,in_.x)))*(.45+.55*one);
     }
    }
    if(kind_==${names.indexOf('blocks')}&&flat_<.5&&abs(n.y)<.2){
     float row=floor(at_.y*2.8),x_=way*.82+.5*mod(row,2.)+.22*ha_(vec2(row,5.)),one=ha_(vec2(floor(x_),row));vec2 in_=vec2(fract(x_),fract(at_.y*2.8)),dw_=max(fwidth(vec2(way*.82,at_.y*2.8)),1e-4);float seen_=1.-smoothstep(.45,1.1,dw_.y);
     // The wash is thin on the high places of the wall, and under what sticks out the old red comes through.
     float bald=smoothstep(.52,.80,va_(vec2(way*.34+2.,at_.y*.21))*.55+va_(vec2(way*1.7,at_.y*.9)+4.)*.30+va_(vec2(way*6.,at_.y*3.1))*.15),soot=smoothstep(.55,.85,va_(vec2(way*1.9+8.,at_.y*.16))*.7+va_(vec2(way*7.,at_.y*1.3))*.3);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.42,.46,.12)))*vec3(1.42,1.22,.92),bald*.55*old_);diffuseColor.rgb*=mix(vec3(1.),vec3(.80,.70,.58),soot*.6*old_);
     float bed_=1.-smoothstep(.05,.09+dw_.y,in_.y),head_=1.-smoothstep(.016,.03+dw_.x,in_.x),lip_=(1.-smoothstep(.02,.05+dw_.y,abs(in_.y-.13)));
     diffuseColor.rgb*=(1.+seen_*.16*(one-.5))*(1.-seen_*.60*max(bed_,.8*head_)/(1.+dw_.y*2.))*(1.+seen_*.10*lip_);slope_.y+=seen_*.35*bed_;
    }
    if(kind_==${names.indexOf('ashlar')}&&flat_<.5){
     // The sun has bleached what it reaches, iron in the stone runs out ochre, and under every ledge soot and lichen come down in tongues.
     float a1=va_(vec2(way*.31,at_.y*.47)),a2=va_(vec2(way*1.27,at_.y*1.09)+9.),a3=va_(vec2(way*5.3,at_.y*4.7)),a4=va_(vec2(way*17.,at_.y*15.));
     diffuseColor.rgb*=mix(vec3(1.),vec3(1.17,1.16,1.15),smoothstep(.42,.78,a1*.6+a2*.4)*old_);
     diffuseColor.rgb*=mix(vec3(1.),vec3(1.03,.92,.77),smoothstep(.58,.88,a2*.7+a3*.3)*.75*old_);
     float tongue=va_(vec2(way*2.7,at_.y*.19)+3.)*.62+va_(vec2(way*.43,at_.y*.83)+4.)*.38;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.182,.165)+diffuseColor.rgb*.18,smoothstep(.56,.86,tongue+.10*(a3-.5))*.62*old_);
     diffuseColor.rgb*=1.+fine_*(.16*(a3-.5)+.20*(a4-.5));slope_+=fine_*vec2(a4-.5,a3-.5)*.10;
    }
    if(kind_==${names.indexOf('tile')}&&abs(up)<.97){
     // Clay tiles with one roll each, a foot wide and a foot to the weather, row over row. No two came out of the same place
     // in the kiln, those of the last storm are redder, and every one lies at its own angle, so the sky flickers over them.
     vec3 h_=normalize(vec3(n.z+1e-5,0.,-n.x)),s_=cross(h_,n);s_*=s_.y<0.?-1.:1.;
     vec2 to_=vec2(1./.30,1./.29),p=vec2(dot(at_,h_),dot(at_,s_))*to_,dw_=vec2(max(abs(dot(px,h_)),abs(dot(py,h_))),max(abs(dot(px,s_)),abs(dot(py,s_))))*to_;
     float row=floor(p.y);p.x+=.06*ha_(vec2(row,3.));vec2 id=vec2(floor(p.x),row),in_=fract(p);float one=ha_(id),two=ha_(id.yx+7.),near_=1.-smoothstep(.35,1.3,max(dw_.x,dw_.y)),mid_=1.-smoothstep(1.2,5.,dw_.y);
     float even_=facing_.z>facing_.x?.36:1.,bed=va_(p*vec2(.11,.09)),patch_=va_(p*vec2(.045,.06)+31.),few=va_(p*vec2(.43,.55)+5.);
     // On the houses round the ring in Calgary the rows are pressed sheets under one coat of paint: the same steps, and nothing of the kiln.
     diffuseColor.rgb*=1.+even_*(near_*(.30*(one-.5)+.16*step(.95,two)-.20*step(two,.05))+mid_*.24*(few-.5)+.34*(bed-.5));
     diffuseColor.rgb*=mix(vec3(1.),two<.5?vec3(.97,1.,1.06):vec3(1.05,1.,.95),near_*.7*even_)*mix(vec3(1.),vec3(1.12,.94,.84),smoothstep(.68,.74,patch_)*.8*even_);
     // The tail of each row lies a finger proud: a dark line under it, and a pale one where the edge was cut.
     float tail=1.-smoothstep(.10,.20+dw_.y,in_.y),head=(1.-smoothstep(.02,.05+dw_.y,abs(in_.y-.25)))*step(.2,in_.y),side=1.-smoothstep(.02,.07+dw_.x,min(in_.x,1.-in_.x));
     diffuseColor.rgb*=(1.-.68*near_*tail*mix(.45,1.,step(.9,even_)))*(1.+.16*near_*head*even_)*(1.-.26*near_*side*even_)*mix(1.,.86,mid_*(1.-near_)*even_);
     // The roll in the middle of each, and the pan beside it.
     slope_.x+=near_*.13*sin(6.283*in_.x);
     slope_+=near_*even_*(vec2(one,ha_(id+19.))-.5)*vec2(.13,.17);rough_=mix(.90,.82+.16*two,near_);
     // Grey lichen in rounds, and soot that rain has drawn down in lines.
     float li=va_(p*vec2(1.7,1.2)+3.)*.55+va_(p*vec2(4.6,3.1))*.45;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.225,.16),smoothstep(.56,.78,li)*.36*old_);
     diffuseColor.rgb*=1.-.24*smoothstep(.52,.9,va_(vec2(p.x*.31,p.y*.02)))*old_;
    }
    if((kind_==${names.indexOf('slate')}||kind_==${names.indexOf('stoneslate')})&&abs(up)<.97){bool pale_=kind_==${names.indexOf('stoneslate')};
     // Slates of a hand and a half by a hand, nailed row over row, each in the half of the one below. No two were split from
     // the same stone, those of the last storm are blue, and every one lies at its own angle, so the sky flickers over them.
     vec3 h_=normalize(vec3(n.z+1e-5,0.,-n.x)),s_=cross(h_,n);s_*=s_.y<0.?-1.:1.;
     vec2 to_=pale_?vec2(1./.33,1./.21):vec2(1./.21,1./.115),p=vec2(dot(at_,h_),dot(at_,s_))*to_,dw_=vec2(max(abs(dot(px,h_)),abs(dot(py,h_))),max(abs(dot(px,s_)),abs(dot(py,s_))))*to_;
     float row=floor(p.y);p.x+=.5*mod(row,2.)+.16*ha_(vec2(row,3.));vec2 id=vec2(floor(p.x),row),in_=fract(p);float one=ha_(id),two=ha_(id.yx+7.),near_=1.-smoothstep(.35,1.3,max(dw_.x,dw_.y)),mid_=1.-smoothstep(1.2,5.,dw_.y);
     float bed=va_(p*vec2(.11,.09)),patch_=va_(p*vec2(.045,.06)+31.),few=va_(p*vec2(.43,.55)+5.);
     diffuseColor.rgb*=1.+near_*(.30*(one-.5)+.16*step(.95,two)-.20*step(two,.05))+mid_*.24*(few-.5)+.34*(bed-.5);
     diffuseColor.rgb*=mix(vec3(1.),two<.5?vec3(.97,1.,1.06):vec3(1.05,1.,.95),near_*.7)*mix(vec3(1.),vec3(.86,.94,1.10),smoothstep(.68,.74,patch_)*.8);
     // The tail of each row lies a finger proud: a dark line under it, and a pale one where the edge was cut.
     float tail=1.-smoothstep(.05,.10+dw_.y,in_.y),head=(1.-smoothstep(.02,.05+dw_.y,abs(in_.y-.17)))*step(.12,in_.y),side=1.-smoothstep(.015,.035+dw_.x,min(in_.x,1.-in_.x));
     diffuseColor.rgb*=(1.-(pale_?.52:.40)*near_*tail)*(1.+.10*near_*head)*(1.-.20*near_*side);
     slope_+=near_*(vec2(one,ha_(id+19.))-.5)*vec2(.13,.17);rough_=pale_?.93:mix(.62,.50+.22*two,near_);
     // Grey lichen in rounds, and soot that rain has drawn down in lines.
     float li=va_(p*vec2(.9,.5)+3.)*.6+va_(p*vec2(2.6,1.5))*.4;if(pale_){
      // Lichen covers nearly all of it: rounds of bone white and mustard, bare dark stone only where a slate is new or the rain runs, moss in the joints.
      float l2=va_(p*vec2(.23,.31)+17.)*.55+va_(p*vec2(.71,.93)+2.)*.45,l3=va_(p*vec2(3.7,2.9)+11.);
      diffuseColor.rgb*=mix(1.,.62,smoothstep(.55,.80,l2)*.8)*(1.+.42*(li-.5)+near_*.34*(l3-.5));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.0,.70),smoothstep(.56,.74,va_(p*vec2(.37,.41)+41.))*.6);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.09,.05),near_*tail*.35*smoothstep(.4,.7,l2));
     }else diffuseColor.rgb=mix(diffuseColor.rgb,min(vec3(.26,.27,.24),diffuseColor.rgb*2.2+.012),smoothstep(.70,.80,li)*.45*old_);
     diffuseColor.rgb*=1.-.24*smoothstep(.52,.9,va_(vec2(p.x*.31,p.y*.02)))*old_;
    }
    // Roofs: each tile its own tone, moss and lichen where the sun does not dry them.
    if(slope_up>.01&&(kind_==${names.indexOf('brick')}||kind_==${names.indexOf('stone')}||kind_==${names.indexOf('timber')}||kind_==${names.indexOf('fibre')}||kind_==${names.indexOf('sheet')})){
     bool tin=kind_==${names.indexOf('sheet')};vec2 cell=floor(vec2(dot(at_,a)*4.3,dot(at_,b2)*2.9+dot(at_,b1)*2.9));float one=ha_(cell);if(!tin)diffuseColor.rgb*=1.+slope_up*fine_*old_*(.20*(one-.5)-.2*step(.965,one));
     float shady=.55;
     #if NUM_DIR_LIGHTS > 0
     shady=1.-smoothstep(.1,.8,dot(normalize(vNormal),directionalLights[0].direction));
     #endif
     float m=va_(at_.xz*.55+at_.y*.3)*.5+va_(at_.xz*2.3)*.3+va_(at_.xz*9.)*.2,green=smoothstep(.64-.16*shady,.74-.1*shady,m)*slope_up*old_*(tin?.35:.8);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.10,.045)+diffuseColor.rgb*.25,green*.75);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.40,.27),step(.88,va_(at_.xz*6.+17.))*slope_up*old_*fine_*(tin?.0:.4));
     // Rain draws the dust down the slope in lines.
     float line=va_(vec2(dot(at_,a)*2.1,at_.y*.35));diffuseColor.rgb*=1.-.16*smoothstep(.55,.95,line)*slope_up*old_;rough_=mix(rough_,.95,green);met_*=1.-green;
    }}`}`)
  // The sun comes through a roof of cloth on the fast setting too: from below the white tents of Rome were olive.
  if(low)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
   if(mass_<-.5)reflectedLight.directDiffuse+=directionalLights[0].color*max(0.,-dot(nonPerturbedNormal,directionalLights[0].direction))*diffuseColor.rgb*vec3(.27,.268,.255);
   #endif`)
  if(!low)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough_,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=met_;')
   .replace('#include <normal_fragment_maps>',`{vec2 t=slope_;float z=sqrt(max(.05,1.-dot(t,t)));mat3 f=frame_(-vViewPosition,normal,gx_,gy_);normal=normalize(f*vec3(t*faceDirection,z));}`)
   // A window is two sheets of glass: it gives back three times what paint does.
   .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>\n   if(kind_==${names.indexOf('glass')})material.specularColor=mix(material.specularColor,vec3(.075),body_);if(kind_==${names.indexOf('mirror')})material.specularColor=vec3(.34,.36,.37);
   // Painted sheet that has gone dull, seen along its slope with the sun beyond: the red roofs of a stand were as white as a cloud.
   if(kind_==${names.indexOf('fibre')}){float dull_=smoothstep(.72,.90,rough_);material.specularF90=mix(1.,.24,dull_);material.specularColor*=mix(1.,.4,dull_);}`)
   // Sun on the far side of a cloth comes through it, warmed by the weave.
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
   if(kind_==${names.indexOf('mirror')}){
    // Where the ray meets the lawn, what stands on it, and over its far side the stand and the trees with an uneven top.
    vec3 r_=reflect(-inverseTransformDirection(geometryViewDir,viewMatrix),inverseTransformDirection(normal,viewMatrix)),sun_=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
    float az_=atan(r_.x,r_.z)*30.,top_=(1.-.9*smoothstep(9.,17.,at_.y))*.085+.05*va_(vec2(az_*.21,3.))+.05*va_(vec2(az_*.9,9.))+.016*va_(vec2(az_*4.1,5.)),e_=max(length(vec2(dFdx(r_.y),dFdy(r_.y))),.002);
    vec3 lit_=directionalLights[0].color*RECIPROCAL_PI*max(sun_.y,.05),all_=ambientLightColor*RECIPROCAL_PI+lit_*.16,over_=reflectedLight.indirectSpecular;
    vec3 wood_=(lit_*.30+all_)*mix(vec3(.030,.044,.018),vec3(.085,.110,.042),va_(vec2(az_*2.3,r_.y*90.)));
    // Low over the lawn the long front of a stand: shade under its roof with people in it.
    wood_=mix(wood_,(lit_*.22+all_)*mix(vec3(.05,.05,.055),vec3(.24,.22,.20),step(.62,ha_(floor(vec2(az_*5.,r_.y*260.))))),(1.-smoothstep(.030,.036,r_.y))*step(.38,va_(vec2(az_*.13,21.))));
    vec3 c_=mix(wood_,over_,smoothstep(top_-e_,top_+e_,r_.y));
    if(r_.y<0.){float far_=max(at_.y,.3)/max(-r_.y,.004);vec2 g_=at_.xz+r_.xz*far_;vec3 turf_=(lit_+all_)*vec3(.085,.135,.030)*(.8+.4*va_(g_*.09))*(1.+.16*sign(sin(g_.x*1.12)));
     turf_=mix((lit_*.35+all_)*vec3(.16,.13,.11),turf_,smoothstep(4.,7.,far_));turf_=mix(turf_,(lit_*.5+all_)*vec3(.22,.20,.18),.8*step(.80,va_(g_*.21+5.))*step(.5,va_(g_*.9))*smoothstep(9.,14.,far_));c_=mix(turf_,wood_,smoothstep(-e_*1.5,0.,r_.y+.004));}
    if(facing_.z>facing_.x){
     // A real ring before it. The ray goes over the lawn to its far side and meets what stands there; beside the ring it ends in the trees of the next path.
     vec3 w_=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;vec2 i_=1./(r_.xz+vec2(1e-5)),a_=(facing_.xy-w_.xz)*i_,b_=(facing_.zw-w_.xz)*i_,n_=min(a_,b_),f_=max(a_,b_);
     float in_=max(max(n_.x,n_.y),0.),exit_=min(f_.x,f_.y),ring_=step(in_+32.,exit_)*step(in_,26.),d_=ring_>.5?exit_:13.+6.*va_(vec2(az_*.31,2.)),y_=w_.y+r_.y*d_,u_=ring_>.5?dot(w_.xz+r_.xz*d_,f_.x<f_.y?vec2(0.,1.):vec2(1.,0.)):az_*.45,p_=max(e_*d_,.02);
     vec2 q_=w_.xz+r_.xz*(w_.y/max(-r_.y,1e-4));
     // The leaves of a tree near by: light and dark in clumps, holes with the sky in them near the top.
     float A_=va_(vec2(u_*1.3,y_*1.1)),B_=mix(va_(vec2(u_*3.1+3.,y_*2.8)),.5,smoothstep(.20,.55,p_)),C_=mix(va_(vec2(u_*7.3,y_*6.7+7.)),.5,smoothstep(.10,.30,p_)),gone_=-1.;
     vec3 leaf_=(lit_*.40*smoothstep(.34,.86,.36*A_+.34*B_+.30*C_)+all_*.62)*mix(vec3(.050,.066,.026),vec3(.108,.128,.050),.5*B_+.5*C_);leaf_*=mix(.55,1.,smoothstep(.15,.65,.5*A_+.5*C_));
     if(ring_<.5){
      float crown_=9.5+5.*va_(vec2(u_*.23,1.))+1.8*(B_-.5);
      vec3 path_=(lit_*.45+all_)*mix(vec3(.24,.115,.075),vec3(.10,.11,.10),step(.55,va_(q_*.9))*.7);path_=mix(path_,(lit_*.5+all_)*vec3(.40,.41,.40),step(.80,va_(q_*1.7+9.)));
      c_=mix(y_<0.?path_:mix((lit_*.12+all_*.8)*vec3(.075,.062,.05),leaf_,smoothstep(1.6,3.2,y_+1.2*(A_-.5))),over_,smoothstep(crown_-p_,crown_+p_,y_));top_=crown_;
     }else{
      float g1_=va_(q_*.11),st_=smoothstep(-.12,.12,sin((q_.x*.88+q_.y*.47)*.62));
      vec3 turf_=(lit_*.92+all_)*mix(vec3(.066,.112,.024),vec3(.094,.146,.035),st_)*(.86+.28*g1_);
      // Fences, beds and what else stands on it, each with its own dark.
      vec2 k_=floor(q_/5.5),o_=fract(q_/5.5)-.5;float h1_=ha_(k_),h2_=ha_(k_+9.);turf_=mix(turf_,(lit_*.5+all_)*(h2_<.4?vec3(.42,.42,.40):h2_<.7?vec3(.05,.09,.04):vec3(.30,.06,.045)),step(.80,h1_)*step(abs(o_.x+(h2_-.5)*.5),.05+.04*h2_)*step(abs(o_.y),.30));
      // The far side: boards, rows of people under a roof, its light edge, and over it the trees.
      float bay_=fract(u_/5.2),chair_=ha_(floor(vec2(u_*1.9,y_*2.6))),rows_=smoothstep(.9,1.5,y_)*(1.-smoothstep(5.6,6.0,y_));
      vec3 side_=(lit_*.10+all_*.55)*vec3(.07,.075,.085);
      side_=mix(side_,(lit_*(y_<4.2?.42:.14)+all_*.8)*(chair_<.45?vec3(.045,.05,.06):chair_<.75?vec3(.30,.28,.27):vec3(.17,.10,.085)),rows_*.85);
      side_=mix(side_,(lit_*.75+all_)*(ha_(vec2(floor(u_/5.2),4.))<.5?vec3(.60,.60,.58):vec3(.05,.17,.12)),1.-step(1.05,y_));
      side_=mix(side_,(lit_*.8+all_)*vec3(.62,.62,.60),smoothstep(6.9-p_,6.9+p_,y_)*(1.-smoothstep(7.7-p_,7.7+p_,y_)));side_*=1.-.6*step(bay_,.05)*step(1.05,y_)*step(y_,6.9);
      // Single old trees before the row behind: a round head each, ragged at its edge.
      float tops_=10.5+4.5*va_(vec2(u_*.055,4.))+2.2*va_(vec2(u_*.31,6.));
      for(int k=-1;k<2;k++){float n_=floor(u_/14.)+float(k),t1_=ha_(vec2(n_,31.)),t2_=ha_(vec2(n_,47.)),v_=(u_-(n_+.5+.6*(t1_-.5))*14.)/(6.4+4.6*t2_);tops_=max(tops_,step(.22,t1_)*(19.+17.*t1_)*(.42+.58*sqrt(max(0.,1.-v_*v_)))*step(abs(v_),1.));}
      tops_+=2.4*(A_-.5);side_=mix(side_,leaf_,smoothstep(7.7-p_,7.7+p_,y_));
      // Toward its top a crown opens: the sky comes through between the sprays, first in specks, then in gaps.
      gone_=smoothstep(-.10-.25*p_,.10+.25*p_,(y_-tops_)*.16+.95*(B_-.5)+.85*(C_-.5));c_=mix(turf_,side_,smoothstep(-p_*.5,p_*.5,y_));
     }
     // A coated pane gives back more than half; behind it, where nothing bright is mirrored, one sees a little of the room.
     float skim_=pow(1.-saturate(dot(normal,geometryViewDir)),5.);reflectedLight.indirectSpecular=mix(c_*mix(.66,1.,skim_)*mix(1.,vOpen,.5)+all_*.012,over_*vec3(.92,1.,.97)*mix(.34,.92,skim_),gone_<0.?smoothstep(top_-p_,top_+p_,y_):gone_);
    }else{
    float skim_=pow(1.-saturate(dot(normal,geometryViewDir)),5.);reflectedLight.indirectSpecular=mix(over_,c_*mix(.40,1.,skim_)*vOpen,r_.y<top_+e_?1.:0.);
    }
   }
   if(kind_==${names.indexOf('canvas')}){
    // Over the ridge of a roof the low sun lets go of the cloth little by little. The map of the shadows lets go in steps, a white crust with teeth.
    float skims_=0.;
    {float roof_=smoothstep(.45,.75,abs(inverseTransformDirection(nonPerturbedNormal,viewMatrix).y))*step(.4,directionalLights[0].color.g);float down_=dot(nonPerturbedNormal,directionalLights[0].direction);reflectedLight.directDiffuse*=mix(1.,smoothstep(.03,.30,down_),roof_);reflectedLight.directSpecular*=mix(1.,smoothstep(.10,.55,down_),roof_);
     // Where the sun runs along the cloth it is as light as on either side of that: the sky round a low sun lights it. It was a blue band along the ridge.
     skims_=roof_*(1.-smoothstep(.03,.30,down_))*(sqrt(down_*down_+.0256)-max(0.,-down_));}
    float through_=max(0.,-dot(nonPerturbedNormal,directionalLights[0].direction));
    // Not if something stands before what hangs: the cloths of the tables glowed far back under a roof. Looked up a third of a metre nearer to
    // the sun, so that no cloth lies in its own shadow. A roof is left alone, a steep
    // peak too: the low sun grazes it, and the steps of the map were teeth on it (Falsterbo, from the lane).
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
    vec3 before_=vDirectionalShadowCoord[ 1 ].xyz;before_.z-=.35/${farDeep}.;
    float hangs_=1.-smoothstep(.08,.20,abs(inverseTransformDirection(nonPerturbedNormal,viewMatrix).y));
    if(through_*hangs_>0.&&directionalLights[ 1 ].color.g<=0.&&all(greaterThan(before_,vec3(0.)))&&all(lessThan(before_,vec3(1.)))){
     // Nine neighbours of the far map under a soft hill: one alone laid the shade of a tree on a white tent in squares (Rotterdam, from the lane).
     vec2 size_=vec2(textureSize(directionalShadowMap[ 1 ],0)),grid_=before_.xy*size_,own9_=floor(grid_)+.5,part_=grid_-own9_,w0_=.5*(.5-part_)*(.5-part_),w2_=.5*(.5+part_)*(.5+part_),w1_=1.-w0_-w2_;
     float near9_=0.;for(int i_=0;i_<3;i_++)for(int j_=0;j_<3;j_++)near9_+=(i_==0?w0_.x:i_==1?w1_.x:w2_.x)*(j_==0?w0_.y:j_==1?w1_.y:w2_.y)*texture2DCompare(directionalShadowMap[ 1 ],(own9_+vec2(float(i_-1),float(j_-1)))/size_,before_.z);
     through_*=mix(1.,near9_,hangs_);
    }
    #endif
    reflectedLight.directDiffuse+=directionalLights[0].color*(through_+skims_)*diffuseColor.rgb*vec3(.27,.268,.255);
   }
   #if defined(USE_LIGHT_PROBES)
   // On a wet day the whole sky comes through a roof of cloth. Without the sun the white one in Dublin was slate from below.
   if(kind_==${names.indexOf('canvas')})reflectedLight.directDiffuse+=RECIPROCAL_PI*.46*(1.-smoothstep(.8,2.4,directionalLights[0].color.g))*max(vec3(0.),getLightProbeIrradiance(lightProbe,-nonPerturbedNormal))*max(0.,-inverseTransformDirection(nonPerturbedNormal,viewMatrix).y)*diffuseColor.rgb;
   #endif
   #endif
   // Between two lit sails one hangs that no sun reaches from either side. It was black: cloth has the sky behind it as well.
   #ifdef USE_LIGHT_PROBES
   if(thin_>0.&&kind_==${names.indexOf('canvas')})reflectedLight.directDiffuse+=max(vec3(0.),getLightProbeIrradiance(lightProbe,-nonPerturbedNormal))*RECIPROCAL_PI*diffuseColor.rgb*thin_;
   #endif`)
  s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',`{float o=sqrt(clamp(vOpen,.02,1.));reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o*mix(o,1.,.4);
   // Where the light that comes back is worked out for the place (web/light/nooks.ts) it brings its own colour and the people's sun with
   // it, and these two guesses stand back. With both of them the white roof of a stand over a lawn was lilac.
   float guess_=1.;
   #ifdef NOOKED_
   guess_=1.-bouncedTold();
   #endif
   // What little light turns twice under a roof has lost the green of the lawn.
   float g=dot(reflectedLight.indirectDiffuse,vec3(.2126,.7152,.0722)),i=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
   reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,g/max(i,1e-3)*diffuseColor.rgb,guess_*min(1.,3.*(1.-o)));
   // Rows of people in the sun light the roof above them.
   #if NUM_DIR_LIGHTS > 0
   reflectedLight.indirectDiffuse+=guess_*diffuseColor.rgb*directionalLights[0].color*vec3(.036,.034,.030)*(1.-o)*(1.-smoothstep(-.6,1.,vUp));
   #endif
   }`)
 }
 m.customProgramCacheKey=()=>'structure'+low
 return m
}
const kept:[T.MeshStandardMaterial?,T.MeshStandardMaterial?]=[]
// One for the whole game. Leaving a venue only frees its program, not the maps.
export const structure=(low=false)=>{const m=kept[+low]??=made(low);m.userData.kept=true;return m}

// ---------------------------------------------------------------- the parts
const paints=new Map<string,T.MeshStandardMaterial>(),numbers=new WeakMap<T.Material,number>()
export function paint(finish:Finish,colour:number){
 const key=finish+colour;let m=paints.get(key)
 if(!m){paints.set(key,m=new T.MeshStandardMaterial({color:colour,roughness:.7,side:T.DoubleSide}));numbers.set(m,names.indexOf(finish))}
 return m
}
// Inside settle() a part without a finish counts as painted steel. Elsewhere it keeps the shared paint.
let settling=false,called:Record<number,Finish>|undefined
// Older stands name only a colour. The table of the stand says what that colour is made of,
// and a sheet nobody named goes by its gloss: matt is plaster, silk is paint on steel.
const guess=(m:T.MeshStandardMaterial):Finish=>called?.[m.color.getHex()]??(m.roughness>=.8?'render':'steel')
const c=new T.Color()
finishing.dress=(g,m,low)=>{
 const own=numbers.get(m);if(own===undefined&&!settling)return
 const n=g.attributes.position.count,ink=new Uint8Array(4*n),lay=new Int8Array(4*n),from=g.attributes.lay as T.BufferAttribute|undefined,along=g.attributes.along
 // Plain numbers are read from their list, packed ones through the attribute.
 const way=(from??along) as T.BufferAttribute|undefined,s=way?.isBufferAttribute&&!way.normalized?1:0,w=way?.array,W=way?.itemSize??3
 const code=(v:number)=>round(255*sqrt(min(1,max(0,v)))),tint=g.userData.preserveTint?g.attributes.color:undefined
 const kind=own??names.indexOf(guess(m as T.MeshStandardMaterial));c.copy(m.color);const rgb=[c.r,c.g,c.b].map(code)
 for(let i=0;i<n;i++){
  if(tint){ink[4*i]=code(tint.getX(i));ink[4*i+1]=code(tint.getY(i));ink[4*i+2]=code(tint.getZ(i))}else{ink[4*i]=rgb[0];ink[4*i+1]=rgb[1];ink[4*i+2]=rgb[2]}
  ink[4*i+3]=kind;lay[4*i+3]=127
  if(s){lay[4*i]=round(127*w![W*i]);lay[4*i+1]=round(127*w![W*i+1]);lay[4*i+2]=round(127*w![W*i+2])}
  else if(way){lay[4*i]=round(127*way.getX(i));lay[4*i+1]=round(127*way.getY(i));lay[4*i+2]=round(127*way.getZ(i))}
 }
 // Five words a vertex instead of twelve.
 const nor=g.attributes.normal,small=new Int8Array(4*n);for(let i=0;i<n;i++){const x=nor.getX(i),y=nor.getY(i),z=nor.getZ(i),l=sqrt(x*x+y*y+z*z)||1;small[4*i]=round(127*x/l);small[4*i+1]=round(127*y/l);small[4*i+2]=round(127*z/l)}
 for(const k of Object.keys(g.attributes))if(k!=='position')g.deleteAttribute(k)
 g.setAttribute('normal',new T.BufferAttribute(small,4,true));g.setAttribute('ink',new T.BufferAttribute(ink,4,true));g.setAttribute('lay',new T.BufferAttribute(lay,4,true))
 return structure(low)
}
// What a paint is made of.
export const finishOf=(m:T.Material):Finish|undefined=>names[numbers.get(m)??-1]
export type Open=(x:number,y:number,z:number,nx:number,ny:number,nz:number)=>number
export function settle(r:T.Object3D,{cell=0,open,cast=true,made}:{cell?:number,open?:Open,cast?:boolean,made?:Record<number,Finish>}={}){
 // Our material shows one face. A sheet that was painted on both gets its second one.
 r.traverse(o=>{if(!(o instanceof T.Mesh)||o.material.side!==T.DoubleSide||numbers.has(o.material))return
  const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry) as T.BufferGeometry,p=g.attributes.position,n=g.attributes.normal,c=p.count,P=new Float32Array(6*c),N=new Float32Array(6*c)
  for(let i=0;i<c;i++){const j=c+i-i%3+(2-i%3);for(const [k,s] of [[i,1],[j,-1]]){P[3*k]=p.getX(i);P[3*k+1]=p.getY(i);P[3*k+2]=p.getZ(i);N[3*k]=s*n.getX(i);N[3*k+1]=s*n.getY(i);N[3*k+2]=s*n.getZ(i)}}
  const d=new T.BufferGeometry();d.setAttribute('position',new T.BufferAttribute(P,3));d.setAttribute('normal',new T.BufferAttribute(N,3));o.geometry=d})
 settling=true;called=made
 try{bake(r,true,cell)}finally{settling=false;called=undefined}
 const done=new Set<T.BufferAttribute>()
 for(const o of r.children)if(o instanceof T.Mesh){
  o.castShadow=cast;o.receiveShadow=true
  const {position:p,normal:n,lay:l}=o.geometry.attributes as Record<string,T.BufferAttribute>
  if(!open||!l||done.has(l))continue
  done.add(l);const a=l.array as Int8Array
  for(let i=0;i<p.count;i++)a[4*i+3]=round(127*min(1,max(.05,open(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)))))
 }
 return r
}
// Light under a roof that is open towards the ring. nose is the front edge,
// rail the foot of the front row, both as [height, depth]. half is half the length.
export function shelter(nose:number[],rail:number[],back:number,half:number,top:(x:number,z:number)=>number):Open{
 return (x,y,z,nx,ny,nz)=>{
  if(z>nose[1]-.05||z<back-.1||y>top(x,z)+.02||abs(x)>half+3||abs(nx)>.7&&nx*x>0&&abs(x)>half-.1)return 1
  // The slice of sky between the far stand and the edge of the roof, and of lit ground below it.
  const e=max(.06,atan2(nose[0]-y,nose[1]-z)),d=max(.04,min(1.5,atan2(y-rail[0],rail[1]-z))),up=ny>0?ny*ny:0,down=ny<0?ny*ny:0,front=nz>0?nz*nz:0,rear=nz<0?nz*nz:0,side=nx*nx
  const through=.34*Math.exp(-max(0,half-abs(x))/5),o=up*((1-cos(e))/2+.2)+down*((1-cos(d))/2+.34)+front*((sin(e)+.7)/2+.06)+rear*.6+side*(.42+.26*sin(e))
  return min(1,o+through*(1-o))
 }
}
