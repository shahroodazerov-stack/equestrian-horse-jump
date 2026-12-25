// The straw that he rolls in. It gives way under whatever lies on it, stands up in a wall round
// it, and springs back halfway when he has gone on. So the place where he was is not drawn
// beforehand: his trunk, his neck and his legs press it themselves, and one sees afterwards how
// he lay. It is made of three things: a dark bed, tufts of drawn stalks laid over it like tiles,
// and some thousand stalks that are really there. All of them follow the bed.
// Everything in here is in metres of the box: to the right of the door, up, and out of the door.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {scanned} from '../barn/things'
import {kinds,tufts} from '../barn/haystack'

const {PI,sin,cos,exp,sqrt,min,max,abs,floor,hypot}=Math
export type Ball={p:T.Vector3,r:number,foot?:boolean}
const box={x:-2.01,z:-3.47,wide:4.02,deep:3.42}
const h_=(x:number,y:number)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)}
const noise=(x:number,y:number)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h_(i,j),h_(i+1,j),u),mix(h_(i,j+1),h_(i+1,j+1),u),v)}
// Banked up along the walls, forked in heaps, and thinner before the door where one goes in and out.
const high=(x:number,z:number)=>{const wall=min(2.0-abs(x),z+3.44);return .085+.17*exp(-max(0,wall)/.24)+.085*noise(x*1.7+7,z*1.7)+.045*noise(x*4.3,z*4.3+3)+.020*noise(x*11,z*11)-.05*exp(-(((x-.05)/.5)**2+((z+.2)/.5)**2))}
const thin=.036                                     // what is left of it under six hundred kilos, metres
export type Litter=ReturnType<typeof litter>
export function litter(few:boolean){
 const root=new T.Group(),r=rand(1931),nx=few?52:100,nz=few?44:86,w=nx+1,n=w*(nz+1),dx=box.wide/nx,dz=box.deep/nz,bin:{dispose():void}[]=[];root.name='Litter'
 const base=new Float32Array(n),now=new Float32Array(n),most=new Float32Array(n),drawn=new Float32Array(n),seen=new Float32Array(n),held=new Uint8Array(n),rough=new Float32Array(n)
 for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k++){const x=box.x+i*dx,z=box.z+j*dz;base[k]=now[k]=high(x,z);rough[k]=.45+.9*noise(x*7+2,z*7)}
 // How high it lies at a place, and which way it falls there.
 const cell=(x:number,z:number)=>[clip((x-box.x)/dx,0,nx-.001),clip((z-box.z)/dz,0,nz-.001)] as const
 function at(x:number,z:number){const [u,v]=cell(x,z),i=floor(u),j=floor(v),f=u-i,g=v-j,k=j*w+i;return (seen[k]*(1-f)+seen[k+1]*f)*(1-g)+(seen[k+w]*(1-f)+seen[k+w+1]*f)*g}
 // And how high it lay there before anybody came.
 const rest=(x:number,z:number)=>{const [u,v]=cell(x,z);return base[Math.round(v)*w+Math.round(u)]}
 // Straw hangs together. A knee makes a hollow in it and never a slit, so what one sees is evened out over a hand's breadth.
 function evens(){for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k++){const l=i?1:0,q=i<nx?1:0,u=j?w:0,v=j<nz?w:0;seen[k]=.25*now[k]+.125*(now[k-l]+now[k+q]+now[k-u]+now[k+v])+.0625*(now[k-u-l]+now[k-u+q]+now[k+v-l]+now[k+v+q])}}
 evens()
 const normal=(x:number,z:number,o:T.Vector3,d=.055)=>o.set(at(x-d,z)-at(x+d,z),2*d,at(x,z-d)-at(x,z+d)).normalize()
 // --- The bed ---
 const g=new T.PlaneGeometry(box.wide,box.deep,nx,nz).rotateX(-PI/2).translate(box.x+box.wide/2,0,box.z+box.deep/2),p=g.attributes.position as T.BufferAttribute,no=g.attributes.normal as T.BufferAttribute,uv=g.attributes.uv as T.BufferAttribute,tone=new Float32Array(3*n)
 for(let k=0;k<n;k++){const x=p.getX(k),z=p.getZ(k),v=.42+.26*noise(x*3,z*3+9);uv.setXY(k,x/.95,z/.95);tone.set([v,v*.93,v*.82],3*k)}
 g.setAttribute('color',new T.BufferAttribute(tone,3));p.setUsage(T.DynamicDrawUsage);no.setUsage(T.DynamicDrawUsage)
 const under=new T.MeshStandardMaterial({map:scanned('straw'),normalMap:scanned('straw-n'),normalScale:new T.Vector2(1.4,1.4),vertexColors:true,roughness:.92}),bed=new T.Mesh(g,under);bed.receiveShadow=true;bed.castShadow=true;bed.name='bed';root.add(bed);bin.push(g,under)
 // --- The tufts: four pictures in one, and each tile knows which is its own ---
 const many=few?620:2100,map=tufts(2.3),tile=new T.PlaneGeometry(1,1,2,1).rotateX(-PI/2),own=new Float32Array(many),paint=new T.MeshStandardMaterial({map,alphaTest:.36,side:T.DoubleSide,roughness:.80});{const q=tile.attributes.position as T.BufferAttribute;for(let i=0;i<q.count;i++)q.setY(i,.10*(.25-q.getX(i)**2))}
 drawn_(paint)
 const tiles=new T.InstancedMesh(tile,paint,many);tiles.name='tufts';tiles.receiveShadow=true;root.add(tiles);bin.push(map,tile,paint,tiles)
 // --- The stalks. Round ones, and leaves that are flat and curl ---
 const count=few?1100:5200,shape=stalk(),dry=new T.MeshStandardMaterial({color:0xffffff,roughness:.58}),stalks=new T.InstancedMesh(shape,dry,count);stalks.name='stalks';stalks.castShadow=stalks.receiveShadow=true;root.add(stalks);bin.push(shape,dry,stalks)
 type Lies={x:number,z:number,a:number,long:number,thick:number,flat:number,tip:number,off:number,k:number,was:number}
 const c=new T.Color(),place=(long:number,thick:number,flat:number,tip:number,off:number):Lies=>{const x=box.x+.05+(box.wide-.1)*r(),z=box.z+.05+(box.deep-.08)*r(),[u,v]=cell(x,z);return {x,z,a:2*PI*r(),long,thick,flat,tip,off,k:Math.round(v)*w+Math.round(u),was:9}}
 // Gold, bleached, brown, and grey where it has been wet.
 const colour=(v:number)=>{const q=r();return q<.16?c.setRGB(.60*v,.50*v,.33*v):q<.30?c.setRGB(.26*v,.165*v,.075*v):q<.40?c.setRGB(.34*v,.30*v,.23*v):c.setRGB(.50*v,.365*v,.170*v)}
 const tilesAt=Array.from({length:many},(_,i)=>{own[i]=floor(r()*kinds);const v=mix(.50,1.02,r());tiles.setColorAt(i,c.setRGB(v*mix(.94,1.04,r()),v*.97,v*mix(.86,1.02,r())));const l=mix(.26,.58,r());return place(l,l*mix(.40,.66,r()),1,.09*(r()-.4),.004+.020*r())})
 tile.setAttribute('own',new T.InstancedBufferAttribute(own,1))
 const stalksAt=Array.from({length:count},(_,i)=>{const leaf=r()<.16,l=leaf?mix(.08,.26,r()):.06+.34*r()**1.5;stalks.setColorAt(i,colour(mix(.50,1.05,r())));const t=mix(.13,.23,r());return place(l,leaf?mix(.30,.62,r()):t,leaf?.07:t,(r()<.10?.95:.42)*(r()-.35),.010+.026*r())})
 const m=new T.Matrix4(),N=V(),A=V(),S=V(),P=V(),feet:[number,number][]=[],basis=(q:Lies,lift:number,tall:number)=>{
  // A tuft is as long as an arm. One that lay beside the hoof reached right over it, and the leg ended in straw as a black post. Where
  // he stands they are pushed aside: none is longer than the way from its middle to the wall of the hoof.
  // One that is trodden flat already may lie right up to the horn, and where only a stump would be left there is none.
  normal(q.x,q.z,N);const h=at(q.x,q.z),low=clip((base[q.k]-seen[q.k])/.09),wall=mix(.18,tall===q.long?.19:.13,low)
  let free=9;for(const [x,z] of feet)free=min(free,hypot(q.x-x,q.z-z));let fits=clip(2*max(0,free-wall)/q.long,0,1);if(fits<.16)fits=0
  const up=clip((seen[q.k]-base[q.k])/.06),long=q.long*fits,wide=q.thick*(tall===q.long?fits:1)
  // What is lain on is flat. What is pushed up at the edge stands on end.
  A.set(cos(q.a),0,sin(q.a));A.addScaledVector(N,-A.dot(N)).normalize().addScaledVector(N,q.tip*(1-.85*low)*(1+1.1*up)).normalize();S.crossVectors(A,N).normalize();N.crossVectors(S,A)
  P.set(q.x,h,q.z).addScaledVector(N,q.off*(1-.85*low)+lift).addScaledVector(A,abs(q.tip)*.35*long*(1-.85*low))
  // A tuft that is trodden on loses its arch, or it lies over the toe of the hoof.
  const e=m.elements,t=tall===q.long?long*(1-.75*low):tall;e[0]=A.x*long;e[1]=A.y*long;e[2]=A.z*long;e[3]=0;e[4]=N.x*t;e[5]=N.y*t;e[6]=N.z*t;e[7]=0;e[8]=S.x*wide;e[9]=S.y*wide;e[10]=S.z*wide;e[11]=0;e[12]=P.x;e[13]=P.y;e[14]=P.z;e[15]=1;return m}
 function draws(all=false){
  evens()
  // The stone of the box lies a finger under it, and wherever he had pressed the straw down to that there was a black hole.
  for(let k=0;k<n;k++)p.array[3*k+1]=max(.014,seen[k]-.012)
  for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k++){const a=(seen[i?k-1:k]-seen[i<nx?k+1:k])/(2*dx),b=(seen[j?k-w:k]-seen[j<nz?k+w:k])/(2*dz),l=1/hypot(a,1,b);no.array[3*k]=a*l;no.array[3*k+1]=l;no.array[3*k+2]=b*l}
  p.needsUpdate=no.needsUpdate=true
  let some=false;tilesAt.forEach((q,i)=>{if(!all&&abs(drawn[q.k]-seen[q.k])<.0025)return;tiles.setMatrixAt(i,basis(q,0,q.long));some=true});if(some)tiles.instanceMatrix.needsUpdate=true
  some=false;stalksAt.forEach((q,i)=>{if(!all&&abs(drawn[q.k]-seen[q.k])<.0025)return;stalks.setMatrixAt(i,basis(q,0,q.flat));some=true});if(some)stalks.instanceMatrix.needsUpdate=true
  for(let k=0;k<n;k++)if(all||abs(drawn[k]-seen[k])>=.0025)drawn[k]=seen[k]
 }
 draws(true);root.traverse(q=>{q.frustumCulled=false})
 // --- What flies. A stalk is all sail: it is thrown fast, stops in the air and comes down slowly, turning ---
 const air=few?70:240,loose=new T.InstancedMesh(shape,dry,air);loose.name='flying';loose.castShadow=true;loose.frustumCulled=false;root.add(loose);bin.push(loose)
 type Flies={p:T.Vector3,v:T.Vector3,q:T.Quaternion,axis:T.Vector3,spin:number,long:number,thick:number,flat:number,state:0|1|2}
 const flies:Flies[]=Array.from({length:air},(_,i)=>{const leaf=r()<.25,t=mix(.14,.23,r());loose.setColorAt(i,colour(mix(.7,1.15,r())));loose.setMatrixAt(i,m.makeScale(0,0,0));return {p:V(),v:V(),q:new T.Quaternion(),axis:V(),spin:0,long:.05+.22*r()**1.6,thick:leaf?.36:t,flat:leaf?.07:t,state:0}})
 let next=0,busy=0,still=9;const turn=new T.Quaternion(),flat=V(),up=V(0,1,0),along=V(1,0,0),size=V()
 return {root,at,rest,
  get flying(){return busy},
  // From the aisle one sees a strip of it through the open door, and a third of the stalks are enough.
  near(on:boolean){stalks.count=on?count:Math.round(count*.3);stalks.castShadow=bed.castShadow=on},
  // One stalk goes off, in metres of the box and metres a second.
  toss(from:T.Vector3,way:T.Vector3){const f=flies[next++%air];f.p.copy(from);f.v.copy(way);f.q.setFromEuler(new T.Euler(6*r(),6*r(),6*r()));f.axis.set(r()-.5,r()-.5,r()-.5).normalize();f.spin=(6+16*r());f.state=1},
  // `body` is all of him that can touch the straw, as balls.
  step(dt:number,body:readonly Ball[]){
   held.fill(0);let moves=false;feet.length=0;for(const b of body)if(b.foot&&b.p.y<.17)feet.push([b.p.x,b.p.z])
   for(const {p:q,r:R,foot} of body){
    // Where he stands he has trodden it flat, as wide as two hands, and it lies up against the wall of the hoof. A leg
    // that went straight down into deep straw ended there like a black post.
    if(foot){if(q.y>.17)continue
     const i0=max(0,Math.ceil((q.x-.48-box.x)/dx)),i1=min(nx,floor((q.x+.48-box.x)/dx)),j0=max(0,Math.ceil((q.z-.48-box.z)/dz)),j1=min(nz,floor((q.z+.48-box.z)/dz)),fast=min(1,dt*7)
     // Trodden straw is still two fingers thick. Thinner than that, and the stone under it came through.
     for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*w+i,d=hypot(box.x+i*dx-q.x,box.z+j*dz-q.z),u=clip((d-.17-.06*rough[k])/.24),y=mix(.014+.006*rough[k],base[k],u*u*(3-2*u));if(d>.47)continue;held[k]=1;if(y<now[k]-.001){now[k]+=(y-now[k])*fast;most[k]=max(most[k],.7*(base[k]-y));moves=true}}
     continue}
    const reach=R+.20,sinks=R<.1?.115:R<.16?.15:1,k0=at(q.x,q.z);if(q.y-R>k0+.12)continue
    const i0=max(0,Math.ceil((q.x-reach-box.x)/dx)),i1=min(nx,floor((q.x+reach-box.x)/dx)),j0=max(0,Math.ceil((q.z-reach-box.z)/dz)),j1=min(nz,floor((q.z+reach-box.z)/dz)),into=clip((k0-(q.y-R))/.10)
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
     const k=j*w+i,x=box.x+i*dx-q.x,z=box.z+j*dz-q.z,d=sqrt(x*x+z*z),h=now[k];
     // How far from his middle he touches it, at the height that the straw has there.
     const over=q.y-base[k],edge=over<R?sqrt(max(0,R*R-max(0,over)**2)):0
     if(d<R){const y=max(thin,base[k]-sinks,q.y-sqrt(R*R-d*d)+.004);if(y<h){now[k]=y;most[k]=max(most[k],base[k]-y);held[k]=1;moves=true;continue}if(y<h+.02)held[k]=1}
     if(edge>0&&d>=edge*.96&&into>.02){const want=base[k]+.105*into*rough[k]*exp(-(((d-edge-.035)/.070)**2));if(want>h&&!held[k]){now[k]=h+(want-h)*min(1,dt*7);moves=true}}
    }
   }
   // It springs back halfway, and what was pushed up falls in a little.
   const back=1-exp(-dt*.9);for(let k=0;k<n;k++){if(held[k])continue;const rest=base[k]-.62*most[k],off=rest-now[k];if(off>.001){now[k]+=off*back;moves=true}else if(off<-.02&&most[k]>.02){now[k]+=off*back*.15;moves=true}}
   // Once more after the last movement, and then the graphics card is left alone.
   still=moves?0:still+1;if(still<2)draws()
   busy=0;for(let i=0;i<air;i++){const f=flies[i];if(f.state!==1)continue
    busy++;f.v.multiplyScalar(exp(-dt*3.6));f.v.y-=dt*6.4;f.p.addScaledVector(f.v,dt);f.p.x=clip(f.p.x,-1.96,1.96);f.p.z=clip(f.p.z,-3.42,.4);turn.setFromAxisAngle(f.axis,f.spin*dt);f.q.premultiply(turn)
    const y=f.p.z<-.05?at(f.p.x,f.p.z)+.012:.01;if(f.p.y<y&&f.v.y<0){f.p.y=y+.012;flat.set(1,0,0).applyQuaternion(f.q).setY(0).normalize();f.q.setFromUnitVectors(along,flat);f.state=2}
    loose.setMatrixAt(i,m.compose(f.p,f.q,size.set(f.long,f.flat,f.thick)));loose.instanceMatrix.needsUpdate=true}
   void up
  },
  dispose(){root.removeFromParent();for(const b of bin)b.dispose()}
 }
}
// The stuff of the tufts. Each tile takes its own quarter of the picture. A tuft is lit from above whichever side one sees:
// turned over like a sheet of paper it was black.
function drawn_(m:T.MeshStandardMaterial){
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float own;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>\n vMapUv.y=(vMapUv.y+own)/${kinds.toFixed(1)};`).replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n transformedNormal=normalize(normalize(transformedNormal)+.55*normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));')
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);nonPerturbedNormal=normal;')
 }
 m.customProgramCacheKey=()=>'yard-litter-2'
}
// Three faces round, a little bent, one metre long and two centimetres thick.
export function stalk(){
 const g=new T.BufferGeometry(),p:number[]=[],q:number[]=[],f:number[]=[]
 for(let i=0;i<=2;i++){const u=i/2-.5,y=.12*(.25-u*u);for(let j=0;j<3;j++){const a=j*2*PI/3+PI/2;p.push(u,y+.010*sin(a),.010*cos(a));q.push(0,.55+.6*sin(a),.75*cos(a))}}
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){const a=3*i+j,b=3*i+(j+1)%3;f.push(a,b,a+3,b,b+3,a+3)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setIndex(f);g.normalizeNormals();return g
}
// The evening's hay, thrown down in the corner by somebody who knew when the lorry would come. Softer and
// greyer than the straw, and drawn with the same four pictures: a heap needs a twentieth of what it did.
export function armful(few:boolean){
 const root=new T.Group(),r=rand(57),map=tufts(2.6),tile=new T.PlaneGeometry(1,1,2,1).rotateX(-PI/2),many=few?60:190,own=new Float32Array(many),paint=new T.MeshStandardMaterial({map,alphaTest:.42,side:T.DoubleSide,roughness:.85}),tiles=new T.InstancedMesh(tile,paint,many)
 {const q=tile.attributes.position as T.BufferAttribute;for(let i=0;i<q.count;i++)q.setY(i,.22*(.25-q.getX(i)**2))}
 drawn_(paint)
 const heap=(x:number,z:number)=>.26*exp(-((hypot(x,z*1.1)/(.36+.10*noise(x*4+3,z*4)))**2.2))+.05*noise(x*9,z*9)*exp(-hypot(x,z)*2),o=new T.Object3D(),n=V(),a=V(),s=V(),m=new T.Matrix4(),c=new T.Color()
 const put=(x:number,z:number,tip:number)=>{const d=.04;n.set(heap(x-d,z)-heap(x+d,z),2*d,heap(x,z-d)-heap(x,z+d)).normalize();const t=2*PI*r();a.set(cos(t),0,sin(t));a.addScaledVector(n,-a.dot(n)).normalize().addScaledVector(n,tip).normalize();s.crossVectors(a,n).normalize();n.crossVectors(s,a);o.quaternion.setFromRotationMatrix(m.makeBasis(a,n,s));o.position.set(x,heap(x,z)+.02+.02*r(),z)}
 for(let i=0;i<many;i++){const d=.56*sqrt(r()),t=2*PI*r();own[i]=floor(r()*kinds);put(d*cos(t),d*sin(t),.25*(r()-.4));const l=mix(.16,.34,r());o.scale.set(l,l,l*mix(.4,.7,r()));o.updateMatrix();tiles.setMatrixAt(i,o.matrix);const v=mix(.40,.95,r())*mix(.6,1,clip(o.position.y/.2));tiles.setColorAt(i,c.setRGB(.74*v,.75*v,.64*v))}
 tile.setAttribute('own',new T.InstancedBufferAttribute(own,1))
 const shape=stalk(),dry=new T.MeshStandardMaterial({color:0xffffff,roughness:.7}),count=few?160:700,stalks=new T.InstancedMesh(shape,dry,count)
 for(let i=0;i<count;i++){const d=.62*r()**.6,t=2*PI*r();put(d*cos(t),d*sin(t),.9*(r()-.3));o.scale.set(.06+.20*r(),.07+.05*r(),.07+.08*r());o.updateMatrix();stalks.setMatrixAt(i,o.matrix);const v=mix(.35,.8,r());stalks.setColorAt(i,r()<.5?c.setRGB(.35*v,.32*v,.185*v):c.setRGB(.44*v,.37*v,.20*v))}
 tiles.receiveShadow=stalks.receiveShadow=stalks.castShadow=true;root.add(tiles,stalks);root.traverse(q=>{q.frustumCulled=false});root.name='Hay for the night'
 return {root,dispose(){root.removeFromParent();for(const x of [map,tile,paint,tiles,shape,dry,stalks])x.dispose()}}
}
