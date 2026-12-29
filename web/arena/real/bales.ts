// Small bales of straw as the public sits on them, end to end along a bank, with cream cloth over the tops (Piazza di Siena, May 2024).
// A box in the colour of straw looks like a crate from the next seat: these are pressed out of shape, tied twice, show the stalks they are
// made of (the straw of our own stable) and have some that stand out.
//
//   bales(s,[{x,y,z,yaw,tone:.9,cloth:true}],rise)      y is the ground below, x runs along the bale, `rise` how the ground lies
//   packs(s,[{kind:'tote',x,y,z,yaw,hue:0xd9cfb6}])     what they carried up there
//
// From ten metres a bale has 100 triangles, from fifty 16: a whole slope of them is one draw.
import * as T from 'three'
import {rand} from '../../mesh'
import {picture} from '../../view/textures'
import type {Stage} from './stage'
import {aside} from './yard'

export type Bale={x:number,y:number,z:number,yaw:number,tone:number,cloth?:boolean}
const {PI,abs,cos,hypot,max,min,sin}=Math
export const bale={long:.94,high:.39,deep:.46} as const
const hx=bale.long/2,hy=bale.high/2,hz=bale.deep/2,round_=.05
const wave=(x:number,y:number,z:number)=>sin(x*13.1+y*7.3+1.3)*sin(z*17.7-y*11.9+.4)*.6+sin(x*31.7+z*9.1)*sin(y*37.1+x*5.3)*.4
type V=[number,number,number]
// From a place on the plain box to the pressed one: soft edges, a belly between the strings, and pulled in where they are.
const ties=[-.215,.195]
function pressed(p:V,out=0):{p:V,n:V}{
 const q:V=[max(-hx+round_,min(hx-round_,p[0])),max(-hy+round_,min(hy-round_,p[1])),max(-hz+round_,min(hz-round_,p[2]))],d:V=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],l=hypot(...d)||1,n:V=[d[0]/l,d[1]/l,d[2]/l]
 let k=round_+out+.017*wave(...p);for(const t of ties)k-=.017*Math.exp(-(((p[0]-t)/.045)**2))
 return {p:[q[0]+n[0]*k,q[1]+n[1]*k+hy,q[2]+n[2]*k],n}
}
type Level=0|1|2
function body(level:Level){
 const low=level===2
 const P:number[]=[],N:number[]=[],U:number[]=[],C:number[]=[],I:number[]=[],r=rand(41)
 const put=(p:V,n:V,u:number,v:number,c:number,hue:V=[1.75,1.58,1.38])=>{P.push(...p);N.push(...n);U.push(u/.62,v/.62);C.push(hue[0]*c,hue[1]*c,hue[2]*c);return P.length/3-1}
 const side=(nu:number,nv:number,at:(u:number,v:number)=>V,uv:(p:V)=>[number,number],lit:number)=>{
  const from=P.length/3
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const o=at(-1+2*i/nu,-1+2*j/nv),{p,n}=pressed(o),[a,b]=uv(o);put(p,n,a,b,lit*(.50+.50*min(1,p[1]/.17))*(.90+.20*r()))}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=from+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,b,d,a,d,c)}
 }
 const a=[9,4,2][level],b=[4,2,1][level],e=[4,2,1][level]
 side(a,b,(u,v)=>[u*hx,v*hy,hz],p=>[p[0]+1.3,p[1]],1);side(a,b,(u,v)=>[-u*hx,v*hy,-hz],p=>[p[0]+.2,p[1]+.31],.95)
 side(a,e,(u,v)=>[u*hx,hy,-v*hz],p=>[p[0]+.7,p[2]+.44],1.08)
 // The cut ends show the stalks from the front, darker.
 side(e,b,(u,v)=>[hx,v*hy,-u*hz],p=>[p[2]*1.6+.1,p[1]*1.6+.7],.84);side(e,b,(u,v)=>[-hx,v*hy,u*hz],p=>[p[2]*1.6+.6,p[1]*1.6+.2],.80)
 if(!level)for(const t of ties){const path:V[]=[];for(let i=0;i<=5;i++)path.push([t,-hy+2*hy*i/5,hz]);for(let i=1;i<=5;i++)path.push([t,hy,hz-2*hz*i/5]);for(let i=1;i<=5;i++)path.push([t,hy-2*hy*i/5,-hz])
   path.forEach((q,i)=>{const {p,n}=pressed(q,.004),k=.7+.3*(i%2);for(const w of [-.005,.005])put([p[0]+w,p[1],p[2]],n,.31,.31,k,[1.1,.52,.24]);if(i){const o=P.length/3-4;I.push(o,o+1,o+3,o,o+3,o+2)}})}
 if(!low){
  for(let i=0;i<(level?16:96);i++){
   // Most stand out along the edges and at the foot, where nobody has sat.
   const f=r(),o:V=f<.42?[(r()*2-1)*hx,(r()*2-1)*hy,r()<.6?hz:-hz]:f<.76?[(r()*2-1)*hx,hy,(r()<.5?-1:1)*hz*(.75+.25*r())]:[r()<.5?-hx:hx,(r()*2-1)*hy,(r()*2-1)*hz],{p,n}=pressed(o),long=.035+.10*r()*r()+.02*r(),d:V=[n[0]*.7+(r()-.5)*1.7,n[1]*.6+(r()-.62)*.9,n[2]*.7+(r()-.5)*1.1],l=hypot(...d),w=.0022,c=(.8+.7*r())*(.55+.45*min(1,p[1]/.17)),g=[d[2]/l*w,w*.6,-d[0]/l*w]
   const k=put([p[0]-g[0],p[1]-g[1],p[2]-g[2]],n,.2,.1,c);put([p[0]+g[0],p[1]+g[1],p[2]+g[2]],n,.2,.1,c);put([p[0]+d[0]/l*long,p[1]+d[1]/l*long,p[2]+d[2]/l*long],n,.2,.1,c*1.15);I.push(k,k+1,k+2)}
  // And what has fallen out of it lies round about, most of it where their feet are.
  for(let i=0;i<(level?14:64);i++){
   const x=(r()*2-1)*(hx+.22),z=(r()<.62?1:-1)*(hz+.02+.55*r()*r()),turn=r()*6.283,long=(level?.13:.07)+.13*r(),w=(level?.006:.0028),c=.62+.62*r(),y=.034+.012*r(),dx=cos(turn),dz=sin(turn)
   const k=put([x-dz*w,y,z+dx*w],[0,1,0],.2,.1,c);put([x+dz*w,y,z-dx*w],[0,1,0],.2,.1,c);put([x+dx*long,y+.012*r(),z+dz*long],[0,1,0],.2,.1,c*1.1);I.push(k,k+1,k+2)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g
}
// Old curtain cloth, thrown over the row and pulled straight by whoever sat down: it hangs lower at the back, its hem is never level.
function spread(level:Level){
 const n=[9,4,2][level],m=[12,7,4][level],P:number[]=[],I:number[]=[],half=.505
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  const x=-half+2*half*i/n,front=.13+.045*sin(x*5.1+.6)+.02*sin(x*17),back=.21+.05*sin(x*4.3+2.1),top=2*(hz+.022),long=front+top+back,s=long*j/m,fold=.007*sin(x*23+s*9)+.006*sin(x*11-s*21)
  let y:number,z:number;if(s<front){y=bale.high+.030-(front-s);z=hz+.034+.020*sin(x*19+1)*(front-s)/front}else if(s<front+top){z=hz+.022-(s-front);y=bale.high+.034+fold-.006*cos(z/hz*1.2)}else{y=bale.high+.030-(s-front-top);z=-hz-.034-.024*sin(x*15+2.2)*(s-front-top)/back}
  P.push(x,y,z)
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;I.push(a,c,d,a,d,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()
 // The normals have to look up on the seat.
 const u=g.attributes.normal as T.BufferAttribute;if(u.getY(Math.floor(m/2))<0){for(let k=0;k<I.length;k+=3){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t}g.setIndex(I);g.computeVertexNormals()}
 return g
}
// One draw for all of a kind: every thing shows the form that its distance needs. A longer lens comes nearer.
function lot(s:Stage,name:string,forms:readonly T.BufferGeometry[],mat:T.Material,of:readonly {at:T.Matrix4,hue:T.Color,kind?:number}[],reach:readonly number[]){
 const levels=reach.length+1,all=(k:'position'|'index')=>forms.reduce((a,g)=>a+(k==='index'?g.index!.count:g.getAttribute('position').count),0),mesh=new T.BatchedMesh(of.length,all('position'),all('index'),mat),ids=forms.map(g=>mesh.addGeometry(g)),form=(i:number,l:number)=>ids[(of[i].kind??0)*levels+l]
 of.forEach((o,i)=>{mesh.addInstance(form(i,levels-1));mesh.setMatrixAt(i,o.at);mesh.setColorAt(i,o.hue)})
 if(levels>1){
  const eye=new T.Vector3(),seen=new T.Vector3(1e9,0,0),at=new Uint8Array(of.length).fill(levels-1),P=of.map(o=>new T.Vector3().setFromMatrixPosition(o.at)),draw=T.BatchedMesh.prototype.onBeforeRender as (...a:unknown[])=>void;let lens=0
  mesh.onBeforeRender=function(this:T.BatchedMesh,r,sc,camera,g,m){
   if(camera instanceof T.PerspectiveCamera){
    eye.setFromMatrixPosition(camera.matrixWorld);const wide=.5206*camera.projectionMatrix.elements[5]
    if(eye.distanceToSquared(seen)>.6||abs(wide/lens-1)>.06){seen.copy(eye);lens=wide;P.forEach((p,i)=>{const d=p.distanceTo(eye)*wide;let l=0;while(l<levels-1&&d>reach[l]*(at[i]<=l?1.1:1))l++;if(l!==at[i]){at[i]=l;mesh.setGeometryIdAt(i,form(i,l))}})}
   }
   draw.call(this,r,sc,camera,g,m)
  } as typeof mesh.onBeforeRender
 }
 mesh.name=name;mesh.sortObjects=false;mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();aside(s).add(mesh);return mesh
}
// How things stand on a slope: nearly as the ground lies.
function stand(rise:((x:number,z:number)=>number)|undefined,x:number,y:number,z:number,yaw:number,size:T.Vector3){
 const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);if(rise){const e=.35,n=new T.Vector3((rise(x-e,z)-rise(x+e,z))/(2*e)*.9,1,(rise(x,z-e)-rise(x,z+e))/(2*e)*.9).normalize();q.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n))}
 return new T.Matrix4().compose(new T.Vector3(x,y,z),q,size)
}
export function bales(s:Stage,list:readonly Bale[],rise?:(x:number,z:number)=>number){
 if(!list.length)return
 const straw=new T.MeshStandardMaterial({roughness:.93,vertexColors:true,side:T.DoubleSide}),cloth=new T.MeshStandardMaterial({color:0xddd3bb,roughness:.95,side:T.DoubleSide});straw.name='Straw';cloth.name='Cloth on the straw'
 const levels:readonly Level[]=s.low?[2]:[0,1,2],reach=s.low?[]:[9,48]
 const put=(b:Bale,flip:boolean)=>{const k=flip?b.tone:.88+.16*(b.tone*13%1),turn=flip&&b.tone*77%1<.4?PI:0;return {at:stand(rise,b.x,b.y-.03,b.z,b.yaw+turn,new T.Vector3(1,.94+.12*(b.tone*9%1),.96+.08*(b.tone*23%1))),hue:new T.Color().setRGB(k,k*(flip?.97+.05*(b.tone*31%1):1),k*(flip?.90+.16*(b.tone*17%1):.96+.06*(b.tone*5%1)))}}
 lot(s,'Bales of straw',levels.map(body),straw,list.map(b=>put(b,true)),reach);const over=list.filter(b=>b.cloth);if(over.length)lot(s,'Cloth over the bales',levels.map(spread),cloth,over.map(b=>put(b,false)),reach)
 if(typeof document!=='undefined')void Promise.all([picture('stable/straw',{srgb:true,repeat:true}),s.low?undefined:picture('stable/straw-n',{repeat:true})]).then(([a,b])=>{straw.map=a;if(b){straw.normalMap=b;straw.normalScale.set(.8,.8)}straw.needsUpdate=true},e=>console.warn('Straw without its picture',e))
}
// ---------------------------------------------------------------- what they carried up there
export type Pack={kind:'rucksack'|'tote',x:number,y:number,z:number,yaw:number,hue:number,size?:number}
// Rings of a soft thing one above the other: height, half its width, half its depth, how far it leans back, how dark the cloth lies there.
type Hoop=readonly [number,number,number,number,number]
function sack(kind:Pack['kind'],level:0|1){
 const P:number[]=[],C:number[]=[],I:number[]=[],n=level?7:16
 const skin=(hoops:readonly Hoop[],at:V,crease:number,square:number)=>{
  const from=P.length/3;hoops.forEach(([y,w,d,lean,k],j)=>{for(let i=0;i<=n;i++){const a=2*PI*i/n,c=cos(a),s=sin(a),f=(v:number)=>Math.sign(v)*abs(v)**square,wave=1+crease*sin(a*3+j*1.7)*sin(j*1.3+a);P.push(at[0]+w*f(c)*wave,at[1]+y+crease*.12*sin(a*2+j),at[2]+d*f(s)*wave-lean);const q=k*(.90+.10*sin(a*5+j*2.1));C.push(q,q,q)}})
  for(let j=1;j<hoops.length;j++)for(let i=0;i<n;i++){const a=from+(j-1)*(n+1)+i,b=a+n+1;I.push(a,b,b+1,a,b+1,a+1)}
 }
 const strap=(way:readonly V[],w:number,k:number)=>{way.forEach((p,i)=>{for(const o of [-w,w]){P.push(p[0]+o,p[1],p[2]);C.push(k,k,k)}if(i){const o=P.length/3-4;I.push(o,o+1,o+3,o,o+3,o+2)}})}
 if(kind==='rucksack'){
  skin([[0,.01,.01,0,.5],[.005,.135,.075,0,.62],[.06,.158,.098,.004,.9],[.20,.155,.10,.018,1],[.33,.14,.085,.034,1],[.405,.105,.055,.048,1.08],[.43,.03,.012,.052,.9]],[0,0,0],.05,.62)
  skin([[.05,.01,.01,0,.6],[.055,.095,.03,0,.7],[.12,.112,.046,0,.95],[.20,.108,.042,.006,1.06],[.232,.07,.014,.012,.7]],[0,0,.088],.06,.6)
  if(!level){for(const e of [-1,1])strap([[e*.07,.40,-.10],[e*.085,.33,-.165],[e*.09,.20,-.185],[e*.10,.08,-.14],[e*.115,.03,-.075]],.024,.7);strap([[-.012,.425,-.045],[0,.475,-.05],[.012,.425,-.06]],.016,.6)}
 }else{
  // A bag of canvas that a sponsor gives away stands by itself for a while: it bulges at the foot and falls in at the top.
  skin([[0,.01,.01,0,.6],[.004,.15,.07,0,.7],[.07,.178,.088,0,.94],[.19,.186,.074,.006,1],[.31,.192,.046,.018,1.02],[.365,.19,.026,.034,1.06],[.33,.18,.018,.030,.34]],[0,0,0],.07,.55)
  if(!level)for(const e of [-1,1])strap([[-.075,.355,.022*e-.03],[-.07,.44,.036*e-.02],[-.02,.50+.03*e,.05*e+.01],[.04,.47+.04*e,.05*e+.02],[.075,.355,.022*e-.03]],.011,.92)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g
}
export function packs(s:Stage,list:readonly Pack[],rise?:(x:number,z:number)=>number){
 if(s.low||!list.length)return
 const mat=new T.MeshStandardMaterial({roughness:.88,vertexColors:true,side:T.DoubleSide});mat.name='Bags of the public'
 lot(s,'Bags of the public',(['rucksack','tote'] as const).flatMap(k=>([0,1] as const).map(l=>sack(k,l))),mat,list.map(p=>({kind:p.kind==='tote'?1:0,at:stand(rise,p.x,p.y-.01,p.z,p.yaw,new T.Vector3().setScalar(p.size??1)),hue:new T.Color(p.hue)})),[14])
}
