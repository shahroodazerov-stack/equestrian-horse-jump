// One sun, two shadow maps. The first follows the horse at close range.
// The second covers the whole arena once, so grandstands, trees, masts
// and distant fences all throw a real shadow across the footing.
import * as T from 'three'
import {cloudShader} from './light/clouds'

let patched=false
export function shareSun(){
 if(patched)return
 patched=true
 easeTerminator()
 const lights=T.ShaderChunk.lights_pars_begin,known='getDirectionalLightInfo(',begin=lights.indexOf(known),close=lights.indexOf('#endif',begin)
 if(begin<0||close<0)throw Error('Unexpected light declarations')
 T.ShaderChunk.lights_pars_begin=lights.slice(0,close)+cloudShader+followShader+lights.slice(close)
 T.ShaderChunk.shadowmap_pars_fragment=softly(T.ShaderChunk.shadowmap_pars_fragment)+highShader
 const chunk=T.ShaderChunk.lights_fragment_begin
 const at=chunk.lastIndexOf('RE_Direct( directLight'),end=chunk.indexOf(';',at)+1
 const loop=chunk.indexOf('directionalLight = directionalLights[ i ]')
 if(loop<0||at<loop)throw Error('Unexpected directional lighting')
 // A lamp that is not lit has no shadow to look for. The hall in Paris has one by day.
 const ask='( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]',lead=chunk.slice(0,at)
 if(!lead.includes(ask))throw Error('Unexpected directional shadow')
 T.ShaderChunk.lights_fragment_begin=lead.replace(ask,'( directLight.visible && receiveShadow && directLight.color != vec3( 0. ) ) ? getShadow( directionalShadowMap[ i ]')+`
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
   #if UNROLLED_LOOP_INDEX == 0
   directLight.color*=cloudShade(directionalLights[ 1 ].color,cameraPosition-vViewPosition*mat3(viewMatrix))*fieldShade(directionalLights[ 1 ].color,cameraPosition-vViewPosition*mat3(viewMatrix));
   if(receiveShadow&&directionalLights[ 1 ].color.g<=0.)directLight.color*=highShade(directionalShadowMap[ 1 ],directionalLightShadows[ 1 ].shadowMapSize,directionalLightShadows[ 1 ].shadowIntensity,directionalLightShadows[ 1 ].shadowBias,directionalLightShadows[ 1 ].shadowRadius,vDirectionalShadowCoord[ 1 ]);
   #if NUM_DIR_LIGHT_SHADOWS > 2
   directLight.color*=followSpot(directionalLights[ 1 ].color,cameraPosition-vViewPosition*mat3(viewMatrix),inverseTransformDirection(directLight.direction,viewMatrix));
   #endif
   #elif UNROLLED_LOOP_INDEX == 2
   directLight.color*=followSpot(vec3(directionalLightShadows[ 1 ].shadowBias,directionalLights[ 1 ].color.g,directionalLightShadows[ 1 ].shadowNormalBias),cameraPosition-vViewPosition*mat3(viewMatrix),inverseTransformDirection(directLight.direction,viewMatrix));
   #elif UNROLLED_LOOP_INDEX == 1
   // The distant light carries the clouds and gives no light of its own.
   if(directionalLights[ 1 ].color.g<=0.)directLight.color=vec3(0.);
   #endif
  #endif
 `+chunk.slice(at,end)+chunk.slice(end)
}

// Follow spots, for the prize-giving under the glass roof. A lamp far away on an arch is as
// good as parallel over a few metres, so both are the lights of the evening cut down to a
// round beam. Where it stands travels in the colour of the distant light, as clouds do: red
// and blue are the metres along x and z, green is minus ten less the half width of the beam.
// Round it lies the ring of the second operator, who has the whole line in his: wider, much
// weaker. An operator sets a follow spot a little out of focus, so its rim is a soft band of .8 metres (twice 'edge') and
// not a line. It was a twentieth of the width before and looked cut out of paper.
// On the lap of honour each lamp goes with a horse of its own and has no ring round it. The
// place of the second one travels in the two offsets of the distant shadow, which has nothing to
// throw while the house lights are down.
export const beams={high:1.25,wide:5.4,share:.30,edge:.40}
export const spotAt=(light:T.DirectionalLight,x:number,z:number,half:number,other:readonly [number,number]=[x,z],lap=false)=>{light.intensity=1;light.color.setRGB(x,(lap?-20:-10)-half,z);light.shadow.bias=other[0];light.shadow.normalBias=other[1]}
// One field of sun, under the glass roof in Paris. The panes are old and dull and most of what comes through them is
// spread, so the whole ring lies under one great soft lamp; over a few bays the glass is clear, and there the sun itself
// lies on the sand. Where it is travels in the colour of the distant light as well: red and blue are the metres along x and z,
// and green is below minus one and over minus three, two less the share of the sun that is left outside the field. 'half' is its size along
// x and z, 'edge' how many metres its border is wide, and 'lean' how far the light goes sideways for each metre down.
export const field={half:[27,12.5],edge:5.5,lean:[.740,-.621],turn:.16} as const
export const fieldAt=(light:T.DirectionalLight,x:number,z:number,outside:number)=>{light.intensity=1;light.color.setRGB(x,-2-outside,z)}
const followShader=`
 float fieldShade(vec3 kind,vec3 at){
  if(kind.g>-1.||kind.g<-3.)return 1.;
  vec2 p=at.xz-at.y*vec2(${field.lean.map(v=>v.toFixed(3))})-kind.rb;
  p=vec2(p.x*${Math.cos(field.turn).toFixed(4)}+p.y*${Math.sin(field.turn).toFixed(4)},p.y*${Math.cos(field.turn).toFixed(4)}-p.x*${Math.sin(field.turn).toFixed(4)});p.y+=.9*sin(p.x*.17+1.);
  vec2 in_=1.-smoothstep(vec2(${field.half.map(v=>(v-field.edge).toFixed(2))}),vec2(${field.half.map(v=>(v+field.edge).toFixed(2))}),abs(p));
  return mix(-2.-kind.g,1.,in_.x*in_.y);
 }
 float followSpot(vec3 where,vec3 at,vec3 lamp){
  if(where.g>=-8.)return 1.;
  vec3 v=at-vec3(where.r,${beams.high},where.b);v-=lamp*dot(v,lamp);
  float r=length(v),half_=-10.-where.g,ring_=half_>9.?0.:${beams.share.toFixed(2)};if(half_>9.)half_-=10.;
  float in_=1.-smoothstep(half_-${beams.edge.toFixed(2)},half_+${beams.edge.toFixed(2)},r);
  return max(in_*(1.-.22*r*r/(half_*half_)),ring_*(1.-smoothstep(${(beams.wide-beams.edge).toFixed(3)},${(beams.wide+beams.edge).toFixed(3)},r)));
 }
`

// The sun is half a degree wide. A bar of a roof 35 m up is narrower than that and
// only dims it: a soft grey line on the sand, never as dark as the shadow of the
// horse. A distant light whose shadow radius lies above highFrom is read like that;
// what lies over it is the reach of the blur in points of its map.
export const highFrom=100
// How many metres the map of the distant light is deep, along the sun.
export const farDeep=459
// A tower that stands a hundred metres off lays a shade over the ring whose edge is a metre wide, and beside it that of a pole is sharp. A
// distant light with a radius from tallFrom on looks for what stands more than tallOver metres towards the sun and softens that by its
// distance. What lies over tallFrom is a thousandth of the map for each metre.
export const tallFrom=40,tallOver=28
export const tallRadius=(c:{left:number,right:number,top:number,bottom:number})=>tallFrom+2000/(c.right-c.left+c.top-c.bottom)
// Where towers stand so near that their shade gets into the ring.
export const towered:ReadonlySet<string>=new Set(['miami'])
// Precomputed Poisson disks rotated once per pixel by Jimenez Interleaved Gradient Noise (IGN)
// with automatic TAA temporal phase from projectionMatrix[2].xy (static fallback when TAA is off).
//  - highShade: 6-tap rotated Poisson PCF (down from 10 taps + 10 trig calls)
//  - softShade: 4-tap blocker search with lit/umbra early-out + 4 filter taps reusing in-penumbra
//               search taps (4 avg / 8 max taps, down from 23 taps)
//  - tallShade: 4-tap blocker search with early-out + 4 filter taps (4 avg / 8 max, down from 17)
const turnOf='6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+dot(projectionMatrix[2].xy,vec2(1917.3,3571.7))+dot(viewMatrix[3].xyz,vec3(13.7,91.1,47.3))+dot(viewMatrix[0].xyz,vec3(437.,613.,271.)))'
// What the four looks found lies in lists and not in a vec4. A vec4 that is asked for its i-th part makes ANGLE write a helper,
// the row of lamps (web/engine/render/lamp-shader.ts) makes it write the same one again, and Windows then refuses the whole shader.
const poissonDisks=`
 const vec2 pcssS_[4]=vec2[4](vec2(.125,-.140),vec2(-.460,.255),vec2(.320,.675),vec2(-.590,-.740));
 const vec2 pcss4_[4]=vec2[4](vec2(-.185,-.165),vec2(.485,.245),vec2(-.340,.695),vec2(.625,-.715));
 const vec2 pcss6_[6]=vec2[6](vec2(-.245,.185),vec2(.340,-.215),vec2(-.085,-.635),vec2(.685,.365),vec2(-.745,-.275),vec2(.165,.855));
 mat2 pcssRot_(){float a_=${turnOf},c_=cos(a_),s_=sin(a_);return mat2(c_,-s_,s_,c_);}
`
const highShader=`
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
 float tallShade(sampler2D map,vec2 size,float strength,float bias,float each,vec4 at){
  vec3 p=at.xyz/at.w;float near_=getShadow(map,size,strength,bias,1.,at);
  if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return near_;
  mat2 R_=pcssRot_();float high_=p.z-${tallOver}./${farDeep}.,far_=0.,hits=0.,lit=0.,wSum=0.,maxW=.85*each;float sr_[4],sz_[4];
  for(int i=0;i<4;i++){
   vec2 off=R_*pcssS_[i]*maxW;float r=length(off),z=shadowDepth(textureLod(map,p.xy+off,0.));
   sr_[i]=r;sz_[i]=z;
   if(z<high_){far_+=p.z-z;hits+=1.;}
  }
  if(hits<.5)return near_;
  if(hits>3.5)return 1.-strength;
  float wide=min(.85,far_/hits*${farDeep}.*.0047)*each;
  for(int i=0;i<4;i++){vec2 off=R_*pcss4_[i]*wide;lit+=step(high_,shadowDepth(textureLod(map,p.xy+off,0.)));wSum+=1.;}
  for(int i=0;i<4;i++){if(sr_[i]<=wide*1.08){lit+=step(high_,sz_[i]);wSum+=1.;}}
  lit/=wSum;
  // The map knows only what is nearest to the sun. Past the middle of the soft edge that is the tower, and the fence before it is lost:
  // so the shade of the fence is gone by then, on both sides of that line.
  return mix(1.,lit,strength)*mix(1.,near_,smoothstep(.5,1.,lit));
 }
 float highShade(sampler2D map,vec2 size,float strength,float bias,float radius,vec4 at){
  if(radius>=${tallFrom}.&&radius<=${highFrom}.)return tallShade(map,size,strength,bias,(radius-${tallFrom}.)*.001,at);
  if(radius<=${highFrom}.)return getShadow(map,size,strength,bias,radius,at);
  vec3 p=at.xyz/at.w;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
  float reach=radius-${highFrom}.,lit=0.;mat2 R_=pcssRot_();vec2 spread=reach/size;
  // As much nearer to the sun as sloping ground rises within the blur.
  p.z+=bias-.35*reach/size.x;
  for(int i=0;i<6;i++){lit+=texture2DCompare(map,p.xy+(R_*pcss6_[i])*spread,p.z);}
  return mix(1.,lit*(1./6.),strength);
 }
 #endif
`

// three.js 180 does not read the radius of a shadow with its PCFSoft filter, so every
// shadow had the same hard edge, that of a sun behind cloud and that of a row of lamps
// too. A light with a radius from softFrom on has a real width: the edge is sharp at the
// hoof and wide under the belly. `spread` is how many metres the edge grows for each
// metre between the thing and the ground: .35 behind high cloud, .5 under a long truss.
export const softFrom=32
export const softRadius=(spread:number,c:{left:number,right:number,near:number,far:number})=>softFrom+Math.min(2.1,Math.max(.02,spread*(c.far-c.near)/(c.right-c.left)))
const filterHead='float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {'
function softly(chunk:string){
 // A shadow map has one size only. Whoever says so spares Microsoft's compiler the question which
 // size a look needs, for which it writes every loop below out in full.
 for(const look of ['depths, uv','shadow, uv']){
  if(!chunk.includes(`texture2D( ${look} )`))throw Error('Unexpected look at a shadow map')
  chunk=chunk.replace(`texture2D( ${look} )`,`textureLod( ${look}, 0. )`)
 }
 const at=chunk.indexOf(filterHead);if(at<0)throw Error('Unexpected shadow filter')
 return chunk.slice(0,at)+`
 ${poissonDisks}
 float softShade(sampler2D map,vec2 size,float lamp,vec3 at){
  mat2 R_=pcssRot_();float near_=0.,hits=0.,maxW=lamp*.034,lit=0.,wSum=0.;float sr_[4],sz_[4];
  // The ground itself rises towards the lamp by up to .45 of the way.
  for(int i=0;i<4;i++){
   vec2 off=R_*pcssS_[i]*maxW;float r=length(off),z=shadowDepth(textureLod(map,at.xy+off,0.));
   sr_[i]=r;sz_[i]=z;
   if(z<at.z-r*.45){near_+=z;hits+=1.;}
  }
  if(hits<.5)return 1.;
  // Every look towards the lamp was blocked, and the blur below stays within them.
  if(hits>3.5)return 0.;
  float wide=clamp((at.z-near_/hits)*lamp,1.4/size.x,maxW);
  for(int i=0;i<4;i++){
   vec2 off=R_*pcss4_[i]*wide;float r=length(off);
   lit+=step(at.z-r*.45,shadowDepth(textureLod(map,at.xy+off,0.)));wSum+=1.;
  }
  for(int i=0;i<4;i++){
   if(sr_[i]<=wide*1.08){lit+=step(at.z-sr_[i]*.45,sz_[i]);wSum+=1.;}
  }
  return lit/wSum;
 }
 `+filterHead+`
  if(shadowRadius>=${softFrom}.&&shadowRadius<${softFrom+3}.){
   vec3 in_=shadowCoord.xyz/shadowCoord.w;in_.z+=shadowBias;
   if(any(lessThan(in_.xy,vec2(0.)))||any(greaterThan(in_,vec3(1.))))return 1.;
   // Where the map ends, the shadow of a fence has faded.
   vec2 rim_=abs(in_.xy-.5);
   return mix(1.,softShade(shadowMap,shadowMapSize,shadowRadius-${softFrom}.,in_),shadowIntensity*(1.-smoothstep(.40,.495,max(rim_.x,rim_.y))));
  }
 `+chunk.slice(at+filterHead.length)
}

// Where light only grazes a rounded body, texels of the map cut the edge of
// the shade into teeth. Read the map from further off the skin there.
export function easeTerminator(){
 const line='shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias',chunk=T.ShaderChunk.shadowmap_vertex
 if(!chunk.includes(line))throw Error('Unexpected shadow coordinates')
 T.ShaderChunk.shadowmap_vertex=chunk.replace(line,`shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias
  #ifdef SUBJECT
   * ( 1. + 2.6 * smoothstep( .62, .05, abs( dot( shadowWorldNormal, normalize( vec3( directionalShadowMatrix[ i ][ 0 ].z, directionalShadowMatrix[ i ][ 1 ].z, directionalShadowMatrix[ i ][ 2 ].z ) ) ) ) ) )
  #endif
 `)
}

// How far from the centre of a surveyed ring things throw a real shadow.
export const shadeReach={x:104,z:114}
// A ring that runs on far beyond the old field takes the shade with it: what stands 32 m behind its far end still throws one.
export const shadeOver=(north:number)=>{const far=Math.max(shadeReach.z,north+32),near=far>shadeReach.z?100:shadeReach.z;return {x:shadeReach.x,z:(far+near)/2,mid:(near-far)/2}}
// Where a great house stands behind the ring and everybody looks at it all day, the box goes out to it on that side: half its size along x,
// and where its middle lies. The hospital in London with its porch and its covered walk was lit like a drawing without this.
export const shadeFar:Readonly<Record<string,{x:number,mx:number,z?:number,mid?:number}>>={london:{x:152,mx:66},/* The first rows of La Condamine, from the wall up to the station. */monaco:{x:148,mx:44},
 // The Grandes Écuries stand 124 m to the left of the ring in Chantilly: their cornices, dormers and arches.
 chantilly:{x:148,mx:-44},
 // The white slabs behind the main stand of Baji Koen: a balcony along every floor, and deep shade under each.
 tokyo:{x:104,mx:0,z:150,mid:-49},
 // The hotel and the offices behind the far corner of Dublin, which fill the middle of the picture from the new stand.
 dublin:{x:147,mx:43,z:150,mid:-10}}
// A place to draw a shadow into that holds depth and no colour.
// Sixteen bits are enough: over the 460 metres of the widest sun one step is 7 mm, and a shadow stands 90 mm off what throws it. In the
// near one, 98 metres deep, a step is 1.5 mm of 18. It is half the memory, and half of what every look at a shadow fetches.
export const depthSheet=(side:number)=>Object.assign(new T.WebGLRenderTarget(side,side,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(side,side,T.UnsignedShortType)}),{depthOnly:true})
const away=new T.PerspectiveCamera(1,1,.1,1),blind=new T.WebGLRenderTarget(1,1)
away.position.set(0,6000,0);away.lookAt(0,7000,1);away.updateMatrixWorld()
// Aiming at the sky leaves out what three.js culls, and not what is never culled: the grass, the crowd and the clouds of a
// place, up to 700,000 triangles into one pixel. So this lens sees only a layer on which nothing is drawn. The lamps are put
// on it, because all shaders of the game would be looked up anew if a picture had fewer of them, and the fences that
// choose their own detail. While the shadow itself is drawn it sees the usual layer again.
const nothing=31
export function distantSun(sc:T.Scene,axis:T.Vector3,size:number,reach:{x:number,z:number,mid:number,mx?:number,moving:boolean}){
 const light=new T.DirectionalLight(0xffffff,0),sun=axis.clone().normalize()
 light.name='Distant shadow';light.castShadow=true
 light.shadow.mapSize.setScalar(size)
 light.shadow.autoUpdate=false
 light.shadow.normalBias=.03;light.shadow.bias=-.0002
 const camera=light.shadow.camera
 // Fit the box to the arena as seen from the sun.
 const right=new T.Vector3().crossVectors(light.up,sun).normalize(),up=new T.Vector3().crossVectors(sun,right)
 let across=0,along=0
 for(const x of [-reach.x,reach.x])for(const z of [-reach.z,reach.z]){
  const p=new T.Vector3(x,0,z)
  across=Math.max(across,Math.abs(p.dot(right)));along=Math.max(along,Math.abs(p.dot(up)))
 }
 Object.assign(camera,{left:-across,right:across,top:along,bottom:-along,near:1,far:1+farDeep})
 camera.updateProjectionMatrix()
 sc.add(light,light.target)
 let cx=NaN,cz=NaN
 const aim=(x:number,z:number)=>{
  light.target.position.set(x,0,z)
  light.position.copy(light.target.position).addScaledVector(sun,230)
  light.updateMatrixWorld();light.target.updateMatrixWorld()
 }
 const centre=(x:number,z:number)=>{cx=x;cz=z;aim(x,z);light.shadow.needsUpdate=true}
 centre(reach.mx??0,reach.mid)
 const casts=(o:T.Object3D)=>{
  if(!(o instanceof T.Mesh)||o.userData.noShadow)return false
  const m=o.material as T.Material
  if(o.userData.castFar)return true
  // Cards placed by their own shader have no shape of their own here.
  if((o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry&&!(o instanceof T.InstancedMesh)&&!o.customDepthMaterial)return false
  return !(m.transparent&&!m.alphaTest)&&m.depthWrite!==false&&!o.userData.groundGrid&&!(m instanceof T.ShaderMaterial)
 }
 // One picture for the map alone. `only` leaves out what is not of this part, `onto` keeps what is drawn there already.
 const draw_=(r:T.WebGLRenderer,moving:T.Object3D[],only?:(o:T.Object3D)=>boolean,onto=false)=>{
  const changed:[T.Object3D,boolean][]=[],seen=moving.map(o=>o.visible)
  const hidden:T.Object3D[]=[]
  // This picture is for one map. The others would be drawn along with it, and once more a moment later.
  const waiting:[T.LightShadow,boolean,boolean][]=[]
  for(const o of moving)o.visible=false
  sc.traverse(o=>{
   if(o.userData.horizon&&o.visible){o.visible=false;hidden.push(o)}
   const other=o!==light&&(o as T.DirectionalLight).isLight&&o.castShadow?(o as T.DirectionalLight).shadow:undefined;if(other&&(other.autoUpdate||other.needsUpdate)){waiting.push([other,other.autoUpdate,other.needsUpdate]);other.autoUpdate=other.needsUpdate=false}
   if(o instanceof T.Mesh){const v=casts(o)&&(!only||only(o));if(v!==o.castShadow){changed.push([o,o.castShadow]);o.castShadow=v}}
  })
  sc.updateMatrixWorld()
  // Shadow maps are filled during a frame. Aim at empty sky so that
  // this one submits nothing else. Whatever is never culled would be drawn all the same.
  const back=r.getRenderTarget(),draw=r.renderBufferDirect,wipe=r.clear
  r.renderBufferDirect=(eye,...of)=>{if(eye!==away)draw.call(r,eye,...of)}
  if(onto)r.clear=(...of)=>{if(r.getRenderTarget()!==light.shadow.map)wipe.apply(r,of)}
  try{r.setRenderTarget(blind);r.render(sc,away)}
  finally{
   r.renderBufferDirect=draw;if(onto)r.clear=wipe
   r.setRenderTarget(back)
   for(const [o,v] of changed)o.castShadow=v
   for(const [q,auto,needs] of waiting){q.autoUpdate=auto;q.needsUpdate=needs}
   for(const o of hidden)o.visible=true
   moving.forEach((o,i)=>o.visible=seen[i])
  }
 }
 // ACROSS THE COUNTRY the map goes along with him: every 25 metres it is drawn anew around the place where he is. All of it in one
 // picture was forty to seventy calls and up to a million triangles more than its neighbours had. So the next map is drawn a few
 // things at a time over a dozen pictures, onto a second sheet that nobody reads yet, and then the two change places. A tenth of
 // a second later he has come one metre, and the picture changes in one moment as it did before.
 type Work={x:number,z:number,k:number,parts:number,part:Map<T.Object3D,number>}
 let spare:T.WebGLRenderTarget|undefined,work:Work|undefined
 // Both sheets are there before the ride. A sheet is only its depth, see tools/three/patch.ts.
 const sheets=(r:T.WebGLRenderer)=>{
  light.shadow.map=depthSheet(light.shadow.mapSize.x);spare=depthSheet(light.shadow.mapSize.x)
  for(const t of [light.shadow.map,spare]){t.texture.name='Distant shadow.shadowMap';r.initRenderTarget(t)}
 }
 const end=light.shadow.dispose.bind(light.shadow);light.shadow.dispose=()=>{end();spare?.dispose();light.shadow.map=null;spare=work=undefined}
 const step=reach.x*.3,old=new T.Matrix4()
 const plan=(x:number,z:number,moving:T.Object3D[]):Work=>{
  const part=new Map<T.Object3D,number>(),own=new Set(moving);let k=0,calls=0,faces=0
  const walk=(o:T.Object3D,seen:boolean)=>{
   if(own.has(o))return
   seen&&=o.visible
   if(casts(o)){
    // What he does not see now may be there in a moment. It goes with its neighbours and counts for nothing.
    const m=o as T.InstancedMesh,g=m.geometry,n=seen?Math.min((g.index??g.getAttribute('position')).count,g.drawRange.count)/3*(m.isInstancedMesh?m.count:1):0
    if(calls&&(calls+Number(seen)>few||faces+n>heavy)){k++;calls=faces=0}
    part.set(o,k);calls+=Number(seen);faces+=n
   }
   for(const q of o.children)walk(q,seen)
  }
  walk(sc,true);return {x,z,k:0,parts:k+1,part}
 }
 const goOn=(r:T.WebGLRenderer,moving:T.Object3D[])=>{
  const w=work!,s=light.shadow,front=s.map!,back=spare!
  old.copy(s.matrix);s.map=back;aim(w.x,w.z);s.needsUpdate=true
  // A thing that has come into the world meanwhile is drawn last.
  try{draw_(r,moving,o=>(w.part.get(o)??w.parts-1)===w.k,w.k>0)}finally{s.needsUpdate=false}
  if(++w.k===w.parts){spare=front;cx=w.x;cz=w.z;work=undefined;return}
  // Until the new one is complete everything reads the old one, from where that was drawn.
  s.map=front;aim(cx,cz);s.matrix.copy(old)
 }
 // For whoever counts (tools/cost-ride.mjs): begin the next map now.
 light.userData.renew=()=>{if(reach.moving&&!work)soon=true};let soon=false
 return {light,stale(){light.shadow.needsUpdate=true},
  // Trees that came to hand late stand in no map yet, and the next one would only be drawn 25 metres further on.
  arrived(some=false){if(reach.moving)soon=true;else if(!some)light.shadow.needsUpdate=true},
  // Draw everything that stands still. The pair has the closer map.
  render(r:T.WebGLRenderer,moving:T.Object3D[],x=0,z=0){
   const gone=Math.hypot(x-cx,z-cz)
   // After a cut, or where somebody asks for it, all of it at once.
   if(reach.moving&&(!light.shadow.map||!(gone<step+9))){centre(x,z);if(!light.shadow.map)sheets(r)}
   if(light.shadow.needsUpdate){work=undefined;draw_(r,moving);return}
   if(!reach.moving)return
   if(!work&&(soon||gone>=step)){work=plan(x,z,moving);soon=false}
   if(work)goOn(r,moving)
  }}
}
// How many calls, and how many triangles, one part of the moving map may have.
const few=4,heavy=140000

// A window is a wide lamp. Its shadow is sharp where a hand rests on a thigh
// and melts away over the floor. A light asks for this with a shadow radius
// above paneFrom: what lies over that is the size of the lamp in the map for
// each unit of depth. The filter is taken out again when the room closes, so
// that no shader of the ride carries it.
export const paneFrom=64
// The sun itself comes through a row of openings in the long wall and falls on
// what stands in the aisle in patches. `share` is how much of the light is sun: 0
// on a grey day, when the window only is wide and soft. It travels in the shadow
// radius as well, in whole thirty-seconds. The row hangs on the target of the light.
export const openings={wide:1.7,gap:1.5,below:.30,above:.62,soft:.045}
export const paneRadius=(lamp:number,share=0)=>paneFrom+Math.min(.95,lamp)+Math.round(32*share)
// Two rooms can be open at once: the yard is opened while the barn of the first page is
// still being built. The filter goes in on top of the plain one each time, never on top of
// itself, and only the last room to close takes it out.
let rooms=0,plain=''
export function windowShade(low:boolean,half:readonly [number,number]=[2.3,2.4]){
 // First, or the way back would take the soft shadows of the rings away for good.
 shareSun()
 const taps=low?3:4
 if(!rooms)plain=T.ShaderChunk.shadowmap_pars_fragment
 const chunk=plain,head=filterHead
 const at=chunk.indexOf(head)
 if(at<0)throw Error('Unexpected shadow filter')
 rooms++
 // 4-tap inner-weighted blocker search with early-out + 4 complementary Poisson filter taps
 // reusing in-penumbra search taps (4 avg / 8 max taps, down from 52 taps/px).
 T.ShaderChunk.shadowmap_pars_fragment=chunk.slice(0,at)+`
  float paneShade(sampler2D map,vec2 size,float lamp,vec3 at){
   mat2 R_=pcssRot_();float near_=0.,hits=0.,maxW=lamp*.055,lit=0.,wSum=0.;float sr_[4],sz_[4];
   // Whatever stands inside a cone round the ray is the surface itself.
   for(int i=0;i<4;i++){
    vec2 p_=pcssS_[i];float t_=length(p_);vec2 off=R_*(p_*t_)*maxW;float r=length(off);
    float z=shadowDepth(textureLod(map,at.xy+off,0.));
    sr_[i]=r;sz_[i]=z;
    if(z<at.z-r*.22){near_+=z;hits+=1.;}
   }
   if(hits<.5)return 1.;
   if(hits>3.5)return 0.;
   float wide=clamp((at.z-near_/hits)*lamp,1.3/size.x,lamp*.07);
   for(int i=0;i<${taps};i++){
    vec2 off=R_*pcss4_[i]*wide;float r=length(off);
    lit+=step(at.z-r*.22,shadowDepth(textureLod(map,at.xy+off,0.)));wSum+=1.;
   }
   for(int i=0;i<4;i++){
    if(sr_[i]<=wide*1.08){lit+=step(at.z-sr_[i]*.22,sz_[i]);wSum+=1.;}
   }
   return lit/wSum;
  }
  float openRow(vec2 at){
   vec2 m=(at-.5)*vec2(${(2*half[0]).toFixed(2)},${(2*half[1]).toFixed(2)});const float each=${(openings.wide+openings.gap).toFixed(2)},e=${openings.soft.toFixed(3)};
   float x=abs(m.x-each*floor(m.x/each+.5));
   return smoothstep(-e,e,${(openings.wide/2).toFixed(3)}-x)*smoothstep(-e,e,m.y+${openings.below.toFixed(2)})*smoothstep(-e,e,${openings.above.toFixed(2)}-m.y);
  }
 `+chunk.slice(at,at+head.length)+`
  if(shadowRadius>${paneFrom}.){
   vec3 in_=shadowCoord.xyz/shadowCoord.w;in_.z+=shadowBias;float lamp_=fract(shadowRadius),share_=floor(shadowRadius-${paneFrom}.)/32.;
   float shade_=share_>0.?mix(1.,openRow(in_.xy),share_):1.;
   if(shade_>.004&&all(greaterThanEqual(in_.xy,vec2(0.)))&&all(lessThanEqual(in_,vec3(1.))))shade_*=paneShade(shadowMap,shadowMapSize,lamp_,in_);
   return mix(1.,shade_,shadowIntensity);
  }
 `+chunk.slice(at+head.length)
 let open=true
 return ()=>{if(open){open=false;if(!--rooms)T.ShaderChunk.shadowmap_pars_fragment=plain}}
}
