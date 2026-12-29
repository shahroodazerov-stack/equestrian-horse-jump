// What lies across the harbour behind the statue: Liberty State Park, the container pier of Bayonne with its cranes, the town on its ridge and
// the hills of Staten Island. Heights of the ground, houses and cranes are measured (tools/assets/places/shore.py), so that everything stands in
// the direction and at the height at which one has it from the ring. It is a hand's breadth of land over the water, but it is far apart in
// depth: two and a half kilometres to the park, ten to the hills.
import * as T from 'three'
import {distant} from './sward'
import type {Stage} from './real/stage'
import {lot} from './real/garden'
import read_ from './newyork-shore.json'

const {PI,sin,cos,hypot,min,max,floor,sqrt}=Math,rad=PI/180
const read=read_ as {step:number,first:number,pier:number,land:number[][],houses:number[][],cranes:number[][],stacks:number[][]}
// The lens sees no further than 1800 metres. So all of it is drawn on a shell round the eye, what is farther a little farther out, each thing as
// much smaller as it has been brought nearer. The shell goes along with the eye, so that everything shifts by as much as it does out there.
const shell=(d:number)=>1652+66*min(1,max(0,(d-2000)/11000))**.6
type P3=readonly [number,number,number]
export function shore(s:Stage,g:T.Group){
 const {low}=s,p:number[]=[],n:number[]=[],c:number[]=[],far:number[]=[],ix:number[]=[],q=new T.Color(),v=new T.Vector3()
 const put=(x:number,y:number,z:number,nx:number,ny:number,nz:number,h:number,k:number)=>{const d=hypot(x,z-30),m=shell(d)/d;p.push(x*m,2+(y-2)*m,30+(z-30)*m);v.set(nx,ny,nz).normalize();n.push(v.x,v.y,v.z);q.set(h).multiplyScalar(k);c.push(q.r,q.g,q.b);far.push(1/m)}
 const face=(a:P3,b:P3,d:P3,e:P3,N:P3,h:number,k=1,foot=k)=>{const i=p.length/3;put(...a,...N,h,foot);put(...b,...N,h,foot);put(...d,...N,h,k);put(...e,...N,h,k);ix.push(i,i+1,i+2,i,i+2,i+3)}
 // The land: four strips one behind the other, each a wall at the water, the crowns at its edge and the crowns along the top of the slope.
 const step=low?.24:.08,cols=floor((read.land.length-1)*read.step/step),at=(b:number,i:number)=>{const t=i*step/read.step,j=min(read.land.length-2,floor(t)),A=read.land[j],B=read.land[j+1],f=t-j;return !A[3*b]||!B[3*b]?null:[0,1,2].map(k=>A[3*b+k]*(1-f)+B[3*b+k]*f)}
 const greens=[[0x59663a,0x6d7a45,0x4f5c36,0x74764a],[0x57633c,0x656c44,0x4b5638,0x777452],[0x55613d,0x626a46,0x4a5539,0x6e6f50],[0x525e40,0x5e6748,0x48533c,0x686b50]]
 for(let b=0;b<4;b++){let was=false;for(let i=0;i<=cols;i++){const r=at(b,i);if(!r){was=false;continue}
  const az=(read.first+i*step)*rad,sx=sin(az),sz=-cos(az),[d0,d1,e]=[r[0]*10,max(r[0]*10+60,r[1]*10),r[2]/2],port=b===1&&az>192*rad&&az<219*rad
  // A crown is as wide as it is high; what stands at the edge of the water is younger than what stands on the slope.
  const crown=(d:number,k:number,w:number)=>{const u=az*d/w,o=floor(u),f=2*(u-o)-1,h=lot(o,k,b);return {h:sqrt(max(0,1-.8*f*f))*(.45+.55*h)*(lot(floor(u/7),k+5,b)<.16?.35:1),f,t:lot(o,k+1,b)}}
  const a=crown(d0,1,11),z=crown(d1,3,13),tall=port?0:b?10:8,row=greens[b],from=p.length/3,mid=(d0+d1)/2,m=crown(mid,7,12)
  const pt=(d:number,y:number,o:{f:number,t:number}|null,k:number,h:number)=>{const f=o?o.f:0;put(d*sx,y,30+d*sz,-sx*.55+cos(az)*f*.8,o?.62:.15,-sz*.55+sin(az)*f*.8,h,k)}
  const pick=(t:number)=>row[floor(t*3.99)]
  // The water of the harbour ends where the lens does. From there to the quay it goes on here.
  pt(d0-20,-d0*.03,null,1,0x46606e);pt(d0,-1.2,null,1,0x4d6672);pt(d0,-1.2,null,1,0x7d776b);pt(d0,1.7,null,1,0x8b8476);pt(d0+6,1.9,null,.8,0x7b7f58)
  pt(d0+9,2+tall*a.h*.55,a,.62,pick(a.t));pt(d0+14,2+tall*a.h,a,1,pick(a.t))
  pt(mid,2+(e-2)*.45+tall*m.h,m,.9,pick(m.t));pt(d1,e+(tall?11*z.h:0),z,1,pick(z.t))
  if(was)for(let k=0;k<8;k++){if(k===1)continue;const A=from-9+k,B=from+k;ix.push(A,B,B+1,A,B+1,A+1)}
  was=true}}
 // A box in metres of the world, turned by yaw: four walls and a flat roof.
 const box=(x:number,z:number,w:number,d:number,yaw:number,y0:number,y1:number,h:number,roof:number)=>{const C=cos(yaw),S=sin(yaw),P=(a:number,b:number,y:number):P3=>[x+a*C-b*S,y,z+a*S+b*C],W=w/2,D=d/2
  for(const [a0,b0,a1,b1,nx,nz] of [[-W,-D,W,-D,0,-1],[W,-D,W,D,1,0],[W,D,-W,D,0,1],[-W,D,-W,-D,-1,0]])face(P(a0,b0,y0),P(a1,b1,y0),P(a1,b1,y1),P(a0,b0,y1),[nx*C-nz*S,0,nx*S+nz*C],h,1,.8)
  face(P(-W,-D,y1),P(W,-D,y1),P(W,D,y1),P(-W,D,y1),[0,1,0],roof)}
 const walls=[0xb8ab98,0x94604a,0xc9c4b8,0xa8866c,0x8c8f90,0xd4d0c6,0x7f4f3e,0xb5b3ac]
 for(const [i,[x,z,w,d,yaw,h,y,tank]] of read.houses.entries()){if(low&&i%2)continue
  if(tank){for(let k=0;k<8;k++){const a=k*PI/4,b=a+PI/4,r=w/2;face([x+r*cos(a),max(.4,y/2-3),z+r*sin(a)],[x+r*cos(b),max(.4,y/2-3),z+r*sin(b)],[x+r*cos(b),(y+h)/2,z+r*sin(b)],[x+r*cos(a),(y+h)/2,z+r*sin(a)],[cos(a+PI/8),0,sin(a+PI/8)],0xd2d0c8)}continue}
  box(x,z,w,d,yaw*rad,max(.4,y/2-4),(y+h)/2,walls[floor(lot(i,2)*8)],w*d>2500?0xb9b8b2:0x77736c);if(h>44&&!low)box(x+3*lot(i,3),z,w*.3,d*.35,yaw*rad,(y+h)/2,(y+h)/2+3.5,0x8f8a82,0x77736c)}
 // Small houses between the crowns, white and cream boards for the most part, their gables just clear of the leaves.
 for(let i=0;i<(low?160:620);i++){const b=1+floor(lot(i,1)*2.99),r=at(b,floor(lot(i,2)*cols));if(!r)continue;const az=(read.first+floor(lot(i,2)*cols)*step)*rad;if(b===1&&az>190*rad&&az<221*rad)continue
  const t=lot(i,3)**.7,d0=r[0]*10+20,d1=max(d0+40,r[1]*10),d=d0+(d1-d0)*t,y=2+(r[2]/2-2)*t+6.5+3*lot(i,4),w=7+7*lot(i,5),yaw=PI*lot(i,6),x=d*sin(az),z=30-d*cos(az)
  box(x,z,w,8,yaw,y-6,y,[0xd9d6cc,0xc9c2b0,0xb9b4a8,0x9c6a54,0xaab0b2,0xcfc9ba][floor(lot(i,7)*5.99)],0x5f5a56)}
 // The pier: boxes four and five high in rows, and behind them the cranes at the berth, seventy metres to the boom, those that rest with the arm up.
 const paints=[0x9c3b34,0xa8483a,0x8a3f3c,0x3f5470,0xb06a3c,0x7d8287,0x9c3b34,0xc2bfb6],pier=read.pier*rad
 for(const [i,[x,z,l,d,yaw]] of read.stacks.entries()){const a=yaw*rad,m=max(1,floor(l/13));for(let k=0;k<m;k++)for(const r of low?[0]:[-1,1]){const h=2.6*floor(2+3.9*lot(i,k,r+2)),u=(k+.5-m/2)*13;if(lot(i,k,r+8)<.12)continue
   for(let y=0;y<h;y+=low?h:5.2)box(x+u*cos(a)-r*d*.25*sin(a),z+u*sin(a)+r*d*.25*cos(a),12.2,d*.42,a,3+y,3+min(h,y+5.2),paints[floor(lot(i,k,r+20+y)*7.99)],0x8c8a86)}}
 for(const [i,[x,z,up]] of read.cranes.entries()){const paint=i<8?0xb9bcbb:0x74808c,C=cos(pier),S=sin(pier)
  // u along the quay, w over the water. The land has the back of it.
  const bar=(a:P3,b:P3,t:number)=>{const A=[x+a[0]*C-a[2]*S,a[1]+3,z+a[0]*S+a[2]*C] as const,B=[x+b[0]*C-b[2]*S,b[1]+3,z+b[0]*S+b[2]*C] as const,k=new T.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize(),e=new T.Vector3(0,1,0).cross(k);if(e.lengthSq()<.01)e.set(C,0,S);e.normalize();const f=k.clone().cross(e),P=(o:readonly number[],i:number,j:number):P3=>[o[0]+t*(i*e.x+j*f.x),o[1]+t*(i*e.y+j*f.y),o[2]+t*(i*e.z+j*f.z)]
   for(const [i0,j0,i1,j1] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){const nx=(i0+i1)/2,ny=(j0+j1)/2;face(P(A,i0,j0),P(A,i1,j1),P(B,i1,j1),P(B,i0,j0),[nx*e.x+ny*f.x,nx*e.y+ny*f.y,nx*e.z+ny*f.z],paint)}}
  for(const u of [-9,9]){for(const w of [-15,15]){bar([u,0,w],[u*.9,44,w],.95)}bar([u*.9,44,-15],[u*.4,69,8],.7);bar([u*.9,44,15],[u*.4,69,8],.8);bar([u*.95,15,-15],[u*.95,15,15],.8);if(!low)bar([u*.95,15,15],[u*.9,42,-15],.5)}
  for(const w of [-15,15])bar([-9,15,w],[9,15,w],.7);bar([-4,44,-42],[-4,44,17],1.1);bar([4,44,-42],[4,44,17],1.1);bar([0,69,8],[0,46,-40],.5)
  if(up){bar([0,45,17],[0,100-5*lot(i,4),36],1.4);bar([0,69,8],[0,84,30],.45)}else{bar([0,45,17],[0,45,66],1.4);bar([0,69,8],[0,46,60],.45)}
  {const X=x-(-28)*S,Z=z+(-28)*C;box(X,Z,8,13,pier,48,55,0xc9cac6,0x9a9a96)}}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(c,3));o.setAttribute('far_',new T.Float32BufferAttribute(far,1));o.setIndex(ix)
 const with_=(k:{vertexShader:string})=>{k.vertexShader='attribute float far_;\n'+k.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=(cameraPosition-vec3(0.,2.,30.))*(1.-1./far_);').replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth*=far_;\n#endif')}
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,transparent:true});m.onBeforeCompile=with_;m.customProgramCacheKey=()=>'far shore'
 const mesh=new T.Mesh(o,distant(m,1.9,1));mesh.name='The far shore';mesh.renderOrder=-14.6;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=false;mesh.userData.noShadow=true;g.add(mesh)
 // After sunset one has the lamps: white ones on high masts over the pier, yellow ones along the streets of the slope.
 if(s.evening||s.night){p.length=c.length=ix.length=far.length=n.length=0
  for(let i=0;i<(low?140:420);i++){const pierLamp=i%7===0,b=pierLamp?1:1+floor(lot(i,1)*2.99),j=pierLamp?floor((192+27*lot(i,2)-read.first)/step):floor(lot(i,2)*cols),r=at(b,j);if(!r)continue;const az=(read.first+j*step)*rad,t=lot(i,3),d=r[0]*10+20+max(20,(r[1]-r[0])*10)*t,y=pierLamp?24+12*lot(i,4):5+(r[2]/2-2)*t+4*lot(i,4),h=pierLamp?0xfff1d8:[0xffb45e,0xffc98a,0xffd9a8,0xf4efe4][floor(lot(i,5)*3.99)],w_=(1.6+1.6*lot(i,6))*d/5000,k=.5+.8*lot(i,7),X=d*sin(az),Z=30-d*cos(az)
   face([X-w_*cos(az),y,Z-w_*sin(az)],[X+w_*cos(az),y,Z+w_*sin(az)],[X+w_*cos(az),y+2*w_,Z+w_*sin(az)],[X-w_*cos(az),y+2*w_,Z-w_*sin(az)],[0,1,0],h,k)}
  const l=new T.BufferGeometry();l.setAttribute('position',new T.Float32BufferAttribute(p,3));l.setAttribute('normal',new T.Float32BufferAttribute(n,3));l.setAttribute('color',new T.Float32BufferAttribute(c,3));l.setIndex(ix);const e=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,fog:false}),lamps=new T.Mesh(l,e);l.setAttribute('far_',new T.Float32BufferAttribute(far,1));e.onBeforeCompile=with_;e.customProgramCacheKey=()=>'far shore lamps';lamps.name='Lamps of the far shore';lamps.renderOrder=-14.5;lamps.frustumCulled=false;lamps.userData.noShadow=true;g.add(lamps)}
}
