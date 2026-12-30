// Everything the rider wears in one draw. The pieces keep their own look: which piece
// a point belongs to travels with it, and the shader asks. Skin and hair lie behind them in
// the same buffers, so that one mesh throws the whole rider's shadow.
import * as T from 'three'
import {kept,type Numbers} from '../engine/kept'
import {economy} from '../lite'
import {frameOf,weaves} from '../cloth'
import {handPars,type Hands} from './hands'
import {fallMove,fallPars,fallShade,type Falls} from '../costume/falls'

// The order is the number in the buffer.
export const pieces=['wool','collar','linen','twill','hide','badge','vest','boot','shell','hard','hair','skin','tails','stand','jersey'] as const
export type Piece=typeof pieces[number]
// What a lens in front of the face must not see, see web/saddle-view.ts.
const head:readonly Piece[]=['wool','jersey','tails','collar','linen','stand','shell','hard','hair','badge','vest','twill']
export type Stuff={
 rough:number,shine?:number,graze?:number,sheen?:number,fibres?:number,sheenRough?:number,sheenTone?:T.Color,coat?:number,coatRough?:number
 uniforms:Record<string,{value:unknown}>,pars:string,colour:string,bumpy?:string,normal?:string,after?:string,done?:()=>void
 key?:string,bare?:boolean // bare: no baked shade in its colours
}
// Share of its surface that ends in fibres: all of cloth, none of lacquer, polish and metal.
export const fibresOf=(s:Stuff)=>s.fibres??(s.sheen&&!s.coat?1:0)
type Parts=Map<string,{geometry:T.BufferGeometry,base:number}>
type Lists=Record<'full'|'lite',Map<Piece,Uint32Array>>
export type Suit={buffers:Record<string,T.BufferAttribute>,lists:Lists,made:Map<string,Worn>}
type Worn={geometry:T.BufferGeometry,whole:T.BufferGeometry,near:T.BufferAttribute,nearLite:T.BufferAttribute,far:T.BufferAttribute,farLite:T.BufferAttribute}

export function sew(parts:Parts):Suit{
 const own=pieces.filter(n=>parts.has(n)),used=(n:Piece)=>{
  // Of the skin only the shadow is needed here.
  const g=parts.get(n)!.geometry,short=(g.userData.lite as T.BufferAttribute|undefined)??g.index!
  return n==='skin'?Uint32Array.from(new Set(short.array as Uint32Array)):Uint32Array.from({length:g.attributes.position.count},(_,i)=>i)
 },picks=own.map(used),n=picks.reduce((s,p)=>s+p.length,0)
 const at=new Float32Array(3*n),up=new Int8Array(4*n),uv=new Float32Array(2*n),rest=new Int16Array(4*n),tint=new Uint8Array(4*n),joint=new Uint8Array(4*n),pull=new Uint8Array(4*n)
 const lists:Lists={full:new Map(),lite:new Map()};let from=0
 own.forEach((name,k)=>{
  const g=parts.get(name)!.geometry,{position:p,normal:q,uv:t,_rest:r,color:c,skinIndex:j,skinWeight:w}=g.attributes,to=new Int32Array(p.count).fill(-1),id=pieces.indexOf(name)
  picks[k].forEach((i,m)=>{
   const o=from+m,a=4*o,b=3*o;to[i]=o
   at[b]=p.getX(i);at[b+1]=p.getY(i);at[b+2]=p.getZ(i);uv[2*o]=t.getX(i);uv[2*o+1]=t.getY(i)
   up[a]=Math.round(q.getX(i)*127);up[a+1]=Math.round(q.getY(i)*127);up[a+2]=Math.round(q.getZ(i)*127)
   if(r){rest[a]=Math.round(r.getX(i)*32767);rest[a+1]=Math.round(r.getY(i)*32767);rest[a+2]=Math.round(r.getZ(i)*32767)}
   rest[a+3]=id*1000
   tint[a]=Math.round(c.getX(i)*255);tint[a+1]=Math.round(c.getY(i)*255);tint[a+2]=Math.round(c.getZ(i)*255);tint[a+3]=Math.round(c.getW(i)*255)
   joint[a]=j.getX(i);joint[a+1]=j.getY(i);joint[a+2]=j.getZ(i);joint[a+3]=j.getW(i)
   pull[a]=Math.round(w.getX(i)*255);pull[a+1]=Math.round(w.getY(i)*255);pull[a+2]=Math.round(w.getZ(i)*255);pull[a+3]=Math.round(w.getW(i)*255)
  })
  const moved=(list:ArrayLike<number>)=>Uint32Array.from(list,i=>to[i]),short=(g.userData.lite as T.BufferAttribute|undefined)??g.index!
  if(name!=='skin')lists.full.set(name,moved(g.index!.array))
  lists.lite.set(name,moved(short.array));from+=picks[k].length
 })
 return {lists,made:new Map(),buffers:{position:new T.BufferAttribute(at,3),normal:new T.BufferAttribute(up,4,true),uv:new T.BufferAttribute(uv,2),_rest:new T.BufferAttribute(rest,4,true),color:new T.BufferAttribute(tint,4,true),skinIndex:new T.BufferAttribute(joint,4),skinWeight:new T.BufferAttribute(pull,4,true)}}
}
// A suit that was sewn and pressed before (web/engine/kept.ts).
export function keptSuit(name:string,make:()=>Suit):Suit{
 let own:Suit|undefined
 const {full,lite,buffers}=kept(name,()=>{own=make();return {full:[...own.lists.full],lite:[...own.lists.lite],buffers:Object.entries(own.buffers).map(([k,a])=>[k,a.array as Numbers,a.itemSize,a.normalized] as const)}})
 return own??{lists:{full:new Map(full),lite:new Map(lite)},made:new Map(),buffers:Object.fromEntries(buffers.map(([k,a,size,normalized])=>[k,new T.BufferAttribute(a,size,normalized)]))}
}
// The pieces that are worn, from near by, from far away and as a shadow. Kept, because the
// same rider comes back at every venue.
function wornBy(suit:Suit,names:readonly Piece[],low:boolean):Worn{
 const key=names.join()+low,known=suit.made.get(key);if(known)return known
 const list=(from:Map<Piece,Uint32Array>,of:readonly Piece[])=>{const all=of.filter(n=>from.has(n)).map(n=>from.get(n)!),out=new Uint32Array(all.reduce((s,l)=>s+l.length,0));let i=0;for(const l of all){out.set(l,i);i+=l.length}return new T.BufferAttribute(out,1)}
 // A jersey has sleeves of its own, so those of the coat stay away, and without the coat so do its buttons: what is not to
 // be seen must not throw a shadow either.
 const c=suit.buffers.color,bare=names.includes('jersey'),plain=!names.includes('collar'),gone=(n:Piece,i:number)=>n==='wool'?bare&&(c.getY(i)-.2)*.8>.10:n==='hard'&&plain&&Math.floor(c.getW(i)*16)===3
 const kept=(from:Map<Piece,Uint32Array>)=>!plain?from:new Map([...from].map(([n,l])=>[n,(n==='wool'&&bare||n==='hard')&&names.includes(n)?l.filter((_,k)=>{const q=k-k%3;return !(gone(n,l[q])&&gone(n,l[q+1])&&gone(n,l[q+2]))}):l]))
 const full=kept(suit.lists.full),lite=kept(suit.lists.lite),behind=[...names,'hair'] as Piece[],geometry=new T.BufferGeometry(),whole=new T.BufferGeometry()
 for(const [k,a] of Object.entries(suit.buffers)){geometry.setAttribute(k,a);if(/position|skin/.test(k))whole.setAttribute(k,a)}
 const w:Worn={geometry,whole,near:list(full,names),nearLite:list(lite,names),far:list(full,behind),farLite:list(lite,behind)}
 geometry.setIndex(low?w.far:w.near);geometry.userData={part:'suit'};whole.setIndex(list(lite,[...behind.filter(n=>n!=='badge'),'skin']))
 geometry.addEventListener('dispose',()=>whole.dispose())
 suit.made.set(key,w);return w
}
// Put everything a piece declares under its own name, so that no two meet.
const word=(s:string)=>new RegExp('(?<![.\\w])'+s+'\\b','g')
function tailored(k:Piece,s:Stuff){
 const own=[...s.pars.matchAll(/(?:uniform\s+)?(?:sampler2D|float|vec[234]|int)\s+([^;(]+);/g)].flatMap(m=>m[1].split(',').map(n=>n.trim().replace(/\[.*/,''))),named=(t='')=>own.reduce((t,n)=>t.replace(word(n),k+'_'+n),t)
 return {uniforms:Object.fromEntries(Object.entries(s.uniforms).map(([n,v])=>[k+'_'+n,v])),pars:named(s.pars),colour:named(s.colour),bumpy:named(s.bumpy),normal:named(s.normal),after:named(s.after)}
}
// What the cloth has to do at this moment. strain: how far the chest is turned to the right
// against the hips, how far it hangs over to the right, how far the loin is bent, and nought.
// arms: how far the left and the right arm reach forward. flap: how wide the left and the right
// vent stand open, how far the skirts have come up, and where they are in their flutter.
// stood: 1 for one who stands on the ground, how far the trunk was bent when the coat was made, and
// 1 for a coat that was bought too wide: it hangs from the shoulders.
export type Drape={strain:{value:T.Vector4},arms:{value:T.Vector2},flap:{value:T.Vector4},stood:{value:T.Vector3}}
export const drape=():Drape=>({strain:{value:new T.Vector4()},arms:{value:new T.Vector2()},flap:{value:new T.Vector4()},stood:{value:new T.Vector3()}})
// Where the vents are, in metres from the middle of the back, and where they begin.
export const VENT={at:.066,top:.012}
const drapeOf='uniform vec4 strain_,flap_;uniform vec2 arms_;uniform vec3 stood_;\n'
// From the saddle the lens hangs behind his face, so his shoulders would stand before it. The coat is
// left out of that picture, and sleeves made for near eyes take its place (web/costume/sleeve.ts).
// The pass that follows the limbs leaves out the same (web/broadcast.ts).
// bare_: his own eyes look, so the head is left out. empty_: how far each hand has let go of the rein.
export type Sleeve={bare_:{value:number},empty_:{value:T.Vector2}}
export const sleeve={gone:`uniform float bare_;bool gone_(vec4 c,int kind){return bare_>.5&&(kind==${pieces.indexOf('hide')}&&c.a>.5||${head.map(n=>'kind=='+pieces.indexOf(n)+(n==='linen'?'&&c.a<.5':'')).join('||')});}`}
export function suitMaterial(stuffs:readonly [Piece,Stuff][],extra:string,jaw:{value:T.Vector4},hands:Hands,open:{value:number[]},cloth:Drape,arms:Sleeve,falls:Falls){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.5,sheen:1,sheenRoughness:.5,clearcoat:.5,side:T.DoubleSide}),all=stuffs.map(([k,s])=>({k,s,id:pieces.indexOf(k),...tailored(k,s)}))
 const each=(f:(q:typeof all[number])=>string|undefined)=>all.map(q=>{const t=f(q);return t?`if(kind_==${q.id}){${t}\n}`:''}).filter(Boolean).join('else ')
 const size=pieces.length,table=(f:(s:Stuff)=>T.Vector4)=>{const t=Array.from({length:size},()=>new T.Vector4());for(const q of all)t[q.id]=f(q.s);return {value:t}}
 // Roughness, sheen's roughness, lacquer and its roughness. Sheen's colour times its strength, and how
 // much of it ends in fibres that light goes through from behind (web/light/bounce.ts).
 const looks=table(s=>new T.Vector4(s.rough,s.sheenRough??.5,s.coat??0,s.coatRough??.1)),sheens=table(s=>{const c=s.sheenTone??new T.Color(0,0,0);return new T.Vector4(c.r,c.g,c.b,0).multiplyScalar(s.sheen??0).setW(fibresOf(s))})
 // Light that is thrown back at once: the nap of wool swallows half of it, so dark cloth stays dark in the sun.
 // Seen along its face everything smooth is a mirror, and three.js takes that for cloth as well: under a lamp behind him the shoulders
 // of a green coat were white. Its fibres stand in the way of that light.
 const shines={value:Array.from({length:size},()=>new T.Vector2(1,1))};for(const q of all)shines.value[q.id].set(q.s.shine??1,q.s.graze??(q.s.sheen&&!q.s.coat?.16:1))
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{weaves_:weaves,looks_:looks,sheens_:sheens,shines_:shines,...arms,jaw_:jaw,hands_:{value:hands.table},points_:{value:hands.points},open_:open,strain_:cloth.strain,arms_:cloth.arms,flap_:cloth.flap,stood_:cloth.stood,...falls},...all.map(q=>q.uniforms))
  shader.vertexShader=drapeOf+'attribute vec4 color,_rest,_lie;varying vec4 trim,lie_;varying vec2 at;varying vec3 body;flat varying int kind_;uniform vec4 jaw_;uniform float bare_;uniform vec2 empty_;uniform highp sampler2DArray weaves_;\n'+handPars+fallPars+shader.vertexShader
   // A hand between two of its states. The soft fist is already there.
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n int side_=position.z>0.?1:0;\n vec3 hand_=position;\n // The coat was made for the saddle and its skirts lie on the lap. On foot they hang from the waist, as they are cut: _rest is the coat on somebody who stands.\n float hangs_=stood_.x>0.&&int(_rest.w*32.767+.5)==0&&(color.g-.2)*.8<.03?stood_.x*smoothstep(.085,.015,_rest.y*2.):0.;vec3 stands_=position;\n if(hangs_>0.){vec3 r_=_rest.xyz*2.,n_=normalize(vec3(r_.x/.0110+.4,1.1,r_.z/.0270));r_+=vec3(.010,.010,0.)+n_*(.006+.010*smoothstep(.02,-.12,r_.y)+.012*smoothstep(.0,.07,r_.x)*smoothstep(.0,-.10,r_.y));float c_=cos(stood_.y),s_=sin(stood_.y);mat2 b_=mat2(c_,s_,-s_,c_);r_.xy=b_*r_.xy;n_.xy=b_*n_.xy;stands_=r_;objectNormal=normalize(mix(objectNormal,n_,hangs_));}\n if(int(_rest.w*32.767+.5)==4&&color.a<.5){int id=int(_rest.x*32767.+.5);float o_=bent(id,position.z>0.?1:0);if(abs(o_-3.)>.002)closing(id,o_,hand_,objectNormal);\n  // The piece of rein in the fist stays with the other hand when this one goes up.\n  if(color.a>.25&&(position.z>0.?empty_.y:empty_.x)>.35)hand_=held(id,0).xyz;}')
   .replace('#include <skinbase_vertex>','#include <skinbase_vertex>\n#ifdef USE_SKINNING\n if(hangs_>0.){mat4 f_=getBoneMatrix(0.)*hangs_;float r_=1.-hangs_;boneMatX=boneMatX*r_+f_;boneMatY=boneMatY*r_+f_;boneMatZ=boneMatZ*r_+f_;boneMatW=boneMatW*r_+f_;}\n#endif')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n if(hangs_>0.)transformed=mix(position,stands_,hangs_);\n '+fallMove+'\n vec3 way0_=mix(_lie.xyz,vec3(0.,-1.,0.),hangs_);lie_=vec4(normalMatrix*way0_,lift_);\n#ifdef USE_SKINNING\n lie_.xyz=normalMatrix*(skinMatrix*vec4(way0_,0.)).xyz;\n#endif\n trim=color;at=uv;body=_rest.xyz*2.;kind_=int(_rest.w*32.767+.5);\n // Metal and plastic are small and have no flat pattern: where they lie from the middle of the eyes.\n if(kind_==9)body=position-jaw_.xyz;\n // The chin strap gives way when the mouth opens, and its buckle with it.\n if((kind_==4&&color.a>.5||kind_==9&&position.y-jaw_.y>-.2)&&jaw_.w>0.){vec3 p_=position-jaw_.xyz;transformed+=jaw_.w*smoothstep(-.055,-.095,p_.y)*smoothstep(-.050,-.004,p_.x)*vec3(-.021,-.016,0.);}\n // The shirt is two layers thick. In the saddle they lie on each other, on foot they would come through each other.\n if(kind_==2&&stood_.x>0.){transformed+=normal*.0016*stood_.x;trim.b=mix(trim.b,max(trim.b,.62),stood_.x);}\n // The skirts behind are three sheets between two vents. Each has its own beat.\n if(kind_==0&&body.x<.03&&body.y<.03){float az_=abs(body.z),w_=smoothstep(.03,-.165,body.y)*smoothstep(.03,-.02,body.x),out_=smoothstep(.050,.082,az_),s_=sign(body.z);\n  float open_v=body.z<0.?flap_.x:flap_.y,beat_=sin(flap_.w-14.*body.y+out_*(1.4+.8*s_)+6.*body.z)*(.25+.75*flap_.z);\n  // Out from the hips and not along the normal: at the hem and on the lining that looks down and in, and the edge came apart in the air.\n  vec2 hips_=normalize(position.xz-vec2(.03,0.));// The turned edge lies behind the cloth, not in front of it.\n  float under_=color.a>.75?1.-.26*smoothstep(-.4,.4,normal.y):1.;transformed+=vec3(hips_.x,.15,hips_.y)*under_*w_*(w_*flap_.z*mix(.018,.030,out_)+.012*out_*open_v*w_+.0055*beat_);}\n if(kind_==4&&color.a<.5)transformed=hand_;')
   // From the saddle other sleeves lie on the cuffs of the shirt, and the shade under the coat's own ones is not theirs.
   .replace('kind_=int(_rest.w*32.767+.5);','kind_=int(_rest.w*32.767+.5);if(bare_>.5&&kind_=='+pieces.indexOf('linen')+')trim.b=max(trim.b,.72);')
   // From the saddle the head is left out.
   .replace('#include <project_vertex>',`#include <project_vertex>\n if(bare_>.5&&(${head.map(n=>'kind_=='+pieces.indexOf(n)+(n==='linen'?'&&color.a<.5':'')).join('||')}))gl_Position=vec4(2.,2.,2.,1.);`)
  // satin_: how much duller the lacquer is at this place than on the rest of the piece.
  shader.fragmentShader=drapeOf+'float satin_=0.;uniform float bare_;varying vec4 trim,lie_;varying vec2 at;varying vec3 body;flat varying int kind_;uniform vec4 looks_['+size+'],sheens_['+size+'];uniform vec2 shines_['+size+'];\n'+extra+fallPars+frameOf+'\n'+all.map(q=>q.pars).join('\n')+'\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`// The chin strap, which is sewn with the gloves, is left out, too.
    if(bare_>.5&&kind_==${pieces.indexOf('hide')}&&trim.a>.5)discard;
    `+each(q=>q.colour))
   // Where the sun only grazes the coat, one triangle of the cloth stood in its light and the next in its own shadow: splinters down the
   // sleeve and on the thigh. Cloth has a nap that stands in the way of such light, so it goes out before that line.
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
    vec3 plain_;
    void grazed_(IncidentLight l,vec3 p,vec3 n,vec3 v,vec3 c,PhysicalMaterial m,inout ReflectedLight r){if(kind_==${pieces.indexOf('wool')}||kind_==${pieces.indexOf('jersey')}||kind_==${pieces.indexOf('twill')})l.color*=smoothstep(.03,.34,dot(plain_,l.direction));RE_Direct_Physical(l,p,n,v,c,m,r);}
    #undef RE_Direct
    #define RE_Direct grazed_`)
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nplain_=normal;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=looks_[kind_].x;\n'+each(q=>q.bumpy))
   .replace('#include <normal_fragment_maps>',each(q=>q.normal))
   .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
    material.specularColor*=shines_[kind_].x;material.specularF90*=shines_[kind_].y;material.sheenColor=sheens_[kind_].rgb;material.sheenRoughness=clamp(looks_[kind_].y,.07,1.);
    material.clearcoat=looks_[kind_].z;material.clearcoatRoughness=min(max(looks_[kind_].w+satin_,.0525)+geometryRoughness,1.);`)
   .replace('#include <aomap_fragment>',`
    if(kind_!=${pieces.indexOf('badge')}){
     float open_=clamp(trim.b,0.,1.);reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=clamp(open_*open_*1.1,0.,1.);sheenSpecularIndirect*=open_;
     reflectedLight.directDiffuse*=.55+.45*open_;
     float down_=mix(1.,.34,smoothstep(.16,-.28,inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix).y));
     reflectedLight.indirectSpecular*=down_;
     clearcoatSpecularIndirect*=down_*open_;
     // Rain lies on cloth as a dull film, not as lacquer.
     if(looks_[kind_].z==0.){clearcoatSpecularDirect*=.35;clearcoatSpecularIndirect*=.35;}
    }
    ${each(q=>q.after)}
    // A navy coat with the sun in front of him was one black board, and nobody saw a back that works in it. The ends of the
    // fibres catch what comes from the open sky behind the lens and hand it on whatever their dye is, so shoulders, blades and
    // creases stand out of it. Of a light cloth that is nothing.
    if(sheens_[kind_].w>0.){
     // Scarlet is dark to the eye too, and is no board: a strong dye counts as light, or red cloth in the shade goes grey.
     vec3 dye_=max(diffuseColor.rgb,vec3(.004));float dark_=1.-smoothstep(.03,.16,dot(dye_,vec3(.2126,.7152,.0722))+.5*(max(dye_.r,max(dye_.g,dye_.b))-min(dye_.r,min(dye_.g,dye_.b)))),from_=clamp(.5+.5*dot(normal,vec3(-.42,.78,.46)),0.,1.);
     reflectedLight.indirectDiffuse+=reflectedLight.indirectDiffuse/dye_*vec3(.048,.052,.060)*dark_*from_*from_*from_;
    }`)
 }
 m.customProgramCacheKey=()=>'tack-suit-'+all.map(q=>q.k+(q.s.key??'')).join()
 m.addEventListener('dispose',()=>{for(const q of all)q.s.done?.()})
 return m
}
// ---- Drawing it ------------------------------------------------------------------------
// Metres beyond which nobody can tell brows, lashes and loose hairs, for the lens that
// follows the horse. Through a longer lens he is nearer.
const FAR=15,eye=new T.Vector3(),him=new T.Vector3()
export function distant(o:T.Object3D,camera:T.Camera){
 him.setFromMatrixPosition(((o as T.SkinnedMesh).skeleton?.bones[4]??o).matrixWorld)
 return eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(him)*2.3/camera.projectionMatrix.elements[5]>FAR
}
const brief=()=>{const on=economy(false);economy(on);return on}
// What throws the shadow. On foot the skirts hang elsewhere than they were sewn, and the trousers throw it alone.
// A lamp beyond the first gets a quarter of the triangles: corners that lie together and hang on
// the same bone become one, in cells as wide as it takes.
const shades=new WeakMap<Suit,Map<string,T.BufferAttribute>>()
function shadeList(suit:Suit,worn:Worn,key:string,stood:boolean,few:boolean):T.BufferAttribute{
 const kept=shades.get(suit)??new Map<string,T.BufferAttribute>();shades.set(suit,kept)
 const id=key+stood+few,old=kept.get(id);if(old)return old
 const {position:p,_rest:r,color:c,skinIndex:j,skinWeight:w}=suit.buffers,wool=pieces.indexOf('wool')
 let list=worn.whole.index!.array as Uint32Array
 if(stood){const skirt=(i:number)=>Math.round(r.getW(i)*32.767)===wool&&(c.getY(i)-.2)*.8<.03&&r.getY(i)*2<.02;list=list.filter((_,k)=>{const q=k-k%3;return !(skirt(list[q])||skirt(list[q+1])||skirt(list[q+2]))})}
 if(few){
  const n=p.count,bone=new Uint8Array(n);for(let i=0;i<n;i++){let b=0,m=-1;for(let k=0;k<4;k++){const v=w.getComponent(i,k);if(v>m){m=v;b=j.getComponent(i,k)}}bone[i]=b}
  // The grid: which cell each corner lies in, and the corner nearest to the middle of all in the cell.
  const from=list,used=Uint32Array.from(new Set(from)),X=p.array as Float32Array,of=new Int32Array(n)
  for(let cell=.022;cell<.07;cell*=1.12){
   const cells=new Map<number,number>(),sum:number[]=[],best:number[]=[],far:number[]=[]
   for(const i of used){
    const k=((bone[i]*256+Math.floor(X[3*i]/cell)+128)*256+Math.floor(X[3*i+1]/cell)+128)*256+Math.floor(X[3*i+2]/cell)+128
    let c=cells.get(k);if(c===undefined){cells.set(k,c=best.length);best.push(i);far.push(9);sum.push(0,0,0,0)}
    of[i]=c;sum[4*c]+=X[3*i];sum[4*c+1]+=X[3*i+1];sum[4*c+2]+=X[3*i+2];sum[4*c+3]++
   }
   for(const i of used){const c=of[i],w=sum[4*c+3],d=Math.hypot(X[3*i]-sum[4*c]/w,X[3*i+1]-sum[4*c+1]/w,X[3*i+2]-sum[4*c+2]/w);if(d<far[c]){far[c]=d;best[c]=i}}
   const out:number[]=[],seen=new Set<number>(),m=best.length
   for(let q=0;q<from.length;q+=3){
    const a=of[from[q]],b=of[from[q+1]],d=of[from[q+2]];if(a===b||b===d||a===d)continue
    const low=Math.min(a,b,d),high=Math.max(a,b,d),k=(low*m+(a+b+d-low-high))*m+high;if(!seen.has(k)){seen.add(k);out.push(best[a],best[b],best[d])}
   }
   list=Uint32Array.from(out);if(list.length<=from.length/4)break
  }
 }
 const made=new T.BufferAttribute(list,1);kept.set(id,made);return made
}
// The first lamp that a scene throws shadows with. All others are fill, or far away. When it has not been seen
// for a dozen draws the lamps have been changed, and the next one is the first.
const firsts=new WeakMap<T.Object3D,{lamp:T.Camera,ago:number}>()
export function suitMesh(suit:Suit,names:readonly Piece[],material:T.Material,low:boolean,stood:()=>boolean=()=>false,falls?:Falls){
 const worn=wornBy(suit,names,low),m=new T.SkinnedMesh(worn.geometry,material),rest=worn.geometry.index!,key=names.join()+low;let g=worn.geometry
 // Riders who wear the same share one geometry. Whoever raises an arm gets one of his own, web/costume/raised.ts.
 const apart=()=>{const old=m.geometry,own=new T.BufferGeometry();for(const [k,a] of Object.entries(old.attributes))own.setAttribute(k,a);own.setIndex(old===g?rest:old.index);own.boundingSphere=old.boundingSphere;own.boundingBox=old.boundingBox;own.userData=old.userData;if(old===g)g=own;m.geometry=own;return own}
 m.userData={ownLists:true,whole:worn.whole,apart};if(falls)m.customDepthMaterial=fallShade(falls)
 const shades4:(T.BufferAttribute|undefined)[]=[undefined,undefined,undefined,undefined]
 m.onBeforeShadow=(_r,_o,_eye,lamp)=>{
  let top:T.Object3D=m;while(top.parent)top=top.parent
  let first=firsts.get(top);if(!first||first.ago>12)firsts.set(top,first={lamp,ago:0});first.ago=first.lamp===lamp?0:first.ago+1
  const {left,right}=lamp as T.OrthographicCamera,few=first.lamp!==lamp||right-left>60,onFoot=stood()
  if(!few&&!onFoot){g.index=worn.whole.index;return}
  const idx=(onFoot?2:0)|(few?1:0)
  g.index=shades4[idx]??=shadeList(suit,worn,key,onFoot,few)
 }
 m.onBeforeRender=(_r,_s,camera)=>{const far=low||distant(m,camera);m.userData.close=!far;g.index=brief()?far?worn.farLite:worn.nearLite:far?worn.far:worn.near}
 m.onAfterShadow=m.onAfterRender=()=>{g.index=rest}
 return m
}
// The parts that only the near rider has: beyond FAR they are not drawn at all.
export function nearOnly(m:T.SkinnedMesh){
 const g=m.geometry,full=g.index!,short=(g.userData.lite as T.BufferAttribute|undefined)??full
 m.userData={ownLists:true}
 m.onBeforeRender=(_r,_s,camera)=>{if(distant(m,camera))g.setDrawRange(full.count+3,0);else if(brief())g.index=short}
 m.onAfterRender=()=>{g.index=full;g.setDrawRange(0,Infinity)}
}
