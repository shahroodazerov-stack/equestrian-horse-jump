// Cliffs round a ring that stand as they do in reality. tools/assets/places/crags measures their outlines from above and their heights
// from photographs, breaks them into pillars and tells every corner how much sky it sees and whether the sun reaches it. Their skin is
// one long wall of real sandstone, 533 metres of it, with its stains, seams and cracks. Two small tiles add what lies loose on it.
import * as T from 'three'
import {MeshoptDecoder} from 'meshoptimizer'
import {distant} from '../sward'
import {picture} from '../../view/textures'

const wanted=new Set(['alula'])
type Part={n:number,t:number,at:[number,number,number],s:number,a:number,b:number}
type Rock={small:ArrayBuffer,large:ArrayBuffer}
const rocks=new Map<string,Rock>();let skin:Promise<T.Texture[]>|undefined,skins:T.Texture[]|undefined
export async function loadCrags(place:string){
 if(!wanted.has(place)||typeof Image==='undefined')return
 skin??=Promise.all([picture('crags/wall',{srgb:true,repeat:true,up:true}),...['wall-n','worn','rubble','flute','comb'].map(n=>picture('crags/'+n,{repeat:true,up:true}))])
 const [s,small,large]=await Promise.all([skin,...['-small',''].map(q=>rocks.get(place)?.[q?'small':'large']??fetch(`./crags/${place}${q}.bin`).then(r=>r.arrayBuffer()))] as const)
 skins=s;for(const t of s){t.wrapS=T.RepeatWrapping;t.wrapT=T.RepeatWrapping}
 rocks.set(place,{small,large})
}
// hue: the colour of the stone at a lightness of 1, and how far the scan gives way to it.
// suns: where it stood for the first and for the second set of shadows, degrees right of straight ahead and up. murk is the air of the place.
export type Look={low:boolean,murk:number,suns:[[number,number],[number,number]],tint?:[number,number,number],top?:[number,number,number],scree?:[number,number,number],hue?:[number,number,number,number],bare?:[number,number,number]}
const LONG=533
function stone(o:Look){
 const m=new T.MeshStandardMaterial({roughness:1}),[wall,form,worn,rubble,flute,comb]=skins!,v3=(v:readonly number[])=>`vec3(${v.map(x=>x.toFixed(4)).join(',')})`
 const dir=([a,e]:[number,number])=>{a*=Math.PI/180;e*=Math.PI/180;return v3([Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)])}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{wall_:{value:wall},form_:{value:form},worn_:{value:worn},rubble_:{value:rubble},flute_:{value:flute},comb_:{value:comb}})
  s.vertexShader='attribute vec2 rise;attribute vec4 lit;varying vec3 at_,n_;varying vec2 rise_;varying vec4 lit_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat_=(modelMatrix*vec4(transformed,1.)).xyz;n_=normal;rise_=rise;lit_=lit;')
  s.fragmentShader=`varying vec3 at_,n_;varying vec2 rise_;varying vec4 lit_;uniform sampler2D wall_,form_,worn_,rubble_,flute_,comb_;vec3 lean_;float sun_;float loose_;\n`+s.fragmentShader
   .replace('#include <map_fragment>',`{
    vec3 n=normalize(n_);float v=clamp(rise_.x,.012,.985),a=n.x*n.x/max(n.x*n.x+n.z*n.z,1e-4),k=smoothstep(.38,.62,a);
    // The wall hangs on two upright planes. The photograph never lies on a slope: there weathered stone shows, and scree at the foot.
    vec2 p=vec2(-at_.z+.25*at_.x,at_.x-.25*at_.z)/${LONG.toFixed(1)};vec2 dx=dFdx(at_.xz),dy=dFdy(at_.xz),vx=vec2(dFdx(v),dFdy(v));
    vec2 ax=vec2(-dx.y+.25*dx.x,vx.x*${LONG.toFixed(1)}),ay=vec2(-dy.y+.25*dy.x,vx.y*${LONG.toFixed(1)}),bx=vec2(dx.x-.25*dx.y,ax.y),by=vec2(dy.x-.25*dy.y,ay.y);
    vec3 c1=textureGrad(wall_,vec2(p.x,v),ax/${LONG.toFixed(1)},ay/${LONG.toFixed(1)}).rgb,c2=textureGrad(wall_,vec2(p.y,v),bx/${LONG.toFixed(1)},by/${LONG.toFixed(1)}).rgb;
    vec3 f1=textureGrad(form_,vec2(p.x,v),ax/${LONG.toFixed(1)},ay/${LONG.toFixed(1)}).rgb*2.-1.,f2=textureGrad(form_,vec2(p.y,v),bx/${LONG.toFixed(1)},by/${LONG.toFixed(1)}).rgb*2.-1.;
    vec3 rock=mix(c2,c1,k)*${v3(o.tint??[1,1,1])},t1=vec3(.243,0.,-.970),t2=vec3(.970,0.,-.243),up=vec3(0.,1.,0.);
    ${o.hue?`// The scanned wall has a red foot and white stains. This stone is of one colour from top to bottom, light or dark.
    rock=mix(rock,dot(rock,vec3(.21,.72,.07))*${v3(o.hue.slice(0,3))},${o.hue[3].toFixed(2)});`:''}
    // Fresh pale scars stand out far more on the wall of the photograph than on these rocks.
    rock*=pow(max(dot(rock,vec3(.21,.72,.07)),.05)/.20,-.42);
    lean_=mix(t2*f2.x+up*f2.y,t1*f1.x+up*f1.y,k)*1.25;
    vec3 w=texture2D(worn_,at_.xz/19.).rgb,w2=texture2D(worn_,(k>.5?at_.zy:at_.xy)/11.).rgb,r=texture2D(rubble_,at_.xz/9.).rgb,r2=texture2D(rubble_,mat2(.819,.574,-.574,.819)*at_.xz/26.).rgb,wide_=texture2D(worn_,at_.xz/71.).rgb;
    // One tile of nine metres shows as a pattern from afar: a second of another size, turned, breaks it up.
    r=mix(r,r2,.30+.50*smoothstep(.45,.85,wide_.b));
    float flat_=smoothstep(.52,.80,n.y+.22*(w.b-.67)),foot=smoothstep(.30,.75,rise_.y+.5*(r.b-.6));
    rock*=mix(1.,w2.b*w2.b*2.15,.45);lean_+=(k>.5?t1:t2)*(w2.g*2.-1.)*.30+up*(w2.r*2.-1.)*.30;
    // Beds: thin dark lines that run round the head of a rock. Under them the rain has drawn furrows down the face.
    float along_=k>.5?at_.z:at_.x,up_=smoothstep(.42,.72,v+.10*sin(along_/31.)+.06*sin(along_/13.7+2.));vec3 run_=k>.5?t1:t2;
    // Two bare domes behind the gate have neither joints nor stains: an even honey-coloured wall up to a line, and over it a dark cap.
    float bare_=step(.01,lit_.w);if(bare_>.5){up_=smoothstep(-1.5,2.5,at_.y-lit_.w*63.75+2.4*(wide_.b-.5)+1.2*sin(along_/17.));rock=mix(${v3(o.bare??[.240,.162,.091])},rock,.10);lean_*=.1;}
    // The domes are seen from the ring alone: their grooves hang straight for whoever stands there, however the face bulges.
    if(bare_>.5){along_=atan(at_.x,at_.z)*345.;run_=normalize(vec3(at_.z,0.,-at_.x));}
    vec2 on_=vec2(bare_>.5?along_/48.:(k>.5?p.x:p.y)*${(LONG/48).toFixed(4)},(at_.y+1.1*sin(along_/23.)+.5*sin(along_/9.1))/48.);vec3 be_=texture2D(comb_,on_,-.8*bare_).rgb,fl_=texture2D(flute_,on_,-.8*bare_).rgb;
    rock*=mix(1.,bare_>.5?pow(be_.b*2.,1.2):be_.b*2.,up_)*mix(1.,fl_.b*2.,1.-up_)*mix(1.05,.86,up_);lean_+=(up*(be_.g*2.-1.)+run_*(be_.r*2.-1.))*mix(1.15,1.5,bare_)*up_+(up*(fl_.g*2.-1.)+run_*(fl_.r*2.-1.))*1.25*(1.-up_);
    // Close by it is knobbly and pitted, more in some places than in others, and the pits hold the dark crust of the desert.
    vec3 k3=texture2D(worn_,(k>.5?at_.zy:at_.xy)*mat2(.921,.389,-.389,.921)/4.3).rgb;float pit_=smoothstep(.25,.75,wide_.b*.6+w2.g*.4);
    rock*=mix(1.,k3.b*k3.b*2.2,.35+.45*pit_);lean_+=((k>.5?t1:t2)*(k3.g*2.-1.)+up*(k3.r*2.-1.))*(.30+.45*pit_);
    // Where water has run for ages the wall is nearly black, where a slab came off it is orange. The stains hang down from the ledges.
    float old_=texture2D(worn_,vec2(along_/170.+.13*wide_.g,at_.y/460.+.31)).b*.65+texture2D(worn_,vec2(along_/47.,at_.y/190.)).b*.35;
    rock*=bare_>.5?mix(mix(vec3(.96,.93,.90),vec3(1.12,1.10,1.05),smoothstep(.44,.56,old_)),mix(vec3(.75,.605,.47),vec3(1.10,.965,.82),smoothstep(.42,.58,wide_.b*.6+old_*.4)),up_):mix(vec3(.76,.735,.76),vec3(1.20,1.13,1.03),smoothstep(.445,.545,old_));
    vec3 head=${v3(o.top??[.42,.30,.19])}*w.b*w.b*2.2,loose=${v3(o.scree??[.40,.27,.165])}*r.b*r.b*2.2;
    if(bare_>.5)head*=vec3(.90,.80,.70)*mix(1.,r.b*r.b*2.2,.5);
    vec3 flatN=vec3(w.g*2.-1.,0.,-(w.r*2.-1.)),looseN=vec3(r.g*2.-1.,0.,-(r.r*2.-1.));
    rock=mix(rock,head,flat_*.85);lean_=mix(lean_,flatN*.8,flat_);rock=mix(rock,loose,foot);lean_=mix(lean_,looseN*1.1,foot);
    diffuseColor.rgb=rock;sun_=1.;loose_=foot;
    #if NUM_DIR_LIGHTS>0
    {vec3 d=directionalLights[0].direction;sun_=mix(1.,smoothstep(.15,.85,lit_.y),smoothstep(.90,.985,dot(d,mat3(viewMatrix)*${dir(o.suns[0])})));sun_*=mix(1.,smoothstep(.15,.85,lit_.z),smoothstep(.90,.985,dot(d,mat3(viewMatrix)*${dir(o.suns[1])})));}
    #endif
    // The face of a dome is open to sun and sky: what is dark there is no wider than a crack.
    if(bare_>.5)sun_=mix(.42,1.,smoothstep(0.,.55,sun_));
   }`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.3;material.specularF90=.08;')
   // In the shade the rubble at the foot is lit by the sand before it, not by the blue above. A wall that looks out over the bright sand
   // gets far more of that light than one in a cleft: in the photograph of the ring it is two and a half times as light.
   .replace('#include <aomap_fragment>','{float o=mix(mix(lit_.w>.01?.45:.12,1.,lit_.x*lit_.x*(1.5-.5*lit_.x)),mix(.26,1.,lit_.x),loose_)*(1.+1.9*(1.-abs(normalize(n_).y)))*mix(1.,2.5,smoothstep(.22,.62,lit_.x)*(1.-loose_));reflectedLight.indirectDiffuse*=o*mix(vec3(1.06,.985,.99),vec3(1.26,1.,.70),loose_);reflectedLight.indirectSpecular*=o;reflectedLight.directDiffuse*=sun_;reflectedLight.directSpecular*=sun_;}')
 }
 m.customProgramCacheKey=()=>'crags'+JSON.stringify(o);return distant(m,o.murk,1)
}
export function crags(root:T.Object3D,place:string,o:Look){
 const all=rocks.get(place);if(!all||!skins)return
 const b=o.low?all.small:all.large,size=new DataView(b).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,size))) as Part[],m=stone(o);let at=4+size
 for(const p of list){
  const v=new Uint8Array(p.n*16),i=new Uint8Array(p.t*12);MeshoptDecoder.decodeVertexBuffer(v,p.n,16,new Uint8Array(b,at,p.a));at+=p.a;MeshoptDecoder.decodeIndexBuffer(i,p.t*3,4,new Uint8Array(b,at,p.b));at+=p.b
  const g=new T.BufferGeometry(),short=new T.InterleavedBuffer(new Uint16Array(v.buffer),8),byte=new T.InterleavedBuffer(v,16)
  g.setAttribute('position',new T.InterleavedBufferAttribute(short,3,0));g.setAttribute('rise',new T.InterleavedBufferAttribute(byte,2,6,true));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(v.buffer),16),3,8,true));g.setAttribute('lit',new T.InterleavedBufferAttribute(byte,4,12,true))
  g.setIndex(new T.BufferAttribute(new Uint32Array(i.buffer),1));const e=new T.Mesh(g,m);e.name='Cliffs';e.position.set(...p.at);e.scale.setScalar(p.s);g.computeBoundingSphere();e.castShadow=e.receiveShadow=false;e.userData.noShadow=true;root.add(e)
 }
}
export const forgetCrags=(place:string)=>rocks.delete(place)
