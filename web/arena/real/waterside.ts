// What stands at the edge of still water: rocks that were quarried and have lain there for forty years, sedge that hangs over the
// edge, reeds with last year's stalks between the green ones.
import * as T from 'three'
import type {Craft} from '../fences-craft'
import {M} from '../fences-craft'
import {noise} from '../isles-a-kit'
import {drift} from '../sward'
const {sin,cos,PI,min,sqrt}=Math
// A rock: a ball cut by a dozen planes, as frost and the bar split it, its edges worn. Half as wide as `r`, `h` above the ground, the rest in it.
export function rock(k:Craft,x:number,z:number,r:number,h:number,seed:number,tone=0x8b806c){
 const d=(i:number)=>{const v=sin(seed*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)},cuts:[number,number,number,number][]=[]
 for(let i=0;i<13;i++){const y=1-2*(i+.5)/13,a=i*2.39996+d(i)*1.4,q=sqrt(1-y*y);cuts.push([q*cos(a),y,q*sin(a),.70+.30*d(i+20)])}
 cuts.push([.12*(d(41)-.5),1,.12*(d(42)-.5),.60+.15*d(43)])
 const turn=d(50)*2*PI,long=1.0+.55*d(51),stone=M('stone',tone,{rough:.95,wear:.9,size:1.5})
 k.skin(stone,k.low?10:30,k.low?6:18,(u,v)=>{const a=-2*PI*u,e=-.5*PI+PI*(.18+.82*v),X=cos(e)*cos(a),Y=sin(e),Z=cos(e)*sin(a);let R=1.12;for(const c of cuts){const t=c[0]*X+c[1]*Y+c[2]*Z;if(t>.05)R=min(R,c[3]/t)}
  R*=1+.085*(noise(X*2.6+seed,Y*2.6,Z*2.6)-.5)+.045*(noise(X*7+seed,Y*9,Z*7)-.5)
  const px=X*R*r*long,pz=Z*R*r/long**.4;return [x+px*cos(turn)-pz*sin(turn),h*.30+Y*R*h*.92,z+px*sin(turn)+pz*cos(turn)]},{t:.004,back:false,scale:[5*r,2.6*r],shade:(u,v)=>.50+.50*min(1,v*2.1)+.10*sin(u*19+seed)})
}
let leaf:T.MeshLambertMaterial|undefined
// kind: the grass that nobody cuts along the edge; reeds; the broad arching leaves of sedge. `n`: how many tufts. `at` gives the i-th place, or nothing.
export type Tuft={x:number,z:number,y?:number,s?:number,yaw?:number}
export function blades(root:T.Object3D,name:string,kind:'verge'|'reed'|'sedge',places:readonly Tuft[],r:()=>number,low:boolean){
 if(!places.length)return
 if(!leaf){leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Leaves at the water'})
  leaf.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};leaf.customProgramCacheKey=()=>'waterside'}
 const w=kind==='reed'?{n:15,l:[.75,1.45],wide:.0085,bend:.55,start:1.30,spread:.13,tone:[.120,.200,.040]}:kind==='sedge'?{n:26,l:[.45,.80],wide:.0055,bend:1.7,start:1.25,spread:.09,tone:[.150,.235,.045]}:{n:18,l:[.10,.26],wide:.0030,bend:1.9,start:1.1,spread:.08,tone:[.205,.290,.062]}
 const all=new T.Group();all.name=name;root.add(all)
 for(let q=0;q<3;q++){
  const p:number[]=[],n:number[]=[],c:number[]=[],index:number[]=[],segments=low?3:kind==='verge'?3:6,many=low?Math.ceil(w.n*.5):w.n
  for(let i=0;i<many;i++){
   const a=r()*2*PI,o_=w.spread*sqrt(r()),b=r()*2*PI,l=w.l[0]!+(w.l[1]!-w.l[0]!)*r(),wide=w.wide*(.7+.6*r())*(low?1.5:1),dry=r()<(kind==='reed'?.20:.12),k=.72+.56*r(),start=w.start+.25*r(),bend=w.bend*(.45+1.1*r());let x=o_*cos(b),y=-.03,z=o_*sin(b)
   for(let j=0;j<=segments;j++){const u=j/segments,o=p.length/3,h=wide*(j===segments?.10:u<.25?.75+u:1-.62*(u-.25)**1.6),f=(.34+.66*min(1,u*2.4))*k,[R,G,B]=dry?[.30,.235,.115]:w.tone as [number,number,number]
    p.push(x-h*sin(a),y,z+h*cos(a),x+h*sin(a),y,z-h*cos(a));for(let e=0;e<2;e++){n.push(.42*cos(a),.86,.42*sin(a));c.push(R!*f*(1+.35*u),G!*f*(1+.18*u),B!*f)}
    if(j<segments)index.push(o,o+1,o+2,o+2,o+1,o+3)
    const t=start-bend*u**1.5,step=l/segments;x+=step*cos(t)*cos(a);z+=step*cos(t)*sin(a);y+=step*sin(t)}}
  // The brown clubs of last summer on their stalks, two in a tuft.
  if(kind==='reed'&&!low)for(let i=0;i<2;i++){const a=r()*2*PI,x=.08*cos(a),z=.08*sin(a),h=1.15+.35*r(),tip=.05*(r()-.5)
   for(const [y0,y1,R,col] of [[0,h,.0032,[.20,.17,.08]],[h-.02,h+.13,.011,[.060,.030,.014]],[h+.13,h+.21,.0022,[.19,.14,.07]]] as [number,number,number,number[]][])for(let e=0;e<5;e++){const o=p.length/3;for(const [t,Y] of [[e,y0],[e+1,y0],[e,y1],[e+1,y1]] as const){const g=t*2*PI/5,s=Y/h;p.push(x+tip*s+R*cos(g),Y,z+tip*s+R*sin(g));n.push(cos(g),.35,sin(g));c.push(col[0]!,col[1]!,col[2]!)}index.push(o,o+1,o+2,o+2,o+1,o+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index)
  const list=places.filter((_,i)=>i%3===q);if(!list.length)continue
  const e=new T.InstancedMesh(g,leaf,list.length),m=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),t=new T.Color()
  list.forEach((v,i)=>{const s=(v.s??1)*(.78+.44*r()),lush=.72+.56*drift(v.x*1.3+4,v.z*1.3);e.setMatrixAt(i,m.compose(new T.Vector3(v.x,v.y??0,v.z),turn.setFromAxisAngle(up,v.yaw===undefined?r()*2*PI:v.yaw+(r()-.5)),new T.Vector3(s,s*(.85+.3*r()),s)));e.setColorAt(i,t.setRGB(lush*(.92+.2*r()),lush,lush*.95))})
  e.receiveShadow=true;e.castShadow=kind!=='verge'&&!low;e.computeBoundingSphere();all.add(e)}
}
// Along a closed line of corners, as a gardener's eye would round it: n points on a soft curve through them.
export function rounded(p:readonly (readonly [number,number])[],n:number):[number,number][]{
 const N=p.length,at=(i:number)=>p[(i%N+N)%N]!,out:[number,number][]=[];for(let j=0;j<n;j++){const u=j*N/n,i=Math.floor(u),t=u-i,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],f=(k:0|1)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);out.push([f(0),f(1)])}return out
}

