// The places that ride under lamps: Doha at the blue hour, the final in Geneva,
// and the night classes under floodlights. The ring is lit for television, everything round it is not.
//
// Whether a surface lies in the ring is asked in the shared fog chunk, which every
// lit material runs last. A fog density above one names the place: the whole part
// is which one, and what is left over is the haze. Screens, lamps and the sky are
// unlit materials and keep their brightness.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {floorOf} from '../../content/small'
import {stops} from '../../content/circuit'
import {photographed} from '../daylit'
import {diffuseProbe,horizonColour,shareDiffuse,skyProbe,standLine} from '../photo-sky'
import {followSun} from '../sun'
import {distantSun,shareSun,softRadius} from '../sun-shadow'
import {lampRig} from '../engine/render/lamps'
import {houseLights,nearAir} from './air'
import {conditionsOf} from './conditions'
import {pairIn} from './contact'
import {floodAxis,lampsOf,lampBox,type Floods} from './floods'
import {glare} from './glare'
import {mastFall} from './mastfall'
import {keyAxis,lampAxis,spotFor} from './places'

houseLights()
// A bank of lamps is four metres wide and hangs sixty metres away: a shadow is clear at
// the hoof and has a soft edge of a hand under the rider. Haze and the lamps of the
// roofs leave a little light in it.
export const bankShade={takes:.74,wide:.032}
// How far round a point five metres before the horse the lamps throw shadows. Fences
// have them too, and at the edge they fade (web/sun-shadow.ts).
export const bankBox={half:20,size:2048,near:3,far:160}
const lamp=(l:T.DirectionalLight,colour:[number,number,number],strength:number)=>{l.color.setRGB(...colour);l.intensity=strength}
const lights=(sc:T.Scene)=>sc.children.filter((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight)
// The shadow of one mast, which follows the horse.
export function bank(sc:T.Scene,l:T.DirectionalLight,axis:T.Vector3,secondary=false){
 if(!l.target.parent)sc.add(l.target)
 const {half,size,near,far}=bankBox
 // Secondary/rim fill masts throw softer, lower-intensity shadows: 1024 saves 75% shadow fill & VRAM with identical penumbra.
 l.castShadow=true;l.shadow.mapSize.setScalar(secondary?size>>1:size);Object.assign(l.shadow.camera,{left:-half,right:half,top:half,bottom:-half,near,far});l.shadow.normalBias=.012;l.shadow.bias=-.00019
 l.shadow.intensity=bankShade.takes;l.shadow.radius=softRadius(bankShade.wide,l.shadow.camera)
 return followSun(l,31,axis)
}
type Follow=ReturnType<typeof followSun>
// Thread, plaits, billets and the end of the reins are thinner than the soft edge of a lamp's shadow
// from half a metre on. Each of them was a call in every map of the masts, for nothing one can see.
const thin=/^(Rein billet|Rein bight|Button plaits|thread)$/
function ahead(sc:T.Scene,list:Follow[]){
 const quiet:T.Object3D[]=[];let pair:T.Object3D|undefined
 return {update(s:Float32Array){
  if(!pair?.parent&&(pair=pairIn(sc)))pair.traverse(o=>{if(o.castShadow&&thin.test(o.name||(o.parent?.name??''))){o.castShadow=false;quiet.push(o)}})
  for(const f of list)f(s[1]+5*Math.sin(s[3]),s[33],-s[2]-5*Math.cos(s[3]))
 },dispose(){for(const o of quiet)o.castShadow=true}}
}
// The masts stand higher than every roof, so only what is in the ring throws a shadow
// there. Without this each stand laid a dark patch over a quarter of it. `masts`: the masts of the place itself stand between the
// rail and the trees, so no crown throws a shadow into the ring either. In Barcelona the planes behind the hedge did, in dark
// patches as large as a fence.
const crown=/^Trees · (?!bush|banana|treefern)/
export function ringOnly(sc:T.Scene,masts=false){
 const box=new T.Box3()
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.castShadow)return
  // The public and the crew are one mesh for each kind, with a box as large as the world, and each time they choose who stands in the map at
  // all. Taken for a roof by that box, photographers in the ring and everybody at the rail stood in the sun without a shadow, and no arm laid one on a shirt.
  if(o.userData.ownShade)return
  // One mesh for all of them, and they stand outside the rail.
  if(/^(Prams|What they work with|Gate leaf)$/.test(o.name)||masts&&crown.test(o.name)){o.castShadow=false;return}
  // Trees and horses round the ring are cards that carry their places with them, and their box
  // knows only one card. Each kind was drawn into all three maps of the lamps, for nobody.
  const place=o.geometry instanceof T.InstancedBufferGeometry?o.geometry.getAttribute('place') as T.BufferAttribute|undefined:undefined
  if(place){let in_=false;for(let i=0;i<Math.min(place.count,o.geometry.instanceCount);i++)in_||=Math.abs(place.getX(i))<45.5&&Math.abs(place.getZ(i))<60.5;if(!in_)o.castShadow=false;return}
  box.setFromObject(o)
  if(box.isEmpty()||box.max.y>9||box.min.x>45.5||box.max.x<-45.5||box.min.z>60.5||box.max.z<-60.5)o.castShadow=false
 })
}
// The same for the shadow that is drawn once. The masts shine over the houses from close behind them, but a light without a
// place knows only their direction, and would lay the shadow of a hall over half of the ring. A place that knows of a roof whose shade is seen says so with `castFar`.
function lowOnly(sc:T.Scene){
 const box=new T.Box3();sc.traverse(o=>{if(!(o instanceof T.Mesh)||o.userData.castFar||o.userData.ownShade)return;box.setFromObject(o);if(crown.test(o.name)||!box.isEmpty()&&(box.max.y>7||box.min.x>46||box.max.x<-46||box.min.z>61||box.max.z<-61))o.userData.noShadow=true})
}
// Geneva. Two groups of lamps on the bridges reach him wherever he is, one from the right and
// one from the left. The bridges span the ring forty metres apart, and he rides from one to the
// next, so the light comes from ahead, from beside him and then from behind, and his two soft
// shadows turn on the sand. A group is a row of lamps ten metres long: in films of the final there is a grey breath
// under each horse and never a line, and the ring is one even bright floor from board to board. Never steeper than sixty degrees: from overhead a helmet puts
// the face in the dark.
type Group={tone:[number,number,number],strength:number,side:number,lead:number}
export const fireLight:[number,number,number]=[1.0,.45,.12]
export const finalLight={right:{tone:[1.04,1,.94],strength:8.2,side:1,lead:3} as Group,left:{tone:[.93,1,1.06],strength:5.2,side:-1,lead:-14} as Group,high:18.6,near:11,far:17,wide:.09}
export function bridgeAxis(g:Group,x:number,z:number,out:T.Vector3){
 // The nearer a bridge, the more of its light, and no step where one gives way to the next.
 let sum=0,to=0
 for(const b of [-40,0,40]){const w=1/(260+(b-z+g.lead)**2)**2;sum+=w;to+=w*(b-z)}
 // Lamps hang all along a bridge. At the rail the last group is nearly over him.
 const across=g.side*Math.min(finalLight.far,Math.max(finalLight.near,42-g.side*x))
 return out.set(across,finalLight.high,Math.max(-19,Math.min(19,to/sum))).setLength(44)
}
function bridges(sc:T.Scene,key:T.DirectionalLight,rim:T.DirectionalLight){
 const list=([[key,finalLight.right,false],[rim,finalLight.left,true]] as const).map(([l,g,sec])=>{
  bank(sc,l,bridgeAxis(g,0,0,new T.Vector3()),sec);l.shadow.radius=softRadius(finalLight.wide,l.shadow.camera);l.shadow.intensity=.64
  const axis=new T.Vector3()
  return (s:Float32Array)=>{const x=s[1]+5*Math.sin(s[3]),z=-s[2]-5*Math.cos(s[3]);bridgeAxis(g,s[1],-s[2],axis);l.target.position.set(x,s[33],z);l.position.copy(l.target.position).add(axis)}
 })
 // The shadow that web/crosslight.ts draws from the ceiling would lie on top of these.
 sc.userData.realBanks=true
 return (s:Float32Array)=>{for(const f of list)f(s)}
}
// A hemisphere of light and a dim picture of the surroundings as nine harmonics. A wall gets the same from them.
export function asHarmonics(around:T.DataTexture,much:number,sky:T.HemisphereLight){
 const probe=diffuseProbe(around,1),h=probe.sh.coefficients,up=new T.Vector3(...sky.color.toArray()).multiplyScalar(sky.intensity),down=new T.Vector3(...sky.groundColor.toArray()).multiplyScalar(sky.intensity)
 for(const v of h)v.multiplyScalar(much)
 h[0].addScaledVector(up,.5/.886227).addScaledVector(down,.5/.886227);h[1].addScaledVector(up,.5/1.023328).addScaledVector(down,-.5/1.023328)
 // Not the name that web/light/bounce.ts looks for: by night the pair keeps the light of the lamps.
 probe.name='Light of the hall';return probe
}
// The shadow of the key over the whole ring, drawn once. It has to be the second light of the place, so the rim goes to the end of the list.
function ringShade(sc:T.Scene,c:Course,own:Floods,rim:T.DirectionalLight,rich:boolean){
 // 2048 over 92x128m gives 4.5 cm/texel for baked far mast shadows, saving 25.1 MB VRAM vs 4096.
 const far=distantSun(sc,keyAxis(c),rich?2048:1024,{x:46,z:64,mid:0,moving:false}),f=floorOf(c),edge=f.outline??[[-f.half,-f.north],[f.half,f.south]],span=(i:0|1)=>{const v=edge.map(p=>p[i]);return [Math.min(...v),Math.max(...v)] as const}
 far.light.shadow.intensity=own.shade??.6;mastFall(far.light,span(0),span(1),12,own.yard);sc.userData.lampDistant=far;sc.remove(rim);sc.add(rim,glare(own,6))
}
// Called when the old lamps of a night are up. Returns the air of the place.
export function nightfall(sc:T.Scene,c:Course,key:T.DirectionalLight,rim:T.DirectionalLight,rich=false):T.FogExp2|undefined{
 // The shaders of a night read the same text as those of a day, and the card keeps them for the next
 // place. If the first ride of an evening was in Doha or Geneva, that text was not there yet: the masts threw
 // hard shadows, and in the next daylight ring the light that carries the clouds lit fences and houses, pink and
 // brighter than the sun.
 if(spotFor(c)?.row){shareSun();nearAir()}
 const row=spotFor(c)?.row,sky=sc.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
 if(row==='blue'){
  // The lamps on the masts are white. All the rest of the light is sky.
  const photo=photographed(c)
  if(!photo||!sky)return
  shareDiffuse()
  const axis=key.position.clone().sub(key.target.position).normalize(),{plate,rig}=photo
  const surround=skyProbe(plate,rig,axis,{ground:[.30,.30,.30],total:1.3,stands:standLine(c),crowd:[.20,.125,.07]})
  sc.environment=surround;sc.environmentIntensity=1
  sc.add(diffuseProbe(surround,1));sc.remove(sky)
  // Masts on both sides: two soft shadows. A single hard one was that of an afternoon sun.
  const own=spotFor(c)?.floods,back=own?floodAxis(own.list[own.rim]):undefined,axis_=back?new T.Vector3(back.x,back.y,back.z).setLength(50):lampAxis(-1,1)
  lamp(key,[.97,1,1.04],own?.strength[0]??3.6);lamp(rim,[.97,1,1.04],own?.strength[1]??2.7);key.shadow.intensity=bankShade.takes
  // Where the lamps of the place are known, half of the light comes from them and ends where their beams end.
  if(own){lampRig(sc,lampsOf(own),{ground:own.ground,box:lampBox(own)});ringShade(sc,c,own,rim,rich)}
  rim.position.copy(axis_);sc.userData.twoMasts=rich?[bank(sc,rim,axis_,true)]:[]
  sc.userData.exposure=1.55
  sc.userData.ambient=rig.sky/Math.PI
  // Where only one side of the sky still glows, its mean would whiten the woods on the dark side.
  // At dusk over a harbour the air has the violet of the sky overhead, not the last yellow at the edge of the hills.
  const air=horizonColour(plate,rig.sky).multiplyScalar(spotFor(c)?.dusk?.85:spotFor(c)?.glow?.13:.55*(rig.rim??1));if(spotFor(c)?.dusk){const g=.2126*air.r+.7152*air.g+.0722*air.b;air.setRGB(g*.80,g*.66,g*1.18)}
  return new T.FogExp2(air,(own?spotFor(c)?.dusk?9:8:2)+rig.haze)
 }
 if(row==='lamps'){
  // Four masts. The one behind the television cameras gives two thirds of the light, as at a
  // show that is broadcast: its shadow is what puts a horse on the ground. Two more throw
  // one less than half as deep, the last only fills. In films of night classes the ring is one even floor from board to board. With four equal ones no shadow was left to see.
  // Not a fourth shadow map: the rider's coat reads eleven pictures of its own and a
  // graphics card may stop at sixteen.
  const photo=photographed(c)
  if(!photo||!sky)return
  shareDiffuse()
  const floor:[number,number,number]=c.circuit?.sand?[.34,.32,.29]:[.10,.12,.06]
  const surround=skyProbe(photo.plate,photo.rig,new T.Vector3(0,1,0),{ground:floor,total:3.1,stands:standLine(c),crowd:[.085,.083,.082]})
  sc.environment=surround;sc.environmentIntensity=1
  sc.add(diffuseProbe(surround,1));sc.remove(sky)
  const all=[key,rim],moving:Follow[]=[],own=spotFor(c)?.floods
  // The masts that stand there: the light falls off with the way it has come, and two banks throw the shadow.
  if(own){
   const back=floodAxis(own.list[own.rim]),axis=new T.Vector3(back.x,back.y,back.z).setLength(50)
   lamp(key,own.tint??[1.06,1,.89],own.strength[0]);lamp(rim,own.tint??[1.09,1,.84],own.strength[1]);rim.position.copy(axis)
   if(!rim.target.parent)sc.add(rim.target)
   if(rich)moving.push(bank(sc,rim,axis,true))
   lampRig(sc,lampsOf(own),{ground:own.ground,box:lampBox(own)})
   // The two maps go along with the horse, and every fence farther off than twenty metres stood on the sand as if it hung there.
   // So the whole ring has the shadow of the key as well, drawn once, like that of the sun by day. It has to be the second light of the place.
   ringShade(sc,c,own,rim,rich)
  }else for(let i=0;i<2;i++){const l=new T.DirectionalLight();l.name='Bank of lamps';sc.add(l,l.target);all.push(l)}
  // The key follows the horse already, see web/venue/light.ts.
  if(!own)for(const [i,[side,end]] of ([[1,-1],[-1,1],[-1,-1],[1,1]] as const).entries()){
   const l=all[i],tone=side<0?[1.02,1,.95]:[.97,1,1.03]
   lamp(l,tone as [number,number,number],[5.2,2.2,2.0,.9][i])
   if(!i)continue
   if(!l.target.parent)sc.add(l.target)
   l.position.copy(lampAxis(side,end))
   if(rich&&i<3)moving.push(bank(sc,l,lampAxis(side,end),true))
  }
  sc.userData.lampShadows=moving;sc.userData.realBanks=rich
  // One sees a beam only when there is water in the air.
  const air=sc.userData.airlight as {extinction:number}|undefined
  if(air)air.extinction*=.25+.75*Math.min(1,conditionsOf(c).rain*1.6+conditionsOf(c).mist)
  sc.userData.exposure=1.5
  sc.userData.ambient=.10
  return new T.FogExp2(0x05070b,(own?own.shut==='bowl'?6.3:own.shut?7.3:7:stops[c.circuit?.site??0].real?6.7:3)+photo.rig.haze)
 }
 if(row==='final'){
  // White from the bridges, a little warm against a cool dark house. The house lights are down
  // to less than a third, so the pools on the sand (air.ts) are the brightest thing there is.
  lamp(key,finalLight.right.tone,finalLight.right.strength);lamp(rim,finalLight.left.tone,finalLight.left.strength)
  for(const l of lights(sc))if(l!==key&&l!==rim)lamp(l,[.90,1,1.12],.3)
  sc.environmentIntensity=.20
  // What the lit sand and the white boards throw up reaches a belly, a chin and the eyes under a peak.
  // The eyes of a rider know only a light of harmonics, as every other place has it, and without one they
  // were two black holes. So the sky of the hall and its ceiling are written as one: the same light.
  if(sky&&sc.environment instanceof T.DataTexture){
   shareDiffuse();sky.intensity*=.30;sky.color.setRGB(.90,1,1.10);sky.groundColor.setRGB(3.0,2.65,2.05)
   sc.add(asHarmonics(sc.environment,sc.environmentIntensity,sky));sc.remove(sky)
  }
  if(rich)sc.userData.bridges=bridges(sc,key,rim)
  // As at night in the open: one sees no beam without water in the air.
  const air=sc.userData.airlight as {extinction:number}|undefined;if(air)air.extinction*=.25
  sc.userData.exposure=1.6
  return new T.FogExp2(0x0c1220,1.0016)
 }
}

// Tents and boxes beside the ring: the front has a part of the light of the sand, what lies behind it less, and a ceiling of cloth what its own
// lamps and the white tables throw up. The blue of the evening lies on a roof and not under it: there cloth is white in the light of its own lamps, or red.
// Parameterized via shared uniforms so switching night venues reuses compiled WebGL programs instead of spawning per-venue shader permutations.
const most=8,maxLit=12,maxStreet=12
const tents={at:{value:Array.from({length:most},()=>new T.Vector4)},along:{value:Array.from({length:most},()=>new T.Vector4)},part:{value:Array.from({length:most},()=>new T.Vector3)},many:{value:0}},roofed=new WeakSet<T.Material>()
const nightU={
 dark:{value:new T.Vector4(0,120,.035,1)},      // far0, far1, rest, woodScale
 yard:{value:new T.Vector4(0,0,0,0)},           // x, z, on(0/1), unused
 woodRange:{value:new T.Vector2(4,60)},         // wood smoothstep start, end
 bowl:{value:new T.Vector4(0,0,0,0)},           // ringX, ringZ, midZ, over (0=off)
 bowlMore:{value:new T.Vector4(1,1,1,12)},      // left.rgb, under
 lit:{value:Array.from({length:maxLit},()=>new T.Vector4)},       // x, z, invR2, k/60
 litMany:{value:0},
 street:{value:Array.from({length:maxStreet},()=>new T.Vector4)}, // x, y, z, invR2
 streetK:{value:new Float32Array(maxStreet)},
 streetMany:{value:0},
 pale:{value:0}
}
const tentsDeclared=`uniform vec4 tentAt[${most}],tentAlong[${most}];uniform vec3 tentPart[${most}];uniform int tentMany;
void main()`,tentsToldGL=`if(tentMany>0){vec3 w_=cameraPosition-vViewPosition*mat3(viewMatrix);float k_=1.,own_h=0.,down_=smoothstep(-.1,-.5,dot(normal,viewMatrix[1].xyz));
 for(int i=0;i<tentMany;i++){vec2 p_=w_.xz-tentAt[i].xy,u_=tentAlong[i].xy;float t_=dot(p_,u_),d_=dot(p_,vec2(u_.y,-u_.x)),l_=tentAlong[i].z,deep_=tentAt[i].z;
  float in_=smoothstep(-1.6,-.6,d_)*smoothstep(deep_+2.,deep_,d_)*smoothstep(-2.2,-1.2,t_)*smoothstep(l_+2.2,l_+1.2,t_)*smoothstep(1.2,1.5,w_.y);
  k_*=mix(1.,tentPart[i].x*mix(1.,tentPart[i].y*mix(1.,tentPart[i].z,down_),smoothstep(.4,6.,d_)),in_);own_h=max(own_h,in_*smoothstep(.2,2.,d_));}
 vec3 white_=mix(vec3(1.),mix(vec3(1.02,.98,.88),vec3(.92,.80,.60),down_),own_h);gl_FragColor.rgb=max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*k_*white_+totalEmissiveRadiance;}`
const treesSpillDecl=`uniform vec4 nightLit[${maxLit}],nightStreet[${maxStreet}];uniform float nightStreetK[${maxStreet}],nightPale;uniform int nightLitMany,nightStreetMany;
void main()`
const treesSpillGL=`if(nightLitMany>0){vec3 w_=cameraPosition-vViewPosition*mat3(viewMatrix);float over_=0.;
 for(int i=0;i<nightLitMany;i++){vec2 d_=w_.xz-nightLit[i].xy;over_+=nightLit[i].w*exp(-dot(d_,d_)*nightLit[i].z);}
 vec3 ring_=normalize((viewMatrix*vec4(-sign(w_.x)*.86,.40,-.3*sign(w_.z),0.)).xyz);gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.,.97,.86)*over_*(.22+.95*max(0.,dot(normal,ring_)));
 if(nightPale>.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722))*vec3(1.02,1.04,.80),.55);}
if(nightStreetMany>0){vec3 w_=cameraPosition-vViewPosition*mat3(viewMatrix),s_;float q_,on_=0.;
 for(int i=0;i<nightStreetMany;i++){s_=nightStreet[i].xyz-w_;q_=dot(s_,s_)*nightStreet[i].w;if(q_<4.)on_+=nightStreetK[i]*exp(-1.6*q_)*(.30+.80*max(0.,dot(normal,(viewMatrix*vec4(normalize(s_),0.)).xyz)));}
 gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.,.52,.17)*on_;}`
const nightDecl=`uniform vec4 nightDark,nightYard,nightBowl,nightBowlMore;uniform vec2 nightWoodRange;
void main()`
function fillTents(houses:NonNullable<Floods['houses']>){
 tents.many.value=Math.min(most,houses.length)
 for(let i=0;i<tents.many.value;i++){
  const [a,b,c,d,deep,front,inner,below=1]=houses[i],l=Math.hypot(c-a,d-b)
  tents.at.value[i].set(a,b,deep,0);tents.along.value[i].set((c-a)/l,(d-b)/l,l,0);tents.part.value[i].set(front,inner,below)
 }
}
function fillSpill(own?:Floods,pale=false){
 const lit=own?.lit??[],street=own?.street??[]
 nightU.litMany.value=Math.min(maxLit,lit.length)
 for(let i=0;i<nightU.litMany.value;i++){const [x,z,r,k]=lit[i];nightU.lit.value[i].set(x,z,1/(r*r),k/60)}
 nightU.streetMany.value=Math.min(maxStreet,street.length)
 for(let i=0;i<nightU.streetMany.value;i++){const [x,y,z,r,k]=street[i];nightU.street.value[i].set(x,y,z,1/(r*r));nightU.streetK.value[i]=k*1.15}
 nightU.pale.value=pale?1:0
}
// White lamps from the side show the wax on a leaf more than its green: (30, 34, 20) on the wood of Cascais (0335), (53, 59, 36) on the poplars of Barcelona
// (0004), where the paint of a tree alone came out as (26, 37, 3).
let turn_=0
function spilt(sc:T.Scene,own:Floods){
 const seen=new Set<T.Material>(),houses=own.houses??[],hasTrees=!!(own.lit?.length||own.street?.length)
 const mine=++turn_;fillTents(houses);fillSpill(own,true)
 if(houses.length||hasTrees)sc.traverse(o=>{if(!(o instanceof T.Mesh))return;const wood=o.name.startsWith('Trees');for(const m of [o.material].flat() as T.Material[]){
  if(seen.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))continue
  seen.add(m);const roof=!!houses.length&&!roofed.has(m),wantWood=wood&&hasTrees;if(!roof&&!wantWood)continue
  if(roof)roofed.add(m)
  const first=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.onBeforeCompile=(s,r)=>{first.call(m,s,r);
   // A copy of the paint that calls the first one's shader knows the tents already.
   const addRoof=roof&&!s.fragmentShader.includes('tentMany'),addTree=wantWood&&!s.fragmentShader.includes('nightLitMany')
   if(!addRoof&&!addTree)return
   if(addRoof){Object.assign(s.uniforms,{tentAt:tents.at,tentAlong:tents.along,tentPart:tents.part,tentMany:tents.many});s.fragmentShader=s.fragmentShader.replace('void main()',tentsDeclared)}
   if(addTree){Object.assign(s.uniforms,{nightLit:nightU.lit,nightLitMany:nightU.litMany,nightStreet:nightU.street,nightStreetK:{value:nightU.streetK.value},nightStreetMany:nightU.streetMany,nightPale:nightU.pale});s.fragmentShader=s.fragmentShader.replace('void main()',treesSpillDecl)}
   s.fragmentShader=s.fragmentShader.replace(/\}\s*$/,` ${addRoof?tentsToldGL:''}${addTree?treesSpillGL:''}\n}`)}
  m.customProgramCacheKey=()=>key+(roof?'tents':'')+(wantWood?'spilt':'')
 }})
 return ()=>{if(turn_===mine){tents.many.value=0;nightU.litMany.value=0;nightU.streetMany.value=0}}
}

// What only a show needs: more light on the fences, and the small lights in the dark.
export function show(sc:T.Scene,c:Course,low:boolean){
 const follow=sc.userData.lampShadows as Follow[]|undefined
 if(follow){
  // A lamp that looks into the lens burns out and has a small halo, no more.
  sc.traverse(o=>{if(o.name==='Bank glow'){o.scale.multiplyScalar(.30);(o as T.Sprite).material.opacity*=.8}})
  delete sc.userData.lampShadows
  // Mountains and towers bring an air of their own and never ask the shared one
  // for the dark. They get it here. Windows with a lamp behind them keep their light:
  // a town that is black from end to end looks like a hole in the picture.
  // Real stands are as deep as they are, and their last row stands under the same masts as the ring.
  // Its own masts are aimed at the ring, and the fields behind the last tent are black. A tree beside the rail gets what spills.
  const seen=new Set<T.Material>(),own=spotFor(c)?.floods,masts=!!own
  const mine=++turn_
  const far0=masts?0:stops[c.circuit?.site??0].real?44:16,far1=masts?30:stops[c.circuit?.site??0].real?96:120
  nightU.dark.value.set(far0,far1,own?.rest??.035,own?.wood?.[0]??.17)
  nightU.yard.value.set(own?.yard?.[0]??0,own?.yard?.[1]??0,own?.yard?1:0,0)
  nightU.woodRange.value.set(own?.wood?4:far0,own?.wood?own.wood[1]:far1)
  if(own?.bowl){nightU.bowl.value.set(own.bowl.ring[0],own.bowl.ring[1],own.bowl.ring[2],own.bowl.over);nightU.bowlMore.value.set(own.bowl.left[0],own.bowl.left[1],own.bowl.left[2],own.bowl.under)}
  else nightU.bowl.value.set(0,0,0,0)
  fillTents(own?.houses??[]);fillSpill(own,false)
  const bowlTown=!!own?.bowl?.town
  sc.traverse(o=>{
   if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshStandardMaterial||masts&&o.material instanceof T.MeshLambertMaterial)||seen.has(o.material)||!Object.hasOwn(o.material,'onBeforeCompile'))return
   const m=o.material,first=m.onBeforeCompile,key=m.customProgramCacheKey(),wood=o.name.startsWith('Trees'),palm=masts&&o.name==='Palms';seen.add(m)
   m.onBeforeCompile=(s,r)=>{
    first.call(m,s,r)
    // The towers of web/arena/joinery.ts know which window is which, but nobody is at home.
    // Too far off to tell the windows apart, all of them glow a little.
    s.fragmentShader=s.fragmentShader.replace('step(1.-0.00,r)','mix(.24,step(.62,r),fade)').replace('lamp_*0.;','lamp_*.30;')
    // From half a kilometre a facade of web/estate.ts shines evenly, like paper before a
    // lamp. One window in five or six is lit there, and no two of them alike.
    if(s.fragmentShader.includes('totalEmissiveRadiance+=glow;'))s.fragmentShader=s.fragmentShader.replace('totalEmissiveRadiance+=glow;',`{vec3 w_=cameraPosition-vViewPosition*mat3(viewMatrix),c_=floor(w_/vec3(4.,3.8,4.));float r_=fract(sin(dot(c_,vec3(12.9898,78.233,37.719)))*43758.5453);
     totalEmissiveRadiance+=glow*mix(1.,step(.82,r_)*(.3+1.5*fract(r_*57.))+.04,smoothstep(60.,220.,length(w_.xz)));}`)
    // The crowns of palms stand above the beams: in the photographs a dim olive, hardly a colour.
    if(palm)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=.62*mix(vec3(1.16,1.,.66)*dot(outgoingLight,vec3(.2126,.7152,.0722)),outgoingLight,.42);\n#include <opaque_fragment>')
    if(!wood&&m.fog&&s.fragmentShader.includes('#include <fog_fragment>'))return
    if(s.fragmentShader.includes('nightDark'))return
    Object.assign(s.uniforms,{nightDark:nightU.dark,nightYard:nightU.yard,nightWoodRange:nightU.woodRange,nightBowl:nightU.bowl,nightBowlMore:nightU.bowlMore,tentAt:tents.at,tentAlong:tents.along,tentPart:tents.part,tentMany:tents.many})
    if(wood)Object.assign(s.uniforms,{nightLit:nightU.lit,nightLitMany:nightU.litMany,nightStreet:nightU.street,nightStreetK:{value:nightU.streetK.value},nightStreetMany:nightU.streetMany,nightPale:nightU.pale})
    s.fragmentShader=s.fragmentShader.replace('void main()',nightDecl).replace('void main()',tentsDeclared)
    if(wood)s.fragmentShader=s.fragmentShader.replace('void main()',treesSpillDecl)
    const isTown=bowlTown&&s.fragmentShader.includes('varying float spread')
    s.fragmentShader=s.fragmentShader.replace(/\}\s*$/,` {vec3 w_=cameraPosition-vViewPosition*mat3(viewMatrix);float dark_=${wood?'nightDark.w*':''}mix(1.,nightDark.z,smoothstep(${wood?'nightWoodRange.x,nightWoodRange.y':'nightDark.x,nightDark.y'},length(max(abs(w_.xz)-vec2(43.5,58.5),0.))));if(nightYard.z>.5)dark_=max(dark_,${wood?'.5*':''}exp(-length(max(abs(w_.xz-nightYard.xy)-vec2(15.,11.),0.))/12.));gl_FragColor.rgb=max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*dark_+totalEmissiveRadiance;${wood?treesSpillGL:''}if(nightBowl.w>0.){gl_FragColor.rgb=max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(vec3(1.),nightBowlMore.rgb,smoothstep(0.,nightBowl.w,length(max(abs(w_.xz-vec2(0.,nightBowl.z))-nightBowl.xy,0.)))*${isTown?'1.':'smoothstep(nightBowlMore.w+1.,nightBowlMore.w-1.,w_.y)'})+totalEmissiveRadiance;}${tentsToldGL}${palm?'gl_FragColor.rgb=.74*mix(vec3(1.16,1.,.66)*dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722)),gl_FragColor.rgb,.42);':''}}\n}`)
   }
   m.customProgramCacheKey=()=>key+'night'+(wood?'w':'')+(palm?'p':'')+(bowlTown?'t':'')
  })
  if(follow.length)ringOnly(sc,masts)
  if(sc.userData.lampDistant)lowOnly(sc)
  const a=ahead(sc,follow)
  return {update:a.update,dispose(){a.dispose();if(turn_===mine){tents.many.value=0;nightU.litMany.value=0;nightU.streetMany.value=0;nightU.bowl.value.set(0,0,0,0)}}}
 }
 const dark=spotFor(c)?.row==='blue'&&spotFor(c)?.floods?spilt(sc,spotFor(c)!.floods!):undefined
 const pair=sc.userData.twoMasts as Follow[]|undefined
 if(pair){delete sc.userData.twoMasts;if(pair.length)ringOnly(sc,!!sc.userData.lampDistant);if(sc.userData.lampDistant)lowOnly(sc);const a=ahead(sc,pair);return {update:a.update,dispose(){a.dispose();dark?.()}}}
 if(dark)return {update:()=>{},dispose:dark}
 if(spotFor(c)?.row!=='final')return
 const dim=(name:string,by:number)=>{const m=(sc.getObjectByName(name) as T.Mesh|undefined)?.material as T.MeshBasicMaterial|undefined;m?.color?.multiplyScalar(by)}
 dim('LED matrices',.16);dim('Lamp diffusion',.2);dim('Strips of light',.4);dim('Lake at dusk',.22);dim('Halo',.42)
 const time={value:0},under=pools(sc,c),phones=stars(sc,low,time),turn=sc.userData.bridges as ((s:Float32Array)=>void)|undefined
 if(turn){delete sc.userData.bridges;ringOnly(sc)}
 return {update:(s:Float32Array)=>{time.value=s[0]/120;turn?.(s)},dispose:()=>{for(const o of [under,phones])if(o){o.geometry.dispose();(o.material as T.Material).dispose()}}}
}
// The lamps of the bridges are aimed at the fences: a slightly lighter pool lies under each. The beams
// that were drawn from the lamps down to them are gone. The air of a hall is still and clean,
// and before the dark stands they looked like panes of glass.
const pools=(sc:T.Scene,c:Course)=>poolsAt(sc,c.g.flatMap(g=>[g.p[0]-1.5*g.d[0],1.5*g.d[1]-g.p[1],7.5+.5*g.w]),[.34,.33,.31])
// Round pools of light on level ground: x, z and the radius of each, and by how much more light
// than the place itself gives. What lies there is multiplied, so the pattern of the harrow stays.
export function poolsAt(sc:T.Scene,list:number[],more:[number,number,number]){
 const quad=(corners:number[])=>{const q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(corners,3));q.setIndex([0,1,2,0,2,3]);return q}
 const p=quad([-1,0,1,1,0,1,1,0,-1,-1,0,-1]);p.setAttribute('pool',new T.InstancedBufferAttribute(new Float32Array(list),3));p.instanceCount=list.length/3
 const w=new T.ShaderMaterial({name:'Pools of light',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,uniforms:{more:{value:new T.Vector3(...more)}},
  vertexShader:'attribute vec3 pool;varying vec2 on;void main(){on=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(pool.x+position.x*pool.z,.018,pool.y+position.z*pool.z,1.);}',
  fragmentShader:'varying vec2 on;uniform vec3 more;void main(){float d=smoothstep(1.,.12,length(on));gl_FragColor=vec4(more*d,0.);}'})
 w.userData.emitter=true
 const floor=new T.Mesh(p,w);floor.name='Pools of light';floor.frustumCulled=false;floor.renderOrder=1;floor.userData.noShadow=true
 sc.add(floor);return floor
}
// One in thirty has the telephone out.
function stars(sc:T.Scene,low:boolean,time:{value:number}){
 const at:number[]=[],seed:number[]=[]
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!/^(Seated|Standing) public$/.test(o.name))return
  const place=o.geometry.getAttribute('place') as T.InstancedBufferAttribute|undefined
  if(place)for(let i=0;i<place.count;i++){const x=place.getX(i),y=place.getY(i),z=place.getZ(i),r=Math.abs(Math.sin(x*12.9898+z*78.233+y*37.7)*43758.5453)%1;if(r<(low?.012:.034)){at.push(x+.12*Math.sin(r*999),y+.62+.8*r,z);seed.push(r*(low?80:29))}}
 })
 if(!at.length)return
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('seed',new T.Float32BufferAttribute(seed,1))
 const m=new T.ShaderMaterial({name:'Small lights',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time},vertexShader:`attribute float seed;uniform float time;varying vec3 glow;
   void main(){vec4 p=viewMatrix*vec4(position+.05*vec3(sin(time*1.3+seed*40.),0.,cos(time*1.1+seed*70.)),1.);p.xyz-=normalize(p.xyz)*.7;gl_Position=projectionMatrix*p;
    float size=95.*projectionMatrix[1][1]/max(1.,-p.z)*.5;gl_PointSize=max(2.,size);
    float on=.55+.45*sin(time*(.5+seed)+seed*60.);glow=mix(vec3(1.,.93,.80),vec3(.70,.84,1.),step(.45,seed))*(2.6+6.*seed*seed)*on*min(1.,size*size/2.6+.25);}`,
  fragmentShader:'varying vec3 glow;void main(){vec2 q=gl_PointCoord*2.-1.;float d=max(0.,1.-dot(q,q));gl_FragColor=vec4(glow*d*d*1.6,1.);}'})
 m.userData.emitter=true
 const o=new T.Points(g,m);o.name='Small lights';o.frustumCulled=false;o.renderOrder=6;sc.add(o);return o
}
