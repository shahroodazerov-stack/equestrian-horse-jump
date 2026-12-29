// The land round the ring: the field of the yard behind the far end with its fence,
// its oaks and the herd, a lane, some old trees, and the photograph of the wood and
// the hills. Ground, blades and trees are those of the Countryside department.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {V,clip,mix,rand} from '../mesh'
import {skyDome,type Plate} from '../photo-sky'
import {skins} from '../country-fence'
import {groundMaterial,groundTiles,loadWildGround,wildSheets} from '../wild-ground'
import {noise,smooth,step,type Relief} from '../wild-relief'
import {layer,type Biome} from '../wild-lands'
import {growths,standing} from '../nature/grass-tufts'
import {breath} from '../nature/wind'
import {forest,loadTrees} from '../forest'
import {loadNear} from '../near-trees'
import {loadWilds} from '../flora'
import {loadPonies,ponies} from '../ponies'
import {backdrop,type Outside} from '../yard/barn/meadow-set'
import {field} from '../yard/barn/meadow-plan'
import {furniture} from '../yard/barn/meadow-fence'
import {herbs} from '../yard/barn/meadow-herbs'
import {mist} from '../yard/barn/meadow-mist'
import type {Parts} from '../view/parts'
import {hazeAt,murk} from './light'
import {loadWood,wood} from './wood'
import {beyond,levelled,worn} from './plan'
import {bareTrees,edgeOfWood,spruces,type Tree} from './bare'
const {hypot,min,max,sin,cos,exp}=Math

// Old trees that nobody planted in a row. Counted when somebody asks: this file and the
// field of the yard need each other, and whichever is read first has nothing of the other yet.
let old:readonly Tree[]|undefined
export const trees=():readonly Tree[]=>old??=[
 ...field.trees.map(t=>({...t,z:t.z+beyond})),
 {name:'oak1+',x:-74.5,z:12,h:16.5,w:8,yaw:2.2},{name:'oak0+',x:-71,z:-24,h:13.5,w:7,yaw:5.1},{name:'oak2+',x:-52.5,z:-41,h:11.6,w:5.8,yaw:.8},
 {name:'oak0+',x:62,z:-47,h:14,w:7.2,yaw:3.3},{name:'oak2+',x:71,z:22,h:12.8,w:6.6,yaw:4.6},{name:'oak1+',x:22,z:84,h:15.2,w:7.6,yaw:1.4},{name:'oak2+',x:-68,z:62,h:13,w:6.4,yaw:.3},{name:'oak0+',x:58,z:76,h:12.2,w:6,yaw:2.7}
]
const names=()=>[...new Set([...trees(),...spruces()].map(t=>t.name))]
export const loadLand=()=>Promise.all([loadWood(),loadWildGround(),loadTrees(names()),loadNear(names()),loadWilds(),loadPonies()]).then(()=>{})

const N=129
// The slab of the ring lies a hand lower than the sand that is drawn on it.
function rise(x:number,z:number){
 const open=.55*(noise(x*.041+9,z*.041+4)-.5)+.14*(noise(x*.21+3,z*.21+8)-.5),d=levelled(x,z),inside=min(45-Math.abs(x),60-Math.abs(z))
 return inside>.01?-.16:mix(-.02,open+.004*max(0,-z-70)+.02,smooth(.4,9,d))
}
// In the field they walk along the fence and stand under the oak.
function trodden(x:number,z:number){
 const v=z-beyond,inX=min(x-field.x0,field.x1-x),inZ=min(v-field.z0,field.z1-v),edge=min(inX,inZ)
 if(edge<=0)return worn(x,z)
 const path=Math.abs(edge-1.5-.5*sin(x*.11+v*.13))*.95+.75,gate=hypot((x-field.gate)*.62,v-field.z1+1.2)*.62-.9,trough=hypot(x-field.trough[0],v-field.trough[1])*.75-.9,shade=hypot(x-field.trees[0].x,v-field.trees[0].z)*.42-.6
 return max(0,min(path,gate,trough,shade,worn(x,z)))
}
export function relief(sun:T.Vector3,b:Biome):Relief{
 const nx=N,nz=N,x0=-(N-1)/2*step,z0=x0,n=nx*nz,h=new Float32Array(n),level=new Float32Array(n).fill(-60),route=new Float32Array(n),half=new Uint16Array(2*n)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,x=x0+i*step,z=z0+j*step;h[k]=rise(x,z);route[k]=trodden(x,z);half[2*k]=T.DataUtils.toHalfFloat(h[k]);half[2*k+1]=T.DataUtils.toHalfFloat(-60)}
 const sample=(a:Float32Array,x:number,v:number)=>{const u=clip((x-x0)/step,0,nx-1.001),w=clip((-v-z0)/step,0,nz-1.001),i=Math.floor(u),j=Math.floor(w),p=u-i,q=w-j,k=j*nx+i;return (a[k]*(1-p)+a[k+1]*p)*(1-q)+(a[k+nx]*(1-p)+a[k+nx+1]*p)*q}
 const ground=new T.DataTexture(half,nx,nz,T.RGFormat,T.HalfFloatType);ground.minFilter=ground.magFilter=T.LinearFilter;ground.needsUpdate=true
 const c=(N-1)*step,chart=new Uint8Array(4*c*c)
 for(let j=0;j<c;j++)for(let i=0;i<c;i++){
  const x=x0+i+.5,z=z0+j+.5,k=4*(j*c+i);let litter=0,open=1
  for(const t of trees()){const dx=x-t.x,dz=z-t.z;if(dx*dx+dz*dz>3600)continue;const d=hypot(dx,dz)/t.w;litter=max(litter,.62*smooth(1.15,.3,d));const y=t.h*.62/max(.12,sun.y),e=hypot(dx+sun.x*y,dz+sun.z*y)/t.w;open=min(open,1-.55*smooth(1.1,.6,e))}
  chart[k]=min(255,trodden(x,z)*255/16);chart[k+1]=255*litter;chart[k+2]=255*open;chart[k+3]=0
 }
 const map=new T.DataTexture(chart,c,c,T.RGBAFormat);map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return {c:{land:'home',g:[],route:[],spawn:[0,0]} as unknown as Course,b,x0,z0,nx,nz,h,level,route,inside:new Uint8Array(0),height:(x,v)=>sample(h,x,v),near:(x,v)=>sample(route,x,v),kept:()=>0,chart,cx:c,cz:c,box:new T.Vector4(x0,z0,(nx-1)*step,(nz-1)*step),ground,map}
}
const blend=(a:number,b:number,k:number)=>new T.Color(a).lerp(new T.Color(b),k).getHex()
export type Land=ReturnType<typeof country> extends Parts<infer Q>?Q:never
export function* country(sc:T.Scene,o:Outside,plate:Plate,air:T.Color,low:boolean){
 const {rig}=o.sky,pale=o.cold,dull=smooth(.35,.9,pale),wind=()=>breath.value.set(cos(1.35),sin(1.35),o.wet>.3?.55:o.mist>.4?.12:.30,.85)
 const b={rich:blend(0x5f8733,0x6b6840,pale*.95),pale:blend(0x96a04e,0x8f8259,pale*.95),litter:layer.moss,rock:layer.mossy,bank:layer.gravel,trail:layer.trail,trailTint:o.wet>.3||o.mist>.4?[.50,.60,.70]:[.70,.82,.92],bare:.62,hills:{rise:0,near:0,far:1,knoll:0,crag:0},
  water:{deep:0x1b3630,shallow:0x5d7455,clear:.6,rush:0},herbs:pale>.6?[]:[['meadow',.2,1,0]],blade:{tall:1,cover:1,base:[mix(.088,.098,dull),mix(.146,.104,dull),mix(.038,.046,dull)],ripe:[mix(.15,.150,dull),mix(.17,.128,dull),mix(.062,.070,dull)]},haze:rig.haze,plate:o.sky.plate} as unknown as Biome
 const land=relief(o.sun,b),ground=(x:number,z:number)=>land.height(x,-z),clock={value:0},focus={value:V()},root=new T.Group();root.name='Home';sc.add(root)
 yield
 // --- sky and hills
 const sky=new T.Group(),dome=new T.Mesh(new T.SphereGeometry(1,64,32),plate.image?skyDome(plate,o.sun,{...rig,sky:rig.sky*murk(o)}):new T.MeshBasicMaterial({color:air,side:T.BackSide,depthWrite:false,fog:false}));dome.name='Sky of the yard';dome.scale.setScalar(420);dome.frustumCulled=false;dome.renderOrder=-30;dome.userData.horizon=true;sky.add(dome);sc.add(sky)
 const far=backdrop(wood(),o,air,low);sc.add(far)
 // Between the trunks of the photographed wood the sky was cut out as well, and on a
 // grey day that is a white spot. Where leaves stand all round, there are leaves.
 const behind=far.material as T.ShaderMaterial
 behind.fragmentShader=behind.fragmentShader.replace('if(uv.y>.998||s.a<.02)discard;',`
    vec4 round_=textureGrad(map,vec2(a,clamp(uv.y,.002,.998)),dx*22.+vec2(.0022,0.),dy*22.+vec2(0.,.020));float shut=smoothstep(.70,.90,round_.a);
    s=mix(s,vec4(mix(round_.rgb/max(.3,round_.a)*.86,s.rgb,s.a),max(s.a,shut)),shut);
    // What is burnt white in the picture is sky too.
    float burnt=smoothstep(.62,.86,min(s.r,min(s.g,s.b)))*shut;s.rgb=mix(s.rgb,round_.rgb/max(.3,round_.a)*.80,burnt);
    // A strip of the old cloud was left over the gap in the hills.
    if(a>.768&&a<.840&&el>2.2)s.a*=1.-smoothstep(.36,.50,min(s.r,min(s.g,s.b)));
    if(uv.y>.998||s.a<.02)discard;`)
 // In winter one looks into the wood and not at it: brown and grey between the trunks, the
 // firs nearly black, and the mist comes up to the lower branches.
 behind.uniforms.haze.value=hazeAt(o)*(o.kind==='grey'?1+.8*o.cold:1)
 if(o.cold>.4)behind.fragmentShader=behind.fragmentShader.replace('c*=light*1.05;',`c=mix(c,vec3(l/was)*vec3(1.02,.98,.92),${(.75*o.cold).toFixed(2)})*light*${mix(1.05,.62,o.cold).toFixed(2)};`)
 // --- ground and grass
 // Without the photographs of the ground, as in a test, it is plain grass.
 wind();const turf=wildSheets()?groundMaterial(land,o.sun,focus,clock,low):new T.MeshStandardMaterial({color:b.rich,roughness:.95})
 if(wildSheets())turf.customProgramCacheKey=()=>'home-field-'+low+(pale>.6)+(o.wet>.3)
 wind()
 const tiles=groundTiles(root,land,turf,low);tiles(0,0)
 growths.home={...growths.bluegrass,line:mix(.060,.046,pale),side:mix(.15,.075,pale),rough:mix(.36,.20,pale),share:.40,clump:.55,dead:mix(.16,.55,pale),stalks:mix(.66,.35,pale),herbs:mix(.95,.3,pale),fall:0,wide:.0060,straw:[.47,.38,.20],head:[.36,.29,.17]}
 yield
 const blades=standing(root,land,[],low,o.sun)
 // A small machine keeps the blades at the feet and the tufts of the field, not those between.
 for(const m of blades?.meshes??[])if(low&&m.name==='Distant blades')m.layers.disableAll()
 for(const m of blades?.meshes??[]){const mat=m.material as T.Material,key=mat.customProgramCacheKey();mat.customProgramCacheKey=()=>'home-'+key+(pale>.6)+pale.toFixed(2)}
 // From the end of November to the middle of March there is nothing on them.
 const leafless=pale>.9
 if(leafless){bareTrees(root,ground,trees(),low,0);edgeOfWood(root,ground,low)}
 const plan=(leafless?spruces():trees()).map(t=>({kind:'olive' as const,x:t.x,y:ground(t.x,t.z)-.05,z:t.z,w:t.w,h:t.h,yaw:t.yaw,tint:.9,name:t.name})),wave=forest(root as unknown as T.Scene,plan,'parkland',false,{name:'Trees at home',tint:()=>leafless?new T.Color(.34,.37,.35):new T.Color(1,1,1).lerp(new T.Color(1.62,.80,.42),pale)})
 // --- the field, with everything where the yard has it
 yield
 const pasture=new T.Group();pasture.position.z=beyond;root.add(pasture)
 const there=(x:number,z:number)=>ground(x,z+beyond),skin=skins()
 furniture(pasture,there,skin,low)
 const plants=herbs(pasture,there,(x,z)=>land.near(x,-z-beyond),o,low,7),fogs=o.mist>.05?mist(pasture,there,air,o,clock,low):undefined
 // A few single leaves far off are not worth two draws each.
 pasture.traverse(m=>{if(/(dock|thistle)-thin/.test(m.name))m.layers.disableAll()})
 // The herd: most of them graze, one looks up, two of the young ones play.
 const q=rand(907),stood:[number,number,number,number][]=[[-23,3,2.3,.42],[-19.5,-.6,2.9,.12],[-13,5.5,1.1,.62],[1,-3,4.4,.30],[6.5,1.8,3.9,.84],[16,-6,5.6,.50],[20.5,-10,.7,.06],[-3,-24,2.0,.36]]
 const herd=ponies(pasture,[...stood.map(([x,z,yaw,coat])=>({x,y:there(x,z)-.03,z,yaw:yaw+(q()-.5)*.3,coat,gait:'stand' as const})),{x:12,y:there(12,-12),z:-12,yaw:0,coat:.24,gait:'walk',track:{x:4,z:-15,a:19,b:7,yaw:.25,speed:1.35,phase:2.1}}])
 return {
  root,sky,ground,land,blades,relief:land,skin,wood:wood()?behind:undefined,
  near:(x:number,z:number)=>land.near(x,-z),
  step(s:Float32Array){clock.value=s[0]/120;focus.value.set(s[1],0,-s[2]);plants.step(s[0]/120);fogs?.step(s[0]/120);herd(s[0]/120)},
  wave,
  select(camera:T.Camera){tiles(camera.position.x,camera.position.z)},
  dispose(){land.ground.dispose();land.map?.dispose()}
 }
}
