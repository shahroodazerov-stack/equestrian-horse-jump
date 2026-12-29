// The way in at Geneva. A great round begins here: he comes out of the warm-up in the next hall, one sees his face, then his back, and the
// white room before the gate grows until the ring opens. Nothing of the show's light reaches it. What hangs here shines by itself, so walls,
// floor and rails carry their light as a colour at every corner.
import * as T from 'three'
import {rand} from '../mesh'
import {picture} from '../view/textures'
import type {LampOf} from '../engine/render/lamps'
import type {Body,P3} from './body'
import type {Shine} from './palexpo'
import type {Work} from './parts'
import {hang} from './real/drapes'
import type {Put} from './real/ringside'
import {paint} from './surfaces'

const {PI,max,min,round,abs,cos,sin,exp}=Math
export const way={x0:19.8,x1:25.5,back:61.1,end:75.2,high:4}
const mid=(way.x0+way.x1)/2,hall={x0:2,x1:45,z:124,high:8.6}
type Shot=readonly [k:number,x:number,z0:number,z1:number,y0:number,y1:number,side:number]
type Floor=(q:readonly [x:number,z:number][],k:readonly P3[])=>void
const dim=(p:P3,e:number):P3=>[p[0]*e,p[1]*e,p[2]*e]

export function wayIn(b:Body,lit:Shine,dark:T.Material,low:boolean){
 const {x0,x1,back,end,high:H}=way,foot=paint('steel',0x2b2d30),prints:Shot[]=[],sand=floor()
 // Its walls are white cloth on frames, brighter where a tube hangs before them, and they grow dim towards the warm-up.
 const n=low?3:7,k=(t:number,v:number):P3=>{const e=(.62-.26*t)*(.72+.28*v)*(1+.10*cos(t*n*2*PI));return [e,e*.985,e*.94]}
 for(let i=0;i<n;i++){const a=back+(end-back)*i/n,c=back+(end-back)*(i+1)/n,u=i/n,v=(i+1)/n
  for(const x of [x0,x1]){lit.quad([[x,0,a],[x,0,c],[x,H,c],[x,H,a]],[k(u,0),k(v,0),k(v,1),k(u,1)]);if(!low)b.slab(foot,x+(x<mid?.03:-.03),H/2,c,.03,H,.05)}
  lit.quad([[x0,H,a],[x1,H,a],[x1,H,c],[x0,H,c]],[dim(k(u,.2),.55),dim(k(v,.2),.55)])
  if(i%2===0){const q=(a+c)/2;lit.quad([[x0+1.6,H-.06,q-.07],[x1-1.6,H-.06,q-.07],[x1-1.6,H-.06,q+.07],[x0+1.6,H-.06,q+.07]],[[2.1,2.1,2.0]])}}
 for(const x of [x0,x1])b.leaf(dark,[x+(x<mid?-.04:.04),0,back],[x+(x<mid?-.04:.04),0,end],[x+(x<mid?-.04:.04),H+.05,end],[x+(x<mid?-.04:.04),H+.05,back])
 b.leaf(dark,[x0,H+.05,back-.1],[x1,H+.05,back-.1],[x1,H+.05,end],[x0,H+.05,end])
 // White cloth is drawn to one side under a pelmet, behind the groom who waits there.
 {const Z=(x:number)=>71.57-.95*(x-x0)/(x1-x0),fold=(u:number,v:number,y0:number,y1:number,e:number,seed:number)=>{const m=max(2,round(abs(v-u)/(low?.5:.11))),r=rand(seed);let x=u,o=.05,f=e;for(let i=0;i<m;i++){const X=u+(v-u)*(i+1)/m,O=i%2?.05+.03*r():-.05-.03*r(),F=e*(i%2?1:.66+.12*r());lit.quad([[x,y0,Z(x)+o],[X,y0,Z(X)+O],[X,y1,Z(X)+O],[x,y1,Z(x)+o]],[[f*.7,f*.69,f*.66],[F*.7,F*.69,F*.66],[F,F*.985,F*.94],[f,f*.985,f*.94]]);x=X;o=O;f=F}}
  fold(x0,x0+1.25,.03,3.2,.40,5);fold(x1-.30,x1,.03,3.2,.42,6);fold(x0,x1,3.12,H,.44,7)}
 // The photographs are rounds of this game: two to the left and two to the right, each on a board that stands a hand off the wall.
 for(const [i,x,a,c] of [[0,x1,3.2,6.0],[1,x1,7.4,9.8],[2,x0,3.8,6.8],[3,x0,8.0,10.2]] as const){const o=x<mid?1:-1,L=c-a;b.slab(foot,x+o*.025,1.95,60+(a+c)/2,.05,L/2+.05,L+.05);prints.push([i,x+o*.062,60+a,60+c,1.95-L/4,1.95+L/4,o])}
 // Sand of the ring is carried in on every hoof and trodden flat: pale before the gate, darker along the walls and towards the back.
 {const m=low?2:6,l=low?4:12;for(let i=0;i<l;i++)for(let j=0;j<m;j++){const c=(p:number,q:number):P3=>{const u=p/l,s=abs(q/m-.5)*2;return dim([1,.955,.88],(.58-.22*u)*(1-.34*s**4))},X=(q:number)=>x0+(x1-x0)*q/m,Z=(q:number)=>back+(end-back)*q/l
  sand.quad([[X(j),Z(i)],[X(j+1),Z(i)],[X(j+1),Z(i+1)],[X(j),Z(i+1)]],[c(i,j),c(i,j+1),c(i+1,j+1),c(i+1,j)])}}
 warmUp(lit,sand.quad,low)
 return {stood:sand.stood,meshes:()=>[photographs(prints),sand.mesh()]}
}
// The next hall: rows of tubes under a dark roof, walls of concrete with rolling doors, and the ring where they warm up behind white rails.
function warmUp(lit:Shine,sand:Floor,low:boolean){
 const {x0,x1,z:far,high:H}=hall,near=way.end,r=rand(811)
 // A solid thing: brightest on top, darker on the sides that turn from the tubes.
 const block=(a:P3,c:P3,k:P3)=>{const [x,y,z]=a,[X,Y,Z]=c,t=dim(k,1.15),s=dim(k,.62),f=dim(k,.80);lit.quad([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],[t]);for(const q of [x,X])lit.quad([[q,y,z],[q,y,Z],[q,Y,Z],[q,Y,z]],[s]);for(const q of [z,Z])lit.quad([[x,y,q],[X,y,q],[X,Y,q],[x,Y,q]],[f])}
 // Light on the floor lies under the rows, and thins out towards the walls.
 const pool=(x:number,z:number)=>{let e=0;for(const q of rows)e+=exp(-(((x-q)/3.4)**2));return (.13+.20*min(1.2,e))*(1-.45*max(0,(z-108)/16))*(1-.35*max(0,(abs(x-mid)-12)/10))}
 const rows=[7,14.4,mid+.7,30.6,38.4]
 for(const x of rows)for(let z=near+1.8;z<far-2;z+=low?6.4:3.2){if(r()<.06)continue;lit.quad([[x-.07,H-1.1,z],[x+.07,H-1.1,z],[x+.07,H-1.1,z+1.5],[x-.07,H-1.1,z+1.5]],[[2.3,2.3,2.2]])}
 lit.quad([[x0,H,near],[x1,H,near],[x1,H,far],[x0,H,far]],[[.016,.017,.019]])
 for(let z=near+3;z<far;z+=6.4)block([x0,H-.75,z],[x1,H-.45,z+.22],[.030,.031,.033])
 // Walls. The one with the way through it is hung with black cloth, and the way is framed white.
 const con=(e:number):P3=>[e,e*.985,e*.95],up=(q:P3,o:P3)=>[con(.11),con(.11),con(.045),con(.045)].map((c,i)=>i<2?q:o) as P3[]
 for(const x of [x0,x1]){lit.quad([[x,0,near],[x,0,far],[x,H,far],[x,H,near]],up(con(.10),con(.040)));for(let z=near+4;z<far;z+=6.4)block([x-.2,0,z],[x+.2,H,z+.4],con(.072))}
 lit.quad([[x0,0,far],[x1,0,far],[x1,H,far],[x0,H,far]],up(con(.085),con(.036)))
 // The panels of the walls are three metres wide and stand on a plinth that hooves and forklifts have knocked.
 if(!low)for(let x=x0+3;x<x1;x+=3)lit.quad([[x,0,far-.03],[x+.035,0,far-.03],[x+.035,H,far-.03],[x,H,far-.03]],[con(.045),con(.045),con(.018),con(.018)])
 for(const x of [x0+.04,x1-.04]){lit.quad([[x,0,near],[x,0,far],[x,.55,far],[x,.55,near]],[con(.055),con(.05),con(.062),con(.068)]);if(!low)for(let z=near+2.4;z<far;z+=3.2)lit.quad([[x,.55,z],[x,.55,z+.035],[x,H,z+.035],[x,H,z]],[con(.05),con(.05),con(.02),con(.02)])}
 lit.quad([[x0,0,far-.04],[x1,0,far-.04],[x1,.55,far-.04],[x0,.55,far-.04]],[con(.045),con(.045),con(.055),con(.055)])
 for(const [x,w] of [[8,4.2],[20.4,4.8],[34,4.2]] as const){lit.quad([[x,0,far-.06],[x+w,0,far-.06],[x+w,4.4,far-.06],[x,4.4,far-.06]],[con(.17),con(.17),con(.12),con(.12)]);for(let i=1;i<(low?4:11);i++){const y=4.4*i/(low?4:11);lit.quad([[x,y,far-.08],[x+w,y,far-.08],[x+w,y+.03,far-.08],[x,y+.03,far-.08]],[con(.06)])}for(const q of [x-.16,x+w])block([q,0,far-.2],[q+.16,4.5,far-.05],[.22,.17,.03])}
 lit.quad([[30.4,2.5,far-.1],[31.1,2.5,far-.1],[31.1,2.78,far-.1],[30.4,2.78,far-.1]],[[.05,.75,.28]])
 {const at=(x:number,y:number):P3=>{const e=(.014+.044*exp(-y/3.2))*(1-.62*min(1,max(0,abs(x-mid)-3)/16));return [e,e,e*1.05]},xs=[x0,x0+6,x0+12,way.x0-.14,way.x1+.14,31,37,x1],ys=[0,1.4,way.high+.14,6.2,H]
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){if(i===3&&j<2)continue;const [a,c,y,t]=[xs[i],xs[i+1],ys[j],ys[j+1]];lit.quad([[a,y,near+.02],[c,y,near+.02],[c,t,near+.02],[a,t,near+.02]],[at(a,y),at(c,y),at(c,t),at(a,t)])}}
 // On that wall runs a tray with the cables of the show; loudspeakers hang from it, sheets with the starting order are taped up, and a door leads to the stables.
 {const z=near+.05;block([x0+.5,5.35,near],[x1-.5,5.45,near+.3],con(.062));for(let i=0;i<(low?0:4);i++)block([x0+.5,5.46,near+.05+.055*i],[x1-.5,5.50,near+.085+.055*i],i===2?[.05,.012,.01]:con(.018))
  for(const x of [13.4,31.6]){block([x-.24,4.55,near+.1],[x+.24,5.30,near+.5],con(.030));lit.quad([[x-.2,4.6,near+.51],[x+.2,4.6,near+.51],[x+.2,5.25,near+.51],[x-.2,5.25,near+.51]],[con(.014)])}
  if(!low)for(let x=x0+3;x<x1;x+=2.4){if(x>way.x0-.5&&x<way.x1+.5)continue;const e=1-.6*min(1,max(0,abs(x-mid)-3)/16);lit.quad([[x,0,near+.03],[x+.05,0,near+.03],[x+.05,5.3,near+.03],[x,5.3,near+.03]],[dim(con(.030),e),dim(con(.072),e),dim(con(.028),e),dim(con(.012),e)])}
  block([28.3,0,near],[29.5,2.2,near+.07],con(.115));block([28.38,0,near],[29.42,2.12,near+.09],con(.085));block([29.24,1.02,near+.09],[29.36,1.06,near+.15],con(.3));lit.quad([[28.55,2.36,z],[29.25,2.36,z],[29.25,2.62,z],[28.55,2.62,z]],[[.05,.75,.28]])
  block([17.0,.95,near],[18.9,2.15,near+.06],con(.16));for(const [x,y,w,h] of [[17.12,1.22,.42,.60],[17.60,1.25,.42,.60],[18.08,1.20,.42,.60],[18.54,1.42,.30,.42],[18.52,1.06,.21,.30]] as const){const y1=y+h,q=near+.07;lit.quad([[x,y,q],[x+w,y,q],[x+w,y1,q],[x,y1,q]],[con(.44),con(.42),con(.47),con(.49)]);if(!low)for(let i=1;i<9;i++)lit.quad([[x+.03,y1-h*i/9.5,q+.004],[x+w*(.55+.4*r()),y1-h*i/9.5,q+.004],[x+w*.7,y1-h*i/9.5+.014,q+.004],[x+.03,y1-h*i/9.5+.014,q+.004]],[con(.12)])}}
 for(const x of [way.x0-.14,way.x1])block([x,0,near-.02],[x+.14,way.high+.14,near+.08],con(.42));block([way.x0,way.high,near-.02],[way.x1,way.high+.14,near+.08],con(.42))
 // Sand from wall to wall.
 {const m=low?8:22,l=low?8:22;for(let i=0;i<l;i++)for(let j=0;j<m;j++){const X=(q:number)=>x0+(x1-x0)*q/m,Z=(q:number)=>near+(far-near)*q/l,c=(p:number,q:number)=>dim([1,.93,.80],pool(X(q),Z(p))*1.35);sand([[X(j),Z(i)],[X(j+1),Z(i)],[X(j+1),Z(i+1)],[X(j),Z(i+1)]],[c(i,j),c(i,j+1),c(i+1,j+1),c(i+1,j)])}}
 // Rails: a lane as wide as the way, and round the ring where it opens.
 const white=(x:number,z:number)=>con(.22+1.0*pool(x,z)),rail=(a:readonly [number,number],c:readonly [number,number])=>{const L=Math.hypot(c[0]-a[0],c[1]-a[1]),m=max(1,round(L/(low?5:2.5))),alongX=abs(c[0]-a[0])>abs(c[1]-a[1])
  for(const y of [.50,1.08])block([min(a[0],c[0])-(alongX?0:.03),y,min(a[1],c[1])-(alongX?.03:0)],[max(a[0],c[0])+(alongX?0:.03),y+.12,max(a[1],c[1])+(alongX?.03:0)],white((a[0]+c[0])/2,(a[1]+c[1])/2))
  for(let i=0;i<=m;i++){const x=a[0]+(c[0]-a[0])*i/m,z=a[1]+(c[1]-a[1])*i/m;block([x-.05,0,z-.05],[x+.05,1.26,z+.05],dim(white(x,z),.9))}}
 const L=mid-3.1,R=mid+3.1;for(const x of [L,R])rail([x,near+.6],[x,88]);rail([7.5,88],[L,88]);rail([R,88],[37.8,88]);rail([7.5,88],[7.5,117]);rail([37.8,88],[37.8,117]);rail([7.5,117],[37.8,117])
 // Two fences to practise over, as everywhere: a cross with a rail behind it and an upright, red and white.
 const pole=(a:P3,c:P3,hue:P3)=>{const m=low?3:7,at=(t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t];for(let i=0;i<m;i++){const p=at(i/m),q=at((i+1)/m),e=2.2*pool(p[0],p[2]),k=i%2?dim(hue,e):con(.85*e);for(const [o,t] of [[-.05,.62],[.05,.62]] as const)lit.quad([[p[0],p[1]-.05,p[2]+o],[q[0],q[1]-.05,q[2]+o],[q[0],q[1]+.05,q[2]+o],[p[0],p[1]+.05,p[2]+o]],[dim(k,t)]);lit.quad([[p[0],p[1]+.05,p[2]-.05],[q[0],q[1]+.05,q[2]-.05],[q[0],q[1]+.05,q[2]+.05],[p[0],p[1]+.05,p[2]+.05]],[k])}}
 for(const [x,z,hue,high] of [[13.2,99,[.62,.05,.04],1.25],[28.4,103.5,[.04,.20,.10],1.40]] as const){const w=3.4,K=white(x,z)
  for(const q of [x-.12,x+w+.12]){block([q-.05,0,z-.05],[q+.05,1.75,z+.05],K);block([q-.30,0,z-.03],[q+.30,.09,z+.03],K);const o=q<x?-.42:.42;block([min(q,q+o),.35,z-.03],[max(q,q+o),.45,z+.03],K);block([min(q,q+o),1.25,z-.03],[max(q,q+o),1.35,z+.03],K);block([q+o-.04,0,z-.04],[q+o+.04,1.40,z+.04],K)}
  if(high<1.3){pole([x,.25,z],[x+w,.75,z],hue as unknown as P3);pole([x,.75,z],[x+w,.25,z],hue as unknown as P3);pole([x,high,z+1.1],[x+w,high,z+1.1],hue as unknown as P3)}else for(const y of [.45,.92,high])pole([x,y,z],[x+w,y,z],hue as unknown as P3)
  pole([x+.2,.05,z-2.6],[x+w-.1,.05,z-2.4],hue as unknown as P3)}
}
// What has gathered along the lane, and who works here: the lamps over the lane reach them, so they are things and people like everywhere else.
export function atWarmUp(k:Work,G:Put[],low:boolean):[number,number,number][]{
 const L=mid-3.1,R=mid+3.1,{b}=k,from=G.length,feet:[number,number,number][]=[]
 G.push({kind:'trunk',x:L-.75,z:78.3,yaw:PI/2+.08},{kind:'trunk',x:L-.72,z:79.55,yaw:PI/2-.05},{kind:'case',x:L-.75,y:.88,z:78.35,yaw:.2},{kind:'bag',x:L-.5,z:80.6,yaw:1.1},{kind:'can',x:L-.42,z:81.3,yaw:.4},{kind:'stool',x:L-1.2,z:81.1,yaw:.9},
  {kind:'broom',x:R+.22,z:78.6,yaw:PI/2,lean:[.20,0]},{kind:'barrow',x:R+1.15,z:80.4,yaw:2.7},{kind:'carton',x:R+.62,z:82.5,yaw:.3},{kind:'crate',x:R+.66,z:83.4,yaw:-.12},{kind:'extinguisher',x:way.x1+.42,z:75.75,yaw:PI},{kind:'hose',x:way.x0-.75,z:75.9,yaw:.5},
  {kind:'director',x:12.0,z:96.6,yaw:2.4},{kind:'chair',x:R+1.3,z:86.6,yaw:-1.9},{kind:'chair',x:R+1.5,z:85.8,yaw:-1.5},{kind:'cone',x:9.2,z:91.3},{kind:'cone',x:36.2,z:113.2})
 for(const [x,z,yaw,as] of [[L-.5,83.0,PI/2,undefined],[L-.62,85.9,PI/2+.5,'crew'],[R+.55,87.1,-PI/2-.4,undefined],[12.6,97.8,.4,undefined],[27.3,101.9,.7,'crew'],[33.2,105.0,-1.2,undefined],[mid-5.2,115.9,PI,undefined]] as const){k.person(x,0,z,false,yaw,as);feet.push([x,z,.46])}
 for(const g of G.slice(from))if(!g.y&&g.kind!=='broom'&&g.kind!=='extinguisher')feet.push([g.x,g.z,{trunk:.80,barrow:.62,chair:.42,director:.42,hose:.42}[g.kind as string]??.34])
 // Two blankets over the rail, navy with a cord and dark red.
 for(const [x,z,long,hue,cord] of [[L,80.3,1.35,0x243152,0xb9b4a6],[R,84.1,1.20,0x4a1519,0x1c1d20]] as const){const m=paint('canvas',hue),c=paint('canvas',cord)
  for(const [o,low_] of [[-.045,.46],[.045,.36]] as const){const A:[number,number]=[x+o,o<0?z:z+long],C:[number,number]=[x+o,o<0?z+long:z];hang(b,m,A,C,low_,1.225,{pitch:.30,deep:.045,seed:round(z)+(o<0?1:2),low,steps:3});b.bar(c,[x+o*1.7,low_+.03,z+.01],[x+o*1.7,low_+.045,z+long-.01],.014,.03,false)}
  b.quad(m,[x-.055,1.225,z],[x-.055,1.225,z+long],[x+.055,1.225,z+long],[x+.055,1.225,z])}
 return feet
}
// Trodden sand: one picture of 2.9 m, laid again and again, with the light of the place in its corners.
function floor(){
 const p:number[]=[],c:number[]=[],u:number[]=[]
 const quad:Floor=(q,k)=>{for(const i of [0,2,1,0,3,2]){p.push(q[i][0],.003,q[i][1]);c.push(...k[i]);u.push(q[i][0]/2.9,q[i][1]/2.9)}}
 // What stands on it takes the light of the tubes from the sand at its foot: a soft disc, darkest in the middle.
 const at:[number,number,number][]=[]
 return {quad,stood:(list:readonly [number,number,number][])=>{at.push(...list)},mesh:()=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  const m=shown(g,'Trodden sand','arena/geneva-way',true)
  if(at.length){const q:number[]=[],a:number[]=[],n=10;for(const [x,z,r] of at)for(let i=0;i<n;i++){const t=(j:number)=>[x+r*cos(2*PI*j/n),z+r*sin(2*PI*j/n)] as const,h=(j:number)=>[x+r*.5*cos(2*PI*j/n),z+r*.5*sin(2*PI*j/n)] as const,[b,c,d,e]=[h(i),h(i+1),t(i+1),t(i)]
    const put=(p:readonly [number,number],k:number)=>{q.push(p[0],.0075,p[1]);a.push(.012,.010,.008,k)};put([x,z],.78);put(c,.46);put(b,.46);put(b,.46);put(c,.46);put(d,0);put(b,.46);put(d,0);put(e,0)}
   const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(q,3));f.setAttribute('color',new T.Float32BufferAttribute(a,4))
   const o=new T.Mesh(f,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide}));o.name='Shade at the foot of things';m.add(o)}
  return m
 }}
}
// Four photographs on one sheet, lit by the tubes over them.
function photographs(list:readonly Shot[]){
 const p:number[]=[],u:number[]=[]
 for(const [k,x,z0,z1,y0,y1,o] of list){const [a,c]=o<0?[z0,z1]:[z1,z0],l=k%2/2+.004,r=l+.492,t=1-(k>>1)/2-.004,f=t-.492
  p.push(x,y0,a,x,y0,c,x,y1,c,x,y0,a,x,y1,c,x,y1,a);u.push(l,f,r,f,r,t,l,f,r,t,l,t)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 const m=shown(g,'Photographs','arena/geneva-prints',false);m.material.color.setScalar(.62);return m
}
// A grey stands in until the picture is there, so that the shader is made once.
function shown(g:T.BufferGeometry,name:string,file:string,repeat:boolean){
 const grey=new T.DataTexture(new Uint8Array(repeat?[212,210,204,255]:[92,95,98,255]),1,1);grey.colorSpace=T.SRGBColorSpace;grey.needsUpdate=true
 const m=new T.MeshBasicMaterial({map:grey,side:T.DoubleSide,vertexColors:repeat}),mesh=new T.Mesh(g,m);mesh.name=name
 if(typeof document!=='undefined')void picture(file,{srgb:true,repeat}).then(t=>{m.map=t;grey.dispose()},e=>console.warn('Not on the way in: '+file,e))
 return mesh
}
// Whoever walks here has light on him too.
export const wayLamps:readonly LampOf[]=[
 {at:[mid,3.85,65.5],aim:[mid,0,65.8],power:.42,beam:80,field:130,spill:.06,kelvin:4600,size:.9,reach:9},
 {at:[mid,3.85,72.0],aim:[mid,0,72.2],power:.34,beam:80,field:130,spill:.06,kelvin:4600,size:.9,reach:9},
 {at:[mid+.7,7.4,82],aim:[mid,0,82.5],power:1.0,beam:80,field:125,spill:.05,kelvin:4700,size:1.2,reach:15},
 {at:[mid+.7,7.4,92],aim:[mid,0,91.5],power:1.0,beam:80,field:125,spill:.05,kelvin:4700,size:1.2,reach:15}]
