// Cliffs round a ring that stand as they do in reality. tools/assets/places/crags measures their outlines from above and their heights
// from photographs, breaks them into pillars and tells every corner how much sky it sees and whether the sun reaches it. Their skin
// is drawn after photographs of them (face.py, tower.py beside it). Two small tiles add what lies loose on it.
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
 skin??=Promise.all(['worn','rubble','face','tower'].map(n=>picture('crags/'+n,{repeat:true,up:true})))
 const [s,small,large]=await Promise.all([skin,...['-small',''].map(q=>rocks.get(place)?.[q?'small':'large']??fetch(`./crags/${place}${q}.bin`).then(r=>r.arrayBuffer()))] as const)
 skins=s;for(const t of s){t.wrapS=T.RepeatWrapping;t.wrapT=T.RepeatWrapping}
 rocks.set(place,{small,large})
}
// stone: its colour on the towers, bare: on the domes, both at a lightness of 1; top: on what lies flat, scree: at the foot.
// suns: where it stood for the first and for the second set of shadows, degrees right of straight ahead and up. murk is the air of the place.
// late: what is left of the light in the shade under the second sun, when it stands low behind the rock.
export type Look={low:boolean,murk:number,suns:[[number,number],[number,number]],stone?:[number,number,number],top?:[number,number,number],scree?:[number,number,number],bare?:[number,number,number],late?:number,/* where the bare stone may be */bareAt?:(x:number,z:number)=>boolean,/* [x, z, radius]: lips of the rim that hang out like hooks, drawn back into it */calm?:readonly (readonly [number,number,number])[]}
function stone(o:Look){
 const m=new T.MeshStandardMaterial({roughness:1}),[worn,rubble,face,tower]=skins!,v3=(v:readonly number[])=>`vec3(${v.map(x=>x.toFixed(4)).join(',')})`
 const dir=([a,e]:[number,number])=>{a*=Math.PI/180;e*=Math.PI/180;return v3([Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)])}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{worn_:{value:worn},rubble_:{value:rubble},face_:{value:face},tower_:{value:tower}})
  // The beds of the domes stand out and lie back by a stride where the picture of their face says so, or their outline against the sky
  // would be one smooth line.
  s.vertexShader='attribute vec2 rise;attribute vec4 lit;uniform sampler2D face_;varying vec3 at_,n_;varying vec2 rise_;varying vec4 lit_;\n'+s.vertexShader.replace('#include <project_vertex>',`if(lit.w>.01){vec3 w_=(modelMatrix*vec4(transformed,1.)).xyz;float over_=w_.y-lit.w*63.75;
    transformed+=normal*(textureLod(face_,vec2(atan(w_.x,w_.z)*345./160.,clamp((over_+30.)/80.,.01,.99)),4.).b-.46)*mix(2.5,11.,smoothstep(-1.,3.,over_))/length(modelMatrix[0].xyz);}
   #include <project_vertex>\nat_=(modelMatrix*vec4(transformed,1.)).xyz;n_=normal;rise_=rise;lit_=lit;`)
   // Half a mile of evening air lies before the mountain beyond the far end.
   .replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\nif(at_.z<-465.)vFogDepth*=2.6;\n#endif')
  s.fragmentShader=`varying vec3 at_,n_;varying vec2 rise_;varying vec4 lit_;uniform sampler2D worn_,rubble_,face_,tower_;vec3 lean_;float sun_;float loose_;float late_;\n`+s.fragmentShader
   .replace('#include <map_fragment>',`{
    vec3 n=normalize(n_);float a=n.x*n.x/max(n.x*n.x+n.z*n.z,1e-4),k=smoothstep(.38,.62,a);
    // The face hangs on two upright planes, a hundred and sixty metres of it by eighty. It never lies on a slope: there weathered stone
    // shows, and scree at the foot.
    float bare_=step(.01,lit_.w);vec3 rock,t1=vec3(0.,0.,-1.),t2=vec3(1.,0.,0.),up=vec3(0.,1.,0.);lean_=vec3(0.);
    if(bare_<.5){
     vec3 f1=texture2D(tower_,vec2(-at_.z/160.,at_.y/80.),-.5).rgb,f2=texture2D(tower_,vec2(at_.x/160.+.37,at_.y/80.+.41),-.5).rgb,f=mix(f2,f1,k);
     // Under the brown crust of the desert the stone is orange, and it is lighter wherever a slab came off.
     float t=f.b*2.;rock=${v3(o.stone??[.250,.148,.082])}*pow(t,1.15)*mix(vec3(.84,.80,.84),vec3(1.10,1.03,.92),smoothstep(.55,1.35,t));
     lean_=mix(t2*(f2.r*2.-1.)+up*(f2.g*2.-1.),t1*(f1.r*2.-1.)+up*(f1.g*2.-1.),k)*1.8;
    }else rock=${v3(o.bare??[.240,.166,.090])};
    vec3 w=texture2D(worn_,at_.xz/19.).rgb,w2=texture2D(worn_,(k>.5?at_.zy:at_.xy)/11.).rgb,r=texture2D(rubble_,at_.xz/9.).rgb,r2=texture2D(rubble_,mat2(.819,.574,-.574,.819)*at_.xz/26.).rgb,wide_=texture2D(worn_,at_.xz/71.).rgb;
    // One tile of nine metres shows as a pattern from afar: a second of another size, turned, breaks it up.
    r=mix(r,r2,.30+.50*smoothstep(.45,.85,wide_.b));
    float flat_=smoothstep(.52,.80,n.y+.22*(w.b-.67)),foot=smoothstep(.30,.75,rise_.y+.5*(r.b-.6));
    rock*=mix(1.,w2.b*w2.b*2.15,.45);lean_+=(k>.5?t1:t2)*(w2.g*2.-1.)*.30+up*(w2.r*2.-1.)*.30;
    float along_=k>.5?at_.z:at_.x,up_=0.;
    // Two bare domes behind the gate have a face of their own, drawn in one piece and hung on the ledge: beds, broken blocks, cells, rills
    // in bundles. They are seen from the ring alone, so it hangs straight for whoever stands there, however the rock bulges.
    if(bare_>.5){
     up_=smoothstep(-1.5,2.5,at_.y-lit_.w*63.75+2.4*(wide_.b-.5)+1.2*sin(along_/17.));lean_*=.1;along_=atan(at_.x,at_.z)*345.;vec3 run_=normalize(vec3(at_.z,0.,-at_.x));
     vec3 fc_=texture2D(face_,vec2(along_/160.,clamp((at_.y-lit_.w*63.75+30.)/80.,.004,.996)),-.6).rgb;float tone_=fc_.b*2.;
     rock*=pow(tone_,mix(.70,.90,up_))*mix(vec3(.96,.82,.66),vec3(1.03,1.,.95),smoothstep(.25,1.15,tone_))*mix(.70,.90-.26*smoothstep(4.,26.,at_.y-lit_.w*63.75+14.*(wide_.b-.5)),smoothstep(-1.,1.5,at_.y-lit_.w*63.75));lean_+=(up*(fc_.g*2.-1.)+run_*(fc_.r*2.-1.))*mix(1.15,1.9,up_);
    }
    // Close by it is knobbly and pitted, more in some places than in others, and the pits hold the dark crust of the desert.
    vec3 k3=texture2D(worn_,(k>.5?at_.zy:at_.xy)*mat2(.921,.389,-.389,.921)/4.3).rgb;float pit_=smoothstep(.25,.75,wide_.b*.6+w2.g*.4);
    rock*=mix(1.,k3.b*k3.b*2.2,(.35+.45*pit_)*(1.-.6*bare_));lean_+=((k>.5?t1:t2)*(k3.g*2.-1.)+up*(k3.r*2.-1.))*(.30+.45*pit_)*(1.-.5*bare_);
    // Where water has run for ages the wall is nearly black, where a slab came off it is orange. The stains hang down from the ledges.
    float old_=texture2D(worn_,vec2(along_/170.+.13*wide_.g,at_.y/460.+.31)).b*.65+texture2D(worn_,vec2(along_/47.,at_.y/190.)).b*.35;
    rock*=bare_>.5?mix(mix(vec3(.95,.92,.89),vec3(1.10,1.09,1.05),smoothstep(.44,.56,old_)),mix(vec3(.78,.71,.63),vec3(1.05,.98,.90),smoothstep(.42,.58,wide_.b*.6+old_*.4)),up_):mix(vec3(.80,.77,.79),vec3(1.16,1.11,1.03),smoothstep(.445,.545,old_));
    // The rocks on the sand beyond the far end lie in thin beds, some dark, some pale, some worn back: a line to every hand of height.
    if(at_.x>-210.&&at_.z<-45.&&at_.z>-216.){
     float h_=at_.y+1.1*(wide_.b-.6)+.3*sin(along_/6.),pair_=step(at_.z,-136.);vec3 s1=texture2D(worn_,vec2(along_/170.,h_/15.)).rgb,s2=texture2D(worn_,vec2(along_/80.+.4,h_/6.3)).rgb;
     float bed_=s1.b*.55+s2.b*.45;rock*=mix(1.,mix(.22,1.00,smoothstep(.460,.530,bed_)),.42+.58*pair_);lean_+=up*((s1.r*2.-1.)*.9+(s2.r*2.-1.)*.8)*(.5+.5*pair_);
    }
    vec3 head=${v3(o.top??[.42,.30,.19])}*w.b*w.b*2.2,loose=${v3(o.scree??[.40,.27,.165])}*r.b*r.b*2.2;
    if(bare_>.5)head=mix(head*vec3(.90,.80,.70)*mix(1.,r.b*r.b*2.2,.5),rock,.6);
    vec3 flatN=vec3(w.g*2.-1.,0.,-(w.r*2.-1.)),looseN=vec3(r.g*2.-1.,0.,-(r.r*2.-1.));
    rock=mix(rock,head,flat_*.85);lean_=mix(lean_,flatN*.8,flat_*(1.-.5*bare_));rock=mix(rock,loose,foot);lean_=mix(lean_,looseN*1.1,foot);
    // The mountain beyond the far end is no wall of towers: loose stone lies on it, brown and grey with age, and a band of cliff runs under
    // its rim (tools/assets/places/crags/mesa.py).
    if(at_.z<-465.){
     float age_=smoothstep(.42,.80,wide_.b*.5+texture2D(worn_,at_.xz/210.).b*.5);
     rock=mix(vec3(.136,.104,.074)*mix(.70,1.35,old_*2.-.5),vec3(.122,.092,.064)*mix(.45,1.62,age_)*mix(1.,r.b*r.b*2.2,.55)*mix(1.,lit_.x*lit_.x*2.1,.8),smoothstep(.2,.7,rise_.y));lean_=mix(lean_,looseN*.9,.7);foot=0.;
     // Seen from the ring it was one smooth sheet with folds. In the photograph it is broken stone: ledges that crop out for thirty or forty
     // metres and end again, dark blocks as large as a lorry below them, pale runs of rubble between.
     vec3 q1=texture2D(worn_,vec2(along_/118.,at_.y/29.+.2*wide_.b)).rgb,q2=texture2D(worn_,vec2(along_/41.+.3,at_.y/19.)).rgb,q3=texture2D(worn_,vec2(along_/330.+.6,at_.y/52.)).rgb;
     float ledge_=smoothstep(.470,.520,q1.b*.6+q3.b*.4),block_=smoothstep(.455,.530,q2.b);
     rock*=mix(.46,1.24,ledge_)*mix(.62,1.22,block_)*mix(vec3(1.),vec3(1.07,1.,.92),ledge_);
     lean_+=(k>.5?t1:t2)*((q1.g*2.-1.)*.8+(q2.g*2.-1.)*.9)+up*((q1.r*2.-1.)*1.1+(q2.r*2.-1.)*.8);
    }
    // What stands for the range beyond the canyon has the air of its true distance before it.
    rock=mix(rock,vec3(.205,.180,.165),.55*smoothstep(980.,992.,-at_.x)*step(-196.,at_.z));
    diffuseColor.rgb=rock;sun_=1.;loose_=foot;late_=0.;float far_=smoothstep(980.,992.,-at_.x)*step(-196.,at_.z);
    #if NUM_DIR_LIGHTS>0
    {vec3 d=directionalLights[0].direction;sun_=mix(1.,smoothstep(.15,.85,lit_.y),smoothstep(.90,.985,dot(d,mat3(viewMatrix)*${dir(o.suns[0])})));sun_*=mix(1.,smoothstep(.15,.85,lit_.z),late_=(1.-.75*far_)*smoothstep(.90,.985,dot(d,mat3(viewMatrix)*${dir(o.suns[1])})));}
    #endif
    // The face of a dome is open to sun and sky: what is dark there is no wider than a crack.
    if(bare_>.5)sun_=mix(.8,1.,smoothstep(0.,.5,sun_));
    // In the evening the whole sky before it lights that mountain, and it is paler than its stone.
    if(at_.z<-465.)diffuseColor.rgb*=mix(vec3(1.),vec3(1.55,1.70,1.62),late_);
   }`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.3;material.specularF90=.08;')
   // In the shade the rubble at the foot is lit by the sand before it, not by the blue above. A wall that looks out over the bright sand
   // gets far more of that light than one in a cleft: in the photograph of the ring it is two and a half times as light.
   .replace('#include <aomap_fragment>','{float o=mix(mix(lit_.w>.01?.45:.24,1.,lit_.x*lit_.x*(1.5-.5*lit_.x)),mix(.26,1.,lit_.x),loose_)*(1.+1.9*(1.-abs(normalize(n_).y)))*mix(1.,2.5,smoothstep(.22,.62,lit_.x)*(1.-loose_));o*=mix(1.,'+(o.late??1).toFixed(2)+',late_*(1.-loose_));reflectedLight.indirectDiffuse*=o*mix(vec3(1.),vec3(.92,1.05,1.24),late_*(1.-loose_))*mix(vec3(1.06,.985,.99),vec3(1.26,1.,.70),loose_);reflectedLight.indirectSpecular*=o;reflectedLight.directDiffuse*=sun_;reflectedLight.directSpecular*=sun_;}')
 }
 m.customProgramCacheKey=()=>'crags'+JSON.stringify(o);return distant(m,o.murk,1)
}
export function crags(root:T.Object3D,place:string,o:Look){
 const all=rocks.get(place);if(!all||!skins)return
 const b=o.low?all.small:all.large,size=new DataView(b).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,size))) as Part[],m=stone(o);let at=4+size
 for(const p of list){
  const v=new Uint8Array(p.n*16),i=new Uint8Array(p.t*12);MeshoptDecoder.decodeVertexBuffer(v,p.n,16,new Uint8Array(b,at,p.a));at+=p.a;MeshoptDecoder.decodeIndexBuffer(i,p.t*3,4,new Uint8Array(b,at,p.b));at+=p.b
  // The survey took a piece of the cliff beside them for one of the bare domes: there their smooth stone stood in rags between the towers.
  if(o.bareAt){const s=new Uint16Array(v.buffer);for(let q=0;q<p.n;q++)if(v[16*q+15]&&!o.bareAt(p.at[0]+p.s*s[8*q],p.at[2]+p.s*s[8*q+2]))v[16*q+15]=0}
  if(o.calm){const q=new Uint16Array(v.buffer),near=new Map<number,number[]>();for(let k=0;k<p.n;k++)if(o.calm.some(c=>Math.hypot(p.at[0]+p.s*q[8*k]-c[0],p.at[2]+p.s*q[8*k+2]-c[1])<c[2]))near.set(k,[])
   if(near.size){const f=new Uint32Array(i.buffer);for(let k=0;k<f.length;k+=3)for(let a=0;a<3;a++){const n=near.get(f[k+a]);if(n)n.push(f[k+(a+1)%3],f[k+(a+2)%3])}
    for(let turn=0;turn<40;turn++)for(const [k,n] of near)if(n.length)for(let a=0;a<3;a++){let sum=0;for(const j of n)sum+=q[8*j+a];q[8*k+a]=Math.round(.3*q[8*k+a]+.7*sum/n.length)}}}
  const g=new T.BufferGeometry(),short=new T.InterleavedBuffer(new Uint16Array(v.buffer),8),byte=new T.InterleavedBuffer(v,16)
  g.setAttribute('position',new T.InterleavedBufferAttribute(short,3,0));g.setAttribute('rise',new T.InterleavedBufferAttribute(byte,2,6,true));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(v.buffer),16),3,8,true));g.setAttribute('lit',new T.InterleavedBufferAttribute(byte,4,12,true))
  g.setIndex(new T.BufferAttribute(new Uint32Array(i.buffer),1));const e=new T.Mesh(g,m);e.name='Cliffs';e.position.set(...p.at);e.scale.setScalar(p.s);g.computeBoundingSphere();e.castShadow=e.receiveShadow=false;e.userData.noShadow=true;root.add(e)
 }
}
export const forgetCrags=(place:string)=>rocks.delete(place)
