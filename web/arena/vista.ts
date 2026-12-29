// Land in the distance. tools/assets/vistas lifts it, lets rain and rivers cut it, plants it and
// looks at it from the middle of the ring. What it saw comes as two pictures and a small file:
// colour and outline, slope and shadow, and how far away every part is. Here that is hung up again
// as a relief, in one call however many ranges lie behind one another, and lit like all the rest.
import * as T from 'three'
import {coming,squeeze} from '../view/squeeze'
import {drawable} from '../view/drawable'

// Which pictures a place asks for. The first is its own, the others are hills that several share.
const wanted:Record<string,string[]>={calgary:['calgary','weald'],stgallen:['stgallen','weald'],rio:['rio'],hickstead:['downs','weald'],
 hamburg:['weald'],chantilly:['weald'],london:['weald'],stockholm:['weald'],versailles:['weald'],dublin:['weald'],rotterdam:['weald'],falsterbo:['weald'],labaule:['weald'],sydney:['weald'],
 ramatuelle:['maquis'],cascais:['cascais','maquis'],barcelona:['barcelona','maquis'],athens:['maquis'],mexico:['maquis']}
type Strip={a0:number,a1:number,e0:number,e1:number,nx:number,ny:number,top:number,high:number,far:Uint16Array,full:Uint8Array}
type Sight={strips:Strip[],high:number,large:HTMLImageElement[],small:HTMLImageElement[]}
const sights=new Map<string,Sight>()
const picture=async(url:string)=>{const i=new Image();i.src=url;await drawable(i);return i}
// The large ones are the ones that nearly everybody sees, so another core begins with them.
const large=(i:HTMLImageElement,url:string,light:boolean)=>coming(i,url,{light})
export function readStrips(b:ArrayBuffer):{strips:Strip[],high:number}{
 const v=new DataView(b),n=v.getUint16(4,true),high=v.getUint16(8,true),strips:Strip[]=[];let o=10
 for(let k=0;k<n;k++){
  const [a0,a1,e0,e1]=[0,4,8,12].map(q=>v.getFloat32(o+q,true)),[nx,ny,top,h]=[16,18,20,22].map(q=>v.getUint16(o+q,true));o+=24
  const far=new Uint16Array(b.slice(o,o+=2*(nx+1)*(ny+1))),full=new Uint8Array(b.slice(o,o+nx*ny));o+=nx*ny+(nx*ny&1);strips.push({a0,a1,e0,e1,nx,ny,top,high:h,far,full})
 }
 return {strips,high}
}
async function one(name:string){
 if(sights.has(name))return
 const at='./land/vista-'+name,[b,...i]=await Promise.all([fetch(at+'.bin').then(r=>r.arrayBuffer()),...['','-form','-small','-small-form'].map(q=>picture(at+q+'.webp'))] as const)
 large(i[0],at+'.webp',true);large(i[1],at+'-form.webp',false);sights.set(name,{...readStrips(b),large:i.slice(0,2),small:i.slice(2)})
}
export async function loadVistas(place:string){
 const names=wanted[place]??[];for(const k of [...sights.keys()])if(sights.size>4&&!names.includes(k))sights.delete(k)
 // Better a place without its mountains than no place.
 await Promise.all(names.map(n=>one(n).catch(e=>console.warn('No land in the distance: '+n,e))))
}

export type Air={murk:number,k:number,mist?:number,damp?:number,sun?:[number,number]}
const EYE=2.4
// Rio draws three things of one picture, the range, Corcovado and the wood before it. It lies on the card once and goes with the last of them.
const onCard=new Map<unknown,{t:T.Texture,users:number}>()
function held(img:HTMLImageElement,i:number){
 let q=onCard.get(img)
 if(!q){
  const t=new T.Texture(img);t.colorSpace=i?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=2;t.needsUpdate=true
  onCard.set(img,q={t:squeeze(t),users:0})
 }
 q.users++;return q.t
}
function letGo(img:unknown){const q=onCard.get(img);if(q&&!--q.users){onCard.delete(img);q.t.dispose()}}
// k: how many times farther than it stands the air makes it look. mist and damp: how much thicker the air
// is at the foot, and how high that reaches. sun: where it stood when the shadows were taken, in
// degrees to the right and up. With another sun the slopes still have their light and shade.
// turn and rise turn it round the ring and make it higher or lower, away sets it farther off, just as large to the eye. tint is for hills that serve several places.
export function vista(root:T.Object3D,name:string,o:Air&{low:boolean,name:string,turn?:number,rise?:number,mirror?:boolean,away?:number,tint?:[number,number,number],wood?:[number,number,number],loose?:number,only?:number[],behind?:boolean}){
 const s=sights.get(name);if(!s)return
 const p:number[]=[],uv:number[]=[],ix:number[]=[],leap=o.low?2:1,turn=(o.turn??0)*Math.PI/180,rise=o.rise??1,away=o.away??1,hand=o.mirror?-1:1
 s.strips.forEach((q,n)=>{
  if(o.only&&!o.only.includes(n))return
  const {nx,ny}=q,NX=Math.ceil(nx/leap),NY=Math.ceil(ny/leap),first=p.length/3
  // The upper edge stays three rows inside its strip. On the edge itself the one above shone through, as a dotted line in the sky.
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
   const I=Math.min(nx,i*leap),J=Math.min(ny,j*leap),u=I/nx,v=J/ny,a=hand*(q.a0+(q.a1-q.a0)*u)+turn,d=q.far[J*(nx+1)+I]/16*away
   p.push(d*Math.sin(a),EYE+d*(q.e0+(q.e1-q.e0)*v)*rise,-d*Math.cos(a));uv.push(u,1-(q.top+Math.max(3,q.high*(1-v)))/s.high)
   if(!i||!j)continue
   let any=0;for(let y=J-1;y>=(j-1)*leap;y--)for(let x=I-1;x>=(i-1)*leap;x--)any|=q.full[y*nx+x]
   if(any){const c=first+j*(NX+1)+i,f=c-NX-1;if(hand>0)ix.push(f-1,f,c,f-1,c,c-1);else ix.push(f-1,c,f,f-1,c-1,c)}
  }
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(p.length).map((_,i)=>+(i%3===1)),3));g.setIndex(ix)
 const both=o.low?s.small:s.large,[col,form]=both.map(held)
 const f=(v:number)=>v.toFixed(4),m=new T.MeshStandardMaterial({roughness:1,transparent:true}),[az,el]=(o.sun??[0,90]).map(v=>v*Math.PI/180),tint=o.tint??[1,1,1]
 m.onBeforeCompile=c=>{
  Object.assign(c.uniforms,{col_:{value:col},form_:{value:form}})
  c.vertexShader='varying vec2 at_;varying vec3 spot_;\n'+c.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat_=uv;spot_=(modelMatrix*vec4(transformed,1.)).xyz;')
  c.fragmentShader='varying vec2 at_;varying vec3 spot_;uniform sampler2D col_,form_;float shade_;vec3 stands_;\n'+c.fragmentShader
   .replace('#include <map_fragment>',`{vec4 c_=texture2D(col_,at_);if(c_.a<${o.low?'.4':'.02'})discard;${o.wood?`{vec3 b_=texture2D(col_,at_,4.).rgb;c_.rgb*=mix(vec3(1.),vec3(${o.wood.map(f).join(',')}),smoothstep(-.008,.006,b_.g-b_.r));}`:''}diffuseColor=vec4(c_.rgb*vec3(${tint.map(f).join(',')}),${o.low?'1.':'c_.a'});
    vec3 q=texture2D(form_,at_).rgb;vec2 n=(q.rg*2.-1.)*vec2(${f(hand)},1.),d=normalize(spot_.xz);vec3 w=vec3(-d.y*n.x,n.y,d.x*n.x)-vec3(d.x,0.,d.y)*sqrt(max(.02,1.-dot(n,n)));stands_=mat3(viewMatrix)*w;shade_=q.b;
    #if NUM_DIR_LIGHTS>0
    // The shadows hold for the sun they were taken with. Under any other a wood still has its dark gaps, and
    // takes only so much of the light (loose): a slope without them stood there pale as a meadow.
    shade_=mix(${o.loose?`${f(o.loose)}*(.4+.6*shade_)`:'1.'},shade_,smoothstep(.80,.95,dot(directionalLights[0].direction,mat3(viewMatrix)*vec3(${f(Math.sin(az)*Math.cos(el))},${f(Math.sin(el))},${f(-Math.cos(az)*Math.cos(el))}))));
    #endif
   }`)
   .replace('#include <normal_fragment_maps>','normal=normalize(stands_);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.25;material.specularF90=.05;')
   .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=shade_;reflectedLight.directSpecular*=shade_;')
   .replace('#include <fog_fragment>',`float far_=vFogDepth*${f(o.k)}*(1.+${f(o.mist??1.5)}*exp(-max(spot_.y,0.)/${f(o.damp??60)}));vec3 through=exp(-far_*vec3(1.55,2.15,3.6)*1e-5*${f(o.murk)});gl_FragColor.rgb=gl_FragColor.rgb*through+fogColor*.92*(1.-through);`)
 }
 m.customProgramCacheKey=()=>'vista'+JSON.stringify(o);m.addEventListener('dispose',()=>both.forEach(letGo))
 const e=new T.Mesh(g,m);e.name=o.name;e.frustumCulled=!!o.behind;e.renderOrder=-15;e.castShadow=e.receiveShadow=false;e.userData.noShadow=true;root.add(e);return e
}
