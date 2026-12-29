// The house of the riding club at the lagoon and what stands round its two rings: white walls with a navy foot under
// old clay tiles, a porch on square pillars, before it the steel frame that gets its white sheets for a show, the low
// white rail with a clipped hedge behind it, the steel hall at the other ring with its gallery, and the blue awnings
// under the trees between the two. Measured from the air and from photographs of 2019 to 2026.
import * as T from 'three'
import {round as walk,type Floor} from '../../content/small'
import type {P3} from './body'
import {Face,membrane} from './joinery'
import {clear} from './parts'
import {Leaves} from './planters-leaves'
import {garden,lot} from './real/garden'
import type {Works} from './real/works'
import {hedge} from './ring-props'
import {lamp} from '../bulbs'
import {group} from '../mesh'
import {paint} from './surfaces'

const {PI,abs,max,min,round,floor,sin,cos,atan2,hypot,sqrt}=Math
type Garden=ReturnType<typeof garden>
type Dine=(x:number,z:number,y:number,n?:number,full?:number)=>void
export const navy=0x1c2a50
const white=()=>paint('render',0xe9e7de),trim=()=>paint('render',navy),wood=()=>paint('timber',navy),pale=()=>paint('timber',0xe6e4da)
// ---------------------------------------------------------------- the roof
// Colonial tiles as they lie on every old house of the city: one row on its back, one row over the joints, pushed up the
// roof with a third of each covered. Burnt in wood kilns, so no two are alike, and black with algae where the water stands.
// Sixteen across and eight up, seen from above: colour in one picture, slope in the other.
let baked:T.MeshStandardMaterial|undefined
function clay(low:boolean){
 if(baked)return baked
 const S=low?512:1024,C=16,R=8,col=new Uint8Array(S*S*4),nor=new Uint8Array(S*S*4),h=new Float32Array(S*S),n2=(x:number,y:number,k:number)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(a:number,b:number)=>lot(((a%k)+k)%k,((b%k)+k)%k,k);return (q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}
 const tones=[[192,130,90],[168,108,74],[206,148,108],[140,90,64],[112,76,58],[216,162,122],[92,64,52],[182,118,80]]
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  // y runs up the roof. A cover sits on two pans and starts a little higher than they do.
  const u=x/S*C,o=((u%1)+1)%1-.5,cover=abs(o)<.31,c=floor(u),w=y/S*R+(cover?.12:.0)+.07*(lot(c,cover?1:2,5)-.5),r=floor(w),v=w-r,id=lot(c,((r%R)+R)%R,cover?3:4),t=tones[floor(id*7.99)],q=o/.31,e=(((u+.5)%1)+1)%1-.5
  const H=cover?.46+.54*sqrt(max(0,1-q*q))-.16*v+.06*(id-.5):.30*(e/.5)**2-.16*v,i=y*S+x;h[i]=H
  // Light does not get into the pans, and just above the edge of a tile lies what the rain has washed down.
  const deep=cover?.80+.20*sqrt(max(0,1-q*q)):.34+.22*(e/.2)**2*.4,lip=v<.10?.62+3.8*v:1,grime=n2(x/S*8,y/S*6,8)*.55+n2(x/S*23,y/S*19,23)*.45,alga=max(0,min(1,(grime-.41)*4.0))*(cover?.66:.84),grain=.92+.16*lot(x,y,1),k=deep*lip*grain*(.88+.24*lot(id*97|0,2))
  for(let j=0;j<3;j++)col[i*4+j]=max(0,min(255,(t[j]*[.88,.90,.92][j]*(1-alga)+[54,49,43][j]*alga)*k));col[i*4+3]=255}
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const at=(a:number,b:number)=>h[((b+S)%S)*S+(a+S)%S],i=(y*S+x)*4,dx=(at(x+1,y)-at(x-1,y))*(low?1.6:3.2),dy=(at(x,y+1)-at(x,y-1))*(low?1.2:2.2),l=1/hypot(dx,dy,1);nor[i]=128-127*dx*l;nor[i+1]=128-127*dy*l;nor[i+2]=127+127*l;nor[i+3]=255}
 const tex=(d:Uint8Array<ArrayBuffer>,srgb:boolean)=>{const t=new T.DataTexture(d,S,S);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
 baked=new T.MeshStandardMaterial({map:tex(col,true),normalMap:tex(nor,false),roughness:.94,vertexColors:true});baked.name='Clay tiles';baked.userData.keep=true;return baked
}
// Every slope is a flat piece with four corners: along its eave from a to c, up to d and e. Old rafters give way, so the ridge
// and the eave are never quite straight, and the pieces are cut small enough to show it.
export class Tiled{
 p:number[]=[];n:number[]=[];u:number[]=[];c:number[]=[]
 constructor(readonly k:Works){}
 slope(a:P3,c:P3,d:P3,e:P3,under?:T.Material){
  const {b,low}=this.k,mix=(p:P3,q:P3,t:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],U=mix([0,0,0],[c[0]-a[0],c[1]-a[1],c[2]-a[2]],1),L=hypot(...U),V:P3=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],X:P3=[U[0]/L,U[1]/L,U[2]/L],dot=(p:P3,q:P3)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],s=dot(V,X),Y0:P3=[V[0]-X[0]*s,V[1]-X[1]*s,V[2]-X[2]*s],l=hypot(...Y0),Y:P3=[Y0[0]/l,Y0[1]/l,Y0[2]/l],N:P3=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],up=N[1]<0?-1:1
  const nx=low?2:max(1,round(L/2.2)),ny=low?1:max(1,round(l/2)),at=(i:number,j:number):P3=>{const q=mix(mix(a,c,i/nx),mix(e,d,i/nx),j/ny),w=low?0:.075*(lot(q[0]*.9|0,q[2]*.9|0,3)-.62)*(i&&i<nx?1:.35);return [q[0],q[1]+w,q[2]]},put=(q:P3)=>{const r:P3=[q[0]-a[0],q[1]-a[1],q[2]-a[2]],t=.80+.34*lot(q[0]*.31|0,q[2]*.31|0,q[1]|0);this.p.push(q[0],q[1]+.03,q[2]);this.n.push(N[0]*up,N[1]*up,N[2]*up);this.u.push(dot(r,X)*up/3.36+a[2]*.13,dot(r,Y)/3.04);this.c.push(t,t*.99,t*.98)}
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];for(const o of up>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])put(q[o])}
  // The ends of the lowest tiles, and the boards one sees from below.
  const m=paint('brick',0x9b5a3e),dark=paint('brick',0x4a2f26),n=low?0:min(170,round(L/.21));for(let i=0;i<n;i++){const q=mix(a,c,(i+.5)/n),h=.028+.02*lot(i,L|0);b.hue=[.8+.5*lot(i,1),.8+.42*lot(i,1),.8+.36*lot(i,1)];b.pipe(m,[[q[0]-Y[0]*h*2,q[1]+.05-Y[1]*h*2,q[2]-Y[2]*h*2],[q[0]+Y[0]*.2,q[1]+.05+Y[1]*.2,q[2]+Y[2]*.2]],.062,5)}b.hue=undefined
  b.bar(dark,[a[0],a[1]-.02,a[2]],[c[0],c[1]-.02,c[2]],.06,.07,false);if(under)b.quad(under,[a[0],a[1]-.05,a[2]],[e[0],e[1]-.05,e[2]],[d[0],d[1]-.05,d[2]],[c[0],c[1]-.05,c[2]])
 }
 // Round caps in mortar over a ridge or a hip.
 cap(a:P3,c:P3,r=.13){const {b,low}=this.k,l=hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),n=low?1:max(1,round(l/.42)),m=paint('brick',0x9a5b42),w=paint('render',0xb9ad9c);b.bar(w,[a[0],a[1]-.02,a[2]],[c[0],c[1]-.02,c[2]],r*2.1,.10,false);for(let i=0;i<n;i++){const p=(t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t+.03+.02*lot(i,l|0),a[2]+(c[2]-a[2])*t],q=.72+.55*lot(i,2,l|0);b.hue=[q,q*.97,q*.94];b.pipe(m,[p(i/n),p(min(1,(i+1.12)/n))],r*(1-.08*(i%2)),low?5:7)}b.hue=undefined}
 hip(f:Face,o:{u0:number,u1:number,o0:number,o1:number,v:number,rise:number,trim:T.Material,under?:T.Material}){
  const {b}=f,w=o.u1-o.u0,d=o.o1-o.o0,q=min(w,d)/2,v=o.v,t=v+o.rise,A=(u:number,z:number,h:number)=>f.at(u,h,z),{u0,u1,o0,o1}=o,i0=u0+q,i1=u1-q,j0=o0+q,j1=o1-q
  this.slope(A(u0,o1,v),A(u1,o1,v),A(i1,j1,t),A(i0,j1,t),o.under);this.slope(A(u1,o0,v),A(u0,o0,v),A(i0,j0,t),A(i1,j0,t),o.under);this.slope(A(u1,o1,v),A(u1,o0,v),A(i1,j0,t),A(i1,j1,t),o.under);this.slope(A(u0,o0,v),A(u0,o1,v),A(i0,j1,t),A(i0,j0,t),o.under)
  if(i1-i0>.3)this.cap(A(i0,(j0+j1)/2,t+.03),A(i1,(j0+j1)/2,t+.03));else if(j1-j0>.3)this.cap(A((i0+i1)/2,j0,t+.03),A((i0+i1)/2,j1,t+.03))
  for(const [p,r] of [[[u0,o1],[i0,j1]],[[u1,o1],[i1,j1]],[[u0,o0],[i0,j0]],[[u1,o0],[i1,j0]]])this.cap(A(p[0],p[1],v+.03),A(r[0],r[1],t+.03),.11)
  for(const [p,r] of [[[u0,o1],[u1,o1]],[[u1,o1],[u1,o0]],[[u1,o0],[u0,o0]],[[u0,o0],[u0,o1]]])b.bar(o.trim,A(p[0],p[1],v-.13),A(r[0],r[1],v-.13),.1,.18)
 }
 end(name:string){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(Array.from({length:this.p.length/3},(_,i)=>i));const m=new T.Mesh(g,clay(this.k.low));m.name=name;m.castShadow=m.receiveShadow=true;group(this.k.stage.root).add(m)}
}
// ---------------------------------------------------------------- the rail
// Square posts of concrete with a flat top rail, painted white every winter and scuffed by summer; along the club a navy foot
// that keeps the sand in. from and to are metres along the rail of the floor.
export function rail(k:Works,f:Floor,from:number,to:number,foot=true){
 const {b,low}=k,r=walk(f),n=max(1,round((to-from)/2.35)),W=pale(),N=paint('concrete',navy),at=(i:number)=>r.at(from+(to-from)*i/n)
 for(let i=0;i<=n;i++){const p=at(i),[a,c]=p.out,t=.02*(lot(i,from)-.5);b.bar(W,[p.x+a*.07,-.05,p.z+c*.07],[p.x+a*(.03+t),1.0,p.z+c*(.03+t)],.10,.13,false)
  if(i<n){const q=at(i+1),v=1.03+.012*(lot(i,3)-.5);b.bar(W,[p.x+a*.02,v,p.z+c*.02],[q.x+q.out[0]*.02,v,q.z+q.out[1]*.02],.16,.105,!low);if(foot)b.bar(N,[p.x+a*.13,.15,p.z+c*.13],[q.x+q.out[0]*.13,.15,q.z+q.out[1]*.13],.05,.36,false)}}
}
// The hedge behind it, clipped to the height of the rail, one length after the other.
export function clippedHedge(g:Garden,f:Floor,from:number,to:number,h=.86,off=.55){
 const r=walk(f),n=max(1,round((to-from)/2.3));for(let i=0;i<n;i++){const p=r.at(from+(to-from)*(i+.5)/n);g.put(hedge((to-from)/n+.12,h*(.95+.09*lot(i,from))),p.x+p.out[0]*off,p.z+p.out[1]*off,atan2(-p.along[1],p.along[0]))}
}
// A wicket of navy pales between two posts.
export function wicket(k:Works,x:number,z:number,yaw:number,w:number){
 const f=new Face(k.b,x,0,z,yaw),m=wood(),n=k.low?6:round(w/.115);for(const s of [-1,1])f.box(m,s*w/2-.08,s*w/2+.08,0,1.12,-.08,.08,'b');for(let i=0;i<n;i++){const u=-w/2+.12+(w-.24)*i/(n-1);f.box(m,u-.032,u+.032,.08,.94+.04*cos(i*.55),-.012,.012,'b')}for(const v of [.26,.74])f.box(m,-w/2+.08,w/2-.08,v-.04,v+.04,-.045,-.012,'lr');k.b.bar(m,f.at(-w/2+.1,.28,-.03),f.at(w/2-.1,.72,-.03),.03,.07,false)
}
// ---------------------------------------------------------------- the house
// A sash window with navy boards round it, a glazed door, an iron lantern on its arm.
function sash(k:Works,f:Face,u:number,v:number,w:number,h:number){const N=wood(),t=.19;for(const s of [-1,1])f.box(N,u+s*(w/2+t/2)-t/2,u+s*(w/2+t/2)+t/2,v-t,v+h+t,0,.05,'k');f.box(N,u-w/2,u+w/2,v+h,v+h+t,0,.05,'klr');f.box(N,u-w/2-.05,u+w/2+.05,v-t,v,0,.09,'k');f.window(k,u,v,w,h,{frame:pale(),bars:[1,2],wide:.05,out:.03,sill:false})}
function door(k:Works,f:Face,u:number,w=1.25,h=2.35,y=.35){const N=wood(),t=.19;for(const s of [-1,1])f.box(N,u+s*(w/2+t/2)-t/2,u+s*(w/2+t/2)+t/2,y,y+h+t,0,.05,'kb');f.box(N,u-w/2,u+w/2,y+h,y+h+t,0,.05,'klr');f.window(k,u,y+.62,w,h-.62,{frame:pale(),bars:[2,3],wide:.03,out:.03,sill:false});f.box(pale(),u-w/2,u+w/2,y,y+.62,0,.06,'kb')}
function lantern(k:Works,f:Face,u:number,v:number,o:number){const I=paint('steel',0x17191c);f.box(I,u-.09,u+.09,v,v+.03,o+.07,o+.25,'');f.box(I,u-.10,u+.10,v+.30,v+.34,o+.06,o+.26,'');for(const [x,z] of [[-.08,.08],[.08,.08],[-.08,.24],[.08,.24]] as const)k.b.bar(I,f.at(u+x,v+.03,o+z),f.at(u+x*1.15,v+.3,o+z),.014,.014,false);k.b.bar(I,f.at(u,v+.4,o+.16),f.at(u,v+.46,o),.02,.03);const p=f.at(u,v+.16,o+.16);lamp(k.stage.root,p[0],p[1],p[2],.06,.11,.06)}
// The outer half of an air conditioner on its two brackets: a round grille before the fan, ribs beside it, and the hose that drips down the wall.
function condenser(k:Works,f:Face,u:number,v:number,i=0){
 const {b,low}=k,I=paint('steel',0x55595b),C=paint('fibre',i%2?0xd3d0c4:0xdedcd4),dark=paint('steel',0x24282a);f.box(C,u-.41,u+.41,v,v+.56,.09,.40,'');if(low)return
 const R=.225,c=u-.10,h=v+.28,ring=(r:number,o:number)=>Array.from({length:19},(_,j)=>f.at(c+r*cos(j*PI/9),h+r*sin(j*PI/9),o));for(let j=0;j<18;j++){const a=j*PI/9,e=a+PI/9;b.tri(dark,f.at(c,h,.404),f.at(c+R*cos(a),h+R*sin(a),.404),f.at(c+R*cos(e),h+R*sin(e),.404),f.way(0,0,1))}
 for(const [r,w] of [[R,.011],[R*.72,.004],[R*.44,.004],[R*.16,.012]])b.pipe(C,ring(r,.418),w,w>.01?5:3);for(let j=0;j<8;j++){const a=j*PI/4+.2;b.pipe(C,[f.at(c+.03*cos(a),h+.03*sin(a),.421),f.at(c+R*cos(a),h+R*sin(a),.421)],.004,3)}
 for(let j=0;j<9;j++)f.box(dark,u+.18,u+.37,v+.07+j*.047,v+.085+j*.047,.40,.403,'k');for(const g of [-.3,.3]){b.bar(I,f.at(u+g,v-.02,.44),f.at(u+g,v-.02,0),.035,.035,false);b.bar(I,f.at(u+g,v-.02,.40),f.at(u+g,v-.26,.01),.022,.022,false)}
 b.pipe(paint('fibre',0xe6e4da),[f.at(u+.41,v+.14,.20),f.at(u+.52,v+.10,.12),f.at(u+.54,v-.10,.04),f.at(u+.54,-.2,.035)],.017,5);b.pipe(paint('fibre',0x2a2c2e),[f.at(u+.41,v+.22,.20),f.at(u+.60,v+.30,.08),f.at(u+.61,v+.62,.03)],.022,5)
}
// The end of the house, where nobody is received: narrow windows of tilting glass high up over the washrooms, a door of boards to the kitchen with a bulkhead lamp
// over it, the machines that cool the rooms, the meters in their cupboard, and a downpipe with a stain round its foot.
function yardWall(k:Works,f:Face,from:number,to:number){
 const {b,low}=k,N=trim(),Z=paint('zinc',0xa9aeb0),G=pale(),L=to-from,at=(t:number)=>from+L*t;f.box(N,from,to,-.4,.55,0,.03,'bk')
 // Of four tilting windows one is always shut.
 for(const [i,t] of [.10,.175,.25,.70].entries()){const u=at(t),w=.82,h=.62,v=2.02;f.window(k,u,v,w,h,{frame:G,bars:[1,1],wide:.045,out:.03,sill:true});for(let j=0;j<(low?0:4);j++){const y=v+.03+j*.147,tip=i===2?0:.075;b.leaf(paint('glass',0x87969a),f.at(u-w/2+.04,y,.02+tip),f.at(u+w/2-.04,y,.02+tip),f.at(u+w/2-.04,y+.135,.02),f.at(u-w/2+.04,y+.135,.02))}}
 for(const t of [.42,.86])sash(k,f,at(t),1.2,1.2,1.5)
 {const u=at(.56),D=wood();f.box(D,u-.62,u+.62,.02,2.38,0,.05,'b');for(let j=0;j<(low?1:7);j++){const a=u-.50+j*1.0/7;f.box(D,a+.006,a+(low?1:1/7)-.006,.06,2.26,.05,.068+.004*lot(j,3),'')}f.box(paint('steel',0x9a9c98),u+.36,u+.40,1.04,1.18,.07,.11,'');f.box(paint('concrete',0x8f8b80),u-.9,u+.9,-.4,.02,0,1.0,'b');f.box(paint('steel',0x2a2d30),u-.12,u+.12,2.52,2.66,0,.09,'');f.box(paint('fibre',0xe9e4d2),u-.09,u+.09,2.54,2.64,.09,.10,'k')
  // A bottle of gas for the stove in its cage, and a broom that leans there.
  if(!low){for(const [g,c] of [[1.35,0x3d6a8a],[1.75,0x40708f]] as const){const p=f.at(u+g,0,.30);b.turn(paint('steel',c),p[0],p[2],[[.17,p[1]],[.175,p[1]+.10],[.175,p[1]+.42],[.12,p[1]+.52],[.05,p[1]+.55],[.05,p[1]+.64],[0,p[1]+.64]],12)}for(const y of [.05,.45,.85])b.pipe(Z,[f.at(u+1.08,y,.03),f.at(u+1.08,y,.58),f.at(u+2.02,y,.58),f.at(u+2.02,y,.03)],.012,4);for(let j=0;j<=7;j++)b.pipe(Z,[f.at(u+1.08+j*.134,-.2,.58),f.at(u+1.08+j*.134,.85,.58)],.007,3);b.pipe(paint('timber',0xa98a5c),[f.at(u-1.12,.10,.34),f.at(u-1.02,1.48,.04)],.013,5);f.box(paint('timber',0x9a7c44),u-1.30,u-.94,-.02,.12,.30,.38,'')}}
 for(const [i,[t,v]] of ([[.325,1.75],[.488,2.35],[.775,1.62]] as const).entries())condenser(k,f,at(t),v,i)
 // The cupboard of the meters and its pipe.
 {const u=at(.93);f.box(paint('fibre',0xb9bab2),u-.33,u+.33,.95,1.75,0,.17,'');if(!low){f.box(paint('steel',0x6a6e70),u-.005,u+.005,.98,1.72,.17,.173,'k');f.box(paint('glass',0x2c3438),u-.24,u-.08,1.42,1.60,.17,.174,'k');b.pipe(Z,[f.at(u+.2,1.75,.06),f.at(u+.2,3.1,.05)],.022,5);b.pipe(Z,[f.at(u-.1,.95,.06),f.at(u-.1,-.3,.05)],.022,5)}}
 for(const t of [.02,.63]){const u=at(t);b.pipe(Z,[f.at(u,3.28,.55),f.at(u,3.05,.09),f.at(u,-.05,.09)],.045,low?4:8);if(!low)for(const y of [.7,2.0])f.box(Z,u-.07,u+.07,y,y+.03,.0,.10,'k')}
}
// Where everything of the house lies, in metres of the ring: its front looks to +x. The garden before it is higher than the
// sand by the length of a forearm, the porch another step.
export const terrace=.45,house={wall:-48.6,porch:-44.9,wing:-47.1,z0:16.9,z1:44.9,north:-1.6,south:57.2,back:-69.8}
export function clubhouse(k:Works,g:Garden,dine:Dine,night:boolean){
 const {b,low}=k,H=house,Y=terrace,W=white(),N=trim(),R=new Tiled(k),F=new Face(b,0,Y,0,PI/2),u=(z:number)=>-z,fascia=paint('timber',0x2b2f45),under=paint('timber',0x5a4433)
 // The fronts of the wings stand half under the sheets, so they are laid in fields. At night the light there comes from the straw lamps.
 const front=(z0:number,z1:number,h:number)=>{const m=round((z1-z0)/2.3),v=[-.4,1,2.4,h];for(let i=0;i<m;i++)for(let j=0;j<3;j++){const z=z0+(z1-z0)*i/m,e=z+(z1-z0)/m;if(night)b.hue=z>awning.z0-1&&z<awning.z1?[.50,.40,.31]:[.70,.70,.68];F.sheet(W,u(e),v[j],u(z),v[j+1],H.wing);b.hue=undefined}}
 // The body, its two wings before it, and the floor of the porch one step above the garden.
 F.box(W,u(H.south),u(H.north),-.4,3.4,H.back,H.wall,'bt');for(const [z0,z1,h] of [[H.north,H.z0-.2,3.8],[H.z1+.4,H.south,4.4]] as const){F.box(W,u(z1),u(z0),-.4,h,H.wall,H.wing,'bkf');front(z0,z1,h);F.box(N,u(z1)-.02,u(z0)+.02,-.4,.55,H.wall,H.wing+.03,'bk');F.box(N,u(z1)-.02,u(z0)+.02,h-.22,h,H.wall,H.wing+.04,'bk')}
 F.box(paint('stone',0x9d8a78),u(H.z1),u(H.z0),-.4,.26,H.wall,H.porch+.75,'b');F.box(paint('brick',0x8d4d38),u(H.z1),u(H.z0),.26,.28,H.wall,H.porch+.75,'b')
 // The room behind the pillars lies in shade: cream walls with a navy foot, tall doors, whatever hangs there.
 F.sheet(paint('render',night?0x94785c:0xcfc3a9),u(H.z1),.28,u(H.z0),3.4,H.wall+.03);F.box(N,u(H.z1),u(H.z0),.28,.92,H.wall,H.wall+.05,'k');for(let i=0,z=H.z0+2.2;z<H.z1-1.5;z+=4.05,i++){const q=new Face(b,H.wall+.05,Y,z,PI/2);if(i%3===1)sash(k,q,0,1.1,1.5,1.5);else door(k,q,0,1.7,2.4,.28)}
 // ---- square pillars with a navy band under their heads, a planted pot at the foot of each ----
 const n=6,P=paint('render',0xf0eee6);for(let i=0;i<=n;i++){const z=H.z0+.7+(H.z1-H.z0-1.3)*i/n,q=new Face(b,H.porch,Y,z,PI/2);q.box(P,-.27,.27,.2,2.76,-.27,.27,'bt');q.box(N,-.31,.31,2.42,2.50,-.31,.31,'');q.box(P,-.33,.33,2.66,2.80,-.33,.33,'');lantern(k,q,0,1.62,.27)
  if(i<n){const c=[H.porch+1.15+.2*lot(i,5),z+.75+.3*lot(i,6)] as const,m=paint('render',0xdedbd0);b.turn(m,c[0],c[1],[[.17,Y],[.28,Y+.5],[.25,Y+.5],[.24,Y+.44],[0,Y+.44]],low?5:4,[0,1,0],undefined,PI/4,PI/4+2*PI);g.row([c[0]-.08,c[1]-.1],[c[0]+.08,c[1]+.1],{leaf:i%3?'fern':'croton',h:.8+.4*lot(i,8),wide:.2,thick:12,y:Y+.44,cards:6})}}
 b.bar(wood(),F.at(u(H.z1),2.92,H.porch),F.at(u(H.z0),2.92,H.porch),.2,.26)
 // ---- the roofs: one long slope from the ridge down over the porch, the wings a hand higher with their own ----
 R.hip(F,{u0:u(H.z1+1.2),u1:u(.6),o0:H.back-.6,o1:-43.6,v:3.42,rise:4.2,trim:fascia,under})
 R.hip(F,{u0:u(H.south+.7),u1:u(H.z1-5),o0:-63.4,o1:H.wing+.85,v:4.42,rise:2.9,trim:fascia,under});R.hip(F,{u0:u(8.4),u1:u(H.north-.7),o0:-62.6,o1:H.wing+.85,v:3.82,rise:2.3,trim:fascia,under})
 k.shades.push((x,y,z,ny)=>x>H.wall-.2&&x<H.porch+1.3&&z>H.z0-.4&&z<H.z1+.4&&y<3.9?(night?.08:.16)+(night?.2:.5)*max(0,(x-H.wall)/(H.porch+1.3-H.wall)-.35)*(ny<0?.6:1):undefined)
 // ---- the wings: a door beside the porch, windows after it, an iron lantern at the corner ----
 {const q=new Face(b,H.wing,Y,48.2,PI/2);door(k,q,0,1.2,2.4,.3);sash(k,q,-2.5,1.6,1.3,1.6);sash(k,q,-6.2,1.6,1.3,1.6);lantern(k,q,-4.4,2.35,0);q.box(paint('stone',0xa09484),-1.2,1.2,-.4,.15,0,1.2,'b')}
 {const q=new Face(b,H.wing,Y,7.6,PI/2);door(k,q,-5.2,1.2,2.4,.3);sash(k,q,-1.6,1.2,1.3,1.6);sash(k,q,2.2,1.2,1.3,1.6);door(k,q,5.6,1.2,2.4,.3);lantern(k,q,-7.6,2.35,0)}
 yardWall(k,new Face(b,0,Y,H.north,PI),-H.wall+.1,-H.back-.1);yardWall(k,new Face(b,0,Y,H.south,0),H.back+.1,H.wall-.1)
 // Rocking chairs and iron tables on the porch.
 for(let i=0,z=H.z0+2;z<H.z1-1;z+=3.75,i++)dine(H.wall+2.0,z+.5*lot(i,2),Y+.28,3,.45)
 // ---- the big house behind it, two storeys, its tiles darker, three dormers to the ring ----
 const B=new Face(b,-81.2,Y,27.2,PI/2);B.box(W,-30.4,30.4,-.5,6.6,-28,0,'bt');R.hip(B,{u0:-31.6,u1:31.6,o0:-29.2,o1:1.5,v:6.6,rise:6.8,trim:fascia,under});B.box(N,-30.42,30.42,0,.7,-28,.04,'bk')
 for(let i=0;i<13;i++){const a=-27.6+i*4.6;sash(k,B,a,4.0,1.25,1.7);if(!low||i%2)B.box(paint('glass',0x2c3438),a-1.0,a+1.0,.7,2.9,0,.03,'k')}for(const a of [-17,1,18]){const q=B.turned(a,0,-5.6,0);q.box(W,-1.1,1.1,8.6,10.0,-2.6,0,'bt');R.hip(q,{u0:-1.5,u1:1.5,o0:-3,o1:.4,v:10,rise:.9,trim:fascia});sash(k,q,0,8.85,1.1,.95)}
 R.end('Tiles of the clubhouse')
}
// At night the straw itself is what one sees of a lamp: bright where the bulb hangs, amber towards the crown, a dark line between two rounds of the braid.
function straw(at:readonly P3[],low:boolean){
 const m=low?5:13,n=low?7:14,p:number[]=[],c:number[]=[],id:number[]=[],bell=(t:number)=>.035+.205*Math.pow(1-t,.42)*(1-.10*max(0,.18-t)/.18)
 for(let j=0;j<=m*2;j++){const t=j/(m*2),r=bell(t)+(j%2?.010:-.004),near=Math.exp(-(((t-.22)/.30)**2)),k=(.55+6.2*near)*(j%2?1:.55);for(let i=0;i<=n;i++){const a=2*PI*i/n,e=k*(.86+.28*lot(i%n,j,3));p.push(r*cos(a),.43*t,r*sin(a));c.push(e,e*(.50+.20*near),e*(.13+.24*near))}}
 for(let j=0;j<m*2;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;id.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
 // From below one looks past the rim at the bulb.
 const o=p.length/3;p.push(0,.09,0);c.push(6,4.6,3.0);for(let i=0;i<=n;i++){const a=2*PI*i/n;p.push(bell(0)*.96*cos(a),.012,bell(0)*.96*sin(a));c.push(1.9,1.1,.48)}for(let i=0;i<n;i++)id.push(o,o+1+i,o+2+i)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(id);g.computeVertexNormals()
 const w=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),at.length),q=new T.Object3D(),h=new T.Color();at.forEach(([x,y,z],i)=>{q.position.set(x,y,z);q.rotation.set(.05*(lot(i,1)-.5),6.3*lot(i,2),.05*(lot(i,3)-.5));q.scale.setScalar(.94+.12*lot(i,4));q.updateMatrix();w.setMatrixAt(i,q.matrix);const e=.82+.34*lot(i,5);w.setColorAt(i,h.setRGB(e,e*(.94+.08*lot(i,6)),e*(.88+.16*lot(i,7))))})
 w.name='Straw lamps';w.computeBoundingSphere();return w
}
// ---------------------------------------------------------------- the sheets for a show
// Along the whole front a frame of square tube, left standing all year. For the show it carries white sheets, laced on: the front
// one falls to the ring by a metre and a half, so that one sees its face from the sand, a second one lies over its upper edge and
// reaches back to the house at both ends. Lamps of plaited straw hang under it.
export const awning={front:-34.4,z0:4.4,z1:45.8,mid:-40.4,low:3.58,high:5.0}
const slope=(x:number)=>awning.low+(awning.front-x)*(awning.high-awning.low)/(awning.front-awning.mid)
export function sheets(k:Works,dine:Dine,night:boolean){
 const {b,low}=k,A=awning,Y=terrace,M=paint('steel',navy),C=paint('canvas',0xe4e3dc),D=paint('canvas',0xcfd0cb),rope=paint('timber',0x6f675a),n=10,L=A.z1-A.z0,Z=(t:number)=>A.z0+L*t
 // Between two frames the sheet hangs through, and it is never pulled equally tight. Every length has been washed as often as it has.
 const lay=(z0:number,z1:number,x0:number,x1:number,y0:number,y1:number,w:number)=>{for(let i=0;i<w;i++){const a=z0+(z1-z0)*i/w,c=z0+(z1-z0)*(i+1)/w,d=low?0:.09+.10*lot(i,w,round(x0)),g=(.90+.13*lot(i,w,3))*(night?.72:1),P=(o:number)=>(t:number,v:number):P3=>[x0+(x1-x0)*v,y0+(y1-y0)*v-d*sin(PI*t)*(.30+.70*sin(PI*v))-(low?0:.05*sin(PI*t)*(1-v)**4+.014*sin(t*19+v*5+i))-o,c+(a-c)*t]
   b.hue=[g*(night?.80:1),g*(.985+.02*lot(i,w,4)),g*(night?1.10:.95)+.05*g*lot(i,w,5)];membrane(b,C,P(0),low?1:6,low?1:5,false);membrane(b,D,(t,v)=>P(.012)(t,1-v),low?1:6,low?1:5,false);b.hue=undefined
   // Two lengths are laced to each other over the frame, with rope through eyelets.
   if(i&&!low){const at=(v:number,o:number):P3=>[x0+(x1-x0)*v,y0+(y1-y0)*v+.03,a+o];b.pipe(rope,[at(0,0),at(.5,.01),at(1,0)],.013,4);for(let q=0;q<12;q++)b.bar(rope,at((q+.2)/12,-.06),at((q+.7)/12,.06),.012,.012,false)}}
  for(const z of [z0,z1])b.pipe(M,[[x0,y0+.02,z],[x1,y1+.02,z]],.035,low?4:6)}
 lay(A.z0,A.z1,A.front,A.mid,A.low,A.high,n);lay(A.z0,A.z1,A.mid+.7,A.mid-1.5,A.high+.24,A.high+.72,n);for(const [z0,z1,w] of [[A.z0,16.4,3],[34.6,A.z1,3]] as const)lay(z0,z1,A.mid-1.5,-47,A.high+.72,z0<20?6.3:6.7,w)
 // From the back row one more goes down to the tiles of the porch, so that nobody sits in the drip. From the sand it is the strip over the old tiles,
 // and at night the blue tubes on the beam shine up into it.
 lay(16.4,A.z1,A.mid-.1,-44.1,A.high-.14,4.14,7)
 for(let i=0;i<=n;i++){const z=Z(i/n);for(const [x,y] of [[A.front+.12,A.low-.02],[A.mid,A.high+.03]] as const)b.bar(M,[x,Y,z],[x,y,z],.09,.09,false);b.bar(M,[A.front+.12,A.low-.10,z],[A.mid,A.high-.10,z],.07,.10,false);b.bar(M,[A.mid,A.high-.5,z],[A.mid-1.5,A.high+.62,z],.05,.05,false)
  // Braces lean out of the back row to the ground, as they always did.
  if(i%2===0)b.bar(M,[A.mid,3.7,z],[A.front-.5,Y+.05,z+4.0],.05,.05,false)}
 // Two big fans on a post, for the evenings without wind.
 for(const [x,z,yaw] of low?[]:[[-42.6,14.6,PI/2+.5],[-42.9,30.2,PI/2-.35]]as const){const f=new Face(b,x,Y+2.05,z,yaw),I=paint('steel',0x27344f),G=paint('steel',0x3a4150),R=.46,on=(r:number,o:number)=>Array.from({length:21},(_,i)=>f.at(r*cos(i*PI/10),r*sin(i*PI/10),o))
  b.pipe(I,[f.at(0,-2.05,-.12),f.at(0,-.05,-.12)],.035,8);b.slab(I,x,Y+.04,z,.62,.07,.62,'b');f.box(I,-.11,.11,-.11,.11,-.30,-.04,'');for(const [r,o,w] of [[R,-.02,.022],[R,.12,.022],[.32,.16,.006],[.18,.18,.006],[.07,.19,.02]])b.pipe(I,on(r,o),w,w>.01?6:3)
  for(let i=0;i<20;i++){const a=i*PI/10;b.pipe(I,[f.at(.05*cos(a),.05*sin(a),.19),f.at(.32*cos(a),.32*sin(a),.16),f.at(R*cos(a),R*sin(a),.12)],.004,3)}for(let i=0;i<3;i++){const a=i*2.094+x,p=(r:number,t:number,o:number)=>f.at(r*cos(a+t),r*sin(a+t),o);b.quad(G,p(.06,-.3,.03),p(.42,-.22,.02),p(.42,.24,.09),p(.06,.3,.06));b.quad(G,p(.06,.3,.059),p(.42,.24,.089),p(.42,-.22,.019),p(.06,-.3,.029))}}
 // A navy rail for the elbows of the front row.
 for(const v of [.5,.95])b.bar(M,[A.front+.1,Y+v,A.z0],[A.front+.1,Y+v,A.z1],.05,.07,false)
 // ---- tables under it, the lamps over them in twos ----
 const S=paint('timber',0xb7935a),glow:P3[]=[],gap=low?5.4:2.75;for(let i=0,z=A.z0+1.6;z<A.z1-1;z+=gap,i++)for(const [j,x] of [-36.1,-38.5,-41].entries())if(lot(i,j,3)<.93)dine(x+.3*lot(i,j),z+.7*lot(j,i),Y+.02,j===0?5:6,[.95,.82,.62][j])
 for(let i=0,z=A.z0+2;z<A.z1-1;z+=low?5.2:2.6,i++)for(const [j,x] of [-35.9,-38.9].entries()){const X=x+.35*lot(i,j,1),q=z+.5*lot(i,j,2),y=2.80+.12*lot(i,j,4);b.pipe(paint('steel',0x1c1d1f),[[X,y+.36,q],[X,slope(X)-.06,q]],.006,3);if(night){glow.push([X,y,q]);continue}/* Plaited straw: one thick braid laid round and round, the lower ones frayed by the wind. */if(low)b.turn(S,X,q,[[.17,y],[.20,y+.05],[.185,y+.2],[.10,y+.34],[.03,y+.37],[0,y+.37]],6);else{const bell=(t:number)=>[.03+.172*Math.pow(1-t,.42)*(1-.10*Math.max(0,.18-t)/.18),y+.37*t],m=11;for(let e=0;e<m;e++){const [r0,h0]=bell(e/m),[r1,h1]=bell((e+1)/m),g=(e%2?.86:1.04)+.12*lot(i*7+e,j,8);b.hue=[g,g*.985,g*.95];b.turn(S,X,q,[[r0-.004,h0],[(r0+r1)/2+.008,(h0+h1)/2],[r1-.004,h1]],11)}b.hue=undefined}
  b.turn(S,X,q,[[.09,y+.33],[.175,y+.2],[.19,y+.05],[.16,y]],low?6:10);lamp(k.stage.root,X,y+.14,q,.10,.14,.10)}
 if(glow.length)k.stage.root.add(straw(glow,low))
 // Under the sheets, but not on them: what looks up from below has less, what looks out has more.
 k.shades.push((x,y,z,ny)=>x<A.front&&x>(night?-47.3:-47)&&z>A.z0&&z<A.z1&&y<min(slope(x),5.6)+(ny<-.3?.2:-.32)?(ny<-.3?night?.34:.75:(night?.10:.42)+(night?.2:.3)*max(0,1-(A.front-x)/2.4)):undefined)
}
// The tree at the corner of the house (photograph of February 2026): it forks at the knee into half a dozen thin grey stems that lean apart, and from
// the height of the door on it is one loose dome of narrow leaves in flat layers, yellow green where the sun gets to them, with two shoots above the rest.
export function slender(k:Works,root:T.Object3D,x:number,z:number){
 const {b,low}=k,bark=paint('timber',0x8a8272),l=new Leaves(low,29),r=(i:number,j=0)=>lot(i,j,83),tint=new T.Color(),stems=Array.from({length:6},(_,i)=>{const a=i*1.05+.5*r(i,1),q=(m:number,y:number):P3=>[x+m*cos(a+.10*y)+.06*sin(y*3+i),terrace+y,z+m*sin(a+.10*y)];return {a,q,line:[q(.10,0),q(.18,.5),q(.42+.2*r(i,2),1.25),q(.80+.3*r(i,3),2.1),q(1.15+.3*r(i,4),2.9)]}})
 for(const [i,{line}] of stems.entries())for(let j=0;j<4;j++)b.pipe(bark,[line[j],line[j+1]],.062-.011*j-.004*(i%3),low?4:6)
 const n=low?34:88,each=low?26:44
 for(let i=0;i<n;i++){
  const v=(i+.5)/n,a=i*2.39996+.5*r(i,5),spire=i>=n-6,R=spire?.35+.3*r(i,6):2.75*sqrt(max(0,1-((v-.16)/.92)**2))*(i%3===0?.45:.78+.30*r(i,6)),c:P3=spire?[x+(i%2?1.25:-.9)+.5*(r(i,7)-.5),terrace+4.25+.30*((n-i)>>1)+.3*r(i,16),z+(i%2?-.8:.7)+.5*(r(i,17)-.5)]:[x+R*cos(a),terrace+2.25+2.55*v+.35*(r(i,8)-.5)-.10*R,z+R*sin(a)]
  // The bough comes from the stem that leans this way.
  const s=stems.reduce((p,q)=>cos(q.a+.25-a)>cos(p.a+.25-a)?q:p),f=s.line[r(i,9)<.5?3:4];if(!low)b.pipe(bark,[f,[(f[0]+c[0])/2,(f[1]+c[1])/2+.12,(f[2]+c[2])/2],[c[0],c[1]-.08,c[2]]],.013,3)
  const wide=(spire?.26:.66)+.30*r(i,10),flat=spire?.40:.20+.14*r(i,11),tone=.80+.36*r(i,12),up=(c[1]-terrace-2.1)/3
  for(let j=0;j<each;j++){
   const e=r(j,i+100),t=j*2.39996+i,w=sqrt((j+.5)/each),y=(e-.45)*2*flat*sqrt(1-.8*w*w),p:P3=[c[0]+wide*w*cos(t),c[1]+y,c[2]+wide*w*sin(t)],ox=p[0]-x,oz=p[2]-z,o=hypot(ox,oz)||1,edge=min(1,o/2.6),light=max(0,min(1,.18+.55*up+.35*(e-.3)+.22*edge)),young=r(j,i+300)<.16+.5*light*up,g=tone*(.42+.62*light)
   tint.setRGB((young?1.55:1.02)*g,(young?1.42:1.00)*g,(young?.66:.72)*g)
   l.twig('bambooT',p[0],p[1],p[2],[ox/o*.8+(r(j,i+500)-.5)*1.3,.10+.40*r(j,i+700)+.5*up*(spire?2.4:.5),oz/o*.8+(r(j,i+900)-.5)*1.3],(low?.95:.56)*(.65+.7*r(j,i+1100)),(r(j,i+1300)-.5)*1.9,{sag:.62*(1-.7*up),out:[ox/o*.4,.9,oz/o*.4],n:[ox/o*.7,.45+.5*up,oz/o*.7],ao:min(1,.46+.54*light),sway:.18+.30*edge,tint})
  }
 }
 const m=l.build();m.name='The tree at the corner of the house';m.castShadow=true;root.add(m)
}
// Before the left wing one bush is clipped as round as a mill stone, higher than a table and wider than two people can reach round. The shears go over
// it in arcs, so its edge is soft and its top not quite level, and between the leaves of the side it is dark.
export function drum(root:T.Object3D,x:number,z:number,y:number,R:number,h:number,low:boolean){
 const l=new Leaves(low,31),tint=new T.Color(),r=(i:number,j:number)=>lot(i,j,87),lump=(a:number,v:number)=>.022*sin(a*3+1)+.018*sin(a*7+v*5)+.014*sin(a*13-v*9),profile=[[0,.955],[.80,.965],[.93,.94],[.965,.86],[.965,.45],[.93,.05],[.90,0]]
 const core=new T.Mesh(new T.LatheGeometry(profile.map(([q,v])=>new T.Vector2(q*R*.97,v*h*.97)).reverse(),low?14:28),new T.MeshStandardMaterial({color:0x1d2c12,roughness:1}));core.position.set(x,y,z);core.name='Round hedge, inside';core.castShadow=core.receiveShadow=true;root.add(core)
 const side=2*PI*R*h,top=PI*R*R,step=low?.030:.0052
 const leaf=(p:P3,N:P3,k:number,edge:number,wave:number)=>{const deep=r(k,2)*r(k,3),young=r(k,4)<.20+2*wave?1:0,g=(.70+.42*r(k,5))*(1-.5*deep)*(.80+.55*edge**3)*(1+4*wave);tint.setRGB((young?1.30:.80)*g,(young?1.32:.94)*g,(young?.80:.74)*g)
  l.twig('boxT',p[0]-N[0]*(.03+.07*deep),p[1]-N[1]*(.03+.05*deep),p[2]-N[2]*(.03+.07*deep),[N[0]*.8+(r(k,6)-.5),.55+.7*N[1]+(r(k,7)-.5)*.6,N[2]*.8+(r(k,8)-.5)],(low?.85:.36)*(.7+.6*r(k,9)),r(k,10)*PI,{n:[N[0]*.85,.28+N[1]*.7,N[2]*.85],ao:min(1,(.50+.44*edge)*(1-.4*deep)),sway:.08,tint})}
 let k=0;for(let i=0,n=round(side/step);i<n;i++,k++){const a=i*2.39996,t=sqrt((i+.5)/n)*.93,w=lump(a,t),q=R*(1+w);leaf([x+q*cos(a),y+h*t,z+q*sin(a)],[cos(a),t>.84?.6:.05,sin(a)],k,t,w)}
 for(let i=0,n=round(top/step);i<n;i++,k++){const a=i*2.39996,t=sqrt((i+.5)/n)*.98,w=lump(a,t*3),q=R*t;leaf([x+q*cos(a),y+h*(1-.045*t**10+.5*w),z+q*sin(a)],[cos(a)*t*t*.5,1,sin(a)*t*t*.5],k,1,w)}
 const m=l.build();m.name='Round hedge before the wing';root.add(m)
}
// ---------------------------------------------------------------- the other ring
// A hall of brown steel, 68 by 39 m: sand below, a gallery with glass along the front, a band of slats round the roof, and
// panels of the same slats on rollers. Its front looks to the western ring.
export function hall(k:Works,x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),L=33.9,S=paint('steel',0x4b4047),D=paint('sheet',0x3d343a),K=paint('sheet',0x1d1a1d),G=4.1,R=7.3,T=9.9,bays=8,soffit=paint('timber',0x9a7450),sand=paint('concrete',0x8f7560)
 b.slab(sand,...f.at(0,.03,-19),1,.02,1,'b');b.quad(sand,f.at(-L,.03,3),f.at(L,.03,3),f.at(L,.03,-38.8),f.at(-L,.03,-38.8));f.box(D,-L,L,R,T-.3,-38.8,-38.6,'');f.box(paint('sheet',0x5d6670),-L,L,T-.45,T-.3,-38.8,-.1,'b');f.box(K,-L,L,T-.6,T-.46,-38.6,-.2,'t')
 f.box(paint('render',0xbfb9ac),-L,L,0,1.5,-38.8,-38.5,'b');for(const s of [-1,1]){const q=f.turned(s*L,0,-19.4,s*PI/2);for(let i=0;i<(low?1:17);i++){const v=R-1.6+i*.25;q.box(D,-19.4,19.4,v,v+(low?4.2:.17),-.12,.06,'k')}}
 // The band of slats over the gallery, each a hand's breadth apart, and the frames that hold it.
 for(let i=0;i<(low?1:10);i++){const v=R+i*.255;f.box(D,-L-1.2,L+1.2,v,v+(low?2.6:.175),2.6,2.78,'k')}f.box(S,-L-1.2,L+1.2,R-.28,R,-.2,2.9,'');f.box(soffit,-L,L,R-.3,R-.28,-4,2.6,'t');f.box(S,-L-.6,L+.6,G-.42,G,-4,2.7,'');f.box(soffit,-L,L,G-.44,G-.42,-4,2.6,'t')
 for(let i=0;i<=bays;i++){const u=-L+2*L*i/bays;f.box(S,u-.13,u+.13,0,T-.3,2.35,2.65,'b');f.box(S,u-.13,u+.13,0,R,-4.1,-3.8,'b');if(!low){f.box(S,u-.08,u+.08,R-.75,R-.3,-3.8,2.4,'');f.box(D,u-.03,u+.03,R,T,2.5,2.62,'')}}
 // Glass at the edge of the gallery, panels on rollers here and there, chairs and people behind them.
 clear(k.glass,...f.at(0,G+.53,2.55),2*L-1,1.0,yaw);f.box(S,-L,L,G+1.03,G+1.08,2.5,2.6,'');for(const [a,w] of [[-28,4],[-20.6,4.2],[6,2.2],[8.6,2.4],[14,2.6],[26,2.4]] as const)for(let j=0;j<(low?1:14);j++)f.box(D,a,a+w,G+.06+j*.2,G+(low?2.8:.19)+j*.2,2.2,2.3,'k')
 for(let i=0;i<(low?18:34);i++){const p=f.at(-L+2+64*lot(i,71),G,.4+1.5*lot(i,72));k.person(p[0],G,p[2],false,yaw+(lot(i,73)-.5)*1.6)}
 // The stair at the left end, benches and shrubs below, hurdles in yellow.
 for(let i=0;i<(low?5:22);i++){const t=i/(low?5:22),p=[-L+3+8.6*t,G*(1-t)] as const;f.box(paint('zinc',0x9ba0a2),p[0],p[0]+.42,p[1]-.05,p[1],2.8,4.1,'')}for(const o of [2.82,4.08]){b.bar(S,f.at(-L+3,G-.1,o),f.at(-L+11.8,.0,o),.05,.26,false);b.pipe(S,[f.at(-L+3,G+1,o),f.at(-L+11.8,1.1,o)],.022,4)}
 k.shades.push((X,y,Z)=>{const dx=X-x,dz=Z-z,u=dx*cos(yaw)-dz*sin(yaw),o=dx*sin(yaw)+dz*cos(yaw);return abs(u)<L&&o<2.6&&o>-38.8&&y<R?(o>-4&&y>G?.5:.12+.5*max(0,(o+6)/9)):undefined})
}
// Posts that are bent over like a hockey stick, a brown board along their heads: so the horse finds nothing under the rail.
export function bent(k:Works,line:readonly (readonly [number,number])[],inward:1|-1,colour=0x6d4a3a){
 const {b,low}=k,C=paint('concrete',0xd9d6cb),W=paint('timber',colour);for(let s=1;s<line.length;s++){const a=line[s-1],c=line[s],l=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(l/2.5)),nx=-(c[1]-a[1])/l*inward,nz=(c[0]-a[0])/l*inward
  for(let i=0;i<n;i++){const x=a[0]+(c[0]-a[0])*i/n,z=a[1]+(c[1]-a[1])*i/n;b.bar(C,[x-nx*.42,0,z-nz*.42],[x-nx*.30,.72,z-nz*.30],.11,.12,false);b.bar(C,[x-nx*.31,.70,z-nz*.31],[x,1.02,z],.11,.12);if(!low||i===0){const e=low?1:(i+1)/n,q=low?0:i/n;b.bar(W,[a[0]+(c[0]-a[0])*q,1.10,a[1]+(c[1]-a[1])*q],[a[0]+(c[0]-a[0])*e,1.10,a[1]+(c[1]-a[1])*e],.18,.06,false)}}}
}
// An awning of coloured cloth on four thin legs, with a table, a cool box and the people of one stable under it.
export function toldo(k:Works,x:number,z:number,yaw:number,w:number,colour:number,dine:Dine){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),A=paint('zinc',0xc3c8ca),C=paint('canvas',colour),q=w/2;for(const u of [-1,1])for(const o of [-1,1])f.box(A,u*q-.025,u*q+.025,0,2.35,o*q-.025,o*q+.025,'b')
 const c=[[-q,-q],[q,-q],[q,q],[-q,q]] as const,top=f.at(0,3.05,0);c.forEach((p,i)=>{const r=c[(i+1)%4],a=f.at(p[0]*1.03,2.36,p[1]*1.03),d=f.at(r[0]*1.03,2.36,r[1]*1.03);b.tri(C,d,a,top);b.tri(C,a,d,top);b.leaf(C,f.at(p[0]*1.03,2.12,p[1]*1.03),f.at(r[0]*1.03,2.12,r[1]*1.03),d,a)})
 dine(x+.4,z-.3,.02,5,.7);b.slab(paint('fibre',lot(x,z)<.5?0xc7352e:0x2b5fa8),...f.at(-q+.5,.22,-q+.6),.62,.42,.4,'b');for(let i=0;i<(low?3:4);i++){const p=f.at((lot(i,x)-.5)*w*.9,0,(lot(i,z)-.5)*w*.9+q*.5);k.person(p[0],.02,p[2],false,yaw+(lot(i,x,z)-.5)*3)}
 k.shades.push((X,y,Z)=>abs(X-x)<q&&abs(Z-z)<q&&y<2.4?.4:undefined)
}
// The low house of the jury at the rail: one room and a store under a hipped roof. Lime over brick, navy boards round three sashes, a
// gutter with one pipe, the box of the air conditioning on its irons, and a bench for whoever has been sent out of the room.
export function juryHouse(k:Works,x:number,z:number,yaw:number,plate:ReturnType<Works['print']['face']>){
 const {b,low}=k,q=new Face(b,x,0,z,yaw),W=paint('render',0xe7e4da),R=new Tiled(k),Z=paint('zinc',0xa9aeb0)
 q.box(W,-7.2,6.6,0,2.8,-3.6,0,'bt');q.box(paint('render',navy),-7.22,6.62,0,.45,-3.6,.03,'bk');R.hip(q,{u0:-7.8,u1:7.2,o0:-4.2,o1:.7,v:2.8,rise:1.35,trim:paint('timber',0x3a3f52)});R.end('Tiles of the jury house')
 for(const u of [-5.4,-1.5,2.0])sash(k,q,u,1.12,1.5,1.12);door(k,q,5.0,.94,2.02,.12);q.box(paint('concrete',0x8f8b80),4.2,5.8,0,.12,.03,.85,'b');lantern(k,q,4.05,1.72,0)
 b.pipe(Z,[q.at(-7.8,2.70,.76),q.at(7.2,2.66,.76)],.06,low?4:7);b.pipe(Z,[q.at(6.3,2.66,.74),q.at(6.3,2.42,.10),q.at(6.3,.12,.10)],.04,low?4:6)
 condenser(k,q,-3.34,1.86)
 k.print.quad(q.at(-4.05,.62,.05),q.at(-2.65,.62,.05),q.at(-2.65,1.22,.05),q.at(-4.05,1.22,.05),plate)
 const [bx,,bz]=q.at(.3,0,.72),[px,,pz]=q.at(-.15,0,.58);slatted(k,bx,bz,yaw,1.9);k.person(px,.02,pz,true,yaw)
}
// White benches of slats, as they stand on the gravel before the left wing.
export function slatted(k:Works,x:number,z:number,yaw:number,w=1.9,y=0){const f=new Face(k.b,x,y,z,yaw),m=pale(),n=k.low?2:6;for(const u of [-w/2+.15,w/2-.15]){f.box(m,u-.03,u+.03,0,.42,-.02,.05,'b');f.box(m,u-.03,u+.03,0,.86,-.46,-.40,'b');f.box(m,u-.03,u+.03,.36,.42,-.44,.04,'')}for(let i=0;i<n;i++)f.box(m,-w/2,w/2,.42,.45,-.40+i*.075*6/n,-.35+i*.075*6/n+(k.low?.1:0),'b');for(let i=0;i<n-1;i++)f.box(m,-w/2,w/2,.52+i*.075*6/n,.57+i*.075*6/n,-.44-.02*i,-.41-.02*i,'')}
