// Flags that blow because somebody computed the cloth: engine/soft films a few of them, from hardly any air to a fresh wind,
// and engine/soft/tools/film.cpp writes the films to public/cloth/flags.bin. Here they lie on the graphics card, and every flag plays the one that
// suits the wind of the day from a place of its own. However many there are, they cost the processor nothing.
import * as T from 'three'
import type {Course} from '../content/courses'
import {climateOf} from '../content/climate'
import {conditionsOf} from './light/conditions'

// Where it is tied: the lower corner at the mast, or with `drop` the left end of the crossbar. `turn` as in three.js, for x that points from
// the mast to the free end. cell: its picture within the map, from the lower left corner. tone: a colour over it.
export type Flown={x:number,y:number,z:number,turn:number,width:number,height:number,phase:number,cell?:readonly [number,number,number,number],tone?:T.ColorRepresentation,drop?:boolean}
type Film={reels:number,shots:number,across:number,down:number,rates:number[],wide:number[],tall:number[],data:Int16Array}
// How fast the air was in the films of flags at a mast, as in film.cpp. The last film is the banner on a crossbar.
const speeds=[1.1,2.4,4,6.4]
const sheet=(w:number,h:number,data:Int16Array)=>{const t=new T.DataTexture(data,w,h,T.RGBAIntegerFormat,T.ShortType);t.internalFormat='RGBA16I';t.needsUpdate=true;return t}
export function readFilm(b:ArrayBuffer):Film{
 const head=new Uint32Array(b,0,5);if(head[0]!==0x31474c46)throw Error('No film of flags')
 const [,reels,shots,across,down]=head,own=new Float32Array(b,20,3*reels),of=(k:number)=>Array.from({length:reels},(_,i)=>own[3*i+k])
 return {reels,shots,across,down,rates:of(0),wide:of(1),tall:of(2),data:new Int16Array(b,20+12*reels)}
}
// The table, its measures, and for each film how many pictures a second. Until it is there no flag is drawn.
const film={value:null as T.DataTexture|null},rates={value:[1,1,1,1,1]},size={value:new T.Vector3(13,9,96)}
let shown:Film|undefined,going:Promise<void>|undefined
const waiting=new Set<T.Object3D>()
export function useFilm(f:Film){
 shown=f;film.value=sheet(f.across*f.down,f.reels*f.shots,f.data);rates.value=f.rates;size.value.set(f.across,f.down,f.shots)
 for(const o of waiting)o.visible=true
 waiting.clear()
}
export const loadFlags=()=>going??=fetch('./cloth/flags.bin').then(r=>{if(!r.ok)throw Error('No film of flags');return r.arrayBuffer()}).then(b=>useFilm(readFilm(b))).catch(e=>{going=undefined;throw e})

const head=`attribute vec4 mast,own,cell;attribute vec3 way;uniform highp isampler2D film;uniform float flown,rates[5];uniform vec3 filmed;
 vec3 faces(int p){vec2 e=vec2(p&255,(p>>8)&255)/127.5-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.xy+=vec2(n.x<0.?t:-t,n.y<0.?t:-t);return normalize(n);}
 void fly(out vec3 at,out vec3 n){
  int k=int(position.x+.5)+int(position.y+.5)*int(filmed.x),r=int(own.z+.5);
  float s=mod(flown*rates[r]*way.z+own.w,filmed.z),f=fract(s);int a=int(s),b=a+1==int(filmed.z)?0:a+1,row=r*int(filmed.z);
  ivec4 p=texelFetch(film,ivec2(k,row+a),0),q=texelFetch(film,ivec2(k,row+b),0);
  at=mix(vec3(p.xyz),vec3(q.xyz),f)/16384.*vec3(own.x,own.y,own.x);n=mix(faces(p.w),faces(q.w),f)*vec3(1.,own.x/own.y,1.);
  at=vec3(way.x*at.x+way.y*at.z,at.y,way.x*at.z-way.y*at.x)+mast.xyz;n=normalize(vec3(way.x*n.x+way.y*n.z,n.y,way.x*n.z-way.y*n.x));
 }
`
const bend=(s:{vertexShader:string,uniforms:Record<string,T.IUniform>},flown:T.IUniform<number>,shade=false)=>{
 Object.assign(s.uniforms,{film,rates,filmed:size,flown})
 s.vertexShader=head+(shade?'':'attribute vec3 dye;varying vec3 dyed;\n')+s.vertexShader.replace('void main() {',`void main() {vec3 cloth_,faces_;fly(cloth_,faces_);${shade?'':'dyed=dye;'}`)
  .replace('#include <beginnormal_vertex>','vec3 objectNormal=faces_;').replace('#include <begin_vertex>','vec3 transformed=cloth_;').replace('#include <uv_vertex>',s.vertexShader.includes('uv_vertex')?'#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv=cell.xy+cell.zw*(own.z>3.5?1.-uv.yx:uv);\n#endif':'')
}
export type Flags=T.Mesh<T.InstancedBufferGeometry,T.Material>&{fly:(seconds:number)=>void}
// wind: metres a second where the flags are. A mast in a ring stands behind trees and stands, so it has less than the weather says.
export function flagsOn(root:T.Object3D,list:readonly Flown[],o:{map?:T.Texture,wind:number,low?:boolean,shadow?:boolean,clock?:T.IUniform<number>}){
 const n=list.length,across=13,down=9,step=o.low?2:1,p:number[]=[],uv:number[]=[],ix:number[]=[],w=(across-1)/step+1,g=new T.InstancedBufferGeometry()
 for(let j=0;j<down;j+=step)for(let i=0;i<across;i+=step){p.push(i,j,0);uv.push(i/(across-1),1-j/(down-1));const e=p.length/3-1;if(i&&j)ix.push(e-w-1,e-1,e-w,e-w,e-1,e)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.instanceCount=n
 const mast=new Float32Array(4*n),own=new Float32Array(4*n),cell=new Float32Array(4*n),way=new Float32Array(3*n),dye=new Float32Array(3*n),box=new T.Box3(),c=new T.Color()
 let reel=0;for(let i=1;i<speeds.length;i++)if(Math.abs(speeds[i]-o.wind)<Math.abs(speeds[reel]-o.wind))reel=i
 list.forEach((f,i)=>{
  // A film knows its cloth in its own size. A greater one swings slower, as the root of its size.
  const wide=shown?.wide[f.drop?4:reel]??(f.drop?4.72:2.44),tall=shown?.tall[f.drop?4:reel]??(f.drop?1.56:1.5),long=f.drop?f.height:f.width,odd=i*.618034%1
  mast.set([f.x,f.y+(f.drop?0:f.height),f.z,0],4*i)
  own.set([f.drop?f.width*wide/tall:long,f.drop?f.height:f.height*wide/tall,f.drop?4:reel,((f.phase*15.28+odd*31)%96+96)%96],4*i)
  way.set([Math.cos(f.turn),Math.sin(f.turn),Math.sqrt(wide/long)*(.95+.1*odd)],3*i)
  const [u,v,du,dv]=f.cell??[0,0,1,1];cell.set([u,v,du,dv],4*i);c.set(f.tone??0xffffff).toArray(dye,3*i)
  box.expandByPoint(new T.Vector3(f.x,f.y,f.z).addScalar(long*1.1+f.height)).expandByPoint(new T.Vector3(f.x,f.y,f.z).addScalar(-long*1.1-f.height))
 })
 for(const [name,a,k] of [['mast',mast,4],['own',own,4],['cell',cell,4],['way',way,3],['dye',dye,3]] as const)g.setAttribute(name,new T.InstancedBufferAttribute(a,k))
 g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const flown=o.clock??{value:0},m=new T.MeshLambertMaterial({map:o.map??null,side:T.DoubleSide})
 // The sun shines through the cloth: a side in the shade has something of the light on the other one.
 m.onBeforeCompile=s=>{bend(s,flown);s.fragmentShader='varying vec3 dyed;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=dyed;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 #if NUM_DIR_LIGHTS > 0
 {float behind=max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.directDiffuse+=.42*behind*directionalLights[0].color*BRDF_Lambert(diffuseColor.rgb);}
 #endif`)}
 m.customProgramCacheKey=()=>'filmed flags'
 const mesh=new T.Mesh(g,m) as unknown as Flags;mesh.name='Flags';mesh.castShadow=!!o.shadow
 if(o.shadow){const cast=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});cast.onBeforeCompile=s=>bend(s,flown,true);cast.customProgramCacheKey=()=>'filmed flags shade';mesh.customDepthMaterial=cast}
 if(!shown){mesh.visible=false;waiting.add(mesh);void loadFlags().catch(()=>{})}
 mesh.userData.clock=flown;mesh.fly=t=>{flown.value=t};root.add(mesh);return mesh
}
// Which way a flag streams in the weather of a course, and how much of the wind gets to it.
export const streaming=(c:Course)=>{const [speed,to]=conditionsOf(c).wind;return {turn:speed?Math.PI/2-to:-1.01,wind:Math.max(1.1,.85*(speed||(climateOf(c)?.wind[0]??4)))}}
