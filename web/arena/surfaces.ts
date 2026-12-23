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
 zinc:{tile:.5,deep:1,metal:.4,lie:'along',rain:.25,tread:.3},
 sheet:{tile:1,deep:1,metal:.12,lie:'across',rain:.35,tread:.35},
 canvas:{tile:3,deep:1,metal:0,lie:'across',rain:.3,tread:.35},
 timber:{tile:1,deep:.8,metal:0,lie:'along',rain:.4,tread:.5},
 brick:{tile:1,deep:1,metal:0,lie:'upright',rain:.55,tread:.5},
 stone:{tile:2,deep:1,metal:0,lie:'upright',rain:.7,tread:.6},
 render:{tile:2,deep:1,metal:0,lie:'upright',rain:.75,tread:.4},
 fibre:{tile:2,deep:1,metal:0,lie:'along',rain:.2,tread:.25},
 glass:{tile:2,deep:1,metal:0,lie:'upright',rain:.3,tread:.2}
} as const satisfies Record<string,Look>
export type Finish=keyof typeof looks
const names=Object.keys(looks) as Finish[],rows=names.map(n=>looks[n] as Look)

// ---------------------------------------------------------------- the array
const size=512
// Until the pictures are here every layer is flat, as bright as the mean of the pictures.
function layers(img?:HTMLImageElement,flat=128){
 const n=img?size:1,count=names.length,data=new Uint8Array(n*n*4*count).fill(flat)
 if(img){
  const c=document.createElement('canvas');c.width=4*n;c.height=3*n
  const x=c.getContext('2d',{willReadFrequently:true})!;x.drawImage(img,0,0)
  for(let i=0;i<count;i++)data.set(x.getImageData(i%4*n,(i>>2)*n,n,n).data,i*n*n*4)
 }
 const t=new T.DataArrayTexture(data,n,n,count);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping
 t.minFilter=img?T.LinearMipmapLinearFilter:T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=!!img;t.anisotropy=8;t.needsUpdate=true
 return t
}
const tone={value:null as T.DataArrayTexture|null},relief={value:null as T.DataArrayTexture|null}
let waiting:Promise<void>|undefined
export function loadSurfaces(){
 return waiting??=typeof Image==='undefined'?Promise.resolve():Promise.all(['finishes','finishes-n'].map(async n=>{const i=new Image();i.src='./places/'+n+'.webp';await i.decode();return layers(i)}))
  .then(([a,b])=>{tone.value=a;relief.value=b},e=>{waiting=undefined;throw e})
}

// ---------------------------------------------------------------- the material
const list=(v:number[])=>`float[${v.length}](${v.map(x=>x.toFixed(3)).join(',')})`
function made(low:boolean){
 const m=new T.MeshStandardMaterial({roughness:.6,side:T.FrontSide})
 m.name=low?'Structure, plain':'Structure'
 m.onBeforeCompile=s=>{
  if(!low){s.uniforms.finishA=tone;s.uniforms.finishN=relief;tone.value??=layers(undefined,180);relief.value??=layers();void loadSurfaces().catch(()=>{})}
  // Only seats carry dim. Read without a buffer it would hold whatever another program left there.
  s.vertexShader=`attribute vec4 ink,lay;
   #ifdef USE_INSTANCING_COLOR
   attribute float dim;
   #else
   #define dim 0.
   #endif
   varying vec3 vInk;varying float vOpen,vUp;
   ${low?'':'varying vec3 at_,out_,lay_;flat varying int kind_;'}\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vInk=ink.rgb*ink.rgb;vOpen=lay.w*(1.-dim);vUp=normal.y;
   ${low?'':`{
    vec3 size_=vec3(1.);
    #ifdef USE_INSTANCING
    size_=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    #endif
    at_=position*size_;out_=normal/size_;lay_=lay.xyz;kind_=int(ink.w*255.+.5);}`}`)
  s.fragmentShader=`varying vec3 vInk;varying float vOpen,vUp;\n`+(low?'':`varying vec3 at_,out_,lay_;flat varying int kind_;uniform highp sampler2DArray finishA,finishN;
   const float tile_[${rows.length}]=${list(rows.map(r=>r.tile))};const float deep_[${rows.length}]=${list(rows.map(r=>r.deep))};const float metal_[${rows.length}]=${list(rows.map(r=>r.metal))};
   const float rain_[${rows.length}]=${list(rows.map(r=>r.rain))};const float tread_[${rows.length}]=${list(rows.map(r=>r.tread))};
   vec2 slope_;float rough_,met_;vec2 gx_,gy_;
   mat3 frame_(vec3 P,vec3 N,vec2 a,vec2 b){vec3 q0=dFdx(P),q1=dFdy(P),u=cross(q1,N),v=cross(N,q0),t=u*a.x+v*b.x,w=u*a.y+v*b.y;float d=max(dot(t,t),dot(w,w)),k=d==0.?0.:inversesqrt(d);return mat3(t*k,w*k,N);}\n`)
   +s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=vInk;
   ${low?'':`{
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
    float k=1./tile_[kind_],l=float(kind_);vec3 px=dFdx(at_),py=dFdy(at_);
    vec2 uv=vec2(dot(at_,U),dot(at_,V))*k;gx_=vec2(dot(px,U),dot(px,V))*k;gy_=vec2(dot(py,U),dot(py,V))*k;
    vec3 c=textureGrad(finishA,vec3(uv,l),gx_,gy_).rgb,q=textureGrad(finishN,vec3(uv,l),gx_,gy_).rgb;
    diffuseColor.rgb*=2.*c*c;slope_=(q.rg*2.-1.)*deep_[kind_];rough_=q.b;met_=metal_[kind_];
    // The same wall is never one colour over its whole length.
    vec2 far_=vec2(at_.x+at_.z*.83,at_.y+at_.z*.31);
    float wide=texture(finishA,vec3(far_*.043,1.)).g,mid=texture(finishA,vec3(far_.yx*.17+.3,9.)).g;
    diffuseColor.rgb*=1.+.34*(wide-.707)+.3*(mid-.707);
    // Rain washes dust down the wall. It gathers under ledges, where little light comes.
    float way=abs(n.x)>abs(n.z)?at_.z:at_.x,run=texture(finishA,vec3(way*.37,at_.y*.021+.4,1.)).g,run2=texture(finishA,vec3(way*1.31+.2,at_.y*.05,1.)).g;
    float rain=(1.-flat_)*rain_[kind_]*(1.-smoothstep(.56,.70,run*.6+run2*.4));
    // Feet, birds and leaves on the level faces.
    float spot=texture(finishA,vec3(at_.xz*.31,1.)).g,worn=(1.-smoothstep(.60,.76,spot*.6+wide*.4))*smoothstep(.5,.9,up)*tread_[kind_];
    float hem=(1.-flat_)*exp(-max(at_.y,0.)*2.6)*.5*min(1.,rain_[kind_]*1.6);
    float dirt=clamp(rain*(.55+.45*(1.-vOpen))+worn*.75+hem,0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.44,.40,.34)+vec3(.008,.007,.005),dirt*.62);
    rough_=mix(rough_,.92,dirt*.6);met_*=1.-.6*dirt;}`}`)
  if(!low)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough_,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=met_;')
   .replace('#include <normal_fragment_maps>',`{vec2 t=slope_;float z=sqrt(max(.05,1.-dot(t,t)));mat3 f=frame_(-vViewPosition,normal,gx_,gy_);normal=normalize(f*vec3(t*faceDirection,z));}`)
   // Sun on the far side of a cloth comes through it, warmed by the weave.
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
   if(kind_==${names.indexOf('canvas')})reflectedLight.directDiffuse+=directionalLights[0].color*max(0.,-dot(nonPerturbedNormal,directionalLights[0].direction))*diffuseColor.rgb*vec3(.27,.268,.255);
   #endif`)
  s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',`{float o=sqrt(clamp(vOpen,.02,1.));reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o*mix(o,1.,.4);
   // What little light turns twice under a roof has lost the green of the lawn.
   float g=dot(reflectedLight.indirectDiffuse,vec3(.2126,.7152,.0722)),i=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
   reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,g/max(i,1e-3)*diffuseColor.rgb,min(1.,3.*(1.-o)));
   // Rows of people in the sun light the roof above them.
   #if NUM_DIR_LIGHTS > 0
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.036,.034,.030)*(1.-o)*(1.-smoothstep(-.6,1.,vUp));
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
 const code=(v:number)=>round(255*sqrt(min(1,max(0,v)))),tint=g.userData.preserveTint?g.attributes.color:undefined
 const kind=own??names.indexOf(guess(m as T.MeshStandardMaterial));c.copy(m.color);const rgb=[c.r,c.g,c.b].map(code)
 for(let i=0;i<n;i++){
  if(tint){ink[4*i]=code(tint.getX(i));ink[4*i+1]=code(tint.getY(i));ink[4*i+2]=code(tint.getZ(i))}else ink.set(rgb,4*i)
  ink[4*i+3]=kind;lay[4*i+3]=127
  if(from){lay[4*i]=round(127*from.getX(i));lay[4*i+1]=round(127*from.getY(i));lay[4*i+2]=round(127*from.getZ(i))}
  else if(along){lay[4*i]=round(127*along.getX(i));lay[4*i+1]=round(127*along.getY(i));lay[4*i+2]=round(127*along.getZ(i))}
 }
 // Five words a vertex instead of twelve.
 const nor=g.attributes.normal,small=new Int8Array(4*n);for(let i=0;i<n;i++){const x=nor.getX(i),y=nor.getY(i),z=nor.getZ(i),l=hypot(x,y,z)||1;small[4*i]=round(127*x/l);small[4*i+1]=round(127*y/l);small[4*i+2]=round(127*z/l)}
 for(const k of Object.keys(g.attributes))if(k!=='position')g.deleteAttribute(k)
 g.setAttribute('normal',new T.BufferAttribute(small,4,true));g.setAttribute('ink',new T.BufferAttribute(ink,4,true));g.setAttribute('lay',new T.BufferAttribute(lay,4,true))
 return structure(low)
}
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
