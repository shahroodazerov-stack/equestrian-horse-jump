import * as T from 'three'
import {V,box,rod,bake,mesh,clip,group,rand} from './mesh'

export const beamPitch=8.2,lightLevel=22.26
// Pull the end frames away from the inner faces of the end walls.
export const bridgeAt=(i:number)=>clip(i*beamPitch,-81,81)
export const banks=[-48,-24,0,24,48]
const pitch=2.45
const {sin,cos,abs,exp}=Math

function plate(w:number,h:number,pixel:(u:number,v:number)=>number[]){
 const pixels=new Uint8ClampedArray(w*h*4)
 for(let i=0;i<w*h;i++)pixels.set(pixel((i%w+.5)/w,(Math.floor(i/w)+.5)/h),4*i)
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),w,h)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=4;map.needsUpdate=true
 return map
}

// Twelve optics by six in each module. Model the central die,
// polished reflector, dim outer lip and the two crossbars separately.
// Integrate to mipmaps in linear light when the lamps recede.
export function optics(){
 return plate(384,192,(u,v)=>{
  const x=(u*12%1)*2-1,y=(v*6%1)*2-1
  const d=Math.sqrt(x*x+y*y)
  const rim=clip(4*(1.1-d)),shine=clip(.46+.27*cos(4*d)+.23*sin(8*d)+.3*x*y)
  const core=clip(3*(.63-d))
  const frame=abs(u-.5)<.006||abs(v-.5)<.011
  const glow=frame?.46:clip(.506+.176*rim+.302*shine+.329*core)
  return [255*glow,255*glow,255*(glow+.043*(1-core)),255]
 })
}

// The visible geometry and reflected lighting read the same
// calibrated position, size and colour for every plate.
export const emitters=(()=>{
 const r=rand(5138),plates=[]
 for(let row=-10;row<=10;row++)for(const col of banks){
  const z=bridgeAt(row),temp=r(),level=.967+.032*r()
  for(let k=-2;k<=2;k++){
   const l=level*(.955+.045*r())
   plates.push({x:col+pitch*k,z,halfX:1.136,halfZ:.657,r:l*(1.048-.089*temp),g:l,b:l*(.824+.292*temp)})
  }
 }
 return plates
})()

export function lampAt(x:number,z:number){
 const row=Math.round(z/beamPitch),col=Math.round(x/24),k=Math.round((x-col*24)/pitch)
 if(Math.abs(row)>10||Math.abs(col)>2||Math.abs(k)>2)return
 const plate=emitters[((row+10)*5+col+2)*5+k+2]
 if(abs(plate.x-x)<=plate.halfX&&abs(plate.z-z)<=plate.halfZ)return plate
}

// Only the banks over the sand hang and burn this week, three rows of fourteen. The others
// stay on the grid for the arithmetic of the light, which looks no further than the ring.
export const hung=(bank:number)=>{const row=Math.floor(bank/5)-10,col=bank%5-2;return abs(col)<2&&row>-6&&row<9}

// One light batch provides both the visible faces and the triangles
// in the specular ray tree. A second, depth-tested layer carries a
// weak halo in the immediate neighbourhood of the emitters.
function sheets(halo:boolean){
 const p:number[]=[],uv:number[]=[],index:number[]=[],colour:number[]=[]
 for(let i=halo?2:0;i<emitters.length;i+=halo?5:1){
  if(!hung(Math.floor(i/5)))continue
  const {x,z,halfX,halfZ,r,g,b}=emitters[i]
  const y=lightLevel-(halo?.258:0),w=halo?8.8:halfX,h=halo?3.421:halfZ
  const first=p.length/3
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   p.push(x+u*w,y,z+v*h)
   uv.push(.5+.5*u,.5+.5*v)
   colour.push(r,g,b)
  }
  index.push(first,first+1,first+2,first,first+2,first+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
export function luminaires(scene:T.Scene,lamps:T.Group){
 lamps.userData.galleryLamps=true
 const emit=new T.MeshBasicMaterial({map:optics(),vertexColors:true,toneMapped:false})
 // A grid of black blades under every plate. Who stands below looks up into the lamps, from
 // the seats and from far down the ring they are dark slots.
 emit.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 eye_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\neye_=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 eye_;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.02,1.15,smoothstep(.52,.92,-normalize(eye_).y));')
 }
 emit.customProgramCacheKey=()=>'louvres'
 const panels=new T.Mesh(sheets(false),emit)
 panels.name='LED matrices'
 lamps.add(panels)
 const diffuse=plate(512,192,(u,v)=>{
  const x=abs(u-.5)*17.6,z=abs(v-.5)*6.842
  const a=Math.max(0,x-6),b=Math.max(0,z-.64)
  const d=a*a+b*b
  const aperture=clip(6*Math.max(abs(v-.5)*6.842-.506,abs(u-.5)*17.6-5.92))
  return [255,249,234,255*(.167*exp(-d*3.12)+.092*exp(-d*.78))*(.24+.76*aperture)]
 })
 const mat=new T.MeshBasicMaterial({map:diffuse,color:0x606060,toneMapped:false,transparent:true,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false})
 const glow=new T.Mesh(sheets(true),mat)
 glow.name='Lamp diffusion'
 scene.add(glow)
}

const frame=0x3e464e,iron=0x222a35,tray=0x171e29,polished=0xcfd4d1
// Reuse one complete frame wherever a bank hangs. The deck and its
// hangers travel together when the geometry is split for culling.
// Twenty-two metres up nobody sees a rounded edge, and every one costs thirty
// triangles. A box of our own is left sharp when it is baked.
const sharp=new T.BoxGeometry(1,1,1)
const sharpen=(g:T.Object3D)=>g.traverse(o=>{if(o instanceof T.Mesh&&o.geometry.type==='BoxGeometry')o.geometry=sharp})
function rig(){
 const g=new T.Group()
 for(let i=-2;i<=2;i++){
  const x=i*pitch
  box(g,iron,x,22.624,0,2.387,.643,1.422)
  for(const s of [-1,1]){
   // A shallow mirrored reveal leads into the optical plate.
   box(g,polished,x,22.233,s*.693,2.364,.193,.072).rotation.x=-s*.38
   box(g,frame,x+s*1.167,22.214,0,.075,.21,1.32).rotation.z=s*.35
   box(g,tray,x,22.472,s*.744,2.379,.102,.087)
  }
  for(const z of [-.246,.246])box(g,frame,x,22.19,z,2.29,.098,.037)
  box(g,frame,x,22.184,0,.05,.128,1.312)
 }
 for(const s of [-1,1]){
  const z=.895*s
  box(g,frame,0,22.037,z,12.859,.11,.127)
  box(g,iron,0,22.622,z,12.892,.151,.152)
  box(g,tray,0,23.048,z,12.927,.176,.237)
  for(let k=-3;k<=3;k++)box(g,frame,k*2.119,22.53,z,.092,1.021,.098)
  const x=s*5.31
  rod(g,frame,V(x-.62,23.945),V(x,22.889,z),.057,.079,6)
  rod(g,frame,V(x+.62,23.945),V(x,22.889,-z),.057,.079,6)
  box(g,frame,x,22.97,0,.25,.31,1.97)
  box(g,iron,x,23.884,0,1.655,.362,.439)
 }
 // A service loop keeps tension away from the connector on the bar.
 const line=new T.CatmullRomCurve3([V(-4,23.948),V(-5.11,23.57,.35),V(-6.53,23.27,.558),V(-6.64,22.29,.284),V(-6.23,22.398)])
 mesh(g,new T.TubeGeometry(line,15,.061,5),tray)
 box(g,iron,-6.254,22.549,0,.228,.49,.817)
 box(g,0xbb683a,-6.367,22.52,0,.101,.247,.289)
 sharpen(g)
 bake(g,true)
 const geometry=(g.children[0] as T.Mesh).geometry
 geometry.userData.preserveTint=true
 return geometry
}

export function suspended(root:T.Group){
 const metal=rig()
 for(let row=-10;row<=10;row++){
  const z=bridgeAt(row),on=banks.filter((_,col)=>hung((row+10)*5+col))
  for(const x of on)mesh(root,metal,iron,x,0,z)
  // The feed of a row, and the bar that keeps its three banks in line.
  if(on.length)box(root,iron,0,23.32,z+.42,60,.09,.09)
  if(on.length)box(root,0x98634e,0,23.24,z-.221,60,.06,.12)
 }
}

// The deck of the roof, painted black for the week like the walls. The space frame below it
// and all the show has hung there are in web/arena/geneva-rig.ts.
export function hallRoof(root:T.Group){
 const roof=group(root)
 for(let panel=-17;panel<17;panel++)box(roof,panel%3?0x0d1014:0x101419,4*panel+2,26.1,0,3.97,.218,166)
 suspended(roof)
 sharpen(roof)
}
