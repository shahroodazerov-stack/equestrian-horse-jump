// Jumps for open country: logs in their bark, dry stone, weathered timber
// and fir tops packed upright. Every surface is photographed; the outline
// stays inside the height and spread that the judges measure.
import * as T from 'three'
import {groundAt as built,terrain,type Course,type Gate} from '../content/courses'
import {trails} from '../content/country'
import {rand,clip,mesh} from './mesh'
import {scan} from './ground-scan'
import {sow} from './flora'
import {edgeOf,fall} from './nature/ground-steps'
const {sin,cos,PI,abs,hypot}=Math

const names=['bark','stone','timber','slab','ends'] as const
type Skin=typeof names[number]|'earth'
const sheets=new Map<string,T.Texture>()
let heights:{data:Uint8ClampedArray,size:number}|undefined,waiting:Promise<void>|undefined
export const loadCountry=()=>waiting??=Promise.all(names.flatMap(n=>n==='ends'?[n]:[n,n+'-n']).map(async name=>{
 const t=await new T.TextureLoader().loadAsync('./country/'+name+'.webp')
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 if(!name.endsWith('-n'))t.colorSpace=T.SRGBColorSpace
 sheets.set(name,t)
 if(name==='stone-n'){
  // The height of each stone also moves the wall itself.
  const size=256,c=document.createElement('canvas');c.width=c.height=size
  const x=c.getContext('2d',{willReadFrequently:true})!;x.drawImage(t.image as HTMLImageElement,0,0,size,size)
  heights={data:x.getImageData(0,0,size,size).data,size}
 }
})).then(()=>{},e=>{waiting=undefined;throw e})

export type Skins=Record<Skin,T.MeshStandardMaterial>
export function skins():Skins{
 const make=(name:Skin,rough:number,depth:number)=>{
  const map=name==='earth'?scan('trail'):sheets.get(name),relief=name==='earth'?scan('trail-n'):sheets.get(name+'-n')
  const m=new T.MeshStandardMaterial({name:'Country '+name,map,normalMap:relief??null,roughness:rough,vertexColors:true,side:T.DoubleSide})
  if(relief)m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
    vec3 relief=texture2D(normalMap,vNormalMapUv).xyz;vec2 slope=(relief.xy*2.-1.)*${depth.toFixed(2)};
    normal=normalize(tbn*vec3(slope,1.));
   `).replace('#include <aomap_fragment>',`
    float cavity=smoothstep(.02,.75,texture2D(normalMap,vNormalMapUv).z);
    reflectedLight.directDiffuse*=mix(.68,1.,cavity);reflectedLight.indirectDiffuse*=mix(.40,1.,cavity);reflectedLight.indirectSpecular*=cavity;
   `).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.6;')
   m.customProgramCacheKey=()=>'country-'+depth
  }
  m.customProgramCacheKey=()=>'country-'+(relief?depth:0)
  return m
 }
 return {bark:make('bark',.93,1.5),stone:make('stone',.94,1.5),timber:make('timber',.86,1.4),slab:make('slab',.92,1.2),ends:make('ends',.9,1),earth:make('earth',.96,1.6)}
}
export function groundAt(g:Gate,x:number,z:number,c?:Course){
 const u=g.p[0]+x*g.d[1]-z*g.d[0],v=g.p[1]-x*g.d[0]-z*g.d[1]
 return c?built(c,u,v)-built(c,...g.p):terrain(u,v)-terrain(...g.p)
}
// A fence is handed over without its course. Only a course with steps is asked for: there the ground is not the meadow.
const homes=new WeakMap<Gate,Course|null>()
export function homeOf(g:Gate){
 let c=homes.get(g);if(c===undefined)homes.set(g,c=trails.find(t=>t.steps&&t.g.some(q=>q.p[0]===g.p[0]&&q.p[1]===g.p[1]&&q.k===g.k))??null)
 return c??undefined
}

class Sheet{
 pos:number[]=[];uv:number[]=[];rgb:number[]=[];index:number[]=[]
 point(x:number,y:number,z:number,u:number,v:number,l:number,warm=1){
  this.pos.push(x,y,z);this.uv.push(u,v);this.rgb.push(l*warm,l,l/warm);return this.pos.length/3-1
 }
 // Rows of points joined into one smooth surface.
 grid(rows:number,cols:number,at:(i:number,j:number)=>[number,number,number,number,number,number,number?]){
  const n=this.pos.length/3
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)this.point(...at(i,j))
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const a=n+i*(cols+1)+j,b=a+cols+1
   this.index.push(a,b,b+1,a,b+1,a+1)
  }
 }
 geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
  g.setIndex(this.index);g.computeVertexNormals();return g
 }
}
const bump=(s:number,a:number,b:number)=>.5*sin(3.1*a+s)*cos(2.3*b-s*1.7)+.3*sin(7.7*a-2.1*b+s*2.3)+.2*sin(5.3*b+11*a+s)
// What stands near the ground is stained by it.
const soiled=(y:number)=>.62+.38*clip((y+.02)/.30)

// A stone with its corners knocked off.
function rock(at:(x:number,z:number)=>number,r:()=>number,low:boolean,s:Sheet,x:number,y:number,z:number,a:number,b:number,c:number,yaw:number,light:number,sharp=6){
 const n=low?2:4,seed=r()*60,U=r(),V=r(),cy=cos(yaw),sy=sin(yaw),warm=1+.05*(r()-.35)
 for(let side=0;side<6;side++)s.grid(n,n,(i,j)=>{
  const p=2*i/n-1,q=2*j/n-1,sign=side%2?1:-1,axis=side>>1,v=axis===0?[sign,p*sign,q]:axis===1?[q,sign,p*sign]:[p*sign,q,sign]
  const f=1/Math.pow(v.reduce((t,o)=>t+Math.pow(abs(o),sharp),0),1/sharp)*(1+.055*bump(seed,v[0]*1.3+v[2],v[1]*1.7-v[2]))
  const X=v[0]*f*a,Y=v[1]*f*b,Z=v[2]*f*c,tu=axis===0?Z:X,tv=axis===1?Z:Y
  return [x+X*cy-Z*sy,y+Y,z+X*sy+Z*cy,U+tu/.9,V+tv/.9,light*(.9+.1*v[1]*f)*soiled(y+Y-at(x,z)),warm]
 })
}
export function countryJump(node:T.Group,g:Gate,low:boolean,skin:Skins){
 const {h,l,k}=g,w=g.w/2,r=rand(33179*g.num+g.alt*1709),c=homeOf(g),at=(x:number,z:number)=>groundAt(g,x,z,c),edge=edgeOf(c,g)
 // A fence on a bank stands on the bank. Whoever set the group down may know only the meadow under it.
 if(c){const lift=built(c,...g.p)-node.position.y;if(Math.abs(lift)>.02){const on=new T.Group();on.position.y=lift;node.add(on);node.updateWorldMatrix(true,true);node=on}}
 const parts={bark:new Sheet,stone:new Sheet,timber:new Sheet,slab:new Sheet,ends:new Sheet,earth:new Sheet}
 // A log or stake between two points, never quite round or straight.
 function log(s:Sheet,a:T.Vector3,b:T.Vector3,radius:number,taper:number,tile:number,light=1,wander=.012,cap=true){
  const n=low?8:Math.max(6,Math.round(a.distanceTo(b)*5)),m=low?9:16,seed=r()*40,U=r(),V=r(),long=a.distanceTo(b)
  const t=b.clone().sub(a).normalize(),e=new T.Vector3(0,abs(t.y)>.8?0:1,abs(t.y)>.8?1:0).cross(t).normalize(),f=t.clone().cross(e)
  const turns=Math.max(1,Math.round(2*PI*radius/tile))
  const place=(q:number,c:number,k=1)=>{
   const R=(radius*(1-taper*q)*(1+.055*bump(seed,q*long*.9,cos(c)*1.3)+.03*sin(2*c+seed)))*k
   const p=a.clone().lerp(b,q).addScaledVector(e,R*cos(c)+wander*sin(q*3.4+seed)).addScaledVector(f,R*sin(c)+wander*.8*sin(q*5.1-seed));return p
  }
  s.grid(n,m,(i,j)=>{
   const q=i/n,c=j/m*2*PI,p=place(q,c)
   // The underside of each log sits in the shadow of the next.
   const shade=light*(.88+.2*bump(seed+4,q*long*.6,j/m*4))*soiled(p.y-at(p.x,p.z))
   return [p.x,p.y,p.z,U+turns*j/m,V+q*long/tile,shade]
  })
  if(cap)for(const [q,sign] of [[0,-1],[1,1]]){
   const o=parts.ends,pick=Math.floor(r()*4),cu=.25+.5*(pick%2),cv=.25+.5*(pick>>1),c=a.clone().lerp(b,q).addScaledVector(e,wander*sin(q*3.4+seed)).addScaledVector(f,wander*.8*sin(q*5.1-seed)).addScaledVector(t,sign*.004),n0=o.point(c.x,c.y,c.z,cu,cv,light)
   for(let j=0;j<=m;j++){const p=place(q,j/m*2*PI,.985),d=j/m*2*PI;o.point(p.x,p.y,p.z,cu+.232*cos(d),cv+.232*sin(d),light*.9)}
   for(let j=0;j<m;j++)if(sign>0)o.index.push(n0,n0+1+j,n0+2+j);else o.index.push(n0,n0+2+j,n0+1+j)
  }
 }
 // A squared beam with worn arrises. Grain runs along its length.
 function beam(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,light=1,lift=0,ends=1){
  const n=low?3:12,s=parts.timber,seed=r()*30,U=r(),V=r(),c=Math.min(.022,(y1-y0)*.14),turn=.006*(r()-.5)
  const ring=[[z1-c,y0],[z1,y0+c],[z1,y1-c],[z1-c,y1],[z0+c,y1],[z0,y1-c],[z0,y0+c],[z0+c,y0],[z1-c,y0]]
  let v=0
  for(let j=0;j<8;j++){
   const [za,ya]=ring[j],[zb,yb]=ring[j+1],len=hypot(zb-za,yb-ya)
   s.grid(n,1,(i,e)=>{
    const q=i/n,x=x0+(x1-x0)*q,z=e?zb:za,y=e?yb:ya,wave=.0035*bump(seed,x*1.7,y+z)
    const Y=y+wave*(y>(y0+y1)/2?1:-1)+turn*(q-.5)+lift*q
    return [x,Y,z+wave*(z>(z0+z1)/2?1:-1),U+(v+e*len)/1.05,V+x/1.05,light*(.9+.16*bump(seed+2,x*.8,j))*soiled(Y-at(x,z)),1.03]
   })
   v+=len
  }
  for(const [x,sign] of [[x0,-1],[x1,1]] as const){
   const o=parts.ends,pick=Math.floor(r()*4),cu=.25+.5*(pick%2),cv=.25+.5*(pick>>1),n0=o.pos.length/3,Y=lift*Number(sign>0),big=Math.max(z1-z0,y1-y0)
   for(const [z,y] of ring.slice(0,8))o.point(x,y+Y,z,cu+.31*(z-(z0+z1)/2)/big,cv+.31*(y-(y0+y1)/2)/big,light*.72*ends)
   for(let j=1;j<7;j++)if(sign>0)o.index.push(n0,n0+j+1,n0+j);else o.index.push(n0,n0+j,n0+j+1)
  }
 }
 // The face of a step, as a builder makes it: sleepers or round logs laid one on the other, held by posts on
 // the low side, each course as long as the earth behind it needs, so that the ends step down with the bank.
 function revet(){
  const q=edge!,rise=q.h,dir=rise>0?1:-1,ze=-(k===7?0:l),half=q.w/2+fall(q),H=abs(rise),round=['heather','alps'].includes(c!.land!),tall=round?.27:.235,n=Math.max(2,Math.round((H+.10)/tall)),s=(H+.10)/n
  // z of the outer face on the low side, and how high the earth stands behind it at x.
  const out=rise>0?ze+.05:ze-.15-.05,low_=(x:number)=>at(x,rise>0?ze+.12:ze-.15-.12),top=(x:number)=>at(x,rise>0?ze-.2:ze+.03)
  // The courses lie level on the floor. Where the ground is dug out and rises at both ends, the lower ones are the shorter ones, on a bank the upper ones.
  const flat=q.w/2-.15,f0=low_(-flat),f1=low_(flat),floor=(x:number)=>f0+(f1-f0)*(x+flat)/(2*flat)
  for(let i=0;i<n;i++){
   const y0=-.10+i*s,need=y0+s*.72;let a=-half,b=half
   const bare=(x:number)=>low_(x)>floor(x)+y0+s*.62||top(x)-floor(x)<need-.02
   while(a<0&&bare(a))a+=.06;while(b>0&&bare(b))b-=.06
   a-=.10+.18*r();b+=.10+.18*r();if(b-a<.8)continue
   const last=i===n-1,joint=(i%2?.31:-.36)*half+.3*(r()-.5),lift=last?.025:0
   for(const [x0,x1] of (b-a>5.2&&!last||b-a>6.4)?[[a,joint-.006],[joint+.006,b]]:[[a,b]]){
    if(x1-x0<.4)continue
    const g0=floor(x0)+y0,g1=floor(x1)+y0,light=(.80+.30*r())*(i?1:.8)
    if(round)log(parts.bark,new T.Vector3(x0,g0+s/2+lift,out-dir*(s*.36)+.01*(r()-.5)),new T.Vector3(x1,g1+s/2+lift,out-dir*(s*.36)+.01*(r()-.5)),s*.525,.05,.98,light+.1,.009)
    else beam(x0,x1,g0+.004+lift,g0+s-(last?0:.006)+lift,Math.min(out,out-dir*.20),Math.max(out,out-dir*.20)+0,light*.92,g1-g0,.8)
   }
  }
  // Posts, driven in before the wall and cut off below its lip.
  const m=Math.max(3,Math.round(2*half/1.75))
  for(let i=0;i<=m;i++){
   const x=-half+.35+(2*half-.7)*i/m+.12*(r()-.5),h0=top(x)-low_(x);if(h0<.24)continue
   const z=out+dir*(round?.085:.060);log(round?parts.bark:parts.timber,new T.Vector3(x,low_(x)-.15,z),new T.Vector3(x+.02*(r()-.5),low_(x)+h0*(.86+.08*r()),z-dir*.02),round?.075:.066,.04,round?.6:1.05,.98,.004)
  }
  // Earth has crumbled along the foot, and grass hangs over the lip where no hoof has worn it off.
  const nx=low?14:46,run=2*half
  parts.earth.grid(nx,3,(i,j)=>{
   const x=-half+run*i/nx,e=clip(Math.min(i,nx-i)/3),wide=(.20+.16*bump(H*7,x*1.4,3)+.10*sin(x*5.3+H))*e+.02,z=out+dir*(.02+wide*j/3),y=low_(x)+(.085*e+.05*bump(3,x*2.1,j))*(1-j/3)*(1-j/3)-.012*(j===3?2:0)
   return [x,y,z,x/1.5,z/1.5,.50+.14*bump(8,x*3,j),1.05]
  })
  if(!low||H>.5)for(let i=0,n2=low?10:34;i<n2;i++){
   const x=-half+.2+(run-.4)*r(),hoof=clip((abs(x)-w*.42)/(w*.5));if(r()>.16+.84*hoof)continue
   const z=(rise>0?ze-.20:ze+.02+(k===7?0:l+.08))+dir*(k===7||rise>0?-.05-.14*r():.02+.10*r()),k_=.55+.55*r();if(k!==7&&abs(x)<w+.25)continue
   sow(node,r()<.7?'green':'tall',new T.Vector3(x,at(x,z)-.03,z),r()*6.28,new T.Vector3(k_,k_*(.62+.4*r()),k_),['white','white'],.72+.25*r())
  }
 }
 // A board or a beam from one point to another at an angle to the front, standing or lying.
 function skew(x0:number,z0:number,x1:number,z1:number,y0:number,y1:number,t:number,light:number){
  const s=parts.timber,L=hypot(x1-x0,z1-z0),ax=(x1-x0)/L,az=(z1-z0)/L,U=r(),V=r(),px=-az*t/2,pz=ax*t/2,ring=[[1,y0],[1,y1],[-1,y1],[-1,y0],[1,y0]] as const;let v=0
  for(let j=0;j<4;j++){const [a,ya]=ring[j],[b,yb]=ring[j+1],e=hypot((b-a)*t/2,yb-ya);s.grid(low?1:5,1,(i,m)=>{const q=i/(low?1:5),o=m?b:a,y=m?yb:ya,X=x0+(x1-x0)*q+px*o,Z=z0+(z1-z0)*q+pz*o;return [X,y,Z,U+(v+m*e)/1.05,V+q*L/1.05,light*(.92+.12*bump(U*9,q*L,j))*soiled(y-at(X,Z)),1.03]});v+=e}
 }
 const slim=g.w<=2.7
 const stones=k===3&&g.num%3===2,sleepers=(k===3&&g.num%3===1)||k===4&&g.num%2===1||k===5&&g.num%2===0
 if(edge)revet()
 if(k===7){
  // Nothing stands on a step. The flags are all there is.
 }else if(g.corner){
  // A corner: courses of sleepers along the front, others along the slanting back, closed at the deep end and
  // decked with boards. The point is a hand wide, as the rules want it. The timber runs on past the flag at the
  // deep end and opens farther, as every builder leaves it: the eye sees a wedge and not a box.
  const p=g.corner,more=1.15,e=w+more,x0=p>0?-w:-e,x1=p>0?e:w,tip=.14
  const back=(x:number)=>-(tip+(l-tip)*Math.max(0,.5+p*x/(2*w))),deep=-back(p*e)
  const low0=Math.min(at(x0,0),at(x1,0),at(p*e,-deep),at(p*w,-l),0)-.10,n=Math.max(3,Math.round((h-.07-low0)/.235)),s=(h-.07-low0)/n
  for(let i=0;i<n;i++){
   const y=low0+i*s,light=.80+.32*r()
   beam(x0-.01*r(),x1+.01*r(),y+.004,y+s-.004,-.13,0,light)
   skew(x0,back(x0)+.06,x1,back(x1)+.06,y+.004,y+s-.004,.12,light*.9)
   skew(p*(e-.07),-.10,p*(e-.07),-deep+.09,y+.004,y+s-.004,.13,.75+.3*r())
  }
  // The deck: boards along the front, each ending where the back cuts it off.
  const m=Math.max(6,Math.round(deep/.17)),d=deep/m
  for(let i=0;i<m;i++){
   const z1=-i*d,z0=z1-d+.008,t=clip((-z0-tip)/(deep-tip))*(x1-x0),a=p>0?Math.min(x1-.12,x0+t):x0-.03,b=p>0?x1+.03:Math.max(x0+.12,x1-t)
   beam(i?a:x0-.03,i?b:x1+.03,h-.07,h,z0,z1+(i?0:.03),.92+.26*r(),0,.9)
  }
  skew(x0-.02,back(x0)-.01,x1+.02,back(x1)-.01,h-.16,h+.004,.10,1.12)
  for(const x of [-w+.12,0,w-.12,p*(e-.12)])log(parts.timber,new T.Vector3(x,at(x,.055)-.12,.055),new T.Vector3(x+.015*(r()-.5),h-.12-.05*r(),.055),.056,.05,1.05,.95,.004)
  // Fir on the part beyond the flag: nobody is to jump there. The model hangs down from its tips.
  for(const [u,z,k_] of [[.30,.30,.9],[.74,.26,1.05],[.72,.68,1.]] as const)sow(node,'brush',new T.Vector3(p*(w+more*u),h-.03+.44*.75*k_,-deep*z),r()*.5,new T.Vector3(.62,.75*k_,1.5),['white','white'],.8+.3*r())
 }else if(edge&&k===3){
  // The log at the lip of a drop: one great trunk, bedded on sleepers set into the platform.
  const R=Math.min(l*.5,h*.30),foot=h-2*R*.97,n=Math.max(1,Math.round((foot+.08)/.23)),s=(foot+.08)/n
  for(let i=0;i<n;i++)beam(-w+.05+.03*r(),w-.05-.03*r(),-.08+i*s+.004,-.08+(i+1)*s-.004,-l+.03,-.03,.78+.3*r())
  log(parts.bark,new T.Vector3(-w-.10,h-R,-l/2),new T.Vector3(w+.12,h-R,-l/2),R*.965,.035,.98,1.08,.006)
  for(const x of [-w+.34,w-.34])for(const z of [.045])log(parts.bark,new T.Vector3(x,at(x,z)-.12,z),new T.Vector3(x+.02,h-R*1.05,z),.060,.07,.6,1.02,.005)
 }else if(k===6){
  // Open earth between boards. The boards mark both judged edges.
  const nx=low?16:44,nz=low?6:14,seed=r()*30
  parts.earth.grid(nx,nz,(i,j)=>{
   const x=-w+g.w*i/nx,z=-l*j/nz,q=2*j/nz-1,damp=.40+.34*q*q
   return [x,at(x,z)-.315+.05*bump(seed,x*2.3,z*2.9)+.03*q*q,z,x/1.5,z/1.5,damp,1.05]
  })
  for(let i=0;i<(low?14:34);i++){
   const q=r()*r()*.42*(r()<.5?-1:1),x=(r()-.5)*(g.w-.3),z=-l*(.5+q),a=.03+.075*r()*r()
   rock(at,r,low,parts.slab,x,at(x,z)-.30,z,a,a*.62,a*.8,r()*6,.5+.25*r(),3)
  }
  // Follow the slope in short lengths.
  const n=low?2:4
  for(let i=0;i<n;i++){
   const x0=-w+g.w*i/n,x1=-w+g.w*(i+1)/n
   for(const z of [.068,-l-.068]){
    const y=at(x0,z),rise=at(x1,z)-y,light=.86+.2*r()
    beam(x0-.01,x1+.01,y-.15,y+.075,z-.066,z+.066,light,rise,.3)
    beam(x0-.01,x1+.01,y-.42,y-.145,z-.058,z+.058,light*.62,rise,.2)
   }
  }
  for(const s of [-1,1])for(const [y0,y1,t] of [[-.43,-.13,.6],[-.16,.07,.9]])log(parts.timber,new T.Vector3(s*(w+.055),at(s*w,0)+(y0+y1)/2,.07),new T.Vector3(s*(w+.055),at(s*w,-l)+(y0+y1)/2,-l-.07),(y1-y0)*.5,0,1.05,t,.004,false)
 }else{
  const top=k===5?h-.30:h,low0=Math.min(at(-w,0),at(w,0),at(-w,-l),at(w,-l),0)-.10
  if(slim&&k===5){
   // A narrow brush is a wedge: short logs laid to a point towards the rider,
   // the fir tops dense and clipped behind them. Nothing at its sides but air.
   const n=Math.max(2,Math.round((top-low0)/.22)),s=(top-low0)/n,big=s/2,nose=-big*1.1,tail=-Math.max(l*.62,.30)
   for(let i=0;i<n;i++){const y=low0+big+i*s,d=.012*i;for(const e of [-1,1])log(parts.bark,new T.Vector3(e*(w+.015*r()),y,tail-d),new T.Vector3(e*-.03,y+(e>0?.012:0),nose-d),big*1.05,.03,.98,.98+.2*r(),.004)}
   const m=Math.max(2,Math.round((top-low0)/.32)),t=(top-low0)/m
   for(let i=0;i<m;i++)log(parts.bark,new T.Vector3(-w-.03,low0+t*(i+.5),-l+t*.46),new T.Vector3(w+.03,low0+t*(i+.5),-l+t*.46),t*.52,.04,.98,.95+.2*r(),.005)
   // The end posts are peeled, so that the width can be read from afar.
   for(const e of [-1,1])log(parts.timber,new T.Vector3(e*(w-.01),at(e*w,-l*.8)-.1,-l*.8),new T.Vector3(e*(w-.01),h-.06,-l*.8),.055,.03,1.05,1.25,.003)
  }else if(stones){
   const cope=.085,H=top-cope,tile=1.5,U=r(),V=r(),a=low?26:104,b=low?6:24
   const lift=(u:number,v:number)=>{
    if(!heights)return 0
    const {data,size}=heights,i=((Math.floor(u*size)%size)+size)%size,j=((Math.floor((1-v)*size)%size)+size)%size
    return data[4*(j*size+i)+2]/255-.6
   }
   const wall=(p:(q:number)=>[number,number,number,number],n:number,length:number,shift:number)=>parts.stone.grid(b,n,(i,j)=>{
    const q=j/n,v=i/b,[x,z,nx,nz]=p(q),y=low0+(H-low0)*v,u=U+shift+q*length/tile,t=V+y/tile
    const edge=clip(6*q*length)*clip(6*(1-q)*length),d=.042*lift(u,t)*edge-.022*v
    return [x+nx*d,y,z+nz*d,u,t,1.02*soiled(y-at(x,z)),1]
   })
   wall(q=>[-w+g.w*q,0,0,1],a,g.w,0);wall(q=>[w-g.w*q,-l,0,-1],a,g.w,.4)
   wall(q=>[w,-l*q,1,0],low?2:7,l,.2);wall(q=>[-w,-l+l*q,-1,0],low?2:7,l,.7)
   for(let x=-w;x<w-.02;){
    let s=.26+.34*r();if(w-x-s<.2)s=w-x
    rock(at,r,low,parts.slab,x+s/2,top-cope/2+.004*(r()-.5),-l/2,s/2-.004,cope/2+.006,l/2+.012-.02*r(),.02*(r()-.5),.72+.2*r(),9);x+=s
   }
  }else if(sleepers){
   const n=Math.max(3,Math.round((top-low0)/.25)),s=(top-low0)/n
   for(let i=0;i<n;i++){
    // Two lengths to a course, the joint moving from course to course.
    const y=low0+i*s,j=(i%2?.34:-.41)*w+.2*(r()-.5),last=i===n-1,d=last?0:.012*r()
    for(const [x0,x1] of [[-w-(last?.03:.01*r()),j-.004],[j+.004,w+(last?.03:.01*r())]])beam(x0,x1,y+.004,y+s-(last?0:.004),-l+d,-d,.78+.36*r())
   }
   for(const x of [-w+.24,-.36*w,.36*w,w-.24])for(const z of [.055,-l-.055])log(parts.timber,new T.Vector3(x,at(x,z)-.12,z),new T.Vector3(x+.015*(r()-.5),top-.10-.05*r(),z),.056,.05,1.05,.95,.004)
  }else{
   const n=Math.max(2,Math.round((top-low0)/.32)),s=(top-low0)/n,big=s/2
   for(let i=0;i<n;i++){
    const y=low0+big+i*s,flip=r()<.5?1:-1,over=()=>.02+.05*r()
    // Thick end to thin end alternately, each log bedded into the last.
    log(parts.bark,new T.Vector3(-(w+over())*flip,y,-l/2+.008*(r()-.5)),new T.Vector3((w+over())*flip,y,-l/2+.008*(r()-.5)),Math.min(big*1.045,l*.5),.045,.98,.96+.22*r(),i===n-1?.004:.007)
   }
   for(const x of [-w+.26,w-.26,...(g.w>4?[0]:[])])for(const z of [.052,-l-.052])log(parts.bark,new T.Vector3(x,at(x,z)-.12,z),new T.Vector3(x+.02*(r()-.5),top-.14-.06*r(),z),.052,.07,.6,1.05,.006)
  }
  if(k===4)for(const [z0,z1] of [[-l*.49,.028],[-l-.028,-l*.51]])beam(-w-.03,w+.03,h-.058,h,z0,z1,1.12)
  if(k===5&&slim){
   const n=3,wide=g.w/n;for(const [z,q] of [[-l*.45,.9],[-l*.70,1]])for(let i=0;i<n;i++)sow(node,'brush',new T.Vector3((-w+wide*(i+.5))*.94,h-(1-q)*.12-.02,z),(i*7+g.num+(q<1?1:0))%2?PI:0,new T.Vector3(wide*1.04,.9*q,Math.max(.8,l/.5)),['white','white'],.72+.3*r())
  }else if(k===5){
   // Fir tops stand in a trough behind the front timber.
   const n=Math.round(g.w),wide=g.w/n
   for(let i=0;i<n;i++)sow(node,'brush',new T.Vector3(-w+wide*(i+.5),h,-l/2),(i*7+g.num)%2?PI:0,new T.Vector3(wide*1.02,1,l/.35),['white','white'],.8+.35*r())
  }
 }
 for(const [name,s] of Object.entries(parts) as [Skin,Sheet][])if(s.pos.length){
  const o=mesh(node,s.geometry(),skin[name]);o.name=['','','','Timber','Bank','Brush','Ditch','Step'][k]+' '+g.num+(g.alt?' • outside':'')+' '+name
 }
 return pennants(node,g,low)
}
// Rushes and half-sunk stones along both sides of a crossing.
export function shore(node:T.Group,g:Gate,low:boolean,skin:Skins){
 const r=rand(1037*g.num),s=new Sheet,at=(x:number,z:number)=>groundAt(g,x,z)
 for(const side of [-1,1])for(let patch=0;patch<9;patch++){
  const x=side*(5.25+r()*.75),z=.2-patch*1.62-r()*.6
  for(let j=0;j<(low?3:6);j++){
   const a=.06+.17*r()*r()+.03,u=x+side*(r()-.4)*1.1,v=z+(r()-.5)*1.5
   rock(at,r,low,s,u,at(u,v)+a*.16,v,a*1.15,a*.62,a*.85,r()*6,.55+.35*r(),3.2)
  }
  if(r()<.86)for(let j=0;j<4;j++){
   const u=x+side*(.1+r()*.9),v=z+(r()-.5)*1.7,k=1.5+1.4*r()
   sow(node,j?'tall':'green',new T.Vector3(u,at(u,v)-.03,v),r()*6.28,new T.Vector3(k*.8,k*1.15,k*.8),['white','white'],.7+.25*r())
  }
 }
 mesh(node,s.geometry(),skin.slab).name='Stones by the water'
}
// Woven flags on both uprights, moving in the prevailing wind.
function pennants(node:T.Group,g:Gate,low:boolean){
 const w=g.w/2,n=low?g.alt?6:4:g.alt?12:10,pos:number[]=[],rgb:number[]=[],index:number[]=[]
 for(const side of [-1,1])for(let j=0;j<=n;j++)for(const v of [-1,1]){
  const t=j/n
  pos.push(side*(w+.14+.018+t*.36),1.68+v*.115,0)
  const c=side>0?[.60,.018,.022]:[.80,.80,.78],dark=g.alt&&t>.34&&t<.67?[.012,.012,.014]:c;rgb.push(...dark)
  if(j<n&&v<0){const a=pos.length/3-1;index.push(a,a+2,a+3,a,a+3,a+1)}
 }
 const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',p);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index);geo.computeVertexNormals()
 const o=mesh(node,geo,cloth());o.name='Jump flags '+g.num;o.frustumCulled=true
 geo.computeBoundingSphere();geo.boundingSphere!.radius+=.2
 const rest=Float32Array.from(pos),windX=g.d[1]-.51*g.d[0],windZ=-g.d[0]-.51*g.d[1],offset=g.p[0]*.013-g.p[1]*.008
 let last=NaN
 return (tick:number)=>{
  if(tick===last)return
  last=tick
  const t=tick/120
  for(let i=0;i<p.count;i++){
   const x=rest[3*i],y=rest[3*i+1],a=clip((abs(x)-w-.158)/.36),phase=7.1*t-5.2*a+offset+.31*x
   const gust=.6+.4*sin(1.1*t+offset),swing=a*(.10*gust+.045*sin(phase)+.02*sin(2.7*phase))
   p.setXYZ(i,x-Math.sign(x)*a*a*.05*gust+windX*swing*.3,y-a*a*.05*(1.3-gust)+.012*a*sin(phase+.8),windZ*swing)
  }
  p.needsUpdate=true;geo.computeVertexNormals()
 }
}
let silk:T.MeshStandardMaterial|undefined
const cloth=()=>silk??=new T.MeshStandardMaterial({name:'Flag cloth',vertexColors:true,side:T.DoubleSide,roughness:.82})
