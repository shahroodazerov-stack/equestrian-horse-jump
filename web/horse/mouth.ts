// The inside of the mouth. In body.glb the lips are one closed skin whose weight goes over
// from the skull to the lower jaw little by little, so an open jaw drew them out like
// rubber. Here they part along the line where the jaw takes over: in front of the corner
// each lip goes with its own bone, the triangles that joined them are left out, and behind
// them lie palate, gums, two rows of front teeth and the tongue with the bit on it.
// With the mouth shut nothing of it is seen but the dark line between the lips.
import * as T from 'three'
import {clip} from '../mesh'
import {filmOf} from '../hide'
import {withFace} from './face-skin'

const ramp=(x:number,a:number,b:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
// Which share of a point goes with its own bone alone: none at the corner, all of it two
// fingers ahead.
const CORNER=1.304,FREE=1.332
type Cut={line:[number,number,number][]}
const cuts=new WeakMap<T.BufferAttribute|T.InterleavedBufferAttribute,Cut>()
// Once for each list of weights, which all bodies share. Returns where the lips meet on the
// left side of the standing horse, by the distance ahead.
function part(g:T.BufferGeometry,jaw:number,skull:number):Cut|undefined{
 const w=g.attributes.skinWeight,j=g.attributes.skinIndex,known=cuts.get(w);if(known)return known
 const p=g.attributes.rest??g.attributes.position,index=g.index;if(!index)return
 const of=(i:number)=>{let s=0;for(let k=0;k<4;k++)if(j.getComponent(i,k)===jaw)s+=w.getComponent(i,k);return s}
 const here=(i:number)=>p.getX(i)>1.25&&p.getY(i)<1.60&&p.getY(i)>1.38
 const now=new Map<number,number>(),at=(i:number)=>{let v=now.get(i);if(v===undefined)now.set(i,v=of(i));return v}
 // Where the weight is one half: the lips meet there (tools/assets/horse/face.py).
 const met:[number,number,number][]=[]
 for(let i=0;i<index.count;i+=3){
  const t=[index.getX(i),index.getX(i+1),index.getX(i+2)];if(!t.every(here))continue
  for(let k=0;k<3;k++){
   const a=t[k],b=t[(k+1)%3],u=at(a),v=at(b);if((u-.5)*(v-.5)>=0)continue
   const f=(.5-u)/(v-u),z=p.getZ(a)+f*(p.getZ(b)-p.getZ(a));met.push([p.getX(a)+f*(p.getX(b)-p.getX(a)),p.getY(a)+f*(p.getY(b)-p.getY(a)),Math.abs(z)])
  }
 }
 const line:[number,number,number][]=[]
 for(let x=1.262;x<1.40;x+=.004){
  const near=met.filter(m=>Math.abs(m[0]-x)<.004&&m[2]>.004);if(near.length<3)continue
  // The outermost: the skin of the lip, not a fold behind it.
  const z=Math.max(...near.map(m=>m[2]));const edge=near.filter(m=>m[2]>z-.006)
  line.push([x,edge.reduce((s,m)=>s+m[1],0)/edge.length,z])
 }
 if(line.length<8)return
 const keep:number[]=[]
 for(let i=0;i<index.count;i+=3){
  const t=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  if(t.every(k=>here(k)&&p.getX(k)>FREE-.006)){const s=t.map(k=>at(k)>.5);if(s[0]!==s[1]||s[1]!==s[2])continue}
  keep.push(...t)
 }
 const list=index.array.constructor as Uint32ArrayConstructor;g.setIndex(new T.BufferAttribute(new list(keep),1))
 for(const [i,v] of now){
  const x=p.getX(i),hard=ramp(x,CORNER,FREE);if(!hard||v<=0||v>=1)continue
  const want=v+((v>.5?1:0)-v)*hard
  // The rest of the weight stays with whom it was, skull and nostril.
  for(let k=0;k<4;k++){const b=j.getComponent(i,k),old=w.getComponent(i,k);if(!old)continue;w.setComponent(i,k,b===jaw?old/v*want:old/(1-v)*(1-want))}
 }
 void skull
 w.needsUpdate=true
 const cut={line};cuts.set(w,cut);return cut
}
let inside:T.BufferGeometry|undefined
function build(line:[number,number,number][],bones:{jaw:number,skull:number}){
 const pos:number[]=[],col:number[]=[],idx:number[]=[],si:number[]=[],sw:number[]=[],slack:number[]=[]
 // The plane of the mouth: t runs ahead and down between the lips, n up and ahead from it.
 const first=line[0],end=line[line.length-1],t=new T.Vector3(end[0]-first[0],end[1]-first[1],0).normalize(),n=new T.Vector3(-t.y,t.x,0)
 const on=(x:number)=>{let i=1;while(i<line.length-1&&line[i][0]<x)i++;const [a,b]=[line[i-1],line[i]],k=(x-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*clip(k)] as const}
 const put=(x:number,y:number,z:number,c:readonly number[],shade:number,jaw:number,hangs=0)=>{
  pos.push(x,y,z);slack.push(hangs);col.push(c[0]*shade,c[1]*shade,c[2]*shade);si.push(bones.jaw,bones.skull,0,0);sw.push(jaw,1-jaw,0,0);return pos.length/3-1
 }
 const gum=[.165,.066,.050],palate=[.190,.100,.080],tongue=[.225,.088,.072],lip=[.064,.033,.027]
 const own=(x:number,low:boolean)=>{const h=.5+.5*Math.max(ramp(x,CORNER,FREE),ramp(x,1.302,1.275));return low?h:1-h}
 const back=1.225,front=end[0]-.0035
 // Palate and floor, a sheet each, from lip to lip and shut at the back.
 for(const low of [false,true]){
  const nx=26,nz=14,at=pos.length/3
  for(let i=0;i<=nx;i++)for(let k=0;k<=nz;k++){
   const x=back+(front-back)*i/nx,s=2*k/nz-1,[y,z]=on(x),shut=ramp(x,back,back+.05),edge=1-Math.abs(s)**3
   const half=x<CORNER?Math.min(z,.052+.017*ramp(x,1.285,CORNER)):z,h=(low?-(.0095+.0105*ramp(x,1.345,1.300)):.024)*edge*shut*ramp(front-x,-.004,.022)
   // Dark at the back: little light finds its way in between the cheeks.
   const shade=(.10+.90*ramp(x,1.27,1.375))*(.35+.65*(1-edge*.8)),rim=Math.max(ramp(Math.abs(s),.80,.93),ramp(x,front-.013,front-.005)),flesh=low||Math.abs(s)>.72?gum:palate,c=flesh.map((v,q)=>v+(lip[q]-v)*rim)
   put(x+n.x*h,y+n.y*h,half*s*.955,c,shade*(low?.8:1)*(low?1:1-.16*Math.max(0,Math.sin(x*900))*edge),own(x,low),low?rim:-rim)
  }
  for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const a=at+i*(nz+1)+k,b=a+nz+1;if(low)idx.push(a,b,a+1,b,b+1,a+1);else idx.push(a,a+1,b,b,a+1,b+1)}
  // The inner side of the lip goes on behind the skin, all the way round: with the lip
  // hanging or the jaw open there was a slit between the two, and the ground shone through.
  const round=[...Array.from({length:nx+1},(_,i)=>[i,0]),...Array.from({length:nz-1},(_,k)=>[nx,k+1]),...Array.from({length:nx+1},(_,i)=>[nx-i,nz])],skirt=pos.length/3,way=low?-1:1
  for(const [i,k] of round){const q=3*(at+i*(nz+1)+k),x=pos[q],out=k===0||k===nz?1:.6;const ahead=i===nx?.0035:0,down=i===nx?.0010:.011*out;put(x+n.x*down*way+t.x*ahead,pos[q+1]+n.y*down*way+t.y*ahead,pos[q+2]*.97,lip,.45,own(x,low),low?1:-1)}
  for(let j=1;j<round.length;j++){const a=at+round[j-1][0]*(nz+1)+round[j-1][1],b=at+round[j][0]*(nz+1)+round[j][1],c=skirt+j-1;idx.push(a,b,c,b,c+1,c)}
 }
 // Six front teeth above and six below, in a bow, side by side like the staves of a barrel:
 // flat in front with a shallow furrow down the face, narrower and stained at the gum, worn
 // straight across where the rows meet, no two of one length. The outer ones are the smaller.
 const wide_=[.0040,.0047,.0051,.0051,.0047,.0040],stain=[.150,.082,.036],table=[.37,.29,.175],ivory=[.50,.425,.300]
 for(const low of [false,true])for(let i=0;i<6;i++){
  const R=.0258,odd=(k:number)=>Math.sin(i*k*7.3+(low?2.6:.4))
  let run=-wide_.reduce((s,v)=>s+v,0);for(let k=0;k<i;k++)run+=2*wide_[k];run+=wide_[i]
  const a=run/R*.96+.012*odd(3.1),cx=front-.037+R*Math.cos(a),cz=R*Math.sin(a)*1.05,[y]=on(cx),sign=low?-1:1
  const along=new T.Vector3(t.x*Math.cos(a),t.y*Math.cos(a),Math.sin(a)),across=new T.Vector3(-t.x*Math.sin(a),-t.y*Math.sin(a),Math.cos(a)),at=pos.length/3,steps=[0,.20,.38,.68,1],rings=4,sides=12
  // Two rings more at the biting edge: they close the crown without rounding its rim.
  for(let r=0;r<=rings+2;r++){
   const f=steps[Math.min(rings,r)],worn=r>rings,h=sign*(.0190*(1-f)+(worn&&r===rings+2?.0007:0))+(low?.0010:.0018)-sign*.0004*odd(5.7)*f
   const half=wide_[i]*(.93+.09*ramp(f,.05,.60))*(r===rings+2?.30:1),deep=.0046*(1-.12*f)*(r===rings+2?.30:1),ahead=.0024*Math.sin(f*1.9)+.0003*odd(1.9)
   for(let k=0;k<sides;k++){
    const q=k/sides*2*Math.PI,cu=Math.cos(q),su=Math.sin(q),pw=(v:number,e:number)=>Math.sign(v)*Math.abs(v)**e,u=pw(cu,.30)*half,face=su>0?1:0
    const v=pw(su,.40)*deep*(face?1-.10*cu**2:1)-face*.00035*Math.exp(-((cu/.20)**2))*(1-.5*f)+ahead
    // Staves of a barrel: wider in front than behind, or the row has gaps where it is seen.
    const u_=u*(1+Math.max(-.12,v/R));
    // The gum comes down between two teeth in a point.
    const line_=.23+.13*cu*cu,root=1-ramp(f,line_-.07,line_+.02)
    const old=clip(.92*(1-ramp(f,line_,line_+.34))+.42*Math.exp(-((cu/.16)**2))*(1-f*.8)+.62*ramp(Math.abs(cu),.80,.99)+.10*odd(2.3)),tooth=ivory.map((e,c)=>e+(stain[c]-e)*old*.74)
    const shade=(low?.86:.95)*(su<-.3?.72:1)*(1-(worn?.12:.42)*ramp(Math.abs(cu),.90,1.)*(1-root))*(.95+.05*odd(4.1)),c=worn?table.map(v=>v*(r===rings+2?.72:1.1)):tooth
    put(cx+across.x*u_+along.x*v+n.x*h,y+across.y*u_+along.y*v+n.y*h,cz+across.z*u_+along.z*v,c.map((e,q)=>e+(gum[q]-e)*(worn?0:root)),shade,low?1:0)
   }
  }
  const last=rings+2
  for(let r=0;r<last;r++)if(r!==rings)for(let k=0;k<sides;k++){const a_=at+r*sides+k,b=at+r*sides+(k+1)%sides;if(low)idx.push(a_,b,a_+sides,b,b+sides,a_+sides);else idx.push(a_,a_+sides,b,b,a_+sides,b+sides)}
  for(let k=1;k<sides-1;k++){const a_=at+last*sides;if(low)idx.push(a_,a_+k,a_+k+1);else idx.push(a_,a_+k+1,a_+k)}
 }
 // The tongue, broad and flat, a groove along its middle, thick under the bit.
 {
  const nx=20,sides=14,at=pos.length/3
  for(let i=0;i<=nx;i++){
   const f=i/nx,x=1.232+(front-.022-1.232)*f,[y,z]=on(x),tip=Math.sqrt(clip((1-f)/.16)),wide=Math.min(.021,z*.60)*(i===nx?.05:tip),thick=(.0052+.0023*ramp(x,1.35,1.31))*(.35+.65*tip)
   for(let k=0;k<sides;k++){
    const q=k/sides*2*Math.PI,cu=Math.cos(q),su=Math.sin(q),h=-.0062-.0043*ramp(x,1.35,1.31)+thick*su-(su>0?.0022*Math.exp(-((cu/.22)**2)):0)
    put(x+n.x*h,y+n.y*h,wide*cu,tongue,(.12+.88*ramp(x,1.265,1.36))*(su>-.2?1:.4)*(.9+.1*Math.sin(i*2.1+k*1.7)),1)
   }
  }
  for(let i=0;i<nx;i++)for(let k=0;k<sides;k++){const a=at+i*sides+k,b=at+i*sides+(k+1)%sides;idx.push(a,b,a+sides,b,b+sides,a+sides)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setAttribute('hangs',new T.Float32BufferAttribute(slack,1));g.setIndex(idx);g.computeVertexNormals()
 return g
}
// Parts the lips of this horse and returns what lies behind them.
export function mouth(horse:T.SkinnedMesh,built=false){
 const g=horse.geometry,name=(n:string)=>horse.skeleton.bones.findIndex(b=>b.name===n),jaw=name('Jaw'),skull=name('Poll')
 if(jaw<0||skull<0||!g.index||!g.attributes.skinWeight)return
 const cut=part(g,jaw,skull);if(!cut)return
 inside??=build(cut.line,{jaw,skull})
 const m=new T.SkinnedMesh(inside,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide,envMapIntensity:.22}))
 // Wet, but between two lips there is no sky to be mirrored.
 ;(m.material as T.Material).onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularF90=.03;material.specularColor*=.16;')};(m.material as T.Material).customProgramCacheKey=()=>'mouth-4'
 // The lower lip hangs in a horse that rests (face-skin.ts), and its inner side goes with it.
 const film=filmOf(horse.material as T.Material);if(film)withFace(m.material as T.Material,film,jaw,built,'hangs')
 m.name='Mouth';m.bind(horse.skeleton,new T.Matrix4());m.frustumCulled=false;m.receiveShadow=true
 return m
}
