// Light among people who sit close together. A stand is a dark place: the sky
// is hidden by the roof, by the wall of backs in front and by both neighbours,
// so laps and legs sink away and only heads and shoulders are bright.
import * as T from 'three'
import {engine} from '../engine/engine'
import {skyOver} from '../engine/making'
import {derived,numbersOf,type Numbers} from '../engine/kept'
import type {Guest} from './crowd-parties'

const {floor,min,max,sin,cos,PI,ceil,sqrt}=Math
const cell=1.6,wide=170,high=20
// How high above the ring one looks for the low sky, and what all of it is worth beside a sky without a roof.
const lows=[.10,.22,.34,.46,.58,.72],lowSky=.42
// What a part of the building fills of the grid. The public and the shade of a place
// ask for the same building one after the other: it is entered in the grid once.
type Filled={position:unknown,version:number,index:unknown,at:readonly number[],cells:Uint32Array}
const filled=new WeakMap<T.Mesh,Filled>()
// What counts as solid, and how it is said.
type Wall={position:T.BufferAttribute|T.InterleavedBufferAttribute,index:T.BufferAttribute|null,matrix:T.Matrix4}
function wallOf(o:T.Object3D):Wall|undefined{
 if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||o.userData.horizon||o.userData.noShadow)return
 const g=o.geometry as T.BufferGeometry,p=g.attributes.position,m=o.material as T.Material
 if(!p||(g as T.InstancedBufferGeometry).isInstancedBufferGeometry||Array.isArray(m)||m.transparent||m instanceof T.ShaderMaterial||p.count>900000)return
 if(!g.boundingBox)g.computeBoundingBox()
 const box=g.boundingBox!.clone().applyMatrix4(o.matrixWorld),half=wide/2;if(box.max.y<4||box.max.x-box.min.x>400||box.min.x>half*cell||box.max.x<-half*cell)return
 return {position:p,index:g.index,matrix:o.matrixWorld}
}
// The same on every core, engine/stream/making.h.
function byEngine(e:NonNullable<ReturnType<typeof engine>>,sc:T.Object3D,people:Guest[],rain:boolean,sided:boolean){
 const walls:Wall[]=[],known=new Map<number,number>(),places:number[]=[],whose:number[]=[],half=wide/2
 sc.updateMatrixWorld(true);sc.traverse(o=>{const w=wallOf(o);if(w)walls.push(w)})
 // Neighbours share an answer, blended later by their own small differences.
 for(const p of people){const key=floor(p.x/1.1)+400+1000*(floor(p.z/1.1)+400)+1e6*floor(p.y/.7);let k=known.get(key);if(k===undefined){known.set(key,k=known.size);places.push(p.x,p.y,p.z)}whose.push(k)}
 const at=Float32Array.from(places),{open,solid,top}=derived('sky over people',[walls.map(w=>[numbersOf(w.position),w.index?.array as Numbers,w.matrix.elements]),at,rain,sided],()=>skyOver(e,walls,at,{roofed:rain,sided}));people.forEach((p,i)=>{p.sky=open[whose[i]]})
 const over=(p:{x:number,y:number,z:number})=>{const i=floor(p.x/cell+half),k=floor(p.z/cell+half);return !!top&&i>=0&&k>=0&&i<wide&&k<wide&&top[i+wide*k]>p.y+2.6}
 return {solid,probes:known.size,over}
}
// Count the sky above each person against roofs, decks and walls. Everything
// solid is entered once in a coarse grid. Rays start well clear of the seats.
// In the rain the highest thing above every spot is kept too, cell by cell.
// `even` says that the people are points of a regular lattice. `sided` also counts the low sky that a roof leaves
// free towards the ring: the front row sees most of it and the last one a slit, though the roof is above both.
export function openness(sc:T.Object3D,people:Guest[],rain=false,even=false,sided=false){
 const core=engine();if(core)return byEngine(core,sc,people,rain,sided)
 const grid=new Uint8Array(wide*wide*high),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),e=new T.Vector3(),f=new T.Vector3(),across=new T.Vector3(),half=wide/2
 let solid=0,turn=0;const mark=new Uint16Array(grid.length),top=rain?new Float32Array(wide*wide):undefined
 sc.updateMatrixWorld(true)
 sc.traverse(o=>{
  const wall=wallOf(o);if(!wall||!(o instanceof T.Mesh))return
  const p=wall.position,g={index:wall.index}
  const idx=g.index,n=idx?idx.count:p.count,w=o.matrixWorld.elements,had=filled.get(o),version=(p as T.BufferAttribute).version
  if(!top&&had&&had.position===p&&had.version===version&&had.index===idx&&w.every((v,i)=>v===had.at[i])){for(const k of had.cells){if(!grid[k])solid++;grid[k]=1}return}
  turn++;const own:number[]=[],at=new Float64Array(3*p.count)
  // Every corner once, and no objects: a hall has a million of these triangles.
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=1/(w[3]*x+w[7]*y+w[11]*z+w[15])
   at[3*i]=(w[0]*x+w[4]*y+w[8]*z+w[12])*d;at[3*i+1]=(w[1]*x+w[5]*y+w[9]*z+w[13])*d;at[3*i+2]=(w[2]*x+w[6]*y+w[10]*z+w[14])*d
  }
  for(let i=0;i<n;i+=3){
   const A=3*(idx?idx.getX(i):i),B=3*(idx?idx.getX(i+1):i+1),C=3*(idx?idx.getX(i+2):i+2)
   if(!(at[A+1]>=4||at[B+1]>=4||at[C+1]>=4))continue
   a.set(at[A],at[A+1],at[A+2]);b.set(at[B],at[B+1],at[B+2]);c.set(at[C],at[C+1],at[C+2])
   e.subVectors(b,a);f.subVectors(c,a);const area=across.crossVectors(e,f).length()/2;if(area<.35)continue
   if(top){
    const X0=max(0,floor(min(a.x,b.x,c.x)/cell+half)),X1=min(wide-1,floor(max(a.x,b.x,c.x)/cell+half)),Z0=max(0,floor(min(a.z,b.z,c.z)/cell+half)),Z1=min(wide-1,floor(max(a.z,b.z,c.z)/cell+half)),det=e.x*f.z-e.z*f.x
    if(Math.abs(det)>.05*area)for(let i=X0;i<=X1;i++)for(let k=Z0;k<=Z1;k++){const x=(i+.5-half)*cell-a.x,z=(k+.5-half)*cell-a.z,s=(x*f.z-z*f.x)/det,t=(e.x*z-e.z*x)/det;if(s>-.02&&t>-.02&&s+t<1.02){const y=a.y+e.y*s+f.y*t,n=i+wide*k;if(y>top[n])top[n]=y}}
   }
   const q=min(24,ceil(sqrt(max(e.lengthSq(),f.lengthSq()))/(cell*.8)))
   for(let u=0;u<=q;u++)for(let v=0;v<=q-u;v++){
    const s=(u+.33)/(q+1),t=(v+.33)/(q+1);if(s+t>1)continue
    const x=floor((a.x+e.x*s+f.x*t)/cell+half),y=floor((a.y+e.y*s+f.y*t)/cell),z=floor((a.z+e.z*s+f.z*t)/cell+half)
    if(x>=0&&z>=0&&y>=0&&x<wide&&z<wide&&y<high){const k=x+wide*(z+wide*y);if(mark[k]!==turn){mark[k]=turn;own.push(k);if(!grid[k])solid++;grid[k]=1}}
   }
  }
  filled.set(o,{position:p,version,index:idx,at:[...w],cells:Uint32Array.from(own)})
 })
 // Twelve directions at three heights, weighted like light on a shoulder.
 const rays:number[][]=[];for(const [el,w] of [[.62,.9],[1.0,1.1],[1.42,.55]])for(let i=0;i<12;i++){const q=(i+.5*(el>.9?1:0))*PI/6;rays.push([cos(q)*cos(el),sin(el),sin(q)*cos(el),w])}
 const total=rays.reduce((s,r)=>s+r[3],0),known=new Map<number,number>()
 const reach:number[]=[];for(let t=3.4;t<34;t+=cell*.8)reach.push(t)
 const steps=reach.length,way=new Float64Array(rays.length*steps*3)
 rays.forEach(([x,y,z],r)=>reach.forEach((t,i)=>{const k=3*(r*steps+i);way[k]=x*t;way[k+1]=y*t;way[k+2]=z*t}))
 // Every ray climbs, so above the highest thing that stands there is only sky.
 let tall=high;while(tall&&!grid.subarray(wide*wide*(tall-1),wide*wide*tall).includes(1))tall--
 // From points of a lattice the rays pass through the same cells, counted from each point.
 const ways=new Map<number,{cells:Int32Array,rise:Uint8Array}>(),far=ceil(34/cell)+1
 for(const p of people){
  // Neighbours share an answer, blended later by their own small differences.
  const key=floor(p.x/1.1)+400+1000*(floor(p.z/1.1)+400)+1e6*floor(p.y/.7);let open=known.get(key)
  if(open===undefined){
   const px=p.x,py=p.y+1.2,pz=p.z
   let seen=0
   const X=px/cell+half,Y=py/cell,Z=pz/cell+half,ix=floor(X),iy=floor(Y),iz=floor(Z)
   if(iy>=tall)seen=total
   else if(even&&ix>=far&&iz>=far&&ix<wide-far&&iz<wide-far){
    const name=(floor((X-ix)*64)*64+floor((Y-iy)*64))*64+floor((Z-iz)*64);let path=ways.get(name)
    if(!path){
     path={cells:new Int32Array(way.length/3),rise:new Uint8Array(way.length/3)}
     for(let n=0;n<path.cells.length;n++){const j=floor((py+way[3*n+1])/cell)-iy;path.rise[n]=j;path.cells[n]=floor((px+way[3*n])/cell+half)-ix+wide*(floor((pz+way[3*n+2])/cell+half)-iz+wide*j)}
     ways.set(name,path)
    }
    const {cells,rise}=path,from=ix+wide*(iz+wide*iy),room=tall-iy
    for(let r=0;r<rays.length;r++){
     let hit=false
     for(let n=r*steps,end=n+steps;n<end&&rise[n]<room;n++)if(grid[from+cells[n]]){hit=true;break}
     if(!hit)seen+=rays[r][3]
    }
   }else for(let r=0;r<rays.length;r++){
    let hit=false
    for(let n=3*r*steps,end=n+3*steps;n<end;n+=3){
     const i=floor((px+way[n])/cell+half),j=floor((py+way[n+1])/cell),k=floor((pz+way[n+2])/cell+half)
     if(i<0||k<0||i>=wide||k>=wide||j>=tall)break
     if(grid[i+wide*(k+wide*j)]){hit=true;break}
    }
    if(!hit)seen+=rays[r][3]
   }
   open=seen/total
   if(sided&&open<lowSky){
    let free=0;const to=Math.atan2(-pz,-px)
    for(const rise of lows)for(const turn of [-.45,0,.45]){
     const y=sin(rise),h=cos(rise),x=h*cos(to+turn),z=h*sin(to+turn);let hit=false
     for(const t of reach){
      const i=floor((px+x*t)/cell+half),j=floor((py+y*t)/cell),k=floor((pz+z*t)/cell+half)
      if(i<0||k<0||i>=wide||k>=wide||j>=tall)break
      if(grid[i+wide*(k+wide*j)]){hit=true;break}
     }
     if(!hit)free++
    }
    open=max(open,lowSky*free/(3*lows.length))
   }
   known.set(key,open)
  }
  p.sky=open
 }
 // Whether a roof or a deck keeps the rain off somebody.
 const over=(p:{x:number,y:number,z:number})=>{const i=floor(p.x/cell+half),k=floor(p.z/cell+half);return !!top&&i>=0&&k>=0&&i<wide&&k<wide&&top[i+wide*k]>p.y+2.6}
 return {solid,probes:known.size,over}
}
// What each fragment of a card receives. `at` is the height on the body, from
// the tread to the crown, `room` how much sky is left and `crush` how many
// people stand around. The colour of the seats comes back from below. All of
// them face the ring: its lit sand or grass is the lamp under every hat, and
// the only one there is on the top rows under a roof. The rest of the light has a
// side too: that of the sun, or of the lamps that hang along one half of a hall.
// Without it everybody is as flat as cut paper.
export const crowdLight=`
 uniform vec3 seatGlow,ringGlow;uniform float beamed,ringed,opened,lidded,bounced;
 varying vec4 around; // sky above, neighbours, height on the body, distance
 // How far a figure reaches out in front of itself. Cards are flat and have nothing there.
 float ahead_=0.;
 void crowdShade(inout vec3 direct,inout vec3 ambient,inout vec3 shine,vec3 slope,vec3 view_,vec3 sun_,vec3 noon_){
  vec3 whole_=ambient;
  float low_=1.-smoothstep(.16,1.02,around.z),deep=around.y*low_*(1.-.7*ahead_),up_=dot(slope,viewMatrix[1].xyz),roofed=1.-smoothstep(.08,.80,around.x);
  vec3 up3=viewMatrix[1].xyz,ring_=(viewMatrix*vec4(0.,3.,0.,1.)).xyz+view_;ring_=normalize(ring_-up3*dot(ring_,up3));vec3 beside_=cross(up3,ring_),lamp_=(ring_*.55+beside_*.85)*mix(.5,1.,roofed)*ringed+up3*.42;
  lamp_+=sun_*mix(1.15,.45,roofed*ringed);
  float side_=.5+.5*dot(slope,normalize(lamp_));side_=side_*side_*(3.-2.*side_);
  // Shoulder to shoulder there is no light between two people.
  float gap_=around.y*smoothstep(.12,.95,abs(dot(slope,beside_)))*(1.-smoothstep(.98,1.16,around.z))*ringed*(1.-.85*ahead_);
  float open_=mix(1.12,1.,around.x)*(1.-.78*deep)*(1.-.24*around.y*smoothstep(1.16,.86,around.z)*smoothstep(.6,.92,around.z));
  // Under a roof a back is dark. In the open it has half the sky over it: on photographs taken from the last row the white shirts before one are still white.
  ambient*=mix(mix(.42,.80,smoothstep(.40,.80,around.x))+.16*ahead_,1.30,side_)*(1.-.66*gap_)*open_*1.27*(vec3(1.)+ringGlow*(.55-.45*up_+1.45*roofed));
  // Behind a rope in a park the whole meadow shines from below and half the sky from behind: whoever has the sun at the
  // back is still as bright as the grass he stands on.
  ambient*=mix(1.45-.25*up_,1.,ringed);ambient+=ambient*seatGlow*deep*.55;
  // Measured on photographs of real rings: with the sun outside, whoever sits under a roof has a fifth to an eighth of the light of those before it.
  ambient*=1.-lidded*(1.-smoothstep(.06,.62,around.x));
  // A roof over a stand has one open side, and that is where everybody looks. The sunlit ring and the low sky stand in
  // it, so faces, shirt fronts and hands have light while backs, laps and the gaps between two people have none. In
  // photographs of such stands the first rows have most of it, every tenth thing is as bright as the ground outside, and half of them lie in the dark.
  // On a grey day the sky does all of it, and the ground outside is no brighter than what stands on it.
  float side2_=opened*ringed*(1.-smoothstep(.45,1.,around.x))*mix(.70,1.30,smoothstep(.02,.35,around.x))*smoothstep(0.,.85,dot(slope,normalize(ring_+up3*.22)))*(1.-.92*deep)*(1.-.80*gap_);
  // Lamps and a sun without a shadow map still stand above the heads.
  // Out in the country the whole sun falls on them from behind the lens, and their faces would be white paper.
  direct*=mix(1.,1.-.80*deep,beamed)*(1.-.52*gap_)*mix(.60,1.,ringed);shine*=open_*.7*side_;
  direct+=side2_*(noon_*mix(ringGlow,vec3(dot(ringGlow,vec3(.333))),.5)*.52+whole_*mix(2.1,1.35,smoothstep(.4,2.,dot(noon_,vec3(1.))/max(1e-4,dot(whole_,vec3(1.))))));
  // In an open stand with the sun behind it, faces are not lit by the blue sky alone. The sunlit lawn before them and the lit heads, shoulders and
  // sleeves of the rows below throw a fifth of the noon back, and warm. Without it such a stand is grey and cold, in photographs it glows with skin.
  direct+=bounced*ringed*smoothstep(.45,1.,around.x)*smoothstep(-.60,.80,dot(slope,ring_-up3*.12))*(1.-.70*deep)*(1.-.75*gap_)*mix(1.,.30,smoothstep(-.2,.7,dot(normalize(sun_-up3*dot(sun_,up3)+ring_*1e-4),ring_)))*noon_*vec3(.262,.212,.190);
  // A low sun and a bright sky together would bleach faces and pale shirts: beside grass the lens closes a little for them.
  float full_=dot(direct+ambient,vec3(.2126,.7152,.0722));float held_=mix(1./(1.+1.7*max(0.,full_-.20)),1.,ringed);direct*=held_;ambient*=held_;
 }`
export const crowdLit=`{vec3 sun_=vec3(0.),noon_=vec3(0.);
 #if NUM_DIR_LIGHTS>0
 sun_=directionalLights[0].direction;noon_=directionalLights[0].color*max(0.,dot(sun_,viewMatrix[1].xyz))*diffuseColor.rgb*RECIPROCAL_PI;
 #endif
 const vec3 eye_=vec3(.2126,.7152,.0722);float lit_=dot(reflectedLight.directDiffuse,eye_);lit_/=max(1e-5,lit_+dot(reflectedLight.indirectDiffuse,eye_));
 crowdShade(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse,reflectedLight.indirectSpecular,normal,vViewPosition,sun_,noon_);
 // Out of the sun a face is as pale as the shirt below it is grey. The curve of the film pulls the colours apart down there, and skin was as orange as a
 // brick: green 53 and blue 28 in a hundred of red, where a hundred faces in photographs of the same tents have about 71 and 62.
 float grey_=.36*(1.-smoothstep(.10,.55,lit_));reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,vec3(dot(reflectedLight.directDiffuse,eye_)),grey_);reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,eye_)),grey_);}`
// Nobody is as bright as their neighbour, and no two blues are the same.
const part=(x:number)=>((x%1)+1)%1
export const toneOf=(phase:number)=>{const v=.72+.28*part(phase*9.73),a=part(phase*4.19)-.5,b=part(phase*6.31)-.5;return [v*(1+.13*a),v*(1+.05*b),v*(1-.13*a+.04*b)]}
export const shadeOf=(phase:number)=>.86+.17*part(phase*3.77)
// How strongly the ring lights the people around it, as a share of the sky.
export function ringLight(sand:boolean,sunny:boolean,night:boolean){
 const k=sunny?1:night?.55:.4
 // Beside grass the camera is set by white shirts: measured on photographs of six rings they are white under every roof, never the colour of the lawn, and
 // faces are half as red again as green.
 return sand?new T.Vector3(.92*k,.78*k,.60*k):new T.Vector3(.64*k,.60*k,.60*k)
}
// The sun sees the same pictures, so everybody throws a shadow on whoever sits
// behind. The picture stands a little further from the sun than its owner.
export function shadowOf(vertex:string,colour:T.Texture,key:string){
 const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.uniforms.people={value:colour};s.vertexShader=vertex+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=thrown();')
  s.fragmentShader='uniform sampler2D people;varying vec2 cut;\n'+s.fragmentShader.replace('#include <map_fragment>','if(texture2D(people,vec2(cut.x,1.-cut.y)).a<.5)discard;')
 }
 m.customProgramCacheKey=()=>'crowd-shadow-'+key
 return m
}
