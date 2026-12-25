// Trees without leaves. From December to March the oaks round the ring and the edge of
// the wood are wood and nothing else: heavy limbs that have gone where the light was,
// and a haze of twigs. Those near the ring are built, the edge of the wood is a row of
// drawings of the same trees, three deep, so that the mist can stand between them.
import * as T from 'three'
import {V,clip,mix,rand} from '../mesh'
const {PI,sin,cos,min,max,hypot,floor}=Math
export type Tree={name:string,x:number,z:number,h:number,w:number,yaw:number}

type Limb={p:T.Vector3[],r:number[],level:number}
type Grown={limbs:Limb[],ends:{at:T.Vector3,way:T.Vector3,level:number}[],top:number,wide:number}
// One tree, about fifteen metres high. An oak in the open forks low and goes wide, one
// that grew in the wood has a long stem and holds what it has against the sky.
function grow(seed:number,open:boolean,fine:number):Grown{
 const q=rand(seed*977+31),limbs:Limb[]=[],ends:Grown['ends']=[],any=()=>V(q()-.5,q()-.5,q()-.5)
 const limb=(from:T.Vector3,way:T.Vector3,l:number,r:number,level:number)=>{
  const n=level===0?6:level===1?6:level===2?5:3,p=[from.clone()],R=[r],d=way.clone().normalize(),bend=any().multiplyScalar(level?.55:.16),k=l/n
  for(let i=1;i<=n;i++){
   // Limbs sag under their own weight and turn up again at the end.
   const t=i/n;d.addScaledVector(any(),level?.42:.10).addScaledVector(bend,.32).add(V(0,level===0?.06:level===1?(t<.5?-.10:.17):.10,0)).normalize()
   p.push(p[i-1].clone().addScaledVector(d,k*(.8+.4*q())));R.push(r*mix(1,level===0?.62:.36,t))
  }
  limbs.push({p,r:R,level})
  if(level>=fine){ends.push({at:p[n],way:d.clone(),level});return}
  if(level>=2)ends.push({at:p[n-1],way:d.clone(),level})
  const kids=level===0?(open?7:6):level===1?6:level===2?5:3,first=level===0?(open?.46:.62):.24
  for(let i=0;i<kids;i++){
   const t=level===0?(i<2?1:first+(1-first)*(i-1)/(kids-1)+.05*(q()-.5)):first+(1-first)*(i+.35*q())/(kids-.6),j=min(n-1,floor(t*n)),at=p[j].clone().lerp(p[j+1],clip(t*n-j)),along=p[j+1].clone().sub(p[j]).normalize()
   const a=i*2.4+q()*1.5+seed,side=V(cos(a),0,sin(a)).addScaledVector(along,-V(cos(a),0,sin(a)).dot(along)).normalize(),wide=level===0?(open?1.05:.62)+.35*q():.75+.55*q()
   limb(at,along.multiplyScalar(cos(wide)).addScaledVector(side,sin(wide)),l*(level===0?(open?1.12:.68)*(1.12-.36*t):.60*(1.18-.5*t))*(.72+.5*q()),R[j]*(level===0?.56:.55)*(.75+.35*q()),level+1)
  }
 }
 limb(V(),V(.05*(q()-.5),1,.05*(q()-.5)),open?6.2:9.5,open?.46:.30,0)
 let top=0,wide=0;for(const m of limbs)for(const a of m.p){top=max(top,a.y);wide=max(wide,hypot(a.x,a.z))}
 return {limbs,ends,top:top+.8,wide:wide+.6}
}

// --- the drawings ------------------------------------------------------------------------------
const canvas=(w:number,h:number,paint:(x:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d')!;paint(x);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;return t}
// Two sprays of twigs side by side, the second one still holds its leaves.
const sprays=(n:number)=>canvas(2*n,n,x=>{
 const q=rand(4021);x.lineCap='round'
 for(const leaves of [false,true]){
  const go=(px:number,py:number,a:number,l:number,w:number,level:number)=>{
   const s=4;let u=px,v=py,b=a
   for(let i=0;i<s;i++){const e=u+cos(b)*l/s,f=v-sin(b)*l/s,g=66+26*q();x.strokeStyle=`rgb(${g+8},${g},${g-9})`;x.lineWidth=max(1.0*n/512,w*(1-.5*i/s));x.beginPath();x.moveTo(u,v);x.lineTo(e,f);x.stroke();u=e;v=f;b+=(q()-.5)*.36+.05*(PI/2-b)
    if(level<3)for(let k=0;k<(level<1?2:1);k++)if(q()<.82)go(u,v,b+(q()<.5?-1:1)*(.45+.55*q()),l*(.42+.22*q()),w*.55,level+1)
    if(leaves&&level>1&&q()<.55){x.fillStyle=['#7a5733','#8b6540','#67482b','#94744c'][floor(q()*4)];x.beginPath();x.ellipse(u+4*(q()-.5),v+5*q(),n*(.007+.006*q()),n*(.004+.003*q()),q()*3,0,2*PI);x.fill()}
   }
  }
  const o=leaves?n:0;x.save();x.beginPath();x.rect(o+2,2,n-4,n-4);x.clip();for(let i=0;i<3;i++)go(o+n*(.5+.03*(i-1)),n*.99,PI/2+(i-1)*.42+.1*(q()-.5),n*(.66-.10*Math.abs(i-1)),n*.0085,0);x.restore()
 }
})
const kinds=5
// Whole trees as they stand against a white sky, one beside the other.
const edge=(cell:number)=>canvas(cell*kinds,cell*1.25,x=>{
 const H=cell*1.25;x.lineCap='round'
 for(let k=0;k<kinds;k++){
  const g=grow(300+k*7,k===3,3),q=rand(88+k),s=min(H*.97/g.top,cell*.485/g.wide),X=(p:T.Vector3)=>cell*(k+.5)+p.x*s,Y=(p:T.Vector3)=>H*.995-p.y*s
  x.save();x.beginPath();x.rect(cell*k+1,0,cell-2,H);x.clip()
  for(const m of g.limbs)for(let i=1;i<m.p.length;i++){const tone=58+20*q();x.strokeStyle=`rgb(${tone+6},${tone+1},${tone-5})`;x.lineWidth=max(.7*cell/512,2*s*m.r[i-1]);x.beginPath();x.moveTo(X(m.p[i-1]),Y(m.p[i-1]));x.lineTo(X(m.p[i]),Y(m.p[i]));x.stroke()}
  // The haze at the ends, thinner than a pixel and many.
  x.lineWidth=.6*cell/512
  for(const e of g.ends)for(let i=0;i<9;i++){const a=Math.atan2(e.way.y,e.way.x)+(q()-.5)*1.9,l=s*(.5+1.0*q()),b=a+(q()-.5)*.7;x.strokeStyle=`rgba(82,75,67,${.40+.35*q()})`;x.beginPath();x.moveTo(X(e.at)+3*(q()-.5),Y(e.at)+3*(q()-.5));x.quadraticCurveTo(X(e.at)+cos(a)*l*.5,Y(e.at)-sin(a)*l*.5,X(e.at)+cos(b)*l,Y(e.at)-sin(b)*l);x.stroke()}
  x.restore()
 }
})

// --- in the ring's neighbourhood ----------------------------------------------------------------
const bark=()=>{
 const m=new T.MeshLambertMaterial({vertexColors:true})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 bark_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbark_=position;')
  s.fragmentShader=`varying vec3 bark_;float bh_(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   float bn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bh_(i),bh_(i+vec3(1,0,0)),f.x),mix(bh_(i+vec3(0,1,0)),bh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh_(i+vec3(0,0,1)),bh_(i+vec3(1,0,1)),f.x),mix(bh_(i+vec3(0,1,1)),bh_(i+1.),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float far_=smoothstep(.05,.004,length(fwidth(bark_))),rib=bn_(bark_*vec3(19.,2.6,19.))*.6+bn_(bark_*vec3(43.,8.,43.))*.4;diffuseColor.rgb*=mix(1.,.45+1.15*rib,far_*.9)*(.80+.45*bn_(bark_*1.3));}`)
 }
 m.customProgramCacheKey=()=>'home-bark';return m
}
// Thinner than a pixel from here, so they are laid over the sky as a haze and not cut out of it.
const twig=(map:T.Texture)=>new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,alphaTest:.02,vertexColors:true})
export function bareTrees(root:T.Object3D,ground:(x:number,z:number)=>number,trees:readonly Tree[],low:boolean,rime:number){
 const p:number[]=[],n:number[]=[],c:number[]=[],i:number[]=[],P:number[]=[],N:number[]=[],U:number[]=[],C:number[]=[],I:number[]=[]
 const forms=[0,1,2].map(k=>grow(11+k*5,true,3)),a=V(),b=V(),side=V(),up=V(),out=V()
 trees.forEach((t,number)=>{
  const g=forms[number%3],q=rand(700+number*13),yaw=t.yaw+number,cy=cos(yaw),sy=sin(yaw),kx=t.w*1.12/g.wide,ky=t.h/g.top,y0=ground(t.x,t.z)-.12,leaves=number===4,away=hypot(max(0,Math.abs(t.x)-45),max(0,Math.abs(t.z)-60)),near=!low&&away<34
  const put=(v:T.Vector3,o:T.Vector3)=>o.set(t.x+(v.x*cy+v.z*sy)*kx,y0+v.y*ky,t.z+(v.z*cy-v.x*sy)*kx)
  for(const m of g.limbs){
   if(m.level>(near?3:low?1:2))continue
   const s=[near?9:6,near?6:4,4,3][m.level],o=p.length/3
   m.p.forEach((v,j)=>{
    put(v,a);put(m.p[min(m.p.length-1,j+1)],b);if(j===m.p.length-1){b.copy(a);put(m.p[j-1],up);b.add(a).sub(up)}up.copy(b).sub(a).normalize();side.set(up.z+.01,.02,-up.x+.013).cross(up).normalize();out.crossVectors(up,side).normalize()
    // The foot is wider than the stem, and moss sits on the side of the weather.
    const r=max(.011,m.r[j]*kx*(m.level===0&&j===0?1.55:1))
    for(let e=0;e<s;e++){const w=2*PI*e/s,x=cos(w)*side.x+sin(w)*out.x,y=cos(w)*side.y+sin(w)*out.y,z=cos(w)*side.z+sin(w)*out.z,wet=clip(-.6*x+.6*z+.25)*clip(1.3-a.y/7)*(m.level<2?1:.3),top=rime*clip(y)*.5;p.push(a.x+x*r,a.y+y*r,a.z+z*r);n.push(x,y,z);const v=.042+.015*q();c.push(mix(v*1.10,.050,wet*.8)+top*.30,mix(v,.062,wet*.8)+top*.32,mix(v*.86,.026,wet*.8)+top*.34)}
    if(j)for(let e=0;e<s;e++){const u=o+(j-1)*s+e,v=o+(j-1)*s+(e+1)%s;i.push(u,v,u+s,v,v+s,u+s)}
   })
  }
  for(const e of g.ends){
   if(!near&&q()<.15)continue
   for(let k=0;k<(near&&e.level>2?2:1);k++){
    put(e.at,a);const l=(e.level>2?1.55:2.0)*(.75+.6*q())*(near?1:low?1.45:1.25)*kx;up.set(e.way.x*cy+e.way.z*sy,e.way.y+.12,e.way.z*cy-e.way.x*sy).normalize();const w=q()*PI*2;side.set(cos(w),.3*(q()-.5),sin(w)).addScaledVector(up,-side.dot(up)).cross(up).normalize();a.addScaledVector(up,-.22*l)
    const o=P.length/3,leaf=leaves&&q()<.34?.5:0,v=.55+.35*q()+rime*.9
    for(const [x,y] of [[-.5,0],[.5,0],[-.5,1],[.5,1]]){P.push(a.x+side.x*x*l+up.x*y*l,a.y+side.y*x*l+up.y*y*l,a.z+side.z*x*l+up.z*y*l);N.push(0,1,0);U.push(leaf+.004+.492*(x+.5),y*.985+.005);C.push(v,v,v)}
    I.push(o,o+1,o+2,o+1,o+3,o+2)
   }
  }
 })
 const made=(p:number[],n:number[],c:number[],i:number[],m:T.Material,name:string,uv?:number[],cast=true)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(i);const o=new T.Mesh(g,m);o.name=name;o.castShadow=cast;root.add(o)}
 made(p,n,c,i,bark(),'Bare oaks');made(P,N,C,I,twig(sprays(512)),'Twigs of the oaks',U,false)
}
// The edge of the wood on the side where the photograph has it: from the lorry round
// behind the gate to the back of the barn. `spruces` are those that stay dark all year.
const places=()=>{
 const q=rand(5150),bare:{x:number,z:number,h:number,k:number,row:number}[]=[],dark:Tree[]=[]
 for(const [row,away,n] of [[2,66,46],[1,43,40],[0,26,27]] as const)for(let j=0;j<n;j++){
  // They stand in clumps, and the lane goes out between two of them.
  const t=(j+.5+.9*(q()-.5))/n,a=(-4+206*(t+.018*sin(t*31+row*2)))*PI/180,c=cos(a),s=sin(a),far=away*(1+.34*(q()-.5)+.16*sin(a*5+row)),R=min((52+far)/max(.001,Math.abs(c)),(68+far)/max(.001,Math.abs(s)),hypot(52,68)*.88+far),x=R*c,z=R*s,lane=Math.abs(a*180/PI-143)
  if(lane<(row?3.6:7)||row===0&&q()<.18||hypot(x-58,z-76)<9||hypot(x-22,z-84)<8||hypot(x+68,z-62)<9)continue
  const wood=sin(a*3.1+1.2)+.5*sin(a*7.3)
  if(wood>.70-.14*row&&q()<.74)dark.push({name:['spruce0','spruce1','spruce2'][floor(q()*3)],x,z,h:17+10*q()+row*2,w:3.4+1.3*q(),yaw:q()*6.3})
  else bare.push({x,z,h:16+7.5*q()+row*3,k:floor(q()*kinds),row})
 }
 return {bare,dark}
}
let known:ReturnType<typeof places>|undefined
export const spruces=()=>(known??=places()).dark
export function edgeOfWood(root:T.Object3D,ground:(x:number,z:number)=>number,low:boolean){
 const {bare}=known??=places(),p:number[]=[],u:number[]=[],c:number[]=[],n:number[]=[],i:number[]=[],q=rand(12)
 for(const t of bare){
  const l=hypot(t.x,t.z),sx=-t.z/l,sz=t.x/l,w=t.h*.40*(.85+.35*q()),y=ground(clip(t.x,-120,120),clip(t.z,-120,120))-.25,o=p.length/3,flip=q()<.5?-1:1,v=(.26+.20*q())*(1+.16*t.row)
  for(const [a,b] of [[-1,0],[1,0],[-1,1],[1,1]]){p.push(t.x+sx*a*w*flip,y+b*t.h,t.z+sz*a*w*flip);u.push((t.k+.5+.497*a)/kinds,b*.996);c.push(v,v*.98,v*.95);n.push(0,1,0)}
  i.push(o,o+1,o+2,o+1,o+3,o+2)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(i)
 // The far row comes first in the list, so that each lies over the one behind it.
 const m=new T.MeshLambertMaterial({map:edge(low?320:640),transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true}),o=new T.Mesh(g,m);o.name='Edge of the wood in winter';o.renderOrder=-10;o.frustumCulled=false;root.add(o)
}
