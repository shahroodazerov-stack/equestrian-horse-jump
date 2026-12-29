// Boards of light: round the ring, along the edge of a balcony, on a cube over the ring.
//
// All of them in one place are one sheet of pictures and one mesh, so together they cost one draw. What moves
// is a number for the card. The sheet is painted once, before the ride, and never again.
//
//   const led=ledSheet([rail,arrows,ribbon],{metres:10.5})     // each paints a strip, w by h pixels, that joins at its ends
//   led.strip(points,{y:.05,h:.95,row:0,turn:[1,14,.8]})        // along any line, picture towards the left of it
//   s.sc.add(led.build());  ... step:s=>led.tick(s[0]/120)
import * as T from 'three'
import {canvasTexture} from '../../mesh'

type P2=readonly [number,number]
export type Paint=(c:CanvasRenderingContext2D,w:number,h:number)=>void
export type Strip={
 y:number,h:number
 // Which picture, and where along it the strip begins, in metres.
 row:number,from?:number
 // Now and then it shows another one: which, every so many seconds, for how many.
 turn?:readonly [row:number,every:number,long:number]
 // Metres a second that the picture runs along the strip.
 pace?:number
 // Its own light against the others. 1
 gain?:number
 // Metres of the pattern of this strip, where it is not that of the sheet.
 metres?:number
 lean?:number // metres that its head stands further out than its foot
 // Cloth and no board: it hangs from its upper edge in folds, and its foot swings this many metres in the draught.
 hang?:number
}
export function ledSheet(rows:readonly Paint[],o:{metres:number,wide?:number,high?:number,gain?:number}){
 const W=o.wide??2048,H=o.high??256,n=rows.length
 const map=canvasTexture(W,H*n,c=>rows.forEach((paint,i)=>{c.save();c.beginPath();c.rect(0,H*i,W,H);c.clip();c.translate(0,H*i);paint(c,W,H);c.restore()}))
 map.wrapS=T.RepeatWrapping;map.wrapT=T.ClampToEdgeWrapping;map.anisotropy=8
 const time={value:0},p:number[]=[],at:number[]=[],say:number[]=[],ways:number[]=[],index:number[]=[],cloth:number[]=[];let hung=0
 const strip=(points:readonly P2[],q:Strip,closed=false)=>{
  let d=q.from??0;const metres=q.metres??o.metres,fine=q.hang?8:1,given=closed?[...points,points[0]]:points,first=p.length/3,rows_=q.hang?6:1,high=rows_+1
  const list=fine>1?given.flatMap((a,i)=>i?[...Array(fine)].map((_,j):P2=>{const o=given[i-1],t=(j+1)/fine;return [o[0]+(a[0]-o[0])*t,o[1]+(a[1]-o[1])*t]}):[a]):given,own=++hung*2.399
  for(const [i,[x,z]] of list.entries()){
   if(i)d+=Math.hypot(x-list[i-1][0],z-list[i-1][1])
   const a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,lean=q.lean??0,ox=(b[1]-a[1])/l*lean,oz=-(b[0]-a[0])/l*lean
   for(let j=0;j<high;j++){const v=j/rows_;p.push(x+ox*v,q.y+q.h*v,z+oz*v);at.push(d/metres,v);say.push(q.row,q.turn?.[0]??q.row,(q.pace??0)/metres,q.gain??1);ways.push(q.turn?.[1]??0,q.turn?.[2]??0);cloth.push((b[1]-a[1])/l,-(b[0]-a[0])/l,q.hang??0,own)}
   if(i)for(let j=0;j<rows_;j++){const k=first+high*i+j,c=k-high;index.push(c,k,c+1,c+1,k,k+1)}
  }
 }
 const build=()=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(at,2));g.setAttribute('says',new T.Float32BufferAttribute(say,4));g.setAttribute('turns',new T.Float32BufferAttribute(ways,2));g.setIndex(index);if(cloth.some((v,i)=>i%4===2&&v>0))g.setAttribute('cloth',new T.Float32BufferAttribute(cloth,4))
  const hangs=!!g.getAttribute('cloth')
  const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,fog:false})
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{now_:time,sheet_:{value:new T.Vector4(W*.75,H*.75,n,o.metres)},gain_:{value:o.gain??1}})
   sh.vertexShader='attribute vec4 says;attribute vec2 turns;varying vec4 says_;varying vec2 turns_;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n says_=says;turns_=turns;')
   if(hangs)sh.vertexShader='attribute vec4 cloth;uniform float now_;uniform vec4 sheet_;varying vec2 fold_;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    // Two slow swings that never meet again, and folds that run down from where it is tied and wander a little.
    float low_=1.-uv.y,wide_=uv.x*sheet_.w,turn_=cloth.w,swing_=sin(now_*.83+turn_)*.6+sin(now_*1.37+turn_*1.7)*.4;
    float at_=wide_*(3.1+.7*sin(turn_*3.))+turn_*2.+.5*sin(now_*.6+turn_+low_*2.),deep_=cloth.z*(.14+.62*low_);
    float out_=cloth.z*pow(low_,1.6)*(swing_+.35*sin(now_*1.1+wide_*1.3+turn_))+deep_*sin(at_);
    transformed.xz+=cloth.xy*out_;transformed.y+=.10*cloth.z*low_*abs(swing_);fold_=vec2(step(.0001,cloth.z),cos(at_)*(.25+.75*low_));`)
   sh.fragmentShader='uniform float now_,gain_;uniform vec4 sheet_;varying vec4 says_;varying vec2 turns_;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
    float over_=turns_.x>0.?mod(now_,turns_.x):0.,in_=turns_.x>0.?smoothstep(0.,.35,over_-turns_.x+turns_.y):0.;
    // The new picture comes along the board, as an operator lets it run.
    float row_=in_>=1.||in_>0.&&fract(vMapUv.x)<in_?says_.y:says_.x;
    vec2 at_=vec2(vMapUv.x+says_.z*now_,clamp(vMapUv.y,.004,.996)),size_=sheet_.xy,cell_=fract(at_*size_)-.5;
    vec2 dx_=dFdx(vec2(vMapUv.x,vMapUv.y/sheet_.z)),dy_=dFdy(vec2(vMapUv.x,vMapUv.y/sheet_.z));
    vec3 all_=textureGrad(map,vec2(at_.x,(sheet_.z-1.-row_+at_.y)/sheet_.z),dx_,dy_).rgb;
    float near_=1.-smoothstep(.20,.55,max(fwidth(vMapUv.x*size_.x),fwidth(vMapUv.y*size_.y)));
    float seam_=1.-.12*smoothstep(.485,.498,abs(fract(vMapUv.x*sheet_.w)-.5));
    // Between the diodes the face is black, and it gives back a little of the hall.
    diffuseColor.rgb=all_*mix(1.,1.7*smoothstep(.47,.25,length(cell_)),near_)*seam_*says_.w*gain_+vec3(.0035);`)
   if(hangs)sh.fragmentShader='varying vec2 fold_;\n'+sh.fragmentShader.replace('*seam_*says_.w*gain_+vec3(.0035);',';diffuseColor.rgb=mix(diffuseColor.rgb*seam_,all_*(1.+.30*fold_.y),fold_.x)*says_.w*gain_+vec3(.0035);')
  }
  m.customProgramCacheKey=()=>hangs?'led-sheet-cloth':'led-sheet'
  const mesh=new T.Mesh(g,m);mesh.name='LED boards';mesh.castShadow=mesh.receiveShadow=false;m.userData.emitter=true
  return mesh
 }
 return {strip,build,map,tick:(seconds:number)=>{time.value=seconds}}
}
